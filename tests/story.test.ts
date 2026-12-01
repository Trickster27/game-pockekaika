import { describe, expect, it } from 'vitest';
import { BRANCHES, STORY, branchDef, enemyDef, heroDef, sceneLines, stageById, storyFor } from '@/content';

const CYR = /[А-Яа-яЁё]/;

function speakerExists(who: string): boolean {
  if (['narrator', 'warden', 'void_herald'].includes(who)) return true;
  try {
    heroDef(who);
    return true;
  } catch {
    return !!enemyDef(who);
  }
}

describe('сюжет с выборами', () => {
  it('у каждой главы 1–8: вступление, выбор в середине, босс и развязка с развилкой', () => {
    for (let c = 1; c <= 8; c++) {
      for (const tr of ['intro', 'mid', 'boss', 'outro'] as const)
        expect(
          STORY.some((s) => s.chapter === c && s.trigger === tr && !s.stage.startsWith('b')),
          `${c} ${tr}`,
        ).toBe(true);
      const mid = STORY.find((s) => s.chapter === c && s.trigger === 'mid')!;
      expect(mid.choice?.options.length, mid.id).toBe(2);
      const out = STORY.find((s) => s.id === `c${c}-outro`)!;
      expect(
        out.choice?.options.every((o) => !!o.branch && !!branchDef(o.branch)),
        out.id,
      ).toBe(true);
    }
    expect(storyFor('1-1', 'intro')?.id).toBe('c1-intro');
    expect(storyFor('3-10', 'outro')?.id).toBe('c3-outro');
  });

  it('все сцены привязаны к существующим этапам, у каждой тропы — вступление и финал', () => {
    for (const s of STORY) expect(stageById(s.stage), s.id).toBeTruthy();
    for (const b of BRANCHES) {
      expect(storyFor(`${b.id}-1`, 'intro'), b.id).toBeTruthy();
      expect(storyFor(`${b.id}-3`, 'outro'), b.id).toBeTruthy();
    }
  });

  it('выборы: противоположный Путь, уникальные флаги; тропа открывается своим флагом', () => {
    const flags = new Set<string>();
    for (const s of STORY.filter((x) => x.choice)) {
      const [a, b] = s.choice!.options;
      expect(a!.path + b!.path, s.id).toBe(0);
      for (const o of s.choice!.options) {
        expect(flags.has(o.flag), o.flag).toBe(false);
        flags.add(o.flag);
        if (o.branch) expect(branchDef(o.branch)!.flag).toBe(o.flag);
      }
    }
  });

  it('реплики на двух языках, английский без кириллицы, говорящие существуют', () => {
    const ids = new Set(STORY.map((s) => s.id));
    expect(ids.size).toBe(STORY.length);
    for (const s of STORY) {
      expect(CYR.test(s.title.en), s.id).toBe(false);
      const all = [...s.lines, ...(s.choice?.options.flatMap((o) => o.reply) ?? [])];
      for (const l of all) {
        expect(l.ru.length).toBeGreaterThan(5);
        expect(CYR.test(l.en), `${s.id}: ${l.en}`).toBe(false);
        expect(speakerExists(l.who), l.who).toBe(true);
      }
      for (const o of s.choice?.options ?? []) expect(CYR.test(o.en), o.en).toBe(false);
    }
  });

  it('реплики помнят прошлые выборы', () => {
    const s = STORY.find((x) => x.id === 'c2-intro')!;
    const withFire = sceneLines(s, ['c1.fire'])
      .map((l) => l.ru)
      .join(' ');
    const withKeep = sceneLines(s, ['c1.keep'])
      .map((l) => l.ru)
      .join(' ');
    expect(withFire).toContain('Костёр горит');
    expect(withKeep).toContain('Дыма нет');
    expect(withFire).not.toContain('Дыма нет');
  });

  it('искупленные герои — только с троп Зари, их нет в свитках', () => {
    for (const id of ['irma', 'ashkar', 'nyxara', 'varkan']) {
      expect(heroDef(id).pool).toBe('story');
      expect(BRANCHES.find((b) => b.hero === id)?.path).toBe('dawn');
    }
  });
});
