import { describe, expect, it } from 'vitest';
import rigs from '@/assets/art/rigs.json';
import { BRANCHES, CHAPTERS, CHAPTER_MECH, HEROES, STORY, db, enemyDef } from '@/content';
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

  it('сюжет: у каждой новой главы вступление, середина, босс и развязка с развилкой в две тропы', () => {
    for (const c of late) {
      for (const tr of ['intro', 'mid', 'boss', 'outro'] as const)
        expect(
          STORY.some((x) => x.chapter === c.id && x.trigger === tr && !x.stage.startsWith('b')),
          `${c.id} ${tr}`,
        ).toBe(true);
      const out = STORY.find((x) => x.id === `c${c.id}-outro`)!;
      expect(out.choice?.options).toHaveLength(2);
      for (const o of out.choice!.options) {
        const b = BRANCHES.find((x) => x.id === o.branch);
        expect(b, `${o.branch}`).toBeTruthy();
        expect(b!.flag).toBe(o.flag);
        // У каждой тропы есть начало и конец.
        expect(STORY.some((x) => x.stage === `${b!.id}-1` && x.trigger === 'intro')).toBe(true);
        expect(STORY.some((x) => x.stage === `${b!.id}-3` && x.trigger === 'outro')).toBe(true);
      }
    }
  });

  it('все говорящие в сценах Книг III–IV существуют, у реплик есть перевод', () => {
    for (const sc of STORY.filter((x) => x.chapter >= 9))
      for (const l of [...sc.lines, ...(sc.choice?.options.flatMap((o) => o.reply) ?? [])]) {
        expect(l.ru && l.en, sc.id).toBeTruthy();
        if (l.who === 'narrator' || l.who === 'warden') continue;
        expect(!!db.hero(l.who) || !!db.enemy(l.who), `${sc.id}: ${l.who}`).toBe(true);
      }
  });

  it('искупленные боссы Книг III–IV — сюжетные герои с тропы Зари, остальные новые герои — в призыве', () => {
    for (const id of ['morana_dawn', 'orvin_dawn', 'irel_dawn', 'ignar_dawn']) {
      expect(HEROES.find((h) => h.id === id)?.pool).toBe('story');
      expect(BRANCHES.find((b) => b.hero === id)?.path).toBe('dawn');
    }
    for (const id of [
      'ingrid',
      'edmund',
      'yagna',
      'freya',
      'mirel',
      'drake',
      'raksar',
      'somnia',
      'kain',
      'astrea',
    ]) {
      const h = HEROES.find((x) => x.id === id)!;
      expect(h.art in rigs, id).toBe(true);
      expect(h.pool === undefined || h.pool === 'gold', id).toBe(true);
    }
  });

  it('вся цепочка: выбор после босса → тропа → искупленный герой (главы 9, 10, 13, 15)', async () => {
    const { applyStageResult, isBranchOpen, isStageUnlocked } = await import('@/game');
    const { createNewSave } = await import('@/save/schema');
    const win = { winner: 'ally', stars: 3 } as import('@/core/battle').BattleResult;
    for (const [ch, flag, br, hero] of [
      [9, 'c9.warm', 'b9d', 'morana_dawn'],
      [10, 'c10.forgive', 'b10d', 'orvin_dawn'],
      [13, 'c13.lift', 'b13d', 'irel_dawn'],
      [15, 'c15.dream', 'b15d', 'ignar_dawn'],
    ] as const) {
      const s = createNewSave(1_800_000_000_000);
      for (let c = 1; c <= ch; c++) for (let i = 1; i <= 10; i++) s.campaign.stars[`${c}-${i}`] = 3;
      const b = BRANCHES.find((x) => x.id === br)!;
      expect(isBranchOpen(s, b)).toBe(false);
      s.story.flags.push(flag);
      expect(isBranchOpen(s, b)).toBe(true);
      // Вторая тропа главы закрыта навсегда.
      expect(isStageUnlocked(s, `b${ch}e-1`)).toBe(false);
      applyStageResult(s, `${br}-1`, win);
      applyStageResult(s, `${br}-2`, win);
      const r = applyStageResult(s, `${br}-3`, win);
      expect(r.branch?.heroUid, br).toBeTruthy();
      expect(s.heroes.filter((h) => h.heroId === hero)).toHaveLength(1);
    }
  });

  it('финал: после босса 18-й главы открывается выбранная концовка, вторая — нет', async () => {
    const { isBranchOpen, isStageUnlocked } = await import('@/game');
    const { createNewSave } = await import('@/save/schema');
    const s = createNewSave(1_800_000_000_000);
    for (let c = 1; c <= 18; c++) for (let i = 1; i <= 10; i++) s.campaign.stars[`${c}-${i}`] = 3;
    s.story.flags.push('c18.newsun');
    expect(
      isBranchOpen(
        s,
        BRANCHES.find((x) => x.id === 'b18d')!,
      ),
    ).toBe(true);
    expect(isStageUnlocked(s, 'b18d-1')).toBe(true);
    expect(isStageUnlocked(s, 'b18e-1')).toBe(false);
  });
});
