import type { BattleResult } from '@/core/battle';
import { ALL_STAGES, stageById, type StageDef } from '@/content/campaign';
import { branchDef, type BranchDef } from '@/content/branches';
import { PATH_THRESHOLD } from '@/content/story';
import { grantReward } from './shop';
import { addHero } from './heroes';
import type { SaveData } from '@/save/schema';
import { addHeroXp, addPlayerXp, type LevelUp } from './progression';
import { teamHeroes } from './battleSetup';
import { campaignDropWeights, rollGearDrop } from './forge';
import type { Item } from '@/save/schema';
import { countWin } from './duos';

/** Тропа открыта выбором в сюжете и победой над боссом главы. */
export function isBranchOpen(save: SaveData, b: BranchDef): boolean {
  const boss = ALL_STAGES.find((s) => s.chapter === b.chapter && s.boss);
  return save.story.flags.includes(b.flag) && (save.campaign.stars[boss?.id ?? ''] ?? 0) > 0;
}

/** Этап доступен, если пройден предыдущий (первый доступен всегда). Этапы тропы — по порядку внутри тропы. */
export function isStageUnlocked(save: SaveData, stageId: string): boolean {
  const st = stageById(stageId);
  if (st?.branch) {
    const b = branchDef(st.branch);
    if (!b || !isBranchOpen(save, b)) return false;
    return st.index === 1 || (save.campaign.stars[`${b.id}-${st.index - 1}`] ?? 0) > 0;
  }
  const i = ALL_STAGES.findIndex((s) => s.id === stageId);
  if (i <= 0) return i === 0;
  return (save.campaign.stars[ALL_STAGES[i - 1]!.id] ?? 0) > 0;
}

/** Самый дальний открытый этап — на него ведёт кнопка «В поход». */
export function currentStage(save: SaveData): StageDef {
  let last = ALL_STAGES[0]!;
  for (const s of ALL_STAGES) {
    if (isStageUnlocked(save, s.id)) last = s;
    else break;
  }
  return last;
}

export function chapterStars(save: SaveData, chapter: number): number {
  return ALL_STAGES.filter((s) => s.chapter === chapter).reduce(
    (a, s) => a + (save.campaign.stars[s.id] ?? 0),
    0,
  );
}

export interface StageRewards {
  gold: number;
  shards: number;
  heroXp: number;
  playerXp: number;
  firstClear: boolean;
  levelUps: LevelUp[];
  playerLevelUps: number;
  newStars: number;
  items: Item[];
  ore: number;
  /** Пройдена тропа: её награда и герой, который присоединился. */
  branch?: { id: string; heroUid?: string };
}

/** Бонус Пути Хранителя к наградам кампании: Заря — +10% опыта героям, Пепел — +10% золота. */
export function pathBonus(save: SaveData): { heroXp: number; gold: number; kind: 'dawn' | 'ember' | null } {
  const p = save.story.path;
  if (p >= PATH_THRESHOLD) return { heroXp: 0.1, gold: 0, kind: 'dawn' };
  if (p <= -PATH_THRESHOLD) return { heroXp: 0, gold: 0.1, kind: 'ember' };
  return { heroXp: 0, gold: 0, kind: null };
}

/** Записывает результат этапа в сейв и выдаёт награды. Поражение даёт треть опыта. */
export function applyStageResult(save: SaveData, stageId: string, result: BattleResult): StageRewards {
  const stage = stageById(stageId);
  if (!stage) throw new Error(`Нет этапа ${stageId}`);
  const win = result.winner === 'ally';
  const prev = save.campaign.stars[stageId] ?? 0;
  const firstClear = win && prev === 0;
  const k = win ? 1 : 0.33;
  const pb = pathBonus(save);
  const gold = win
    ? Math.round((stage.rewards.gold + (firstClear ? stage.firstClear.gold : 0)) * (1 + pb.gold))
    : 0;
  const shards = firstClear ? stage.firstClear.shards : 0;
  const heroXp = Math.round(stage.rewards.heroXp * k * (1 + pb.heroXp));
  const playerXp = Math.round(stage.rewards.playerXp * k);
  save.currencies.gold += gold;
  save.currencies.shards += shards;
  const levelUps: LevelUp[] = [];
  for (const h of teamHeroes(save)) {
    const up = addHeroXp(h, heroXp);
    if (up) levelUps.push(up);
  }
  const playerLevelUps = addPlayerXp(save, playerXp);
  let newStars = 0;
  if (win && result.stars > prev) {
    newStars = result.stars - prev;
    save.campaign.stars[stageId] = result.stars;
  }
  // Трофеи: снаряжение (у босса — всегда) и рунная руда.
  const items: Item[] = [];
  let ore = 0;
  if (win) {
    const drop = rollGearDrop(save, campaignDropWeights(stage.chapter), stage.boss ? 1 : 0.35);
    if (drop) items.push(drop);
    ore = 2 + stage.chapter * 2 + (stage.boss ? 10 : 0);
    save.materials.ore += ore;
  }
  if (win) countWin(save);
  else save.stats.battlesLost += 1;
  // Конец тропы: её награда и, на тропе Зари, герой в отряд.
  let branch: StageRewards['branch'];
  if (firstClear && stage.branch && stage.boss) {
    const b = branchDef(stage.branch);
    if (b) {
      grantReward(save, b.reward, Date.now());
      branch = { id: b.id };
      if (b.hero && !save.heroes.some((h) => h.heroId === b.hero)) branch.heroUid = addHero(save, b.hero).uid;
    }
  }
  return {
    gold,
    shards,
    heroXp,
    playerXp,
    firstClear,
    levelUps,
    playerLevelUps,
    newStars,
    items,
    ore,
    branch,
  };
}
