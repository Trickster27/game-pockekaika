import { describe, expect, it } from 'vitest';
import { ECHOES, RIFT_LAYERS, db, riftMap, riftEventAt } from '@/content';
import { simulate } from '@/core/battle';
import {
  enterRiftNode,
  finishRiftBattle,
  pickEcho,
  riftBattleSetup,
  riftCamp,
  riftEventChoose,
  riftNodes,
  riftReachable,
  riftShopBuy,
  startRiftRun,
} from '@/game';
import { createNewSave, SAVE_VERSION } from '@/save/schema';
import { migrate } from '@/save/migrations';

const NOW = 20_500 * 86_400_000 + 3_600_000;

describe('Глубины Разлома: маршрут', () => {
  it('12 ярусов, страж на 6-м, привал перед Сердцем, из каждого узла есть путь дальше', () => {
    const m = riftMap(7);
    expect(Math.max(...m.map((n) => n.layer))).toBe(RIFT_LAYERS - 1);
    expect(m.filter((n) => n.kind === 'heart')).toHaveLength(1);
    expect(m.filter((n) => n.layer === 5).every((n) => n.kind === 'guardian')).toBe(true);
    expect(m.filter((n) => n.layer === 10).every((n) => n.kind === 'camp')).toBe(true);
    for (const n of m) if (n.layer < RIFT_LAYERS - 1) expect(n.next.length, n.id).toBeGreaterThan(0);
    expect(riftMap(7)).toEqual(m);
    expect(JSON.stringify(riftMap(8))).not.toBe(JSON.stringify(m));
    expect(['spring', 'merchant', 'fallen', 'voice', 'chest', 'altar']).toContain(riftEventAt(7, '3-1'));
    expect(new Set(ECHOES.map((e) => e.id)).size).toBe(ECHOES.length);
  });
});

describe('Глубины Разлома: вылазка', () => {
  const fresh = () => {
    const s = createNewSave(NOW);
    for (const h of s.heroes) {
      h.level = 40;
      h.stars = 5;
    }
    return s;
  };

  it('бой: здоровье переносится, после победы — выбор отголоска, монеты', () => {
    const s = fresh();
    expect(startRiftRun(s, NOW)).toBe(true);
    expect(startRiftRun(s, NOW)).toBe('active');
    const first = riftReachable(s, NOW)[0]!;
    expect(enterRiftNode(s, first, NOW)).toBe('battle');
    const setup = riftBattleSetup(s, first, NOW, 5)!;
    expect(setup.mech).toBeTruthy();
    const r = simulate(setup, db).result;
    const out = finishRiftBattle(s, first, r, NOW);
    if (out.win) {
      expect(s.rift.run!.layer).toBe(0);
      expect(s.rift.run!.pending?.kind).toBe('pick');
      const opt = (s.rift.run!.pending as { options: string[] }).options;
      expect(opt.length).toBe(3);
      expect(pickEcho(s, opt[0]!, NOW)).toBe(true);
      expect(s.rift.run!.echoes).toEqual([opt[0]]);
      expect(
        riftBattleSetup(s, riftReachable(s, NOW)[0]!, NOW, 1)!.allies[0]!.relics?.length,
      ).toBeGreaterThan(0);
      expect(s.rift.best).toBe(1);
    } else expect(s.rift.run!.over).toBe('lost');
  });

  it('поражение заканчивает вылазку; павшие не идут в бой; привал поднимает', () => {
    const s = fresh();
    startRiftRun(s, NOW);
    const run = s.rift.run!;
    const id = riftReachable(s, NOW)[0]!;
    finishRiftBattle(
      s,
      id,
      { winner: 'enemy', stars: 0, turns: 5, alliesAlive: 0, alliesHp: run.team.map(() => 0) },
      NOW,
    );
    expect(s.rift.run!.over).toBe('lost');
    expect(startRiftRun(s, NOW)).toBe(true);
    const r2 = s.rift.run!;
    r2.hp[r2.team[0]!] = 0;
    const setup = riftBattleSetup(s, riftReachable(s, NOW)[0]!, NOW, 1)!;
    expect(setup.allies.length).toBe(r2.team.length - 1);
    r2.pending = { kind: 'camp' };
    expect(riftCamp(s, 'revive', NOW)).toBe(true);
    expect(r2.hp[r2.team[0]!]).toBe(0.5);
  });

  it('события, лавка и награды за глубину', () => {
    const s = fresh();
    startRiftRun(s, NOW);
    const run = s.rift.run!;
    run.pending = { kind: 'event', id: 'spring' };
    run.hp[run.team[0]!] = 0.5;
    expect(riftEventChoose(s, 0, NOW).ok).toBe(true);
    expect(run.hp[run.team[0]!]).toBeCloseTo(0.8);
    run.pending = { kind: 'shop', bought: [], offer: ['heal', 'revive', 'echo', 'rareEcho'] };
    expect(riftShopBuy(s, 'echo', NOW)).toBe('coins');
    run.coins = 200;
    expect(riftShopBuy(s, 'echo', NOW)).toBe(true);
    expect(run.echoes.length).toBe(1);
    expect(riftShopBuy(s, 'echo', NOW)).toBe('none');
    run.pending = null;
    // Перешагнуть сразу на 4-й ярус: награда за глубину 4.
    run.layer = 2;
    run.lane = 1;
    const shards = s.currencies.shards;
    const gold = s.currencies.gold;
    const nodes = riftNodes(NOW);
    const nxt = riftReachable(s, NOW).map((x) => nodes.find((n) => n.id === x)!);
    const combat = nxt.find((n) => ['battle', 'elite'].includes(n.kind));
    if (combat) {
      finishRiftBattle(
        s,
        combat.id,
        { winner: 'ally', stars: 3, turns: 5, alliesAlive: 5, alliesHp: run.team.map(() => 1) },
        NOW,
      );
      expect(s.currencies.gold).toBeGreaterThan(gold);
      expect(s.rift.claimed).toEqual([0]);
    }
    expect(s.currencies.shards).toBeGreaterThanOrEqual(shards);
  });

  it('сейв v23', () => {
    const old = createNewSave(NOW) as unknown as Record<string, unknown>;
    old.version = 22;
    delete old.rift;
    const m = migrate(old);
    expect(m.version).toBe(SAVE_VERSION);
    expect(m.rift).toEqual({
      week: -1,
      run: null,
      best: 0,
      claimed: [],
      paid: [0, 0, 0],
      circle: 1,
      cleared: 0,
    });
  });

  it('сейв v28: награды недели, уже полученные, считаются выданными за I круг', () => {
    const old = createNewSave(NOW) as unknown as Record<string, unknown>;
    old.version = 27;
    old.rift = {
      week: 5,
      run: { seed: 1, layer: 3, lane: 1, team: [], hp: {}, echoes: [], coins: 0, pending: null },
      best: 8,
      claimed: [0, 1],
    };
    const m = migrate(old) as unknown as {
      rift: { paid: number[]; circle: number; run: { circle: number } | null };
    };
    expect(m.rift.paid).toEqual([1, 1, 0]);
    expect(m.rift.circle).toBe(1);
    expect(m.rift.run?.circle).toBe(1);
  });
});

describe('Круги Разлома', () => {
  const winHeart = (s: ReturnType<typeof createNewSave>, circle: number) => {
    expect(startRiftRun(s, NOW, circle)).toBe(true);
    const run = s.rift.run!;
    // Проходим все ярусы до Сердца (бой Сердца — победа).
    run.layer = RIFT_LAYERS - 2;
    const heart = riftNodes(NOW).find((n) => n.kind === 'heart')!;
    run.lane = riftNodes(NOW).find((n) => n.next.includes(heart.id))!.lane;
    return finishRiftBattle(
      s,
      heart.id,
      { winner: 'ally', stars: 3, alliesHp: [1, 1, 1, 1, 1] } as never,
      NOW,
    );
  };

  it('сила врагов задана кругом, а не отрядом: слабый и сильный отряд видят одних и тех же врагов', () => {
    const weak = createNewSave(NOW);
    const strong = createNewSave(NOW);
    for (const h of strong.heroes) Object.assign(h, { level: 60, stars: 6, awaken: 3 });
    for (const s of [weak, strong]) startRiftRun(s, NOW, 1);
    const id = riftNodes(NOW).find((n) => n.layer === 0)!.id;
    const lv = (s: typeof weak) =>
      riftBattleSetup(s, id, NOW, 1)!
        .waves.flat()
        .map((e) => e.level);
    expect(lv(strong)).toEqual(lv(weak));
  });

  it('закрытый круг не начать; победа над Сердцем открывает следующий и даёт разовую награду', () => {
    const s = createNewSave(NOW);
    expect(startRiftRun(s, NOW, 2)).toBe('circle');
    const shards = s.currencies.shards;
    const o = winHeart(s, 1);
    expect(o.first).toBeTruthy();
    expect(o.unlocked).toBe(2);
    expect(s.rift.circle).toBe(2);
    expect(s.rift.cleared).toBe(1);
    expect(s.currencies.shards).toBeGreaterThan(shards);
    // Повторная победа на том же круге — без разовой награды.
    s.rift.run = null;
    expect(winHeart(s, 1).first).toBeUndefined();
  });

  it('глубина на круге выше в ту же неделю доплачивает разницу, а не всю награду заново', () => {
    const s = createNewSave(NOW);
    s.rift.circle = 3;
    const g0 = s.currencies.gold;
    winHeart(s, 1);
    const g1 = s.currencies.gold;
    expect(s.rift.paid).toEqual([1, 1, 1]);
    s.rift.run = null;
    winHeart(s, 3);
    const g2 = s.currencies.gold;
    expect(s.rift.paid).toEqual([3, 3, 3]);
    // Золото за глубину 4: I круг ×1, затем доплата до ×1,8 — итого ×1,8.
    expect(g2 - g0).toBe(Math.round(60_000 * 1.8) - 60_000 + 60_000 + (g1 - g0 - 60_000));
    s.rift.run = null;
    const before = s.currencies.gold;
    winHeart(s, 2);
    expect(s.currencies.gold).toBe(before);
  });

  it('новая неделя сбрасывает награды, но не открытые круги', () => {
    const s = createNewSave(NOW);
    winHeart(s, 1);
    s.rift.run = null;
    const later = NOW + 8 * 86_400_000;
    expect(startRiftRun(s, later, 2)).toBe(true);
    expect(s.rift.circle).toBe(2);
    expect(s.rift.paid).toEqual([0, 0, 0]);
  });
});
