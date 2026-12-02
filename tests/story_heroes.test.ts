import { describe, expect, it } from 'vitest';
import { HEROES, heroDef } from '@/content';
import { SCROLLS } from '@/content/scrolls';
import { isStoryHero } from '@/core/stats';
import { awakenCost } from '@/game/heroes';
import { heroPower } from '@/game';
import type { OwnedHero } from '@/save/schema';

const own = (heroId: string, awaken = 0): OwnedHero => ({
  uid: 'x',
  heroId,
  level: 60,
  xp: 0,
  stars: 6,
  awaken,
  obtainedAt: 0,
});

describe('сюжетные герои', () => {
  const story = HEROES.filter(isStoryHero);
  it('только из кампании: ни в одном свитке их нет', () => {
    expect(story.length).toBeGreaterThan(0);
    for (const sc of SCROLLS) for (const h of story) expect(sc.pool(h, h.faction)).toBe(false);
  });
  it('слабее легендарных из свитков и не пробуждаются', () => {
    const summoned = HEROES.find((h) => h.rarity === 'legendary' && !h.pool && h.role === 'defender')!;
    const ashkar = heroDef('ashkar');
    expect(heroPower(own(ashkar.id))).toBeLessThan(heroPower(own(summoned.id)) * 0.9);
    // Даже мифическая Никсара — ниже легендарки из свитков с пробуждением.
    expect(heroPower(own('nyxara', 3))).toBeLessThan(heroPower(own(summoned.id, 3)));
    expect(awakenCost(own('irma'))).toBeNull();
    expect(awakenCost(own(summoned.id))).not.toBeNull();
  });
});
