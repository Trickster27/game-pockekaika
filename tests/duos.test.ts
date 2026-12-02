import { describe, expect, it } from 'vitest';
import { DUOS, DUO_COOLDOWN, activeDuos, db, duoRank, heroDef } from '@/content';
import { Battle } from '@/core/battle';
import type { UnitSpec } from '@/core/battle';
import { countWin, duoProgress, setTeam, teamSpecs } from '@/game';
import { createNewSave } from '@/save/schema';

const h = (id: string, extra: Partial<UnitSpec> = {}): UnitSpec => ({
  defId: id,
  kind: 'hero',
  level: 40,
  stars: 5,
  ...extra,
});
const foe: UnitSpec = { defId: 'wraith', kind: 'enemy', level: 30 };

describe('парные связки', () => {
  it('все герои пар существуют, пары не повторяются, у каждого приёма есть эффекты', () => {
    const keys = new Set<string>();
    for (const d of DUOS) {
      for (const id of d.heroes) expect(heroDef(id), id).toBeTruthy();
      const k = [...d.heroes].sort().join('+');
      expect(keys.has(k)).toBe(false);
      keys.add(k);
      expect(d.effects.length).toBeGreaterThan(0);
    }
    expect(DUOS.length).toBeGreaterThanOrEqual(20);
  });

  it('бонус обоим героям пары, а не остальным', () => {
    const d = DUOS.find((x) => x.id === 'last_dawn')!;
    const solo = new Battle({ allies: [h('ardan')], waves: [[foe]], seed: 1, factionBonus: false }, db);
    const pair = new Battle(
      { allies: [h('ardan'), h('selesta')], waves: [[foe]], seed: 1, factionBonus: false },
      db,
    );
    expect(pair.allies[0]!.stats.def).toBeGreaterThan(solo.allies[0]!.stats.def);
    expect(pair.activeDuos()).toEqual([{ id: d.id, a: 'a0', b: 'a1', rank: 1 }]);
    const off = new Battle(
      { allies: [h('ardan'), h('selesta')], waves: [[foe]], seed: 1, factionBonus: false, duos: false },
      db,
    );
    expect(off.allies[0]!.stats.def).toBe(solo.allies[0]!.stats.def);
  });

  it('ульта одного вызывает приём напарника, не чаще раза в 3 хода', () => {
    const b = new Battle(
      { allies: [h('ardan'), h('selesta')], waves: [[foe, foe, foe]], seed: 3, factionBonus: false },
      db,
    );
    const ardan = b.allies[0]!;
    const ult = ardan.skills.length - 1;
    ardan.cooldowns[ult] = 0;
    const ev = b.act(ardan.uid, ult, b.enemies[0]?.uid);
    const duo = ev.find((e) => e.t === 'duo');
    expect(duo).toMatchObject({ duo: 'last_dawn', uid: 'a1', from: 'a0' });
    expect(ev.some((e) => e.t === 'shield')).toBe(true);
    // Сразу снова — приём на перезарядке связки.
    if (!b.result) {
      ardan.cooldowns[ult] = 0;
      const again = b.act(ardan.uid, ult, b.enemies[0]?.uid);
      expect(again.some((e) => e.t === 'duo')).toBe(false);
    }
    expect(DUO_COOLDOWN).toBeGreaterThan(1);
  });

  it('близость растёт от побед вместе и попадает в бой', () => {
    const s = createNewSave(1);
    s.heroes.push(
      { uid: 'x1', heroId: 'ardan', level: 30, xp: 0, stars: 5, awaken: 0, obtainedAt: 1 } as never,
      { uid: 'x2', heroId: 'selesta', level: 30, xp: 0, stars: 5, awaken: 0, obtainedAt: 1 } as never,
    );
    setTeam(s, ['x1', 'x2']);
    for (let i = 0; i < 30; i++) countWin(s);
    expect(s.duos.last_dawn).toBe(30);
    expect(duoProgress(s, 'last_dawn').rank).toBe(3);
    expect(duoRank(150)).toBe(5);
    const specs = teamSpecs(s);
    expect(specs[0]!.duo).toEqual({ last_dawn: 3 });
    expect(activeDuos(['ardan', 'selesta', 'mirna'])).toHaveLength(1);
  });
});

describe('разбор боя: ульты и приёмы связок', () => {
  it('считает ульты героя и совместные приёмы напарника', () => {
    const b = new Battle(
      { allies: [h('ardan'), h('selesta')], waves: [[foe, foe]], seed: 4, factionBonus: false },
      db,
    );
    const ardan = b.allies[0]!;
    const ult = ardan.skills.length - 1;
    ardan.cooldowns[ult] = 0;
    b.act(ardan.uid, ult, b.enemies[0]?.uid);
    b.surrender();
    const rep = b.result!.report!;
    expect(rep.find((r) => r.uid === 'a0')?.ults).toBe(1);
    expect(rep.find((r) => r.uid === 'a1')?.duos).toBe(1);
  });
});
