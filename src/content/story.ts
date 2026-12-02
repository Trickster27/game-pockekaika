/**
 * Сюжет кампании «Каэлмор: Осколки зари».
 *
 * Сто лет назад Солнце раскололось. Его осколки — осколки зари — упали на землю, и с тех пор
 * люди живут у костров, зажжённых от этих осколков. Всё, что остаётся без света, съедает Мгла.
 * Хранитель — тот, кто может держать осколок голыми руками и звать на его свет героев прошлого.
 *
 * Главная тайна, которая раскрывается по главам: Солнце не раскололось само. Его разбили,
 * чтобы спрятать Каэлмор от Пожирателя звёзд. Мгла — его щупальца: она собирает осколки,
 * а кто-то в небе хочет собрать Солнце обратно — и тем самым зажечь маяк для Пожирателя.
 *
 * Игрок не только смотрит: в каждой главе он дважды выбирает — в середине (малый выбор) и после
 * босса (развилка). Каждый выбор сдвигает Путь Хранителя к Заре (милосердие, надежда) или к Пеплу
 * (сила, цена), ставит флаг, который помнят персонажи в следующих главах, а развилка открывает
 * одну из двух боковых троп с разными наградами — за милосердие к поверженному боссу он может
 * присоединиться к Хранителю как герой.
 *
 * Сцены: intro — перед первым этапом главы; mid — перед этапом середины главы; boss — перед боем
 * с боссом (первая попытка); outro — после первой победы над боссом (или над последним этапом тропы).
 */
import { CHAPTER_STORY_1 } from './storyBook1';
import { CHAPTER_STORY_2 } from './storyBook2';
import { CHAPTER_STORY_3 } from './storyBook3';
import { CHAPTER_STORY_4 } from './storyBook4';
import { CHAPTER_STORY_5 } from './storyBook5';
import type { StoryLine, StoryScene } from './storyKit';

export * from './storyKit';

export const STORY: StoryScene[] = [
  ...CHAPTER_STORY_1,
  ...CHAPTER_STORY_2,
  ...CHAPTER_STORY_3,
  ...CHAPTER_STORY_4,
  ...CHAPTER_STORY_5,
];

export function storyFor(stage: string, trigger: StoryScene['trigger']): StoryScene | undefined {
  return STORY.find((s) => s.stage === stage && s.trigger === trigger);
}

export function storyScene(id: string): StoryScene | undefined {
  return STORY.find((s) => s.id === id);
}

/** Реплики сцены с учётом прошлых выборов игрока. */
export function sceneLines(scene: StoryScene, flags: readonly string[]): StoryLine[] {
  return scene.lines.filter((l) => (!l.if || flags.includes(l.if)) && (!l.ifNot || !flags.includes(l.ifNot)));
}

/** Путь Хранителя: порог, с которого действует благословение Зари или клеймо Пепла. */
export const PATH_THRESHOLD = 4;
