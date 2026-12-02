import type { UnitSpec } from '@/core/battle';
import type { SaveData } from '@/save/schema';
import { grantReward, periodKey, type ShopReward } from './shop';

/**
 * Герой друга в помощь и очки дружбы (по мотивам «помощников» Summoners War и AFK Arena).
 * Сервер отдаёт сильнейшего героя друга (до 3 раз в день, по разу от друга) и начисляет другу очки дружбы.
 */
export const HELPERS_PER_DAY = 3;

export interface HelperUnit {
  defId: string;
  level: number;
  stars: number;
  awaken?: number;
  awakened?: boolean;
  bond?: number;
  bonus?: Record<string, number>;
  bonusPct?: Record<string, number>;
}

/** Герой друга как боец отряда. */
export function helperSpec(u: HelperUnit): UnitSpec {
  return { ...(u as unknown as UnitSpec), kind: 'hero', helper: true };
}

/** Встать в отряд: в свободную ячейку, а если отряд полон — вместо последнего героя (на этот бой). */
export function withHelper(allies: UnitSpec[], helper?: UnitSpec): UnitSpec[] {
  if (!helper) return allies;
  return allies.length < 5 ? [...allies, helper] : [...allies.slice(0, 4), helper];
}

/** Лавка дружбы: очки дружбы — в материалы (лимиты на неделю). */
export const FRIEND_SHOP: { id: string; price: number; limit: number; reward: ShopReward }[] = [
  { id: 'ancient', price: 100, limit: 2, reward: { materials: { ancientScroll: 1 } } },
  { id: 'dust', price: 50, limit: 4, reward: { materials: { starDust: 15 } } },
  { id: 'tomes', price: 30, limit: 5, reward: { materials: { xpTome: 5 } } },
  { id: 'gold', price: 20, limit: 10, reward: { gold: 20_000 } },
];

export function friendShopBought(save: SaveData, id: string, now: number): number {
  const r = save.friendShop[id];
  return r && r.period === periodKey('week', now) ? r.count : 0;
}

export function buyFriendOffer(save: SaveData, id: string, now: number): true | 'points' | 'limit' | 'none' {
  const o = FRIEND_SHOP.find((x) => x.id === id);
  if (!o) return 'none';
  const n = friendShopBought(save, id, now);
  if (n >= o.limit) return 'limit';
  if (save.friendPoints < o.price) return 'points';
  save.friendPoints -= o.price;
  save.friendShop[id] = { period: periodKey('week', now), count: n + 1 };
  grantReward(save, o.reward, now);
  return true;
}
