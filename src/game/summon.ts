import { Rng } from '@/core/rng';
import { HEROES } from '@/content/heroes';
import { SCROLLS, scrollDef, type ScrollDef, type ScrollId } from '@/content/scrolls';
import { HERO_RARITY_ORDER, type Faction, type HeroRarity } from '@/core/types';
import type { HeroDef } from '@/core/content';
import type { OwnedHero, SaveData } from '@/save/schema';
import { addHero } from './heroes';
import { RATE_UP_SHARE, featuredHero } from './liveops';

/** Шансы редкости обычного призыва (свиток призыва и осколки). */
export const SUMMON_RATES = scrollDef('basic').rates as Record<
  'common' | 'rare' | 'epic' | 'legendary',
  number
>;
/** Жёсткая гарантия: легендарный не позже этого призыва (обычный пул). */
export const PITY_LEGENDARY = scrollDef('basic').pity.at;
/** Эпический или лучше хотя бы раз за столько призывов. */
export const PITY_EPIC = scrollDef('basic').floor!.every;
/** С этого призыва шанс легендарного растёт (мягкая гарантия). */
export const SOFT_PITY_FROM = scrollDef('basic').soft.from;

export const SUMMON_COST = { shards: 100, shards10: 900, scroll: 1 };

/** Чем платить: осколками (обычный пул) или свитком. 'scroll' — то же, что 'basic'. */
export type SummonPay = 'shards' | 'scroll' | ScrollId;

export interface SummonResult {
  heroes: OwnedHero[];
  rarities: HeroRarity[];
}

const rank = (r: HeroRarity) => HERO_RARITY_ORDER.indexOf(r);

/** Шансы редкостей на n-м призыве без лучшей редкости (с мягкой гарантией). */
export function ratesAt(def: ScrollDef, n: number): Partial<Record<HeroRarity, number>> {
  const top = def.pity.rarity;
  const base = def.rates[top] ?? 0;
  const extra = n >= def.soft.from ? (n - def.soft.from + 1) * def.soft.step : 0;
  if (!extra) return def.rates;
  const now = Math.min(1, base + extra);
  const k = base >= 1 ? 0 : (1 - now) / (1 - base);
  const out: Partial<Record<HeroRarity, number>> = {};
  for (const [r, v] of Object.entries(def.rates) as [HeroRarity, number][]) out[r] = r === top ? now : v * k;
  return out;
}

function roll(rng: Rng, def: ScrollDef, since: number, sinceFloor: number): HeroRarity {
  if (since + 1 >= def.pity.at) return def.pity.rarity;
  const rates = ratesAt(def, since + 1);
  const r = rng.weighted(
    (Object.entries(rates) as [HeroRarity, number][])
      .filter(([, w]) => w > 0)
      .map(([item, weight]) => ({ item, weight })),
  );
  if (def.floor && sinceFloor + 1 >= def.floor.every && rank(r) < rank(def.floor.rarity))
    return def.floor.rarity;
  return r;
}

/** Герои, которые могут выпасть из свитка. */
export function scrollPool(id: ScrollId, faction?: Faction): HeroDef[] {
  const def = scrollDef(id);
  return HEROES.filter((h) => def.pool(h, faction));
}

/** Герой нужной редкости из пула; если такой редкости в пуле нет — ближайшая ниже, затем выше. */
function pickHero(rng: Rng, pool: HeroDef[], r: HeroRarity): HeroDef {
  const order = [...HERO_RARITY_ORDER];
  const i = order.indexOf(r);
  const tries = [r, ...order.slice(0, i).reverse(), ...order.slice(i + 1)];
  for (const t of tries) {
    const list = pool.filter((h) => h.rarity === t);
    if (list.length) return rng.pick(list);
  }
  return rng.pick(pool);
}

export type SummonError = 'noShards' | 'noScrolls' | 'noFaction';

/** Сколько призывов уже сделано без лучшей редкости свитка. */
export function pitySince(save: SaveData, id: ScrollId): number {
  return id === 'basic' ? save.summon.sinceLegendary : (save.summon.pity[id] ?? 0);
}

/** Сколько призывов осталось до гарантии лучшей редкости свитка. */
export function pityLeft(save: SaveData, id: ScrollId): number {
  return Math.max(1, scrollDef(id).pity.at - pitySince(save, id));
}

/** Призыв count героев. Детерминирован через RNG в сейве. */
export function summon(
  save: SaveData,
  count: 1 | 10,
  pay: SummonPay,
  now = Date.now(),
  opts: { faction?: Faction } = {},
): SummonResult | SummonError {
  const id: ScrollId = pay === 'shards' || pay === 'scroll' ? 'basic' : pay;
  const def = scrollDef(id);
  if (def.chooseFaction && !opts.faction) return 'noFaction';
  const pool = HEROES.filter((h) => def.pool(h, opts.faction));
  if (!pool.length) return 'noFaction';
  if (pay === 'shards') {
    const price = count === 10 ? SUMMON_COST.shards10 : SUMMON_COST.shards;
    if (save.currencies.shards < price) return 'noShards';
    save.currencies.shards -= price;
  } else {
    if (save.materials[def.material] < count) return 'noScrolls';
    save.materials[def.material] -= count;
  }
  const rng = Rng.fromState(save.summon.rng);
  const featured = featuredHero(id, now);
  const out: SummonResult = { heroes: [], rarities: [] };
  for (let i = 0; i < count; i++) {
    const since = pitySince(save, id);
    const sinceFloor = id === 'basic' ? save.summon.sinceEpic : (save.summon.epicPity[id] ?? 0);
    const rarity = roll(rng, def, since, sinceFloor);
    const gotTop = rank(rarity) >= rank(def.pity.rarity);
    const gotFloor = def.floor ? rank(rarity) >= rank(def.floor.rarity) : false;
    if (id === 'basic') {
      save.summon.sinceLegendary = gotTop ? 0 : since + 1;
      save.summon.sinceEpic = gotFloor ? 0 : sinceFloor + 1;
    } else {
      save.summon.pity[id] = gotTop ? 0 : since + 1;
      if (def.floor) save.summon.epicPity[id] = gotFloor ? 0 : sinceFloor + 1;
    }
    // Герой недели забирает половину шанса своей редкости.
    const feat = featured ? pool.find((h) => h.id === featured && h.rarity === rarity) : undefined;
    const hero = feat && rng.next() < RATE_UP_SHARE ? feat : pickHero(rng, pool, rarity);
    out.heroes.push(addHero(save, hero.id, now));
    out.rarities.push(hero.rarity);
    save.summon.total += 1;
  }
  save.summon.rng = rng.state;
  return out;
}

/** Шанс получить именно этого героя за один призыв из свитка (без учёта гарантий). */
export function heroChance(h: HeroDef, id: ScrollId, faction?: Faction, now = Date.now()): number {
  const def = scrollDef(id);
  const fac = def.chooseFaction ? (faction ?? h.faction) : undefined;
  if (!def.pool(h, fac)) return 0;
  const same = HEROES.filter((x) => def.pool(x, fac) && x.rarity === h.rarity);
  const rate = def.rates[h.rarity] ?? 0;
  const feat = featuredHero(id, now);
  if (feat && same.some((x) => x.id === feat)) {
    const rest = (1 - RATE_UP_SHARE) / same.length;
    return rate * (h.id === feat ? RATE_UP_SHARE + rest : rest);
  }
  return rate / Math.max(1, same.length);
}

/** Из каких свитков выпадает герой и с каким шансом. */
export function heroSources(h: HeroDef): { id: ScrollId; chance: number }[] {
  return SCROLLS.map((s) => ({ id: s.id, chance: heroChance(h, s.id) })).filter((x) => x.chance > 0);
}
