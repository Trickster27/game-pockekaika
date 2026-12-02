import { afterEach, describe, expect, it } from 'vitest';
import ru from '@/i18n/ru.json';
import en from '@/i18n/en.json';
import contentEn from '@/content/en.json';
import { translate } from '@/i18n';
import { applyContentLocale } from '@/i18n/content';
import { HEROES, SKILLS, heroDef, skillDef } from '@/content';
import { SLOT_NAME } from '@/content/gear';

type Tree = { [k: string]: string | Tree };
function flat(t: Tree, p = '', out: Record<string, string> = {}) {
  for (const [k, v] of Object.entries(t)) {
    const key = p ? `${p}.${k}` : k;
    if (typeof v === 'string') out[key] = v;
    else flat(v, key, out);
  }
  return out;
}
const params = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
const CYR = /[А-Яа-яЁё]/;

describe('английский язык', () => {
  afterEach(() => applyContentLocale('ru'));

  it('интерфейс: все ключи переведены, параметры совпадают, кириллицы нет', () => {
    const r = flat(ru as Tree);
    const e = flat(en as Tree);
    expect(Object.keys(e).sort()).toEqual(Object.keys(r).sort());
    for (const k of Object.keys(r)) {
      expect(params(e[k]!), k).toEqual(params(r[k]!));
      expect(CYR.test(e[k]!), k).toBe(false);
    }
  });

  it('контент: перевод для каждого героя и навыка, без кириллицы', () => {
    const d = contentEn as Record<string, string>;
    for (const h of HEROES)
      for (const f of ['name', 'title', 'lore']) expect(d[`hero.${h.id}.${f}`]).toBeTruthy();
    for (const s of SKILLS) for (const f of ['name', 'desc']) expect(d[`skill.${s.id}.${f}`]).toBeTruthy();
    for (const v of Object.values(d)) expect(CYR.test(v), v).toBe(false);
  });

  it('смена языка подменяет контент и возвращает русский', () => {
    const name = heroDef('ardan').name;
    const skill = skillDef('knight_strike').name;
    const slot = SLOT_NAME.weapon;
    applyContentLocale('en');
    expect(heroDef('ardan').name).toBe('Ardan');
    expect(skillDef('knight_strike').name).toBe('Dawn Strike');
    expect(SLOT_NAME.weapon).toBe('Weapon');
    expect(translate('en', 'nav.camp')).toBe('Camp');
    applyContentLocale('ru');
    expect(heroDef('ardan').name).toBe(name);
    expect(skillDef('knight_strike').name).toBe(skill);
    expect(SLOT_NAME.weapon).toBe(slot);
  });
});

describe('английское число', () => {
  it('после единицы — единственное число, после 21 и 11 — нет', async () => {
    const { translate } = await import('@/i18n');
    expect(translate('en', 'depth.upgrade', { books: 1, gold: '5,000' })).toBe(
      'Upgrade: skill books ×1 · 5,000 gold',
    );
    expect(translate('en', 'events.mission.summon', { n: 1 })).toBe('Summon 1 hero');
    expect(translate('en', 'events.mission.summon', { n: 21 })).toBe('Summon 21 heroes');
    expect(translate('en', 'events.mission.summon', { n: 11 })).toBe('Summon 11 heroes');
    expect(translate('ru', 'events.mission.summon', { n: 1 })).not.toContain('hero');
  });

  it('у всего контента (герои, враги, навыки, главы, этапы и тропы) есть английский текст', async () => {
    const { ALL_STAGES, BRANCH_STAGES, CHAPTERS, ENEMIES, HEROES, SKILLS } = await import('@/content');
    const en = (await import('@/content/en.json')).default as Record<string, string>;
    const miss: string[] = [];
    const need = (k: string, v: unknown) => typeof v === 'string' && !en[k] && miss.push(k);
    for (const h of HEROES)
      for (const f of ['name', 'title', 'lore'] as const) need(`hero.${h.id}.${f}`, h[f]);
    for (const e of ENEMIES) need(`enemy.${e.id}.name`, e.name);
    for (const s of SKILLS) {
      need(`skill.${s.id}.name`, s.name);
      need(`skill.${s.id}.desc`, s.desc);
    }
    for (const c of CHAPTERS) {
      need(`chapter.${c.id}.name`, c.name);
      need(`chapter.${c.id}.desc`, c.desc);
    }
    for (const s of [...ALL_STAGES, ...BRANCH_STAGES]) need(`stage.${s.id}.name`, s.name);
    expect(miss).toEqual([]);
  });
});
