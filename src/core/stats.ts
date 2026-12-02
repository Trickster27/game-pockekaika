import type { HeroRarity, Role, Stats } from './types';

/** Базовые характеристики роли на 1 уровне, 1 звезде, редкость «обычный». */
export const ROLE_BASE: Record<Role, Stats> = {
  attacker: { hp: 1100, atk: 125, def: 70, spd: 100, critRate: 0.15, critDmg: 0.5, acc: 10, res: 10 },
  defender: { hp: 1550, atk: 85, def: 125, spd: 94, critRate: 0.1, critDmg: 0.5, acc: 10, res: 25 },
  support: { hp: 1250, atk: 98, def: 92, spd: 108, critRate: 0.12, critDmg: 0.5, acc: 30, res: 15 },
  healer: { hp: 1300, atk: 92, def: 92, spd: 104, critRate: 0.1, critDmg: 0.5, acc: 15, res: 20 },
};

/**
 * Редкость — главный множитель силы: каждая следующая примерно в 1,3 раза сильнее прошлой
 * при тех же уровне и звёздах. Вместе с потолком звёзд (у обычных — 4★, у редких — 5★)
 * и тремя ступенями пробуждения (только с эпических) разрыв на 60 уровне — в разы.
 */
export const RARITY_MULT: Record<HeroRarity, { core: number; spd: number; accRes: number }> = {
  common: { core: 0.85, spd: 0, accRes: 0 },
  rare: { core: 1.12, spd: 3, accRes: 10 },
  epic: { core: 1.45, spd: 6, accRes: 20 },
  legendary: { core: 1.9, spd: 9, accRes: 30 },
  mythic: { core: 2.45, spd: 12, accRes: 40 },
};
/**
 * Сюжетные герои (pool 'story': искупленные боссы с троп Зари) — своя ступень силы: выше эпических,
 * но ниже легендарных из свитков, и без пробуждения. Иначе пройденные главы давали бы то же,
 * что удача или покупка в призыве.
 */
export const STORY_MULT = { core: 1.55, spd: 7, accRes: 25 };
export function isStoryHero(def: { pool?: string }): boolean {
  return def.pool === 'story';
}
/** Враги считаются без поправки редкости. */
const ENEMY_MULT = { core: 1, spd: 0, accRes: 0 };

export const MAX_STARS = 6;
export const MAX_LEVEL_BY_STARS = [0, 10, 20, 30, 40, 50, 60] as const;
/** Сколько звёзд может набрать герой своей редкости. */
export const MAX_STARS_BY_RARITY: Record<HeroRarity, number> = {
  common: 4,
  rare: 5,
  epic: 6,
  legendary: 6,
  mythic: 6,
};
/** Пробуждение доступно с эпических. */
export const AWAKEN_MIN_RARITY: HeroRarity[] = ['epic', 'legendary', 'mythic'];
export const MAX_AWAKEN = 3;
/** Множитель здоровья/атаки/защиты и прибавка скорости по ступени пробуждения (0 — нет). */
export const AWAKEN_STAT = [
  { k: 1, spd: 0 },
  { k: 1.2, spd: 4 },
  { k: 1.38, spd: 8 },
  { k: 1.65, spd: 14 },
] as const;

export function maxStarsOf(rarity: HeroRarity): number {
  return MAX_STARS_BY_RARITY[rarity];
}

export function maxLevel(stars: number): number {
  return MAX_LEVEL_BY_STARS[Math.max(1, Math.min(MAX_STARS, stars))] ?? 60;
}

/** Потолок уровня героя: по звёздам, но не выше потолка звёзд его редкости. */
export function heroLevelCap(rarity: HeroRarity, stars: number): number {
  return maxLevel(Math.min(stars, maxStarsOf(rarity)));
}

/** Базовые характеристики с учётом роли, редкости (null — враг) и личного модификатора. */
export function baseStats(
  role: Role,
  rarity: HeroRarity | null,
  mod: Partial<Stats> = {},
  story = false,
): Stats {
  const b = ROLE_BASE[role];
  const r = story ? STORY_MULT : rarity ? RARITY_MULT[rarity] : ENEMY_MULT;
  const pct = (k: 'hp' | 'atk' | 'def') => Math.round(b[k] * r.core * (1 + (mod[k] ?? 0)));
  return {
    hp: pct('hp'),
    atk: pct('atk'),
    def: pct('def'),
    spd: b.spd + r.spd + (mod.spd ?? 0),
    critRate: b.critRate + (mod.critRate ?? 0),
    critDmg: b.critDmg + (mod.critDmg ?? 0),
    acc: b.acc + r.accRes + (mod.acc ?? 0),
    res: b.res + r.accRes + (mod.res ?? 0),
  };
}

/**
 * Рост характеристик:
 * - уровень: +7% к HP/атаке/защите за каждый уровень после первого;
 * - звёзды: +12% за каждую звезду после первой;
 * - пробуждение I/II/III: ×1,2 / ×1,38 / ×1,65 и +4/+8/+14 скорости;
 * - узы (копии того же героя): +4% за ступень.
 */
export function statsAt(
  base: Stats,
  level: number,
  stars = 1,
  awaken: number | boolean = 0,
  bond = 0,
): Stats {
  const lv = 1 + 0.07 * (Math.max(1, level) - 1);
  const st = 1 + 0.12 * (Math.max(1, stars) - 1);
  const a = AWAKEN_STAT[Math.max(0, Math.min(MAX_AWAKEN, Number(awaken)))]!;
  const bd = 1 + 0.04 * Math.max(0, Math.min(5, bond));
  const k = lv * st * a.k * bd;
  return {
    hp: Math.round(base.hp * k),
    atk: Math.round(base.atk * k),
    def: Math.round(base.def * k),
    spd: base.spd + (stars - 1) * 1 + a.spd + (bond >= 5 ? 4 : 0),
    critRate: base.critRate + (bond >= 3 ? 0.04 : 0),
    critDmg: base.critDmg + (bond >= 5 ? 0.15 : 0),
    acc: base.acc + (stars - 1) * 3,
    res: base.res + (stars - 1) * 3,
  };
}

/** Суммарная «сила» для отображения и подбора соперников. */
export function power(s: Stats): number {
  return Math.round(
    s.hp * 0.08 +
      s.atk * 1.6 +
      s.def * 1.2 +
      s.spd * 4 +
      s.critRate * 300 +
      s.critDmg * 150 +
      s.acc * 0.8 +
      s.res * 0.8,
  );
}
