import { Rng } from '@/core/rng';
import type { BattleResult } from '@/core/battle';
import type { Rarity } from '@/core/types';
import {
  DUNGEON_TIERS,
  dungeonDef,
  dungeonMilestone,
  dungeonTier,
  gearRarityWeights,
  type DungeonId,
} from '@/content/dungeons';
import type { SetId } from '@/content/gear';
import type { Item, MaterialId, SaveData } from '@/save/schema';
import { generateItem, INVENTORY_LIMIT } from './gear';
import { addPlayerXp } from './progression';
import { countWin } from './duos';

/** Уровень игрока, с которого открывается ступень этого уровня подземелья. */
export function dungeonLevelNeed(level: number): number {
  return DUNGEON_TIERS.find((t) => level >= t.from && level <= t.to)?.playerLevel ?? 1;
}

export function isDungeonLevelUnlocked(save: SaveData, id: DungeonId, level: number): boolean {
  return level <= (save.dungeons[id] ?? 0) + 1 && save.player.level >= dungeonLevelNeed(level);
}

export interface DungeonDrop {
  items: Item[];
  materials: Partial<Record<MaterialId, number>>;
  gold: number;
  firstClear: boolean;
  /** Осколки сундука за рубеж (10/20/30). */
  milestone?: number;
}

/** Награда за победу в подземелье. Выпадение детерминировано RNG в сейве. */
export function applyDungeonResult(
  save: SaveData,
  id: DungeonId,
  level: number,
  result: BattleResult,
): DungeonDrop {
  const drop: DungeonDrop = { items: [], materials: {}, gold: 0, firstClear: false };
  if (result.winner !== 'ally') {
    save.stats.battlesLost += 1;
    return drop;
  }
  countWin(save);
  const d = dungeonDef(id);
  const rng = Rng.fromState(save.gearRng);
  drop.gold = Math.round((400 + 220 * level) * (level > 20 ? 1.8 : level > 10 ? 1.35 : 1));
  save.currencies.gold += drop.gold;
  if (d.gearSets) {
    const w = gearRarityWeights(level);
    const count = Math.min(
      3,
      1 + (rng.chance(Math.min(0.9, 0.25 + level * 0.03)) ? 1 : 0) + (level > 20 && rng.chance(0.35) ? 1 : 0),
    );
    for (let i = 0; i < count && save.items.length < INVENTORY_LIMIT; i++) {
      const rarity = rng.weighted(
        (Object.entries(w) as [Rarity, number][]).map(([item, weight]) => ({ item, weight })),
      );
      const item = generateItem(save, rng, { set: rng.pick(d.gearSets) as SetId, rarity });
      save.items.push(item);
      drop.items.push(item);
    }
  }
  const hard = dungeonTier(level) !== 'normal';
  const mats = { ...(d.materials ?? {}), ...(hard ? (d.hardMaterials ?? {}) : {}) };
  for (const [m, range] of Object.entries(mats) as [MaterialId, [number, number]][]) {
    // Обычные материалы растут с уровнем; особые (печати, эссенция) — мягче.
    const special = !!d.hardMaterials?.[m];
    const scale = special ? 1 + (level - 11) * 0.06 : 1 + (level - 1) * 0.12;
    const n = Math.round((range[0] + (range[1] - range[0]) * rng.next()) * scale);
    if (n > 0) {
      save.materials[m] += n;
      drop.materials[m] = (drop.materials[m] ?? 0) + n;
    }
  }
  save.gearRng = rng.state;
  const prev = save.dungeons[id] ?? 0;
  if (level > prev) {
    save.dungeons[id] = level;
    drop.firstClear = true;
    save.currencies.shards += 20;
    // Рубежи 10/20/30 — сундук за первое прохождение.
    const ms = dungeonMilestone(level);
    if (ms) {
      save.currencies.shards += ms.shards;
      for (const [m, n] of Object.entries(ms.materials) as [MaterialId, number][]) {
        save.materials[m] += n;
        drop.materials[m] = (drop.materials[m] ?? 0) + n;
      }
      drop.milestone = ms.shards;
    }
  }
  addPlayerXp(save, 10 + level * 4);
  return drop;
}
