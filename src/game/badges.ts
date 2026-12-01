import { heroLevelCap, maxLevel, maxStarsOf, MAX_STARS } from '@/core/stats';
import { heroDef } from '@/content';
import { SLOTS } from '@/content/gear';
import type { SaveData } from '@/save/schema';
import { teamHeroes } from './battleSetup';
import { heroItems } from './gear';
import { starUpCost } from './heroes';
import { questsReady } from './quests';
import { canClaimLogin } from './login';
import { battlesLeft, canClaimLeague } from './arena';
import { pendingIdle, IDLE_CAP_MS } from './idle';
import { canUpgradeCamp } from './camp';
import { liveopsReady } from './liveops';
import { activeParties, expeditionParties, expeditionsReady } from './expeditions';
import { raidAttemptsLeft, raidClaimable } from './raid';
import { trialAttemptsLeft } from './trial';
import { unreadMail } from './mail';
import { periodKey } from './shop';

/**
 * Красные точки: где игрока ждёт действие. Правило жанра — точка только там,
 * где действие доступно прямо сейчас и ведёт к прогрессу, иначе точки перестают замечать.
 */
export interface Badges {
  /** Герою команды можно поднять уровень томами или звёзды; пустой слот при свободном предмете. */
  heroes: boolean;
  /** В команде меньше пяти героев, хотя героев хватает. */
  team: boolean;
  /** Есть свитки призыва. */
  summon: boolean;
  quests: boolean;
  arena: boolean;
  /** Сундук лагеря заполнен больше чем наполовину. */
  idle: boolean;
  /** Лагерь можно улучшить. */
  campUp: boolean;
  /** Тренировка закончилась или есть свободное место. */
  training: boolean;
  /** Награды событий, пропуска и достижений. */
  liveops: boolean;
  /** Экспедиция вернулась или есть свободный отряд и поручения. */
  expeditions: boolean;
  /** Есть попытки рейда или награда недели. */
  raid: boolean;
  /** Остались попытки испытания дня. */
  trial: boolean;
  /** Непрочитанные письма или подарки. */
  mail: boolean;
}

export function computeBadges(save: SaveData, now: number): Badges {
  const team = teamHeroes(save);
  const freeSlots = new Set(save.items.filter((i) => !i.heroUid).map((i) => i.slot));
  const heroes = team.some((h) => {
    const cap = heroLevelCap(heroDef(h.heroId).rarity, h.stars);
    if (h.level < cap && save.materials.xpTome > 0) return true;
    const r = heroDef(h.heroId).rarity;
    if (h.level >= maxLevel(h.stars) && h.stars < Math.min(MAX_STARS, maxStarsOf(r))) {
      const c = starUpCost(h.stars, r);
      if (save.currencies.gold >= c.gold && save.materials.starDust >= c.dust) return true;
    }
    const worn = new Set(heroItems(save, h.uid).map((i) => i.slot));
    return SLOTS.some((s) => !worn.has(s) && freeSlots.has(s));
  });
  return {
    // Ритуал пробуждения закончился — пора забрать.
    heroes: heroes || save.heroes.some((h) => h.awakenAt && now >= h.awakenAt),
    team: save.team.length < Math.min(5, save.heroes.length),
    summon: save.materials.scroll > 0,
    quests: questsReady(save, now) > 0 || canClaimLogin(save, now),
    arena: battlesLeft(save, now) > 0 || canClaimLeague(save, now),
    idle: pendingIdle(save, now).ms >= IDLE_CAP_MS / 2,
    campUp: canUpgradeCamp(save) === true,
    training: save.training.slots.some((s) => now >= s.endAt),
    liveops: liveopsReady(save, now) > 0,
    expeditions:
      expeditionsReady(save, now) > 0 ||
      (activeParties(save) < expeditionParties(save) &&
        (save.expeditions.day !== periodKey('day', now) ||
          save.expeditions.board.some((m) => !m.party && !m.done))),
    raid: raidAttemptsLeft(save, now) > 0 || raidClaimable(save, now) > 0,
    trial: trialAttemptsLeft(save, now) > 0,
    mail: unreadMail(save) > 0,
  };
}
