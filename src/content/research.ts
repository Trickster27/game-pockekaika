import type { MaterialId } from '@/save/schema';

/**
 * Архив Хранителей — древо исследований лагеря (по мотивам лаборатории Clash of Clans и технологий Rise of Kingdoms).
 *
 * - Три ветви: Хозяйство (добыча и время), Ратное дело (сила отряда), Тайное знание (прокачка и Разлом).
 * - Одно исследование за раз, идёт реальное время (от часа до суток); ускорить можно осколками.
 * - Следующее исследование ветви открывается, когда предыдущее изучено хотя бы до 2-го уровня;
 *   дальние узлы требуют уровень лагеря.
 * - Все 75 уровней — цель на месяцы: бонусы небольшие, но постоянные и для всех боёв/добычи.
 */
export type ResearchBranch = 'economy' | 'war' | 'lore';
export type ResearchId =
  | 'idleGold'
  | 'idleXp'
  | 'expedition'
  | 'training'
  | 'energy'
  | 'atk'
  | 'hp'
  | 'def'
  | 'crit'
  | 'bossDmg'
  | 'riftCoins'
  | 'relicCost'
  | 'awakenTime'
  | 'duoGrowth'
  | 'essence';

export interface ResearchDef {
  id: ResearchId;
  branch: ResearchBranch;
  icon: string;
  /** Прибавка за уровень (доля; для крита — доля шанса). */
  per: number;
  /** Требуемый уровень лагеря. */
  camp: number;
  /** Материал ветви в цене. */
  mat: MaterialId;
}

export const RESEARCH_MAX = 5;

export const RESEARCH: ResearchDef[] = [
  // Хозяйство
  { id: 'idleGold', branch: 'economy', icon: '🪙', per: 0.05, camp: 1, mat: 'xpTome' },
  { id: 'idleXp', branch: 'economy', icon: '📘', per: 0.05, camp: 2, mat: 'xpTome' },
  { id: 'training', branch: 'economy', icon: '🏋', per: 0.08, camp: 3, mat: 'xpTome' },
  { id: 'expedition', branch: 'economy', icon: '🧭', per: 0.06, camp: 4, mat: 'xpTome' },
  { id: 'energy', branch: 'economy', icon: '⚡', per: 0.03, camp: 6, mat: 'xpTome' },
  // Ратное дело
  { id: 'atk', branch: 'war', icon: '⚔', per: 0.02, camp: 2, mat: 'ore' },
  { id: 'hp', branch: 'war', icon: '❤', per: 0.02, camp: 3, mat: 'ore' },
  { id: 'def', branch: 'war', icon: '🛡', per: 0.02, camp: 4, mat: 'ore' },
  { id: 'crit', branch: 'war', icon: '🎯', per: 0.01, camp: 5, mat: 'ore' },
  { id: 'bossDmg', branch: 'war', icon: '👑', per: 0.03, camp: 7, mat: 'ore' },
  // Тайное знание
  { id: 'relicCost', branch: 'lore', icon: '✦', per: 0.08, camp: 3, mat: 'starDust' },
  { id: 'awakenTime', branch: 'lore', icon: '⏳', per: 0.08, camp: 4, mat: 'starDust' },
  { id: 'essence', branch: 'lore', icon: '🔮', per: 0.08, camp: 5, mat: 'starDust' },
  { id: 'duoGrowth', branch: 'lore', icon: '⚭', per: 1, camp: 6, mat: 'starDust' },
  { id: 'riftCoins', branch: 'lore', icon: '◈', per: 0.1, camp: 7, mat: 'starDust' },
];

export const RESEARCH_BRANCHES: ResearchBranch[] = ['economy', 'war', 'lore'];

export function researchDef(id: string): ResearchDef | undefined {
  return RESEARCH.find((r) => r.id === id);
}

/** Цена и время уровня (уровень, который изучаем: 1..5); дальние узлы ветви дороже. */
export function researchCost(def: ResearchDef, level: number): { gold: number; mat: number; hours: number } {
  const idx = RESEARCH.filter((r) => r.branch === def.branch).indexOf(def);
  const tier = 1 + idx * 0.35;
  const mat = def.mat === 'ore' ? 30 : def.mat === 'starDust' ? 12 : 8;
  return {
    gold: Math.round((25_000 * Math.pow(level, 1.6) * tier) / 1000) * 1000,
    mat: Math.round(mat * level * tier),
    hours: [1, 3, 6, 12, 24][level - 1]! * (idx >= 3 ? 1.5 : 1),
  };
}

/** Ускорить: 1 осколок за каждые 6 минут остатка. */
export function researchRushCost(msLeft: number): number {
  return Math.max(1, Math.ceil(msLeft / 360_000));
}
