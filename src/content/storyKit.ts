/** Типы и помощники сюжета (отдельно от глав, чтобы не было циклических импортов). */
import type { SceneKey } from '@/render/pixi/battle/background';
import type { ShopReward } from '@/game/shop';

export type StorySpeaker =
  | 'narrator'
  | 'warden'
  | 'selesta'
  | 'rikht'
  | 'veila'
  | 'abbess'
  | 'kharras'
  | 'emberlord'
  | 'torvald'
  | 'morok'
  | 'aurel'
  | 'nocta'
  | 'eclipse_queen'
  | 'solarion'
  | 'storm_king'
  | 'valeria'
  | 'star_devourer'
  | 'void_herald'
  | 'colossus'
  | 'irma'
  | 'ashkar'
  | 'nyxara'
  | 'varkan'
  | 'lilith'
  | 'ilia'
  | 'sahra'
  | 'kaelen'
  | 'sun_eater'
  | 'devourer_avatar'
  // Книги III–IV: спутники
  | 'ingrid'
  | 'edmund'
  | 'yagna'
  | 'freya'
  | 'mirel'
  | 'drake'
  | 'raksar'
  | 'somnia'
  | 'kain'
  | 'astrea'
  // …искупленные (как герои)
  | 'morana_dawn'
  | 'orvin_dawn'
  | 'irel_dawn'
  | 'ignar_dawn'
  // …и противники
  | 'morana'
  | 'orvin'
  | 'rot_mother'
  | 'grand_engine'
  | 'irel'
  | 'kraken'
  | 'ignar'
  | 'nightmare_king'
  | 'void_prince'
  | 'devourer';

export interface StoryLine {
  who: StorySpeaker;
  ru: string;
  en: string;
  /** Реплика звучит, только если поставлен этот флаг (прошлый выбор игрока). */
  if?: string;
  /** …или только если флага нет. */
  ifNot?: string;
}

/** Вариант ответа в диалоге. */
export interface StoryChoice {
  id: string;
  ru: string;
  en: string;
  /** Сдвиг Пути: +1 — к Заре, −1 — к Пеплу. */
  path: 1 | -1;
  /** Флаг выбора — его помнят следующие главы. */
  flag: string;
  /** Что отвечают на выбор. */
  reply: StoryLine[];
  /** Малая награда сразу. */
  reward?: ShopReward;
  /** Открывает боковую тропу кампании. */
  branch?: string;
}

export interface StoryScene {
  id: string;
  chapter: number;
  trigger: 'intro' | 'mid' | 'boss' | 'outro';
  /** Этап, к которому привязана сцена (основной или этап тропы). */
  stage: string;
  scene: SceneKey | 'rift';
  title: { ru: string; en: string };
  lines: StoryLine[];
  /** Выбор в конце сцены. */
  choice?: { prompt: { ru: string; en: string }; options: StoryChoice[] };
}

export const L = (who: StorySpeaker, ru: string, en: string): StoryLine => ({ who, ru, en });
/** Реплика при флаге. */
export const LIf = (flag: string, who: StorySpeaker, ru: string, en: string): StoryLine => ({
  who,
  ru,
  en,
  if: flag,
});
/** Реплика без флага. */
export const LNot = (flag: string, who: StorySpeaker, ru: string, en: string): StoryLine => ({
  who,
  ru,
  en,
  ifNot: flag,
});
