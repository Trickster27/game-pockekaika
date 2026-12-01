import { describe, expect, it } from 'vitest';
import { DUNGEON_LEVELS, dungeonDef, dungeonEnemyLevel, dungeonWaves } from '@/content';
import {
  RAID_DIFFICULTIES,
  RAID_MILESTONES,
  TOWER_MILESTONES,
  applyDungeonResult,
  beginRaid,
  finishRaid,
  isDungeonLevelUnlocked,
  raidUnlocked,
  towerAffix,
  towerLevel,
  towerReward,
  towerWaves,
} from '@/game';
import { createNewSave } from '@/save/schema';
import type { BattleResult } from '@/core/battle';

const NOW = 1_800_000_000_000;
const win = { winner: 'ally' } as BattleResult;

describe('подземелья: 30 уровней в три ступени', () => {
  it('героическая ступень открывается с 25 уровня игрока, кошмар — с 45', () => {
    const s = createNewSave(NOW);
    s.dungeons.crypt = 10;
    s.player.level = 20;
    expect(isDungeonLevelUnlocked(s, 'crypt', 11)).toBe(false);
    s.player.level = 25;
    expect(isDungeonLevelUnlocked(s, 'crypt', 11)).toBe(true);
    s.dungeons.crypt = 20;
    expect(isDungeonLevelUnlocked(s, 'crypt', 21)).toBe(false);
    s.player.level = 45;
    expect(isDungeonLevelUnlocked(s, 'crypt', 21)).toBe(true);
  });

  it('враги растут: 56 на 10-м, 116 на 20-м, 196 на 30-м; у босса кошмара — механики', () => {
    expect(DUNGEON_LEVELS).toBe(30);
    expect(dungeonEnemyLevel(10)).toBe(56);
    expect(dungeonEnemyLevel(20)).toBe(116);
    expect(dungeonEnemyLevel(30)).toBe(196);
    const boss = dungeonWaves(dungeonDef('crypt'), 25)
      .at(-1)!
      .find((e) => e.boss)!;
    expect(boss.ccImmune).toBe(true);
    expect(boss.thorns).toBeGreaterThan(0);
    expect(dungeonWaves(dungeonDef('crypt'), 25).at(-1)).toHaveLength(5);
  });

  it('сундук за первое прохождение рубежа и печати пробуждения в героическом хранилище', () => {
    const s = createNewSave(NOW);
    s.player.level = 50;
    s.dungeons.forgevault = 9;
    const shards = s.currencies.shards;
    const d = applyDungeonResult(s, 'forgevault', 10, win);
    expect(d.milestone).toBe(150);
    expect(s.currencies.shards).toBe(shards + 20 + 150);
    let sigils = 0;
    for (let i = 0; i < 30; i++)
      sigils += applyDungeonResult(s, 'forgevault', 15, win).materials.awakenSigil ?? 0;
    expect(sigils).toBeGreaterThan(0);
  });
});

describe('башня', () => {
  it('враги растут на 2,2 уровня за этаж; особенности десятков детерминированы', () => {
    expect(towerLevel(50)).toBe(114);
    expect(towerLevel(100)).toBe(224);
    expect(towerAffix(5)).toBe('none');
    expect(towerAffix(15)).toBe(towerAffix(19));
    const affixes = new Set(Array.from({ length: 8 }, (_, i) => towerAffix(11 + i * 10)));
    expect(affixes.size).toBe(4);
  });

  it('на каждом 10-м этаже — страж со свитой, на рубежах — особые награды', () => {
    const last = towerWaves(40).at(-1)!;
    expect(last).toHaveLength(5);
    expect(last.filter((e) => e.tier === 'champion')).toHaveLength(2);
    expect(towerReward(50).materials?.goldScroll).toBe(TOWER_MILESTONES[50]!.materials!.goldScroll);
    expect(towerReward(49).materials?.goldScroll).toBeUndefined();
  });
});

describe('рейд: сложности и очки недели', () => {
  it('сложность закрыта, пока не нанесён урон на предыдущей; очки = урон × множитель', () => {
    const s = createNewSave(NOW);
    expect(beginRaid(s, NOW, 1)).toBe('locked');
    expect(typeof beginRaid(s, NOW, 0)).toBe('object');
    const r = finishRaid(s, RAID_DIFFICULTIES[0]!.unlockNext, NOW);
    expect(r.unlocked).toBe(true);
    expect(raidUnlocked(s)).toBe(1);
    expect(typeof beginRaid(s, NOW, 1)).toBe('object');
    const r2 = finishRaid(s, 100_000, NOW);
    expect(r2.score).toBe(Math.floor(100_000 * RAID_DIFFICULTIES[1]!.mult));
    expect(s.raid.damage).toBe(RAID_DIFFICULTIES[0]!.unlockNext + r2.score);
  });

  it('вершина недели недостижима за один день даже на VI', () => {
    const top = RAID_MILESTONES.at(-1)!.damage;
    // ~440 тыс. урона за попытку на VI у полностью пробуждённых легендарных без снаряжения.
    expect(top / (440_000 * RAID_DIFFICULTIES[5]!.mult)).toBeGreaterThan(15);
  });
});
