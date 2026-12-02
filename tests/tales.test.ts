import { describe, expect, it } from 'vitest';
import {
  SKINS,
  TALES,
  TALE_FIRST,
  TALE_REPLAY,
  currentTale,
  db,
  enemyDef,
  heroDef,
  taleWeek,
} from '@/content';
import { simulate } from '@/core/battle';
import { skinOpen, taleActOpen, taleBegin, taleBuy, taleFinish } from '@/game';
import { createNewSave, SAVE_VERSION } from '@/save/schema';
import { migrate } from '@/save/migrations';

const DAY = 86_400_000;
// Понедельник UTC.
const MON = (Math.floor(20_000 / 7) * 7 + 4) * DAY + 3_600_000;

describe('Сказание недели', () => {
  it('4 сказания по 5 актов, последний — босс; все герои, враги и облики существуют', () => {
    expect(TALES).toHaveLength(4);
    for (const tl of TALES) {
      expect(tl.acts).toHaveLength(5);
      expect(tl.acts[4]!.boss).toBe(true);
      expect(enemyDef(tl.boss)).toBeTruthy();
      for (const m of tl.minions) expect(db.enemy(m), m).toBeTruthy();
      for (const a of tl.acts)
        for (const l of a.lines)
          if (l.who) expect(l.kind === 'enemy' ? db.enemy(l.who) : heroDef(l.who), l.who).toBeTruthy();
      expect(SKINS.find((s) => s.id === tl.skin)?.reward).toBe('tale');
    }
    expect(taleWeek(MON).day).toBe(0);
    expect(currentTale(MON + 7 * DAY).id).not.toBe(currentTale(MON).id);
  });

  it('акты открываются по дням и по порядку; первое прохождение даёт больше знаков, повтор стоит энергии', () => {
    const s = createNewSave(MON);
    expect(taleActOpen(s, 0, MON)).toBe('open');
    expect(taleActOpen(s, 1, MON)).toBe('day');
    expect(taleActOpen(s, 1, MON + DAY)).toBe('prev');
    const setup = taleBegin(s, 0, MON, 1);
    expect(typeof setup).toBe('object');
    const win = { winner: 'ally' as const, stars: 3 as const, turns: 5, alliesAlive: 5 };
    expect(taleFinish(s, 0, win, MON)).toBe(TALE_FIRST[0]);
    const e = s.currencies.energy;
    expect(typeof taleBegin(s, 0, MON, 2)).toBe('object');
    expect(s.currencies.energy).toBeLessThan(e);
    expect(taleFinish(s, 0, win, MON)).toBe(TALE_REPLAY);
    expect(taleActOpen(s, 1, MON + DAY)).toBe('open');
    if (typeof setup === 'object') expect(simulate(setup, db).result).toBeTruthy();
  });

  it('лавка: облик сказания открывается навсегда; новая неделя сбрасывает знаки', () => {
    const s = createNewSave(MON);
    s.tale = { week: taleWeek(MON).week, cleared: [], tokens: 2000, bought: {} };
    const skin = SKINS.find((x) => x.id === currentTale(MON).skin)!;
    expect(skinOpen(s, s.heroes[0]!, skin)).toBe(false);
    expect(taleBuy(s, 'skin', MON)).toBe(true);
    expect(taleBuy(s, 'skin', MON)).toBe('limit');
    expect(skinOpen(s, s.heroes[0]!, skin)).toBe(true);
    taleBuy(s, 'gold', MON);
    const next = MON + 7 * DAY;
    expect(taleBuy(s, 'gold', next)).toBe('tokens');
    expect(skinOpen(s, s.heroes[0]!, skin)).toBe(true);
  });

  it('сейв v25', () => {
    const old = createNewSave(MON) as unknown as Record<string, unknown>;
    old.version = 24;
    delete old.tale;
    const m = migrate(old);
    expect(m.version).toBe(SAVE_VERSION);
    expect(m.tale).toEqual({ week: -1, cleared: [], tokens: 0, bought: {} });
  });
});
