import SQL from '../supabase/migrations/0006_rework.sql?raw';
import { describe, expect, it } from 'vitest';
import { REGIONS, ZONES, db, zoneDef } from '@/content';
import { WAR, canAttackZone, garrisonWaves, resolveWarDay, warIncome, warPoints } from '@/game';
import { ClanSim, emptyClanDB } from '@/online/clanSim';
import type { Profile } from '@/online';

const DAY = 86_400_000;
const T0 = 20_000 * DAY + 10 * 3_600_000;

describe('карта мира', () => {
  it('37 зон: 6 регионов по 5 на краях, Корни мира и Сердце в центре; соседство симметрично', () => {
    expect(ZONES).toHaveLength(37);
    for (const r of REGIONS.filter((x) => x.id !== 'roots'))
      expect(ZONES.filter((z) => z.region === r.id)).toHaveLength(5);
    expect(zoneDef('heart')?.tier).toBe(4);
    for (const z of ZONES) for (const n of z.near) expect(zoneDef(n)!.near).toContain(z.id);
    expect(ZONES.filter((z) => z.tier === 1)).toHaveLength(18);
  });

  it('SQL-карта в миграции 0006 совпадает с картой игры', () => {
    for (const z of ZONES) {
      const m = SQL.match(new RegExp(`\\('${z.id}', (\\d), array\\[([^\\]]*)\\]`));
      expect(m, z.id).toBeTruthy();
      expect(Number(m![1])).toBe(z.tier);
      const near = m![2]!
        .split(',')
        .map((x) => x.trim().replace(/'/g, ''))
        .filter(Boolean);
      expect(near.sort()).toEqual([...z.near].sort());
    }
  });

  it('гарнизоны — существующие враги, на ярусах 3–4 с боссом', () => {
    for (const z of ZONES) {
      const w = garrisonWaves(z.id, 100);
      for (const e of w.flat()) expect(db.enemy(e.id), e.id).toBeTruthy();
      expect(w.flat().some((e) => e.boss)).toBe(z.tier >= 3);
    }
  });
});

describe('правила войны', () => {
  it('куда можно бить: край, своё и соседнее со своим', () => {
    const owners: Record<string, string | null> = {};
    const inner = ZONES.find((z) => z.tier === 2)!;
    expect(canAttackZone(inner.id, 'A', owners)).toBe(false);
    const edge = inner.near.map((n) => zoneDef(n)!).find((z) => z.tier === 1)!;
    expect(canAttackZone(edge.id, 'A', owners)).toBe(true);
    owners[edge.id] = 'A';
    expect(canAttackZone(inner.id, 'A', owners)).toBe(true);
    expect(canAttackZone('heart', 'A', owners)).toBe(false);
  });

  it('очки ограничены силой, победа +25%; зону берёт сильнейшая осада, если пробила оборону', () => {
    expect(warPoints(1_000_000, true, 600_000)).toBe(750_000);
    const z = ZONES.find((x) => x.tier === 1)!.id;
    const owners = { [z]: 'A' };
    const weak = resolveWarDay(owners, [
      { zone: z, clan: 'B', atk: WAR.garrison[1] + 100, def: 0 },
      { zone: z, clan: 'A', atk: 0, def: 200 },
    ]);
    expect(weak[z]).toBe('A');
    const strong = resolveWarDay(owners, [
      { zone: z, clan: 'B', atk: 50_000, def: 0 },
      { zone: z, clan: 'C', atk: 80_000, def: 0 },
      { zone: z, clan: 'A', atk: 0, def: 10_000 },
    ]);
    expect(strong[z]).toBe('C');
  });

  it('доход — не больше чем с 10 зон, Сердце даёт печать', () => {
    const r = warIncome(ZONES);
    expect(r.materials?.awakenSigil).toBe(1);
    expect(r.gold).toBe(20_000 + 6 * 10_000 + 3 * 6_000);
  });
});

describe('война в демо-симуляторе', () => {
  it('атаки, лимит, подсчёт дня и доход', () => {
    const ps = new Map<string, Profile>();
    for (const id of ['a', 'b'])
      ps.set(id, {
        id,
        nickname: id,
        friendCode: '',
        avatar: 'knight',
        level: 20,
        power: 10_000,
        arenaRating: 1000,
        lastSeen: 0,
      });
    const s = new ClanSim(
      emptyClanDB(),
      (id) => ps.get(id),
      () => 0.5,
    );
    const input = (name: string, tag: string) => ({
      name,
      tag,
      emblem: 'sun' as const,
      color: '#d9a94a' as const,
      description: '',
      joinMode: 'open' as const,
      minLevel: 1,
    });
    s.create('a', input('Север', 'СЕВ'), T0);
    s.create('b', input('Южане', 'ЮГ'), T0);
    const edge = ZONES.find((z) => z.tier === 1)!.id;
    expect(() => s.warBegin('a', 'heart', T0)).toThrow();
    const a1 = s.warBegin('a', edge, T0);
    expect(s.warFinish('a', a1.attemptId, 999_999, true, T0)).toEqual({ points: 750_000, kind: 'atk' });
    s.warBegin('a', edge, T0);
    expect(() => s.warBegin('a', edge, T0)).toThrow();
    const b1 = s.warBegin('b', edge, T0);
    s.warFinish('b', b1.attemptId, 50_000, false, T0);
    const st = s.warState('b', T0);
    expect(st.today.filter((t) => t.zone === edge)).toHaveLength(2);
    const next = T0 + DAY;
    const st2 = s.warState('a', next);
    expect(st2.owners[edge]).toBe(st2.myClan);
    expect(st2.attacksLeft).toBe(WAR.attacksPerDay);
    expect(s.claimWarIncome('a', next)).toMatchObject({ gold: 3000, coins: 10 });
    // Новости клана: штурм и захват зоны.
    const db = (s as unknown as { db: { messages: { clanId: string; body: string }[] } }).db;
    const kinds = db.messages.filter((m) => m.clanId === st2.myClan).map((m) => JSON.parse(m.body).k);
    expect(kinds).toContain('warAtk');
    expect(kinds).toContain('zoneTaken');
    expect(s.claimWarIncome('a', next)).toBeNull();
    expect(s.claimWarIncome('b', next)).toBeNull();
  });
});
