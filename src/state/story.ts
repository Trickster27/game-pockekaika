import { STORY, branchDef, storyFor, storyScene, stageById, type StoryScene } from '@/content';
import { grantReward, isStageUnlocked, type ShopReward } from '@/game';
import { useGame } from './store';

/** Не просмотренная ли сцена. */
function unseen(id: string): boolean {
  return !useGame.getState().save?.story.seen.includes(id);
}

/**
 * Сцена перед боем: вступление главы или тропы, выбор середины главы или встреча с боссом.
 * Если есть непросмотренная — показывает её и запускает бой после, возвращает true.
 */
export function storyBeforeStage(stageId: string, start: () => boolean): boolean {
  const pre = (['intro', 'mid', 'boss'] as const)
    .map((tr) => storyFor(stageId, tr))
    .find((s) => s && unseen(s.id));
  if (!pre) return false;
  useGame.getState().playStory({ id: pre.id, then: () => void start() });
  return true;
}

/** После первой победы над боссом главы или над последним этапом тропы — развязка. */
export function storyAfterStage(stageId: string) {
  const s = storyFor(stageId, 'outro');
  if (s && unseen(s.id)) useGame.getState().playStory({ id: s.id });
}

/**
 * Пропущенная развязка с выбором: босс главы побеждён, а выбор так и не сделан (сцену затёрла другая
 * или игрок вышел из игры). Без выбора не открывается тропа главы — показываем такую сцену снова.
 */
export function missedChoice(): StoryScene | null {
  const save = useGame.getState().save;
  if (!save) return null;
  return (
    STORY.find(
      (s) =>
        s.trigger === 'outro' &&
        !!s.choice &&
        !save.story.picks[s.id] &&
        (save.campaign.stars[s.stage] ?? 0) > 0 &&
        !stageById(s.stage)?.branch,
    ) ?? null
  );
}

export function markStorySeen(id: string) {
  useGame.getState().updateSave((s) => {
    if (!s.story.seen.includes(id)) s.story.seen.push(id);
  });
}

/**
 * Выбор в диалоге: флаг, сдвиг Пути, запись выбора и малая награда. Повторный выбор в той же
 * сцене невозможен — решение окончательное (как в лучших сюжетных играх жанра).
 */
export function chooseStory(sceneId: string, optionId: string): ShopReward | null {
  const scene = storyScene(sceneId);
  const opt = scene?.choice?.options.find((o) => o.id === optionId);
  if (!scene || !opt) return null;
  let reward: ShopReward | null = null;
  useGame.getState().updateSave((s) => {
    if (s.story.picks[sceneId]) return;
    s.story.picks[sceneId] = optionId;
    if (!s.story.flags.includes(opt.flag)) s.story.flags.push(opt.flag);
    s.story.path += opt.path;
    if (opt.reward) {
      grantReward(s, opt.reward, Date.now());
      reward = opt.reward;
    }
  });
  return reward;
}

/** Сцены, доступные в «Летописи»: по прогрессу кампании (даже если игрок их не видел). */
export function chronicle(): { scene: StoryScene; open: boolean }[] {
  const save = useGame.getState().save;
  if (!save) return [];
  const stars = save.campaign.stars;
  const cleared = (id: string) => (stars[id] ?? 0) > 0;
  const reached = (id: string) => isStageUnlocked(save, id) || cleared(id);
  return STORY.filter((s) => stageById(s.stage))
    .filter((s) => {
      // Сцены троп видны только по выбранной тропе.
      const b = stageById(s.stage)?.branch;
      return !b || save.story.flags.includes(branchDef(b)?.flag ?? '');
    })
    .map((scene) => ({
      scene,
      open:
        save.story.seen.includes(scene.id) ||
        (scene.trigger === 'outro' ? cleared(scene.stage) : reached(scene.stage)),
    }));
}
