import type { Faction, HeroRarity } from '@/core/types';
import type { HeroDef } from '@/core/content';
import type { MaterialId } from '@/save/schema';

/**
 * Свитки призыва. У каждого свой пул героев, шансы редкости и гарантия.
 * Сумрачные герои выпадают только из свитка Сумрака, мифические — только из золотого.
 */
export type ScrollId = 'basic' | 'ancient' | 'faction' | 'void' | 'gold';

export interface ScrollDef {
  id: ScrollId;
  material: MaterialId;
  name: string;
  desc: string;
  color: string;
  /** Шансы редкости (в сумме 1). */
  rates: Partial<Record<HeroRarity, number>>;
  /** Кто может выпасть (faction — выбранная фракция для фракционного свитка). */
  pool: (h: HeroDef, faction?: Faction) => boolean;
  /** Гарантия лучшей редкости не позже этого призыва. */
  pity: { rarity: HeroRarity; at: number };
  /** Мягкая гарантия: с призыва from шанс лучшей редкости растёт на step за каждый призыв. */
  soft: { from: number; step: number };
  /** Вторая гарантия: эта редкость или лучше хотя бы раз за столько призывов. */
  floor?: { rarity: HeroRarity; every: number };
  /** Нужно выбрать фракцию перед призывом. */
  chooseFaction?: boolean;
}

const base = (h: HeroDef) => !h.pool;
const atLeastRare = (h: HeroDef) => h.rarity !== 'common';

export const SCROLLS: ScrollDef[] = [
  {
    id: 'basic',
    material: 'scroll',
    name: 'Свиток призыва',
    desc: 'Любой герой из обычного пула. Призыв за осколки работает так же.',
    color: '#a37cff',
    rates: { common: 0.605, rare: 0.32, epic: 0.07, legendary: 0.005 },
    pool: base,
    pity: { rarity: 'legendary', at: 200 },
    soft: { from: 150, step: 0.02 },
    floor: { rarity: 'epic', every: 30 },
  },
  {
    id: 'ancient',
    material: 'ancientScroll',
    name: 'Древний свиток',
    desc: 'Только редкие и лучше: обычных героев не бывает.',
    color: '#5fa8ff',
    rates: { rare: 0.915, epic: 0.08, legendary: 0.005 },
    pool: (h) => base(h) && atLeastRare(h),
    pity: { rarity: 'legendary', at: 180 },
    soft: { from: 140, step: 0.02 },
    floor: { rarity: 'epic', every: 20 },
  },
  {
    id: 'faction',
    material: 'factionScroll',
    name: 'Свиток фракции',
    desc: 'Вы выбираете фракцию — выпадают только её герои, от редких.',
    color: '#5fb070',
    rates: { rare: 0.885, epic: 0.1, legendary: 0.015 },
    pool: (h, f) => base(h) && atLeastRare(h) && h.faction === f,
    pity: { rarity: 'legendary', at: 100 },
    soft: { from: 75, step: 0.03 },
    floor: { rarity: 'epic', every: 15 },
    chooseFaction: true,
  },
  {
    id: 'void',
    material: 'voidScroll',
    name: 'Свиток Сумрака',
    desc: 'Герои Света и Тьмы. Только здесь — сумрачные герои: Нокта, Аурэль, Ирэн и Морок.',
    color: '#c79cff',
    rates: { rare: 0.875, epic: 0.11, legendary: 0.015 },
    pool: (h) =>
      (base(h) && atLeastRare(h) && (h.element === 'light' || h.element === 'dark')) || h.pool === 'void',
    pity: { rarity: 'legendary', at: 90 },
    soft: { from: 70, step: 0.03 },
    floor: { rarity: 'epic', every: 12 },
  },
  {
    id: 'gold',
    material: 'goldScroll',
    name: 'Золотой свиток',
    desc: 'Самый редкий. Эпические, легендарные и мифические герои. Легендарный — хотя бы раз за 10 свитков, мифический — не позже 50-го.',
    color: '#f0c860',
    rates: { epic: 0.835, legendary: 0.15, mythic: 0.015 },
    pool: (h) => (base(h) && (h.rarity === 'epic' || h.rarity === 'legendary')) || h.pool === 'gold',
    pity: { rarity: 'mythic', at: 50 },
    soft: { from: 35, step: 0.06 },
    floor: { rarity: 'legendary', every: 10 },
  },
];

export function scrollDef(id: ScrollId): ScrollDef {
  return SCROLLS.find((s) => s.id === id)!;
}
