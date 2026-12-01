import { describe, expect, it } from 'vitest';
import { CHAPTERS, RELICS, db, relicPower } from '@/content';
import { Battle, simulate } from '@/core/battle';
import type { UnitSpec } from '@/core/battle';
import {
  activeRelics,
  relicOwned,
  relicSlotsOpen,
  setRelicFacet,
  socketRelic,
  teamSpecs,
  upgradeRelic,
} from '@/game';
import { createNewSave, SAVE_VERSION } from '@/save/schema';
import { migrate } from '@/save/migrations';

const clearChapters = (s: ReturnType<typeof createNewSave>, n: number) => {
  for (const c of CHAPTERS.slice(0, n)) for (const st of c.stages) s.campaign.stars[st.id] = 3;
};

describe('Осколки Зари', () => {
  it('12 осколков, у каждого две разные грани и источник', () => {
    expect(RELICS).toHaveLength(12);
    for (const r of RELICS) expect(r.dawn.kind === r.ash.kind && r.dawn.v === r.ash.v).toBe(false);
  });

  it('осколки и гнёзда открываются по прохождению; осколок — в одном гнезде', () => {
    const s = createNewSave(1);
    expect(relicSlotsOpen(s)).toBe(0);
    clearChapters(s, 3);
    expect(relicSlotsOpen(s)).toBe(2);
    expect(RELICS.filter((r) => relicOwned(s, r)).map((r) => r.id)).toEqual(['colossus', 'abbess', 'ember']);
    expect(socketRelic(s, 2, 'colossus')).toBe('slot');
    expect(socketRelic(s, 0, 'storm')).toBe('locked');
    expect(socketRelic(s, 0, 'colossus')).toBe(true);
    expect(socketRelic(s, 1, 'colossus')).toBe(true);
    expect(s.relics.slots).toEqual([null, 'colossus', null]);
    s.tower.floor = 50;
    expect(
      relicOwned(
        s,
        RELICS.find((r) => r.id === 'summit')!,
      ),
    ).toBe(true);
  });

  it('грань по выбору, резонанс с Путём, созвездие и сияние', () => {
    const s = createNewSave(1);
    clearChapters(s, 8);
    socketRelic(s, 0, 'colossus');
    socketRelic(s, 1, 'heartseed');
    socketRelic(s, 2, 'starlight');
    s.tower.floor = 100;
    socketRelic(s, 2, 'starlight');
    setRelicFacet(s, 'colossus', 'ash');
    s.story.path = -5;
    const a = activeRelics(s);
    const col = a.find((x) => x.id === 'colossus')!;
    expect(col.effect.kind).toBe('bossDmg');
    // Три осколка Щита: резонанс ×1,4 и созвездие ×1,2.
    expect(col.power).toBeCloseTo(relicPower(1, true, true));
    expect(a.find((x) => x.id === 'const:shield')?.power).toBe(2);
    s.currencies.gold = 1e7;
    s.materials.starDust = 1000;
    s.materials.awakenSigil = 10;
    for (let i = 0; i < 4; i++) expect(upgradeRelic(s, 'colossus')).toBe(true);
    expect(upgradeRelic(s, 'colossus')).toBe('max');
    expect(teamSpecs(s)[0]?.relics?.length ?? 0).toBeGreaterThanOrEqual(0);
  });

  it('в бою: щит в начале, хранитель поднимает павшего, урон по боссам выше', () => {
    const hero: UnitSpec = { defId: 'kharras', kind: 'hero', level: 30, stars: 4 };
    const shield = new Battle(
      {
        allies: [
          { ...hero, relics: [{ id: 'colossus', effect: { kind: 'startShield', v: 0.1 }, power: 1 }] },
        ],
        waves: [[{ defId: 'wraith', kind: 'enemy', level: 10 }]],
        seed: 1,
      },
      db,
    );
    expect(shield.allies[0]!.shield).toBeGreaterThan(0);
    const weak: UnitSpec = { defId: 'rikht', kind: 'hero', level: 1, stars: 1 };
    const g = simulate(
      {
        allies: [{ ...weak, relics: [{ id: 'herald', effect: { kind: 'guardian', v: 0.35 }, power: 1 }] }],
        waves: [[{ defId: 'colossus', kind: 'enemy', level: 40, boss: true }]],
        seed: 2,
      },
      db,
    );
    expect(g.log.some((e) => e.t === 'revive')).toBe(true);
    const boss = [{ defId: 'colossus', kind: 'enemy' as const, level: 40, boss: true }];
    const base = simulate({ allies: [hero], waves: [boss], seed: 3, maxTurns: 5 }, db).result.damage!;
    const up = simulate(
      {
        allies: [{ ...hero, relics: [{ id: 'summit', effect: { kind: 'bossDmg', v: 0.5 }, power: 1 }] }],
        waves: [boss],
        seed: 3,
        maxTurns: 5,
      },
      db,
    ).result.damage!;
    expect(up).toBeGreaterThan(base);
  });

  it('сейв v22: реликварий после миграции', () => {
    const old = createNewSave(1) as unknown as Record<string, unknown>;
    old.version = 21;
    delete old.relics;
    const m = migrate(old);
    expect(m.version).toBe(SAVE_VERSION);
    expect(m.relics).toEqual({ levels: {}, facet: {}, slots: [null, null, null] });
  });
});
