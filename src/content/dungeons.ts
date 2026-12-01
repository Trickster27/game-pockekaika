import type { Rarity } from '@/core/types';
import type { MaterialId } from '@/save/schema';
import type { SetId } from './gear';
import type { StageEnemy } from './campaign';

export type DungeonId = 'crypt' | 'starcave' | 'forgevault' | 'skyspire';

/** Ступени сложности: обычная, героическая и кошмар — по 10 уровней. */
export type DungeonTier = 'normal' | 'heroic' | 'nightmare';
export const DUNGEON_TIERS: { id: DungeonTier; from: number; to: number; playerLevel: number }[] = [
  { id: 'normal', from: 1, to: 10, playerLevel: 1 },
  { id: 'heroic', from: 11, to: 20, playerLevel: 25 },
  { id: 'nightmare', from: 21, to: 30, playerLevel: 45 },
];

/** Механики босса по ступени. */
export interface BossMechanics {
  ccImmune?: boolean;
  /** +атаки за каждый ход босса. */
  enrage?: number;
  thorns?: number;
}

export interface DungeonDef {
  id: DungeonId;
  name: string;
  desc: string;
  scene: 'mist' | 'cathedral' | 'forge' | 'sky';
  minions: [string, string];
  boss: string;
  /** Что падает: снаряжение каких сетов или какие материалы. */
  gearSets?: SetId[];
  materials?: Partial<Record<MaterialId, [number, number]>>;
  /** Материалы, которые появляются только с героической ступени. */
  hardMaterials?: Partial<Record<MaterialId, [number, number]>>;
  mechanics: Record<DungeonTier, BossMechanics>;
}

export const DUNGEON_LEVELS = 30;

export const DUNGEONS: DungeonDef[] = [
  {
    id: 'crypt',
    name: 'Склеп снаряжения',
    desc: 'Затопленный склеп рыцарей. Здесь находят оружие и доспехи всех сетов.',
    scene: 'cathedral',
    minions: ['drowned', 'eel'],
    boss: 'abbess',
    gearSets: ['fury', 'bulwark', 'life', 'swift', 'precision', 'warding'],
    hardMaterials: { soulEssence: [10, 25] },
    mechanics: {
      normal: {},
      heroic: { ccImmune: true },
      nightmare: { ccImmune: true, thorns: 0.15, enrage: 0.03 },
    },
  },
  {
    id: 'starcave',
    name: 'Звёздная пещера',
    desc: 'Сюда падают крупицы расколотого солнца. Звёздная пыль и тома опыта.',
    scene: 'mist',
    minions: ['wraith', 'hound'],
    boss: 'colossus',
    materials: { starDust: [6, 14], xpTome: [1, 3] },
    hardMaterials: { soulEssence: [15, 30] },
    mechanics: { normal: {}, heroic: { enrage: 0.04 }, nightmare: { ccImmune: true, enrage: 0.05 } },
  },
  {
    id: 'forgevault',
    name: 'Хранилище горнила',
    desc: 'Сокровищница демонов. Камни пробуждения и редкие свитки призыва.',
    scene: 'forge',
    minions: ['imp', 'golem'],
    boss: 'emberlord',
    materials: { awakenStone: [1, 3], scroll: [0, 1] },
    hardMaterials: { awakenSigil: [0, 1] },
    mechanics: { normal: {}, heroic: { thorns: 0.12 }, nightmare: { thorns: 0.2, enrage: 0.04 } },
  },
  {
    id: 'skyspire',
    name: 'Небесный шпиль',
    desc: 'Сокровищница Короля Бурь над облаками. Только здесь — сеты Жестокость, Титан и Буря.',
    scene: 'sky',
    minions: ['storm_harpy', 'sky_sentinel'],
    boss: 'storm_king',
    gearSets: ['cruelty', 'titan', 'tempest'],
    hardMaterials: { soulEssence: [15, 30] },
    mechanics: {
      normal: {},
      heroic: { ccImmune: true, enrage: 0.03 },
      nightmare: { ccImmune: true, enrage: 0.05, thorns: 0.12 },
    },
  },
];

export function dungeonDef(id: DungeonId): DungeonDef {
  return DUNGEONS.find((d) => d.id === id)!;
}

export function dungeonTier(level: number): DungeonTier {
  return level > 20 ? 'nightmare' : level > 10 ? 'heroic' : 'normal';
}

/**
 * Уровень врагов: обычная ступень 11→56, героическая 62→116, кошмар 124→196.
 * Кошмар рассчитан на пробуждённых легендарных героев с хорошим снаряжением.
 */
export function dungeonEnemyLevel(level: number): number {
  if (level <= 10) return 6 + level * 5;
  if (level <= 20) return 56 + (level - 10) * 6;
  return 116 + (level - 20) * 8;
}

export function dungeonEnergy(level: number): number {
  return 8 + Math.floor(level / 2) * 2;
}

/**
 * Волны уровня подземелья: две волны прислужников и босс со свитой.
 * Героическая ступень — элита в каждой волне и механики босса; кошмар — чемпионы и полная свита.
 */
export function dungeonWaves(d: DungeonDef, level: number): StageEnemy[][] {
  const lv = dungeonEnemyLevel(level);
  const tier = dungeonTier(level);
  const n = level < 4 ? 3 : level <= 10 ? 4 : 5;
  const minionTier = (k: number, i: number): StageEnemy['tier'] => {
    if (tier === 'nightmare') return i === 0 ? 'champion' : i < 3 ? 'elite' : 'normal';
    if (tier === 'heroic') return i < 2 ? 'elite' : 'normal';
    return k === 1 && i === 0 ? 'elite' : 'normal';
  };
  const wave = (k: number): StageEnemy[] =>
    Array.from({ length: n }, (_, i) => ({ id: d.minions[(i + k) % 2]!, level: lv, tier: minionTier(k, i) }));
  const guard: StageEnemy['tier'] = tier === 'nightmare' ? 'champion' : level >= 5 ? 'elite' : 'normal';
  const m = d.mechanics[tier];
  const boss: StageEnemy = { id: d.boss, level: lv + 2, boss: true, ...m };
  return [
    wave(0),
    wave(1),
    tier === 'normal'
      ? [{ id: d.minions[0], level: lv, tier: guard }, boss, { id: d.minions[1], level: lv, tier: guard }]
      : [
          { id: d.minions[0], level: lv, tier: guard },
          { id: d.minions[1], level: lv, tier: 'elite' },
          boss,
          { id: d.minions[0], level: lv, tier: 'elite' },
          { id: d.minions[1], level: lv, tier: guard },
        ],
  ];
}

/** Шансы редкости снаряжения по уровню подземелья (1..30). */
export function gearRarityWeights(level: number): Record<Rarity, number> {
  if (level <= 10) {
    const t = (level - 1) / 9;
    return {
      common: Math.max(0, 70 - 70 * t),
      rare: 25 + 5 * t,
      epic: 5 + 25 * t,
      legendary: 4 * t * t + 0.3,
    };
  }
  if (level <= 20) {
    const t = (level - 11) / 9;
    return { common: 0, rare: 40 - 25 * t, epic: 52 + 13 * t, legendary: 8 + 12 * t };
  }
  const t = (level - 21) / 9;
  return { common: 0, rare: 0, epic: 70 - 25 * t, legendary: 30 + 25 * t };
}

/** Сундук за первое прохождение 10, 20 и 30 уровня. */
export function dungeonMilestone(
  level: number,
): { shards: number; materials: Partial<Record<MaterialId, number>> } | null {
  if (level === 10) return { shards: 150, materials: { ancientScroll: 1, soulEssence: 100 } };
  if (level === 20) return { shards: 300, materials: { voidScroll: 1, awakenSigil: 2, soulEssence: 250 } };
  if (level === 30) return { shards: 600, materials: { goldScroll: 1, awakenSigil: 4, soulEssence: 500 } };
  return null;
}
