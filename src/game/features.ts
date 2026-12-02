import type { SaveData } from '@/save/schema';

/**
 * Постепенное открытие разделов (по мотивам лучших игр жанра: новое — по одному, с подсказкой).
 * Раздел открывается по уровню игрока; Реликварий — с первым Осколком Зари (босс 1-й главы).
 * Когда раздел открылся, в лагере показывается карточка «Открыто новое» (один раз).
 */
export type FeatureId =
  | 'training'
  | 'dungeons'
  | 'expeditions'
  | 'tower'
  | 'arena'
  | 'research'
  | 'clan'
  | 'sanctum'
  | 'raid'
  | 'rift'
  | 'relics';

export interface FeatureDef {
  id: FeatureId;
  /** Экран раздела. */
  screen: string;
  icon: string;
  /** Уровень игрока для открытия (для Реликвария — 0, своё условие). */
  level: number;
}

export const FEATURES: FeatureDef[] = [
  { id: 'training', screen: 'training', icon: '🏋', level: 3 },
  { id: 'dungeons', screen: 'dungeons', icon: '🗝', level: 4 },
  { id: 'expeditions', screen: 'expeditions', icon: '🧭', level: 6 },
  { id: 'tower', screen: 'tower', icon: '🗼', level: 8 },
  { id: 'arena', screen: 'arena', icon: '⚔', level: 10 },
  { id: 'research', screen: 'research', icon: '📜', level: 12 },
  { id: 'clan', screen: 'clan', icon: '🛡', level: 14 },
  { id: 'sanctum', screen: 'sanctum', icon: '🔮', level: 16 },
  { id: 'raid', screen: 'raid', icon: '🐉', level: 20 },
  { id: 'rift', screen: 'rift', icon: '✴', level: 24 },
  { id: 'relics', screen: 'relics', icon: '✦', level: 0 },
];

const relicBossCleared = (save: Pick<SaveData, 'campaign'>) => (save.campaign.stars['1-10'] ?? 0) > 0;

export function featureOpen(save: Pick<SaveData, 'player' | 'campaign'>, id: FeatureId): boolean {
  const f = FEATURES.find((x) => x.id === id)!;
  if (id === 'relics') return relicBossCleared(save);
  return save.player.level >= f.level;
}

export function featureForScreen(screen: string): FeatureDef | undefined {
  return FEATURES.find((f) => f.screen === screen);
}

/** Можно ли открыть экран (у разделов без условий — всегда). */
export function screenOpen(save: Pick<SaveData, 'player' | 'campaign'>, screen: string): boolean {
  const f = featureForScreen(screen);
  return !f || featureOpen(save, f.id);
}

/** Раздел, который открылся, но о нём ещё не рассказали. */
export function newFeature(save: SaveData): FeatureDef | null {
  return FEATURES.find((f) => featureOpen(save, f.id) && !save.seenFeatures.includes(f.id)) ?? null;
}

export function markFeatureSeen(save: SaveData, id: FeatureId) {
  if (!save.seenFeatures.includes(id)) save.seenFeatures.push(id);
}
