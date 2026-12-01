import { Rng, hashSeed } from '@/core/rng';
import type { BattleResult } from '@/core/battle';
import type { StageEnemy } from '@/content/campaign';
import type { MaterialId, SaveData } from '@/save/schema';
import { grantReward, type ShopReward } from './shop';
import { rollGearDrop } from './forge';
import type { Item } from '@/save/schema';
import { countWin } from './duos';

const MINIONS = [
  'wraith',
  'hound',
  'shade_archer',
  'gloom_knight',
  'drowned',
  'eel',
  'siren',
  'crab',
  'imp',
  'golem',
  'firedrake',
  'cultist',
];
const BOSSES = ['colossus', 'abbess', 'emberlord'];
const SCENES = ['mist', 'cathedral', 'forge'] as const;

/**
 * Уровень врагов этажа: +2,2 за этаж (50-й — 114, 100-й — 224). Башня — бесконечная проверка силы:
 * дальше сотого этажа доходят только пробуждённые отряды с хорошим снаряжением.
 */
export function towerLevel(floor: number): number {
  return 4 + Math.round(floor * 2.2);
}

export function towerScene(floor: number) {
  return SCENES[Math.floor((floor - 1) / 10) % 3]!;
}

/** Особенность десятка этажей (с 11-го): у врагов шипы, ярость, неуязвимость к контролю или больше элиты. */
export type TowerAffix = 'none' | 'thorns' | 'enrage' | 'stalwart' | 'horde';
const AFFIXES: TowerAffix[] = ['thorns', 'enrage', 'stalwart', 'horde'];

export function towerAffix(floor: number): TowerAffix {
  if (floor <= 10) return 'none';
  const block = Math.floor((floor - 1) / 10);
  return AFFIXES[(block * 7 + 3) % AFFIXES.length]!;
}

/** Состав этажа: детерминирован номером этажа. Каждый 5-й этаж — босс, каждый 10-й — страж со свитой. */
export function towerWaves(floor: number): StageEnemy[][] {
  const rng = new Rng(hashSeed(`tower:${floor}`));
  const lv = towerLevel(floor);
  const affix = towerAffix(floor);
  const waveCount = floor < 10 ? 2 : 3;
  const size = Math.min(5, 3 + Math.floor(floor / 12));
  const thorns = affix === 'thorns' ? Math.min(0.25, 0.08 + floor * 0.001) : 0;
  const enrage = affix === 'enrage' ? 0.03 : 0;
  const champBase = affix === 'horde' ? 0.1 : 0;
  const mech = (boss: boolean): Partial<StageEnemy> => ({
    ...(thorns ? { thorns } : {}),
    ...(enrage && boss ? { enrage } : {}),
    ...(affix === 'stalwart' && boss ? { ccImmune: true } : {}),
    ...(floor >= 60 && boss ? { ccImmune: true } : {}),
  });
  const waves: StageEnemy[][] = [];
  for (let w = 0; w < waveCount; w++) {
    const last = w === waveCount - 1;
    if (last && floor % 10 === 0) {
      // Страж десятка: босс и свита чемпионов.
      waves.push([
        { id: rng.pick(MINIONS), level: lv, tier: 'champion', ...mech(false) },
        { id: rng.pick(MINIONS), level: lv, tier: 'elite', ...mech(false) },
        { id: rng.pick(BOSSES), level: lv + 4, boss: true, ...mech(true) },
        { id: rng.pick(MINIONS), level: lv, tier: 'elite', ...mech(false) },
        { id: rng.pick(MINIONS), level: lv, tier: 'champion', ...mech(false) },
      ]);
    } else if (last && floor % 5 === 0) {
      waves.push([
        { id: rng.pick(MINIONS), level: lv, tier: floor >= 25 ? 'elite' : 'normal', ...mech(false) },
        { id: rng.pick(BOSSES), level: lv + 2, boss: true, ...mech(true) },
        { id: rng.pick(MINIONS), level: lv, tier: floor >= 25 ? 'elite' : 'normal', ...mech(false) },
      ]);
    } else
      waves.push(
        Array.from({ length: size }, () => {
          const r = rng.next();
          const champ = champBase + (floor >= 15 ? Math.min(0.3, 0.05 + (floor - 15) * 0.006) : 0);
          const elite = Math.min(0.6, 0.1 + floor * 0.012 + (affix === 'horde' ? 0.15 : 0));
          const tier =
            r < champ ? ('champion' as const) : r < champ + elite ? ('elite' as const) : ('normal' as const);
          return { id: rng.pick(MINIONS), level: lv, tier, ...mech(false) };
        }),
      );
  }
  return waves;
}

/** Большие рубежи башни: за первое прохождение. */
export const TOWER_MILESTONES: Record<number, ShopReward> = {
  25: { shards: 300, materials: { voidScroll: 1, soulEssence: 200 } },
  50: { shards: 600, materials: { goldScroll: 1, awakenSigil: 3, soulEssence: 400 } },
  75: { shards: 800, materials: { voidScroll: 2, awakenSigil: 4, soulEssence: 600 } },
  100: { shards: 1200, materials: { goldScroll: 2, awakenSigil: 6, soulEssence: 1000 } },
  150: { shards: 2000, materials: { goldScroll: 3, awakenSigil: 10, soulEssence: 2000 } },
};

/** Награда за этаж; каждые 10 этажей — крупный сундук, на рубежах — особый. */
export function towerReward(floor: number): ShopReward {
  const r: ShopReward = { gold: 300 + 90 * floor };
  // Каждые 5 этажей — книга навыков.
  if (floor % 5 === 0) r.materials = { skillBook: 1 + Math.floor(floor / 50) };
  if (floor % 10 === 0) {
    const tier = floor / 10;
    r.shards = 60 + 20 * tier;
    const m: Partial<Record<MaterialId, number>> = {
      scroll: 1,
      ancientScroll: 1,
      skillBook: 1 + Math.floor(tier / 5),
      starDust: 12 + 4 * tier,
      soulEssence: 20 + 8 * tier,
    };
    if (tier >= 2) m.awakenStone = 2 + tier;
    // С 30 этажа — печати пробуждения.
    if (tier >= 3) m.awakenSigil = 1 + Math.floor(tier / 4);
    if (floor % 20 === 0) m.voidScroll = 1;
    r.materials = m;
  }
  const ms = TOWER_MILESTONES[floor];
  if (ms) {
    r.shards = (r.shards ?? 0) + (ms.shards ?? 0);
    const m = { ...(r.materials ?? {}) };
    for (const [k, v] of Object.entries(ms.materials ?? {}) as [MaterialId, number][]) m[k] = (m[k] ?? 0) + v;
    r.materials = m;
  }
  return r;
}

/** Применяет результат этажа. Награда только за первое прохождение следующего этажа. */
export function applyTowerResult(
  save: SaveData,
  floor: number,
  result: BattleResult,
  now = Date.now(),
): (ShopReward & { item?: Item }) | null {
  if (result.winner !== 'ally') {
    save.stats.battlesLost += 1;
    return null;
  }
  countWin(save);
  if (floor !== save.tower.floor + 1) return null;
  save.tower.floor = floor;
  const r: ShopReward & { item?: Item } = towerReward(floor);
  grantReward(save, r, now);
  save.materials.ore += 3 + Math.floor(floor / 5);
  // Каждый 5-й этаж — предмет снаряжения, тем лучше, чем выше этаж.
  if (floor % 5 === 0) {
    const t = Math.min(1, floor / 100);
    const drop = rollGearDrop(
      save,
      {
        common: Math.max(0, 40 - 80 * t),
        rare: Math.max(5, 40 - 30 * t),
        epic: 15 + 45 * t,
        legendary: 2 + 30 * t,
      },
      1,
    );
    if (drop) r.item = drop;
  }
  return r;
}
