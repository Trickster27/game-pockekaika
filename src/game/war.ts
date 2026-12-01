import { Rng, hashSeed } from '@/core/rng';
import { ZONES, zoneDef, type RegionId, type ZoneDef } from '@/content/territory';
import type { StageEnemy } from '@/content/campaign';
import type { ShopReward } from './shop';

/**
 * Война кланов за карту мира (по мотивам войн гильдий в лучших играх жанра).
 *
 * - День войны — сутки UTC. У каждого участника 2 атаки в день.
 * - Атаковать можно зону на краю карты или соседнюю с землями своего клана; свою зону — защищать.
 * - Атака — бой с гарнизоном зоны: весь нанесённый урон идёт в очки (осады у чужих зон, обороны у своих),
 *   победа даёт ещё +25%. Сервер ограничивает очки силой игрока (как у Стража Разлома).
 * - В конце дня зона уходит клану с наибольшей осадой, если та больше обороны:
 *   прочность гарнизона яруса + очки обороны владельца.
 * - Владение даёт каждому участнику клана ежедневный доход (не больше чем с 10 зон) — забирается раз в сутки.
 *
 * Те же правила на SQL — миграция 0006 (war_*); демо-режим и тесты — ClanSim.
 */
export const WAR = {
  attacksPerDay: 2,
  winBonus: 0.25,
  /** Прочность гарнизона по ярусу (очки, которые нужно перебить свободной зоне). */
  garrison: { 1: 30_000, 2: 90_000, 3: 220_000, 4: 500_000 } as Record<1 | 2 | 3 | 4, number>,
  /** Уровень гарнизона по ярусу. */
  level: { 1: 70, 2: 100, 3: 130, 4: 160 } as Record<1 | 2 | 3 | 4, number>,
  /** Доход с зоны в день на участника. */
  income: {
    1: { gold: 3_000, coins: 10 },
    2: { gold: 6_000, coins: 20, essence: 10 },
    3: { gold: 10_000, coins: 35, essence: 25 },
    4: { gold: 20_000, coins: 60, essence: 50, sigils: 1 },
  } as Record<1 | 2 | 3 | 4, { gold: number; coins: number; essence?: number; sigils?: number }>,
  maxIncomeZones: 10,
} as const;

/** Враги гарнизона по региону. */
const GARRISON: Record<RegionId, string[]> = {
  mist: ['wraith', 'hound', 'shade_archer', 'gloom_knight', 'colossus'],
  lake: ['drowned', 'eel', 'siren', 'crab', 'abbess'],
  forge: ['imp', 'golem', 'firedrake', 'cultist', 'emberlord'],
  dusk: ['dusk_wisp', 'eclipse_wolf', 'shard_golem', 'dusk_priest', 'eclipse_queen'],
  glass: ['glass_scorpion', 'star_eater', 'glass_knight', 'dune_priest', 'sun_eater'],
  sky: ['sky_sentinel', 'storm_harpy', 'sun_acolyte', 'gilded_knight', 'storm_king'],
  roots: ['root_horror', 'heart_warden', 'devourer_spawn', 'star_eater', 'devourer_avatar'],
};

/** Гарнизон зоны: свой на каждый день, с боссом региона на ярусах 3–4. */
export function garrisonWaves(zoneId: string, day: number): StageEnemy[][] {
  const z = zoneDef(zoneId)!;
  const rng = new Rng(hashSeed(`war:${zoneId}:${day}`));
  const pool = GARRISON[z.region];
  const minions = pool.slice(0, 4);
  const lv = WAR.level[z.tier];
  const wave = (k: number): StageEnemy[] =>
    Array.from({ length: 5 }, (_, i) => ({
      id: rng.pick(minions),
      level: lv,
      tier: i === 0 && z.tier >= 2 ? 'champion' : i < 1 + z.tier + k ? 'elite' : 'normal',
    }));
  const last: StageEnemy[] =
    z.tier >= 3
      ? [
          { id: rng.pick(minions), level: lv, tier: 'champion' },
          { id: pool[4]!, level: lv + 4, boss: true, ccImmune: true },
          { id: rng.pick(minions), level: lv, tier: 'champion' },
        ]
      : wave(1);
  return [wave(0), last];
}

export interface WarZoneState {
  zone: string;
  owner: string | null;
}

/** Можно ли клану атаковать зону: край карты, своя зона (защита) или соседняя со своими. */
export function canAttackZone(
  zoneId: string,
  clanId: string,
  owners: Record<string, string | null>,
): boolean {
  const z = zoneDef(zoneId);
  if (!z) return false;
  if (z.tier === 1 || owners[zoneId] === clanId) return true;
  return z.near.some((n) => owners[n] === clanId);
}

/** Очки за бой: урон (с ограничением сервера) и бонус за победу. */
export function warPoints(damage: number, win: boolean, cap: number): number {
  return Math.floor(Math.min(Math.max(0, damage), cap) * (win ? 1 + WAR.winBonus : 1));
}

export interface DayPoints {
  zone: string;
  clan: string;
  atk: number;
  def: number;
}

/** Итог дня: новые владельцы зон. */
export function resolveWarDay(
  owners: Record<string, string | null>,
  points: DayPoints[],
): Record<string, string | null> {
  const next = { ...owners };
  for (const z of ZONES) {
    const rows = points.filter((p) => p.zone === z.id);
    if (!rows.length) continue;
    const owner = owners[z.id] ?? null;
    const defense =
      WAR.garrison[z.tier] + rows.filter((p) => p.clan === owner).reduce((a, p) => a + p.def, 0);
    const attackers = rows.filter((p) => p.clan !== owner && p.atk > 0);
    if (!attackers.length) continue;
    // При равенстве — тот, кто раньше в списке (на сервере: по id клана).
    const best = attackers.reduce((a, b) => (b.atk > a.atk ? b : a));
    if (best.atk > defense) next[z.id] = best.clan;
  }
  return next;
}

/** Доход участника клана за день по его зонам (не больше чем с 10 самых ценных). */
export function warIncome(zones: ZoneDef[]): ShopReward & { coins: number } {
  const top = [...zones].sort((a, b) => b.tier - a.tier).slice(0, WAR.maxIncomeZones);
  let gold = 0,
    coins = 0,
    essence = 0,
    sigils = 0;
  for (const z of top) {
    const y = WAR.income[z.tier];
    gold += y.gold;
    coins += y.coins;
    essence += y.essence ?? 0;
    sigils += y.sigils ?? 0;
  }
  return {
    gold,
    coins,
    ...(essence || sigils
      ? {
          materials: {
            ...(essence ? { soulEssence: essence } : {}),
            ...(sigils ? { awakenSigil: sigils } : {}),
          },
        }
      : {}),
  };
}
