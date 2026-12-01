import { Rng, hashSeed } from '@/core/rng';
import { ELEMENTS, FACTIONS, type Element, type Faction } from '@/core/types';
import type { BattleSetup, UnitSpec } from '@/core/battle/types';
import { heroDef } from '@/content';
import type { SaveData } from '@/save/schema';
import { teamHeroes, teamSpecs } from './battleSetup';
import { grantReward, periodKey, type ShopReward } from './shop';

/**
 * Еженедельный рейд: Пожиратель звёзд. Одиночный босс с бездонным здоровьем —
 * считается только нанесённый урон (как «стенд урона» в гачах).
 *
 * Неделя (с понедельника, UTC) задаёт три правила:
 *  - стихию босса (подбирайте героев с преимуществом);
 *  - благословлённую фракцию: её герои получают +25% атаки;
 *  - мутацию босса (ярость, панцирь, стремительность или голод).
 * Попыток 3 в день (не копятся) + одна покупная за осколки. Бой длится 25 ходов босса.
 *
 * Сложности I–VI (как у кланового босса в лучших играх жанра): у каждой свой уровень босса и
 * множитель очков. Следующая открывается уроном за одну попытку на предыдущей — навсегда.
 * Очки недели = урон × множитель; 14 ступеней наград.
 * Баланс по симуляции (без снаряжения): легендарные 6★ без пробуждения — ~350 тыс. на II;
 * пробуждённые до III — ~1 млн на I и ~440 тыс. на VI (≈4 млн очков). Вершина недели (80 млн очков) —
 * это 21 попытка на VI полностью пробуждённым отрядом со снаряжением.
 */

export const RAID_BOSS_ID = 'star_devourer';

export interface RaidDifficulty {
  /** Уровень босса. */
  level: number;
  /** Множитель очков недели. */
  mult: number;
  /** Урон за одну попытку на этой сложности, открывающий следующую. */
  unlockNext: number;
  /** Ярость ×. */
  rage: number;
}
export const RAID_DIFFICULTIES: RaidDifficulty[] = [
  { level: 30, mult: 1, unlockNext: 100_000, rage: 1 },
  { level: 60, mult: 1.6, unlockNext: 200_000, rage: 1 },
  { level: 100, mult: 2.6, unlockNext: 320_000, rage: 1 },
  { level: 150, mult: 4, unlockNext: 450_000, rage: 1.15 },
  { level: 210, mult: 6, unlockNext: 520_000, rage: 1.3 },
  { level: 280, mult: 9, unlockNext: Infinity, rage: 1.5 },
];
export const RAID = {
  attemptsPerDay: 3,
  extraCost: 60,
  bossTurns: 25,
  hp: 1_000_000_000,
  enrage: 0.03,
  blessing: 0.25,
} as const;

export interface RaidMutation {
  id: 'fury' | 'carapace' | 'haste' | 'hunger';
  name: string;
  desc: string;
}
export const RAID_MUTATIONS: RaidMutation[] = [
  { id: 'fury', name: 'Ярость', desc: 'Атака босса +25%.' },
  { id: 'carapace', name: 'Панцирь', desc: 'Защита босса +40%.' },
  { id: 'haste', name: 'Стремительность', desc: 'Скорость босса +15%.' },
  { id: 'hunger', name: 'Голод', desc: 'Ярость растёт вдвое быстрее: +6% атаки за ход.' },
];

/** Ступени недельных очков (урон × множитель сложности). */
export const RAID_MILESTONES: { damage: number; reward: ShopReward }[] = [
  { damage: 150_000, reward: { gold: 20_000, materials: { ore: 30 } } },
  { damage: 400_000, reward: { shards: 40, materials: { xpTome: 6 } } },
  { damage: 800_000, reward: { gold: 50_000, materials: { skillBook: 1 } } },
  { damage: 1_500_000, reward: { shards: 80, materials: { starDust: 30 } } },
  { damage: 2_500_000, reward: { materials: { ancientScroll: 1, soulEssence: 60 } } },
  { damage: 4_000_000, reward: { shards: 120, materials: { awakenStone: 3 } } },
  { damage: 6_000_000, reward: { gold: 120_000, materials: { skillBook: 2, soulEssence: 100 } } },
  { damage: 9_000_000, reward: { shards: 160, materials: { awakenSigil: 1, starDust: 60 } } },
  { damage: 13_000_000, reward: { materials: { voidScroll: 1, soulEssence: 150 } } },
  { damage: 18_000_000, reward: { shards: 220, materials: { awakenStone: 6, awakenSigil: 1 } } },
  { damage: 26_000_000, reward: { gold: 250_000, materials: { skillBook: 3, soulEssence: 250 } } },
  { damage: 38_000_000, reward: { shards: 300, materials: { awakenSigil: 2, ancientScroll: 2 } } },
  { damage: 55_000_000, reward: { materials: { goldScroll: 1, soulEssence: 400 } } },
  { damage: 80_000_000, reward: { shards: 500, materials: { goldScroll: 1, awakenSigil: 3 } } },
];

export interface RaidState {
  week: string;
  damage: number;
  best: number;
  claimed: number[];
  day: string;
  used: number;
  extra: number;
  /** Сколько сложностей открыто (0 — только I). Не сбрасывается. */
  unlocked?: number;
  /** Сложность идущей попытки. */
  diff?: number;
}

export function emptyRaid(): RaidState {
  return { week: '', damage: 0, best: 0, claimed: [], day: '', used: 0, extra: 0, unlocked: 0 };
}

export function raidUnlocked(save: SaveData): number {
  return Math.max(0, Math.min(RAID_DIFFICULTIES.length - 1, save.raid.unlocked ?? 0));
}

export interface RaidWeek {
  week: string;
  element: Element;
  blessed: Faction;
  mutation: RaidMutation;
  endsAt: number;
}

export function raidWeek(now: number): RaidWeek {
  const week = periodKey('week', now);
  const n = Number(week.slice(1));
  const rng = new Rng(hashSeed(`raid:${week}`));
  return {
    week,
    // Стихия идёт по кругу, чтобы за 6 недель были все; остальное — случайно.
    element: ELEMENTS[n % ELEMENTS.length]!,
    blessed: rng.pick(FACTIONS),
    mutation: rng.pick(RAID_MUTATIONS),
    endsAt: ((n + 1) * 7 - 3) * 86_400_000,
  };
}

export function rollRaid(save: SaveData, now = Date.now()) {
  const r = save.raid;
  const week = periodKey('week', now);
  if (r.week !== week) Object.assign(r, { week, damage: 0, best: 0, claimed: [] });
  const day = periodKey('day', now);
  if (r.day !== day) Object.assign(r, { day, used: 0, extra: 0 });
}

export function raidAttemptsLeft(save: SaveData, now: number): number {
  const day = periodKey('day', now);
  if (save.raid.day !== day) return RAID.attemptsPerDay;
  return Math.max(0, RAID.attemptsPerDay + save.raid.extra - save.raid.used);
}

export function canBuyRaidAttempt(save: SaveData, now: number): boolean {
  return (
    (save.raid.day !== periodKey('day', now) || save.raid.extra < 1) && raidAttemptsLeft(save, now) === 0
  );
}

export function buyRaidAttempt(save: SaveData, now = Date.now()): true | 'noShards' | 'limit' {
  rollRaid(save, now);
  if (!canBuyRaidAttempt(save, now)) return 'limit';
  if (save.currencies.shards < RAID.extraCost) return 'noShards';
  save.currencies.shards -= RAID.extraCost;
  save.raid.extra += 1;
  return true;
}

/** Уровень босса выбранной сложности. */
export function raidBossLevel(diff: number): number {
  return RAID_DIFFICULTIES[Math.max(0, Math.min(RAID_DIFFICULTIES.length - 1, diff))]!.level;
}

export function raidBossSpec(diff: number, now: number): UnitSpec {
  const w = raidWeek(now);
  const m = w.mutation.id;
  const d = RAID_DIFFICULTIES[Math.max(0, Math.min(RAID_DIFFICULTIES.length - 1, diff))]!;
  return {
    defId: RAID_BOSS_ID,
    kind: 'enemy',
    level: d.level,
    boss: true,
    hpMax: RAID.hp,
    hpNow: RAID.hp,
    element: w.element,
    ccImmune: true,
    enrage: (m === 'hunger' ? RAID.enrage * 2 : RAID.enrage) * d.rage,
    bonusPct:
      m === 'fury' ? { atk: 0.25 } : m === 'carapace' ? { def: 0.4 } : m === 'haste' ? { spd: 0.15 } : {},
  };
}

/** Состав на рейд: герои благословлённой фракции получают +25% атаки. */
export function raidSetup(
  save: SaveData,
  now: number,
  seed: number,
  diff = save.raid.diff ?? 0,
): BattleSetup {
  const w = raidWeek(now);
  const team = teamHeroes(save);
  const allies = teamSpecs(save).map((s, i) => {
    if (heroDef(team[i]!.heroId).faction === w.blessed)
      s.bonusPct = { ...s.bonusPct, atk: (s.bonusPct?.atk ?? 0) + RAID.blessing };
    return s;
  });
  return { allies, waves: [[raidBossSpec(diff, now)]], seed, bossTurns: RAID.bossTurns };
}

/** Начать попытку: списывает её сразу (сдача боя попытку не возвращает). */
export function beginRaid(
  save: SaveData,
  now = Date.now(),
  diff = 0,
): { seed: number } | 'noAttempts' | 'noTeam' | 'locked' {
  rollRaid(save, now);
  if (teamHeroes(save).length === 0) return 'noTeam';
  if (diff > raidUnlocked(save) || diff < 0) return 'locked';
  if (raidAttemptsLeft(save, now) <= 0) return 'noAttempts';
  save.raid.used += 1;
  save.raid.diff = diff;
  return { seed: hashSeed(`${save.saveId}:raid:${save.raid.day}:${save.raid.used}`) };
}

export function attemptReward(score: number): ShopReward {
  return {
    gold: Math.round(Math.min(60_000, 3_000 + score * 0.02) / 100) * 100,
    materials: { ore: Math.min(60, 5 + Math.floor(score / 50_000)) },
  };
}

/** Записать результат попытки. */
export function finishRaid(
  save: SaveData,
  damage: number,
  now = Date.now(),
): { reward: ShopReward; newBest: boolean; score: number; unlocked: boolean } {
  rollRaid(save, now);
  const dmg = Math.max(0, Math.floor(damage));
  const diff = Math.max(0, Math.min(RAID_DIFFICULTIES.length - 1, save.raid.diff ?? 0));
  const d = RAID_DIFFICULTIES[diff]!;
  const score = Math.floor(dmg * d.mult);
  save.raid.damage += score;
  // Сильная попытка открывает следующую сложность навсегда.
  let unlocked = false;
  if (dmg >= d.unlockNext && raidUnlocked(save) === diff && diff < RAID_DIFFICULTIES.length - 1) {
    save.raid.unlocked = diff + 1;
    unlocked = true;
  }
  const newBest = dmg > save.raid.best;
  if (newBest) save.raid.best = dmg;
  save.stats.raidBest = Math.max(save.stats.raidBest ?? 0, dmg);
  const reward = attemptReward(score);
  grantReward(save, reward, now);
  return { reward, newBest, score, unlocked };
}

export function raidClaimable(save: SaveData, now: number): number {
  if (save.raid.week !== periodKey('week', now)) return 0;
  return RAID_MILESTONES.filter((m, i) => save.raid.damage >= m.damage && !save.raid.claimed.includes(i))
    .length;
}

export function claimRaidMilestone(save: SaveData, i: number, now = Date.now()): ShopReward | null {
  rollRaid(save, now);
  const m = RAID_MILESTONES[i];
  if (!m || save.raid.damage < m.damage || save.raid.claimed.includes(i)) return null;
  save.raid.claimed.push(i);
  grantReward(save, m.reward, now);
  return m.reward;
}
