import { describe, expect, it } from 'vitest';
import { awayNews, awayReport, claimAllAway } from '@/game';
import { createNewSave } from '@/save/schema';

const NOW = 1_800_000_000_000;
const H = 3_600_000;

describe('«Пока вас не было»', () => {
  it('собирает добычу, экспедиции, тренировки, ритуалы, исследование и почту — и забирает всё разом', () => {
    const s = createNewSave(NOW - 10 * H);
    s.idle.lastClaimAt = NOW - 5 * H;
    const h = s.heroes[0]!;
    const h2 = s.heroes[1]!;
    h.awaken = 0;
    h.awakenAt = NOW - 1000;
    s.training.slots = [{ heroUid: h2.uid, startAt: NOW - 3 * H, endAt: NOW - H, xpPerHour: 100, gold: 0 }];
    s.research.active = { id: 'idleGold', level: 1, startAt: NOW - 2 * H, endAt: NOW - 1 };
    s.mail.items.push({ id: 'm1', title: 't', body: 'b', reward: { gold: 500 }, at: NOW });
    const r = awayReport(s, NOW);
    expect(r.idle.ms).toBeGreaterThan(4 * H);
    expect(r.training).toHaveLength(1);
    expect(r.awaken).toHaveLength(1);
    expect(r.research).toBe('idleGold');
    expect(r.mail).toBeGreaterThanOrEqual(1);
    expect(awayNews(r)).toBeGreaterThanOrEqual(4);
    const gold = s.currencies.gold;
    const got = claimAllAway(s, NOW);
    expect(got.training).toBe(1);
    expect(got.awaken).toBe(1);
    expect(got.research).toBe('idleGold');
    expect(s.research.levels.idleGold).toBe(1);
    expect(h.awaken).toBe(1);
    expect(s.currencies.gold).toBeGreaterThan(gold);
    expect(awayNews(awayReport(s, NOW))).toBe(0);
  });
});
