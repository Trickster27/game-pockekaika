import { describe, expect, it } from 'vitest';
import { FRIEND_SHOP, buyFriendOffer, helperSpec, withHelper } from '@/game';
import { SocialSim, emptySocialDB } from '@/online/socialSim';
import type { UnitSpec } from '@/core/battle';
import { createNewSave, SAVE_VERSION } from '@/save/schema';
import { migrate } from '@/save/migrations';

const NOW = 1_800_000_000_000;
const DAY = 86_400_000;
const u = (id: string): UnitSpec => ({ defId: id, kind: 'hero', level: 10, stars: 3 });

describe('герой друга в помощь', () => {
  it('встаёт в свободную ячейку, а в полном отряде — вместо последнего', () => {
    const hp = helperSpec({ defId: 'ardan', level: 50, stars: 6 });
    expect(hp).toMatchObject({ kind: 'hero', helper: true });
    expect(withHelper([u('a'), u('b')], hp)).toHaveLength(3);
    const full = withHelper([u('a'), u('b'), u('c'), u('d'), u('e')], hp);
    expect(full).toHaveLength(5);
    expect(full[4]!.defId).toBe('ardan');
    expect(withHelper([u('a')])).toHaveLength(1);
  });

  it('демо-сервер: 3 раза в день, по разу от друга, другу — очки дружбы', () => {
    const sim = new SocialSim(emptySocialDB(), {
      profile: (id: string) => ({
        id,
        nickname: id,
        friendCode: '',
        avatar: 'knight',
        level: 1,
        power: 0,
        arenaRating: 1000,
        lastSeen: 0,
      }),
    } as never);
    const fb = { defId: 'selesta', level: 20, stars: 5 };
    expect(() => sim.useHelper('me', 'x', NOW, false, fb)).toThrow();
    expect(sim.useHelper('me', 'f1', NOW, true, fb).defId).toBe('selesta');
    expect(() => sim.useHelper('me', 'f1', NOW, true, fb)).toThrow();
    sim.useHelper('me', 'f2', NOW, true, fb);
    sim.useHelper('me', 'f3', NOW, true, fb);
    expect(() => sim.useHelper('me', 'f4', NOW, true, fb)).toThrow();
    expect(sim.helperState('me', NOW + DAY).left).toBe(3);
    expect(sim.claimFriendPoints('f1', NOW, 0)).toBe(10);
    expect(sim.claimFriendPoints('f1', NOW, 0)).toBe(0);
  });

  it('лавка дружбы: цена, лимит на неделю', () => {
    const s = createNewSave(NOW);
    s.friendPoints = 1000;
    const gold = s.currencies.gold;
    const o = FRIEND_SHOP.find((x) => x.id === 'gold')!;
    for (let i = 0; i < o.limit; i++) expect(buyFriendOffer(s, 'gold', NOW)).toBe(true);
    expect(buyFriendOffer(s, 'gold', NOW)).toBe('limit');
    expect(s.currencies.gold).toBeGreaterThan(gold);
    expect(s.friendPoints).toBe(1000 - o.price * o.limit);
    s.friendPoints = 0;
    expect(buyFriendOffer(s, 'ancient', NOW)).toBe('points');
  });

  it('сейв v27', () => {
    const old = createNewSave(NOW) as unknown as Record<string, unknown>;
    old.version = 26;
    delete old.friendPoints;
    delete old.friendShop;
    const m = migrate(old) as { version: number; friendPoints: number };
    expect(m.version).toBe(SAVE_VERSION);
    expect(m.friendPoints).toBe(0);
  });
});
