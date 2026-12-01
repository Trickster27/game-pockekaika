import { describe, expect, it } from 'vitest';
import { CHAPTERS, CHAPTER_MECH, MECHS, REGION_MECH, REGIONS, db } from '@/content';
import { Battle, simulate } from '@/core/battle';
import type { BattleSetup, UnitSpec } from '@/core/battle';
import type { MechId } from '@/content/mechanics';
import { stageMech } from '@/game';

const hero = (id: string): UnitSpec => ({ defId: id, kind: 'hero', level: 60, stars: 6 });
const foe = (lv = 20, boss = false): UnitSpec => ({
  defId: 'wraith',
  kind: 'enemy',
  level: lv,
  ...(boss ? { boss: true } : {}),
});
const setup = (
  mech: MechId,
  enemies: UnitSpec[],
  allies = [hero('kharras'), hero('selesta')],
): BattleSetup => ({
  allies,
  waves: [enemies],
  seed: 11,
  factionBonus: false,
  duos: false,
  mech,
});

describe('законы глав', () => {
  it('у каждой главы и области свой закон с описанием', () => {
    for (const c of CHAPTERS) expect(CHAPTER_MECH[c.id], `глава ${c.id}`).toBeTruthy();
    expect(new Set(Object.values(CHAPTER_MECH)).size).toBe(CHAPTERS.length);
    for (const r of REGIONS) expect(REGION_MECH[r.id]).toBeTruthy();
    for (const m of MECHS) expect(m.name.ru && m.desc.en && m.tip.ru && m.phase.en).toBeTruthy();
    expect(stageMech({ chapter: 1, index: 1 })).toBeUndefined();
    expect(stageMech({ chapter: 2, index: 1 })).toBe('drowned');
  });

  it('Вуаль: враги входят в бой со щитом', () => {
    const b = new Battle(setup('veil', [foe(), foe()]), db);
    expect(b.enemies.every((e) => e.shield > 0)).toBe(true);
    expect(b.log.some((e) => e.t === 'mech' && e.what === 'veil')).toBe(true);
  });

  it('Утопленники встают один раз, а остальные законы срабатывают в бою', () => {
    const r = simulate(setup('drowned', [foe(), foe()]), db);
    const rises = r.log.filter((e) => e.t === 'mech' && e.what === 'rise');
    expect(rises.length).toBe(2);
    expect(r.result.winner).toBe('ally');
    const rift = simulate(setup('rift', [foe(), foe()]), db);
    expect(rift.log.filter((e) => e.t === 'mech' && e.what === 'blast').length).toBe(2);
    const storm = simulate(setup('storm', [foe(40), foe(40), foe(40)]), db);
    expect(storm.log.some((e) => e.t === 'mech' && e.what === 'storm')).toBe(true);
  });

  it('Раскалённая броня даёт шипы, Сумрак — восстановление', () => {
    const m = new Battle(setup('molten', [foe()]), db);
    expect(m.enemies[0]!.thorns).toBeGreaterThan(0.1);
    const d = new Battle(setup('dusk', [foe()]), db);
    expect(d.enemies[0]!.statuses.some((s) => s.id === 'regen')).toBe(true);
  });

  it('Стекло режет обычный урон, корни разносят урон по врагам', () => {
    const base = simulate({ ...setup('glass', [foe(60)]), mech: undefined, maxTurns: 6 }, db).result.damage!;
    const glass = simulate({ ...setup('glass', [foe(60)]), maxTurns: 6 }, db).result.damage!;
    expect(glass).not.toBe(base);
    const b = new Battle(setup('roots', [foe(60), foe(60), foe(60)]), db);
    const a = b.allies[0]!;
    const before = b.enemies.map((e) => e.hp);
    b.act(a.uid, 0, b.enemies[0]!.uid);
    const after = b.enemies.map((e) => e.hp);
    expect(after[1]! < before[1]! || after[2]! < before[2]!).toBe(true);
  });

  it('босс входит во вторую фазу на половине здоровья', () => {
    for (const mech of ['veil', 'drowned', 'molten', 'dusk', 'storm', 'rift', 'glass', 'roots'] as MechId[]) {
      const r = simulate(setup(mech, [foe(25), foe(25, true)]), db);
      expect(
        r.log.some((e) => e.t === 'mech' && e.what === 'phase'),
        mech,
      ).toBe(true);
    }
  });
});
