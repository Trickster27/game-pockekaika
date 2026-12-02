import { describe, expect, it } from 'vitest';
import rigs from '@/assets/art/rigs.json';
import { CHAPTERS, CHAPTER_MECH, db, enemyDef } from '@/content';
import { simulate } from '@/core/battle';
import type { BattleSetup, UnitSpec } from '@/core/battle';
import type { MechId } from '@/content/mechanics';
import { stagePower } from '@/game';

const hero = (id: string): UnitSpec => ({ defId: id, kind: 'hero', level: 60, stars: 6 });
const setup = (mech: MechId, foes: string[], boss: string): BattleSetup => ({
  allies: [hero('kharras'), hero('selesta'), hero('torvald'), hero('ardan'), hero('sirra')],
  waves: [
    [
      ...foes.map((id): UnitSpec => ({ defId: id, kind: 'enemy', level: 60 })),
      { defId: boss, kind: 'enemy', level: 60, boss: true },
    ],
  ],
  seed: 7,
  factionBonus: false,
  duos: false,
  mech,
});

describe('Книги III–IV: главы 9–18', () => {
  const late = CHAPTERS.filter((c) => c.id >= 9);

  it('десять новых глав с законом, артом и навыками у каждого врага', () => {
    expect(late).toHaveLength(10);
    for (const c of late) {
      expect(CHAPTER_MECH[c.id], `закон главы ${c.id}`).toBeTruthy();
      for (const st of c.stages)
        for (const w of st.waves)
          for (const e of w) {
            const d = enemyDef(e.id);
            expect(d.art in rigs, d.art).toBe(true);
            for (const sk of d.skills) expect(db.skill(sk), sk).toBeTruthy();
          }
    }
  });

  it('сложность растёт: уровень и рекомендуемая сила боссов идут вверх от главы к главе', () => {
    let lv = 0;
    let pw = 0;
    for (const c of CHAPTERS) {
      const boss = c.stages[9]!;
      const bl = Math.max(...boss.waves.flat().map((e) => e.level));
      expect(bl, `уровень босса главы ${c.id}`).toBeGreaterThan(lv);
      expect(stagePower(boss), `сила босса главы ${c.id}`).toBeGreaterThan(pw);
      lv = bl;
      pw = stagePower(boss);
    }
  });

  it('у поздних боссов ярость и иммунитет к оглушению', () => {
    for (const c of CHAPTERS.filter((x) => x.id >= 11)) {
      const b = c.stages[9]!.waves.flat().find((e) => e.boss)!;
      expect(b.enrage, `ярость главы ${c.id}`).toBeGreaterThan(0);
      expect(b.ccImmune).toBe(true);
    }
  });

  it('каждый новый закон срабатывает в бою и бой доигрывается', () => {
    const what: Record<string, string> = {};
    for (const c of late) {
      const mech = CHAPTER_MECH[c.id]!;
      const spec = c.stages[9]!.waves.at(-1)!;
      const boss = spec.find((e) => e.boss)!.id;
      const foes = c.stages[6]!.waves.flat()
        .map((e) => e.id)
        .slice(0, 3);
      const { result, log } = simulate(setup(mech, foes, boss), db);
      expect(['ally', 'enemy', 'draw']).toContain(result.winner);
      const fired = log.filter((e) => e.t === 'mech' && e.mech === mech);
      expect(fired.length, `закон ${mech} не сработал`).toBeGreaterThan(0);
      what[mech] = fired.map((e) => (e.t === 'mech' ? e.what : '')).join(',');
    }
    // У каждого закона — фаза босса на половине здоровья.
    for (const [m, w] of Object.entries(what)) expect(w, m).toContain('phase');
  });
});
