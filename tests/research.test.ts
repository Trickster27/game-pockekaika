import { describe, expect, it } from 'vitest';
import { RESEARCH, researchCost } from '@/content';
import {
  countWin,
  energyRegenMs,
  idleRates,
  relicCost,
  researchOpen,
  rushResearch,
  settleResearch,
  startResearch,
  teamSpecs,
} from '@/game';
import { createNewSave, SAVE_VERSION } from '@/save/schema';
import { migrate } from '@/save/migrations';

const NOW = 1_800_000_000_000;
const rich = () => {
  const s = createNewSave(NOW);
  s.camp.level = 10;
  s.currencies.gold = 1e9;
  s.currencies.shards = 1e5;
  s.materials.xpTome = 1e4;
  s.materials.ore = 1e4;
  s.materials.starDust = 1e4;
  return s;
};

describe('Архив Хранителей', () => {
  it('15 исследований, цены и время растут по уровням', () => {
    expect(RESEARCH).toHaveLength(15);
    for (const d of RESEARCH) {
      const a = researchCost(d, 1),
        b = researchCost(d, 5);
      expect(b.gold).toBeGreaterThan(a.gold);
      expect(b.hours).toBeGreaterThan(a.hours);
    }
  });

  it('одно исследование за раз; уровень приходит по времени; ускорение за осколки', () => {
    const s = rich();
    expect(startResearch(s, 'idleGold', NOW)).toBe(true);
    expect(startResearch(s, 'atk', NOW)).toBe('busy');
    expect(settleResearch(s, NOW + 1000)).toBeNull();
    expect(settleResearch(s, NOW + 3_600_000)).toBe('idleGold');
    expect(s.research.levels.idleGold).toBe(1);
    expect(startResearch(s, 'idleGold', NOW)).toBe(true);
    const shards = s.currencies.shards;
    expect(rushResearch(s, NOW)).toBe(true);
    expect(s.currencies.shards).toBeLessThan(shards);
    expect(s.research.levels.idleGold).toBe(2);
  });

  it('следующий узел ветви — после 2-го уровня предыдущего; дальние — по уровню лагеря', () => {
    const s = rich();
    expect(researchOpen(s, 'idleXp')).toBe('locked');
    s.research.levels.idleGold = 2;
    expect(researchOpen(s, 'idleXp')).toBe(true);
    s.camp.level = 1;
    expect(researchOpen(s, 'idleXp')).toBe('camp');
  });

  it('бонусы работают: добыча, энергия, сила отряда, огранка, узы', () => {
    const s = rich();
    const g0 = idleRates(s).gold;
    const e0 = energyRegenMs(s);
    const c0 = relicCost(s, 2).gold;
    const atk0 = teamSpecs(s)[0]!.bonusPct?.atk ?? 0;
    s.research.levels = { idleGold: 5, energy: 5, atk: 5, crit: 3, relicCost: 5, duoGrowth: 5 };
    expect(idleRates(s).gold).toBeCloseTo(g0 * 1.25);
    expect(energyRegenMs(s)).toBeLessThan(e0);
    expect(relicCost(s, 2).gold).toBeLessThan(c0);
    expect(teamSpecs(s)[0]!.bonusPct?.atk).toBeCloseTo(atk0 + 0.1);
    expect(teamSpecs(s)[0]!.bonus?.critRate).toBeGreaterThan(0.02);
    countWin(s);
    expect(s.stats.battlesWon).toBe(1);
  });

  it('сейв v24', () => {
    const old = createNewSave(NOW) as unknown as Record<string, unknown>;
    old.version = 23;
    delete old.research;
    const m = migrate(old);
    expect(m.version).toBe(SAVE_VERSION);
    expect(m.research).toEqual({ levels: {}, active: null });
  });
});
