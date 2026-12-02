import type { ResearchId } from '@/content/research';
import type { SaveData } from '@/save/schema';
import { claimIdle, pendingIdle, type IdleReward } from './idle';
import { claimExpedition } from './expeditions';
import { claimTraining, trainingDone } from './training';
import { claimAwaken } from './heroes';
import { claimAllMail } from './mail';
import { settleResearch } from './research';
import { trackQuest } from './quests';
import type { ShopReward } from './shop';

/**
 * «Пока вас не было»: всё, что накопилось без игрока, — в одном окне и одной кнопкой
 * (по мотивам сводок возвращения в AFK Arena и Idle Heroes).
 */
export interface AwayReport {
  idle: IdleReward;
  /** Вернувшиеся экспедиции. */
  expeditions: string[];
  /** Герои, чья тренировка закончилась (uid → герой). */
  training: { uid: string; heroId: string }[];
  /** Завершённые ритуалы пробуждения. */
  awaken: { uid: string; heroId: string; stage: number }[];
  /** Исследование, которое закончилось (ещё не засчитано). */
  research: ResearchId | null;
  /** Неполученные подарки в почте. */
  mail: number;
}

export function awayReport(save: SaveData, now: number): AwayReport {
  return {
    idle: pendingIdle(save, now),
    expeditions: save.expeditions.board
      .filter((m) => m.party && !m.done && (m.endAt ?? Infinity) <= now)
      .map((m) => m.id),
    training: save.training.slots
      .filter((s) => trainingDone(s, now))
      .map((s) => ({ uid: s.heroUid, heroId: save.heroes.find((h) => h.uid === s.heroUid)?.heroId ?? '' }))
      .filter((x) => x.heroId),
    awaken: save.heroes
      .filter((h) => h.awakenAt && h.awakenAt <= now)
      .map((h) => ({ uid: h.uid, heroId: h.heroId, stage: h.awaken + 1 })),
    research: save.research.active && save.research.active.endAt <= now ? save.research.active.id : null,
    mail: save.mail.items.filter((m) => m.reward && !m.claimed).length,
  };
}

/** Сколько «новостей» кроме добычи лагеря. */
export function awayNews(r: AwayReport): number {
  return r.expeditions.length + r.training.length + r.awaken.length + (r.research ? 1 : 0) + r.mail;
}

export interface AwayClaimed {
  idle: IdleReward;
  expeditions: ShopReward[];
  training: number;
  awaken: number;
  research: ResearchId | null;
  mail: ShopReward[];
}

/** Забрать всё разом. */
export function claimAllAway(save: SaveData, now: number): AwayClaimed {
  const r = awayReport(save, now);
  const idle = claimIdle(save, now);
  trackQuest(save, 'idle', 1, now);
  const expeditions: ShopReward[] = [];
  for (const id of r.expeditions) {
    const got = claimExpedition(save, id, now);
    if (got) {
      expeditions.push(got);
      trackQuest(save, 'expedition', 1, now);
    }
  }
  let training = 0;
  for (const t of r.training) if (claimTraining(save, t.uid, now)) training++;
  let awaken = 0;
  for (const a of r.awaken) if (typeof claimAwaken(save, a.uid, now) === 'object') awaken++;
  const research = settleResearch(save, now);
  const mail = claimAllMail(save, now);
  return { idle, expeditions, training, awaken, research, mail };
}
