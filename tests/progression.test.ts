import { describe, expect, it } from 'vitest';
import { HEROES, db, heroDef } from '@/content';
import { Battle } from '@/core/battle';
import { MAX_STARS_BY_RARITY } from '@/core/stats';
import {
  AWAKEN_STAGES,
  CRUCIBLE,
  ESSENCE_SHOP,
  addHero,
  awakenCost,
  buyEssence,
  claimAwaken,
  crucibleChance,
  feedBond,
  forgeHeroes,
  heroPower,
  isBusy,
  makeSetup,
  massReleaseList,
  releaseHeroes,
  releaseValue,
  starUp,
  starUpCost,
  startAwaken,
  heroSpec,
} from '@/game';
import { SAVE_VERSION, createNewSave, normalizeSave, migrate, type SaveData } from '@/save';

const NOW = 1_800_000_000_000;
const H = 3_600_000;
const byRarity = (r: string) => HEROES.find((h) => h.rarity === r && !h.pool)!.id;

function rich(): SaveData {
  const s = createNewSave(NOW);
  s.currencies.gold = 1e9;
  s.currencies.shards = 1e6;
  s.materials.awakenStone = 10_000;
  s.materials.awakenSigil = 1_000;
  s.materials.soulEssence = 100_000;
  s.materials.starDust = 100_000;
  return s;
}

function maxed(s: SaveData, heroId: string) {
  const h = addHero(s, heroId, NOW);
  h.stars = 6;
  h.level = 60;
  return h;
}

describe('сейв v18', () => {
  it('флаг пробуждения становится ступенью, появляются святилище и новые материалы', () => {
    const old = createNewSave(NOW) as unknown as Record<string, unknown>;
    const heroes = (old.heroes as Record<string, unknown>[]).map((h, i) => {
      const rest = { ...h };
      delete rest.awaken;
      return { ...rest, awakened: i === 0 };
    });
    const raw = { ...old, version: 17, heroes, sanctum: undefined };
    const m = migrate(raw);
    const s = normalizeSave(m, NOW);
    expect(s.version).toBe(SAVE_VERSION);
    expect(s.heroes[0]!.awaken).toBe(1);
    expect(s.heroes[1]!.awaken).toBe(0);
    expect(s.sanctum).toEqual({ heat: {}, bought: {}, released: 0, forged: 0 });
    expect(s.materials.soulEssence).toBe(0);
    expect(s.materials.awakenSigil).toBe(0);
  });
});

describe('звёзды по редкости', () => {
  it('обычный упирается в 4★, редкий — в 5★', () => {
    const s = rich();
    const c = addHero(s, byRarity('common'), NOW);
    c.stars = MAX_STARS_BY_RARITY.common;
    c.level = 40;
    expect(starUp(s, c.uid)).toBe('maxStars');
    const r = addHero(s, byRarity('rare'), NOW);
    r.stars = 5;
    r.level = 50;
    expect(starUp(s, r.uid)).toBe('maxStars');
  });

  it('звёзды легендарного дороже звёзд эпического', () => {
    expect(starUpCost(5, 'legendary').dust).toBeGreaterThan(starUpCost(5, 'epic').dust);
    expect(starUpCost(5, 'legendary').gold).toBeGreaterThan(starUpCost(5, 'epic').gold);
  });

  it('героя под замком нельзя скормить', () => {
    const s = rich();
    const t = addHero(s, byRarity('rare'), NOW);
    t.level = 20;
    const f1 = addHero(s, byRarity('rare'), NOW);
    const f2 = addHero(s, byRarity('rare'), NOW);
    f2.locked = true;
    expect(starUp(s, t.uid, [f1.uid, f2.uid])).toBe('badFodder');
  });
});

describe('пробуждение — ритуал в три ступени', () => {
  it('обычным и редким недоступно', () => {
    const s = rich();
    const h = maxed(s, byRarity('rare'));
    expect(awakenCost(h)).toBeNull();
    expect(startAwaken(s, h.uid, NOW)).toBe('cantAwaken');
  });

  it('ступень I: списывает цену, герой занят и уходит из отряда, по времени — забирается', () => {
    const s = rich();
    const h = maxed(s, byRarity('legendary'));
    s.team = [h.uid];
    const stones = s.materials.awakenStone;
    const r = startAwaken(s, h.uid, NOW);
    expect(r).toEqual({ until: NOW + AWAKEN_STAGES[0]!.hours * H });
    expect(s.materials.awakenStone).toBe(stones - AWAKEN_STAGES[0]!.stones);
    expect(isBusy(s, h.uid)).toBe(true);
    expect(s.team).not.toContain(h.uid);
    expect(claimAwaken(s, h.uid, NOW + H)).toBe('notReady');
    expect(claimAwaken(s, h.uid, NOW + 8 * H)).toEqual({ awaken: 1 });
    expect(isBusy(s, h.uid)).toBe(false);
  });

  it('ускорение за осколки', () => {
    const s = rich();
    const h = maxed(s, byRarity('epic'));
    startAwaken(s, h.uid, NOW);
    const shards = s.currencies.shards;
    expect(claimAwaken(s, h.uid, NOW + H, true)).toEqual({ awaken: 1 });
    expect(s.currencies.shards).toBeLessThan(shards);
  });

  it('ступень III требует прокачанную копию этого же героя', () => {
    const s = rich();
    const id = byRarity('legendary');
    const h = maxed(s, id);
    h.awaken = 2;
    expect(startAwaken(s, h.uid, NOW)).toBe('noCopy');
    const weak = addHero(s, id, NOW);
    s.team = s.team.filter((u) => u !== weak.uid);
    expect(startAwaken(s, h.uid, NOW, weak.uid)).toBe('badCopy');
    weak.level = 40;
    expect(startAwaken(s, h.uid, NOW, weak.uid)).toEqual({ until: NOW + 48 * H });
    expect(s.heroes.some((x) => x.uid === weak.uid)).toBe(false);
  });

  it('каждая ступень ощутимо добавляет силы', () => {
    const s = rich();
    const h = maxed(s, byRarity('legendary'));
    const p = [0, 1, 2, 3].map((a) => {
      h.awaken = a;
      return heroPower(h);
    });
    for (let i = 1; i < 4; i++) expect(p[i]! / p[i - 1]!).toBeGreaterThan(1.1);
  });

  it('пробуждение II усиливает сильнейший навык в бою', () => {
    const s = rich();
    const h = maxed(s, byRarity('legendary'));
    const d = heroDef(h.heroId);
    const build = (awaken: number) => {
      h.awaken = awaken;
      const b = new Battle(makeSetup([heroSpec(h)], [[{ id: 'wraith', level: 1 }]], 1), db);
      return b.units.find((u) => u.side === 'ally')!.skills.at(-1)!;
    };
    const plain = build(1);
    const aw = build(2);
    expect(aw.awakened).toBe(true);
    expect(aw.cooldown).toBeLessThanOrEqual(plain.cooldown);
    const dmg = (sk: typeof plain) => sk.effects.reduce((a, e) => a + (e.kind === 'damage' ? e.mult : 0), 0);
    if (dmg(plain) > 0) expect(dmg(aw)).toBeGreaterThan(dmg(plain));
    expect(d.skills.length).toBeGreaterThan(1);
  });
});

describe('узы', () => {
  it('копия того же героя даёт ступень уз и силу', () => {
    const s = rich();
    const id = byRarity('epic');
    const h = addHero(s, id, NOW);
    const before = heroPower(h);
    const c = addHero(s, id, NOW);
    s.team = s.team.filter((u) => u !== c.uid);
    const other = addHero(s, byRarity('rare'), NOW);
    expect(feedBond(s, h.uid, other.uid)).toBe('badCopy');
    expect(feedBond(s, h.uid, c.uid)).toMatchObject({ bond: 1 });
    expect(heroPower(h)).toBeGreaterThan(before);
  });
});

describe('святилище душ', () => {
  it('растворение даёт эссенцию по редкости; отряд и замок не трогаются', () => {
    const s = rich();
    s.materials.soulEssence = 0;
    const a = addHero(s, byRarity('common'), NOW);
    const b = addHero(s, byRarity('epic'), NOW);
    const locked = addHero(s, byRarity('rare'), NOW);
    locked.locked = true;
    s.team = [];
    expect(releaseHeroes(s, [locked.uid])).toBe('locked');
    s.team = [a.uid];
    expect(releaseHeroes(s, [a.uid])).toBe('inTeam');
    s.team = [];
    const want = releaseValue(a).essence + releaseValue(b).essence;
    expect(releaseHeroes(s, [a.uid, b.uid])).toMatchObject({ count: 2, essence: want });
    expect(s.materials.soulEssence).toBe(want);
    expect(releaseValue(b).essence).toBeGreaterThan(releaseValue(a).essence * 10);
  });

  it('массовое растворение оставляет лучшую копию и не трогает пробуждённых', () => {
    const s = rich();
    s.heroes = [];
    s.team = [];
    const id = byRarity('rare');
    const best = addHero(s, id, NOW);
    best.stars = 3;
    addHero(s, id, NOW);
    addHero(s, id, NOW);
    s.team = [];
    const list = massReleaseList(s, { maxRarity: 'rare', maxStars: 6, keepOne: true });
    expect(list).toHaveLength(2);
    expect(list.some((h) => h.uid === best.uid)).toBe(false);
  });

  it('горнило: нужна одна редкость и точное число; неудача разогревает', () => {
    const s = rich();
    s.heroes = [];
    s.team = [];
    const rule = CRUCIBLE[0]!;
    // addHero ставит новичков в неполный отряд — в горнило идут только свободные.
    const put = () => {
      const u = Array.from({ length: rule.count }, () => addHero(s, byRarity('common'), NOW).uid);
      s.team = [];
      return u;
    };
    s.team = [];
    expect(forgeHeroes(s, put().slice(1), NOW)).toBe('count');
    const rare = addHero(s, byRarity('rare'), NOW).uid;
    const mixed = [...put().slice(1), rare];
    expect(forgeHeroes(s, mixed, NOW)).toBe('mixed');
    let fails = 0,
      wins = 0;
    for (let i = 0; i < 40; i++) {
      const before = crucibleChance(s, 'common');
      const r = forgeHeroes(s, put(), NOW);
      s.team = [];
      if (typeof r === 'string') throw new Error(r);
      if (r.success) {
        wins++;
        expect(heroDef(r.hero.heroId).rarity).toBe('rare');
        expect(s.sanctum.heat.common).toBe(0);
      } else {
        fails++;
        expect(crucibleChance(s, 'common')).toBeCloseTo(Math.min(1, before + rule.heat), 9);
      }
    }
    expect(wins).toBeGreaterThan(5);
    expect(fails).toBeGreaterThan(5);
  });

  it('лавка эссенции держит лимиты', () => {
    const s = rich();
    const o = ESSENCE_SHOP.find((x) => x.id === 'gold')!;
    expect(buyEssence(s, 'gold', NOW)).toBe(true);
    expect(s.materials.goldScroll).toBe(1);
    expect(buyEssence(s, 'gold', NOW)).toBe('soldOut');
    s.materials.soulEssence = 0;
    expect(buyEssence(s, 'tomes', NOW)).toBe('noEssence');
    expect(o.limit.count).toBe(1);
  });
});
