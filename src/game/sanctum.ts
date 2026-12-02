import { Rng } from '@/core/rng';
import { HEROES } from '@/content/heroes';
import { heroDef } from '@/content';
import { HERO_RARITY_ORDER, type HeroRarity } from '@/core/types';
import type { OwnedHero, SaveData } from '@/save/schema';
import { RARITY_START_STARS, XP_TOME_VALUE, addHero, heroTotalXp, removeHeroes } from './heroes';
import { busyUids } from './busy';
import { grantReward, periodKey, type ShopReward } from './shop';
import { researchMult } from './research';

/**
 * Святилище душ — куда девать лишних героев.
 * - Узы (в карточке героя): копия этого же героя даёт +4% к характеристикам за ступень, до 5.
 * - Растворение: герой превращается в эссенцию душ (по редкости и звёздам) и половину вложенного опыта.
 * - Горнило: несколько героев одной редкости переплавляются в одного — с шансом на редкость выше.
 *   Каждая неудача разогревает горнило: следующий шанс выше, пока не повезёт.
 * - Лавка эссенции: материалы прокачки, печати пробуждения и свитки.
 */

/** Эссенция за героя по редкости (на стартовых звёздах). */
export const ESSENCE_BY_RARITY: Record<HeroRarity, number> = {
  common: 2,
  rare: 8,
  epic: 40,
  legendary: 250,
  mythic: 800,
};

/** Сколько эссенции и томов опыта даст растворение героя. */
export function releaseValue(h: OwnedHero): { essence: number; tomes: number } {
  const r = heroDef(h.heroId).rarity;
  const extraStars = Math.max(0, h.stars - RARITY_START_STARS[r]);
  const essence = Math.round(ESSENCE_BY_RARITY[r] * (1 + 0.5 * extraStars + 0.5 * (h.bond ?? 0)));
  return { essence, tomes: Math.floor(heroTotalXp(h) / XP_TOME_VALUE / 2) };
}

export type SanctumError = 'empty' | 'inTeam' | 'busy' | 'locked' | 'notFound' | 'mixed' | 'count' | 'top';

/** Почему героя нельзя отдать в святилище (null — можно). */
export function sanctumBlock(save: SaveData, h: OwnedHero, busy = busyUids(save)): SanctumError | null {
  if (h.locked) return 'locked';
  if (save.team.includes(h.uid)) return 'inTeam';
  if (busy.has(h.uid)) return 'busy';
  return null;
}

/** Растворить героев. Возвращает полученное. */
export function releaseHeroes(
  save: SaveData,
  uids: string[],
): { essence: number; tomes: number; count: number } | SanctumError {
  if (!uids.length) return 'empty';
  const busy = busyUids(save);
  const list: OwnedHero[] = [];
  for (const u of new Set(uids)) {
    const h = save.heroes.find((x) => x.uid === u);
    if (!h) return 'notFound';
    const b = sanctumBlock(save, h, busy);
    if (b) return b;
    list.push(h);
  }
  let essence = 0,
    tomes = 0;
  for (const h of list) {
    const v = releaseValue(h);
    essence += Math.round(v.essence * researchMult(save, 'essence'));
    tomes += v.tomes;
  }
  removeHeroes(
    save,
    list.map((h) => h.uid),
  );
  save.materials.soulEssence += essence;
  save.materials.xpTome += tomes;
  save.sanctum.released += list.length;
  return { essence, tomes, count: list.length };
}

export interface MassReleaseFilter {
  /** Растворять до этой редкости включительно. */
  maxRarity: HeroRarity;
  /** Не трогать героев выше этих звёзд. */
  maxStars: number;
  /** Оставить по одному (лучшему) экземпляру каждого героя. */
  keepOne: boolean;
}

/** Кого растворит массовое растворение. Лучший экземпляр героя — по звёздам, затем уровню. */
export function massReleaseList(save: SaveData, f: MassReleaseFilter): OwnedHero[] {
  const busy = busyUids(save);
  const maxR = HERO_RARITY_ORDER.indexOf(f.maxRarity);
  const best = new Map<string, OwnedHero>();
  for (const h of save.heroes) {
    const b = best.get(h.heroId);
    if (!b || h.stars > b.stars || (h.stars === b.stars && h.level > b.level)) best.set(h.heroId, h);
  }
  return save.heroes.filter((h) => {
    if (sanctumBlock(save, h, busy)) return false;
    if (HERO_RARITY_ORDER.indexOf(heroDef(h.heroId).rarity) > maxR) return false;
    if (h.stars > f.maxStars) return false;
    if (h.awaken > 0) return false;
    if (f.keepOne && best.get(h.heroId) === h) return false;
    return true;
  });
}

// ———————————————————— горнило ————————————————————

export interface CrucibleRule {
  from: HeroRarity;
  to: HeroRarity;
  /** Сколько героев нужно положить. */
  count: number;
  /** Базовый шанс редкости выше. */
  chance: number;
  /** Прибавка к шансу за каждую неудачу подряд. */
  heat: number;
}

export const CRUCIBLE: CrucibleRule[] = [
  { from: 'common', to: 'rare', count: 3, chance: 0.35, heat: 0.08 },
  { from: 'rare', to: 'epic', count: 4, chance: 0.15, heat: 0.04 },
  { from: 'epic', to: 'legendary', count: 5, chance: 0.04, heat: 0.015 },
  { from: 'legendary', to: 'mythic', count: 3, chance: 0.02, heat: 0.01 },
];

export function crucibleRule(r: HeroRarity): CrucibleRule | undefined {
  return CRUCIBLE.find((c) => c.from === r);
}

/** Текущий шанс горнила для редкости (с учётом жара). */
export function crucibleChance(save: SaveData, r: HeroRarity): number {
  const c = crucibleRule(r);
  if (!c) return 0;
  return Math.min(1, c.chance + c.heat * (save.sanctum.heat[r] ?? 0));
}

/** Пул результата горнила: обычные герои, у мифических — пул золотого свитка. */
function poolOf(r: HeroRarity) {
  return HEROES.filter((h) => h.rarity === r && (r === 'mythic' ? h.pool === 'gold' : !h.pool));
}

export interface CrucibleResult {
  success: boolean;
  hero: OwnedHero;
  essence: number;
  tomes: number;
  /** Шанс, с которым шли в горнило. */
  chance: number;
}

/** Переплавить героев одной редкости. Детерминировано через RNG призыва. */
export function forgeHeroes(save: SaveData, uids: string[], now = Date.now()): CrucibleResult | SanctumError {
  const list = [...new Set(uids)].map((u) => save.heroes.find((h) => h.uid === u));
  if (!list.length) return 'empty';
  if (list.some((h) => !h)) return 'notFound';
  const heroes = list as OwnedHero[];
  const busy = busyUids(save);
  for (const h of heroes) {
    const b = sanctumBlock(save, h, busy);
    if (b) return b;
  }
  const r = heroDef(heroes[0]!.heroId).rarity;
  if (heroes.some((h) => heroDef(h.heroId).rarity !== r)) return 'mixed';
  const rule = crucibleRule(r);
  if (!rule) return 'top';
  if (heroes.length !== rule.count) return 'count';
  const chance = crucibleChance(save, r);
  const rng = Rng.fromState(save.summon.rng);
  const success = rng.next() < chance;
  const target = success ? rule.to : r;
  const pool = poolOf(target);
  const pick = pool.length ? rng.pick(pool) : rng.pick(poolOf(r));
  save.summon.rng = rng.state;
  // Неудача возвращает часть эссенции, опыт — половиной в томах.
  let essence = 0,
    tomes = 0;
  for (const h of heroes) {
    const v = releaseValue(h);
    tomes += v.tomes;
    if (!success) essence += Math.round(v.essence * 0.4 * researchMult(save, 'essence'));
  }
  removeHeroes(
    save,
    heroes.map((h) => h.uid),
  );
  const hero = addHero(save, pick.id, now);
  save.materials.soulEssence += essence;
  save.materials.xpTome += tomes;
  save.sanctum.heat[r] = success ? 0 : (save.sanctum.heat[r] ?? 0) + 1;
  save.sanctum.forged += 1;
  return { success, hero, essence, tomes, chance };
}

// ———————————————————— лавка эссенции ————————————————————

export interface EssenceOffer {
  id: string;
  icon: string;
  price: number;
  reward: ShopReward;
  limit: { per: 'day' | 'week'; count: number };
}

export const ESSENCE_SHOP: EssenceOffer[] = [
  {
    id: 'tomes',
    icon: 'xpTome',
    price: 40,
    reward: { materials: { xpTome: 5 } },
    limit: { per: 'day', count: 5 },
  },
  {
    id: 'dust',
    icon: 'starDust',
    price: 90,
    reward: { materials: { starDust: 10 } },
    limit: { per: 'day', count: 3 },
  },
  {
    id: 'stone',
    icon: 'awakenStone',
    price: 120,
    reward: { materials: { awakenStone: 3 } },
    limit: { per: 'week', count: 10 },
  },
  {
    id: 'sigil',
    icon: 'awakenSigil',
    price: 400,
    reward: { materials: { awakenSigil: 1 } },
    limit: { per: 'week', count: 4 },
  },
  {
    id: 'book',
    icon: 'skillBook',
    price: 150,
    reward: { materials: { skillBook: 1 } },
    limit: { per: 'week', count: 5 },
  },
  {
    id: 'ancient',
    icon: 'ancientScroll',
    price: 450,
    reward: { materials: { ancientScroll: 1 } },
    limit: { per: 'week', count: 3 },
  },
  {
    id: 'void',
    icon: 'voidScroll',
    price: 1800,
    reward: { materials: { voidScroll: 1 } },
    limit: { per: 'week', count: 1 },
  },
  {
    id: 'gold',
    icon: 'goldScroll',
    price: 5000,
    reward: { materials: { goldScroll: 1 } },
    limit: { per: 'week', count: 1 },
  },
];

export function essenceBought(save: SaveData, o: EssenceOffer, now: number): number {
  const rec = save.sanctum.bought[o.id];
  return rec && rec.period === periodKey(o.limit.per, now) ? rec.count : 0;
}

export function buyEssence(save: SaveData, id: string, now = Date.now()): true | 'soldOut' | 'noEssence' {
  const o = ESSENCE_SHOP.find((x) => x.id === id);
  if (!o) return 'soldOut';
  const n = essenceBought(save, o, now);
  if (n >= o.limit.count) return 'soldOut';
  if (save.materials.soulEssence < o.price) return 'noEssence';
  save.materials.soulEssence -= o.price;
  grantReward(save, o.reward, now);
  save.sanctum.bought[o.id] = { period: periodKey(o.limit.per, now), count: n + 1 };
  return true;
}
