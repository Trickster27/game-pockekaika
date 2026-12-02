import { BRANCHES, CHAPTERS, DUNGEONS, HEROES, PATH_THRESHOLD } from '@/content';
import { Rng, hashSeed } from '@/core/rng';
import type { MaterialId, SaveData } from '@/save/schema';
import { scrollDef, type ScrollId } from '@/content/scrolls';
import { grantReward, type ShopReward } from './shop';
import type { QuestEvent } from './quests';
import { unlockRewardSkin } from './skins';

/** Звёзд кампании всего (все этапы глав на 3★). */
export const CAMPAIGN_MAX_STARS = CHAPTERS.reduce((a, c) => a + c.stages.length * 3, 0);

/**
 * «Живая» игра: ограниченные события, повышенный шанс в свитках, сезонный пропуск и достижения.
 * Всё вычисляется по календарю (UTC), без сервера: у всех игроков одинаковые события в одни и те же дни.
 */
const DAY = 86_400_000;
const dayOf = (now: number) => Math.floor(now / DAY);

// ———————————————————— события ————————————————————

export type EventKind = 'summon' | 'campaign' | 'forge' | 'ascent';
export interface EventDef {
  kind: EventKind;
  /** Очки за действия (по событиям ежедневных заданий). */
  points: Partial<Record<QuestEvent, number>>;
  milestones: { points: number; reward: ShopReward }[];
}

/** Событие длится 3 дня, четыре события по кругу (цикл 12 дней). */
export const EVENT_DAYS = 3;
export const EVENTS: EventDef[] = [
  {
    kind: 'summon',
    // Очки за призыв дополнительно зависят от свитка (см. summonEventPoints).
    points: { summon: 1 },
    milestones: [
      { points: 10, reward: { gold: 20_000 } },
      { points: 30, reward: { shards: 100 } },
      { points: 60, reward: { materials: { ancientScroll: 2 } } },
      { points: 100, reward: { materials: { skillBook: 3 } } },
      { points: 160, reward: { materials: { voidScroll: 1 } } },
    ],
  },
  {
    kind: 'campaign',
    points: { campaign: 2, dungeon: 3 },
    milestones: [
      { points: 20, reward: { gold: 20_000 } },
      { points: 50, reward: { energy: 60 } },
      { points: 90, reward: { materials: { xpTome: 10 } } },
      { points: 140, reward: { shards: 150 } },
      { points: 200, reward: { materials: { factionScroll: 1 } } },
    ],
  },
  {
    kind: 'forge',
    points: { upgrade: 2 },
    milestones: [
      { points: 10, reward: { gold: 15_000 } },
      { points: 30, reward: { materials: { ore: 60 } } },
      { points: 60, reward: { materials: { skillBook: 2 } } },
      { points: 100, reward: { shards: 150 } },
      { points: 150, reward: { materials: { ancientScroll: 2 } } },
    ],
  },
  {
    kind: 'ascent',
    points: { tower: 5, arena: 3 },
    milestones: [
      { points: 15, reward: { gold: 20_000 } },
      { points: 40, reward: { materials: { starDust: 30 } } },
      { points: 75, reward: { shards: 120 } },
      { points: 120, reward: { materials: { awakenStone: 3 } } },
      { points: 180, reward: { materials: { goldScroll: 1 } } },
    ],
  },
];

export function currentEvent(now: number) {
  const d = dayOf(now);
  const n = Math.floor(d / EVENT_DAYS);
  const def = EVENTS[n % EVENTS.length]!;
  return { def, key: `${def.kind}-${n}`, endsAt: (n + 1) * EVENT_DAYS * DAY };
}

function rollEvent(save: SaveData, now: number) {
  const { key } = currentEvent(now);
  if (save.events.key !== key) save.events = { key, points: 0, claimed: [] };
}

/** Очки события за действие. Вызывается из trackQuest. */
export function trackEvent(save: SaveData, event: QuestEvent, n: number, now: number) {
  rollEvent(save, now);
  const { def } = currentEvent(now);
  const per = def.points[event];
  if (per) save.events.points += per * n;
}

/** Дополнительные очки турнира призыва за ценные свитки. */
export const SUMMON_EVENT_WEIGHT: Record<ScrollId, number> = {
  basic: 1,
  ancient: 3,
  faction: 5,
  void: 5,
  gold: 10,
};
export function summonEventPoints(save: SaveData, scroll: ScrollId, count: number, now: number) {
  rollEvent(save, now);
  if (currentEvent(now).def.kind !== 'summon') return;
  // 1 очко уже дал trackQuest('summon'), добавляем разницу.
  save.events.points += (SUMMON_EVENT_WEIGHT[scroll] - 1) * count;
}

export function eventState(save: SaveData, now: number) {
  const ev = currentEvent(now);
  const same = save.events.key === ev.key;
  return { ...ev, points: same ? save.events.points : 0, claimed: same ? save.events.claimed : [] };
}

export function claimEventMilestone(save: SaveData, i: number, now = Date.now()): ShopReward | null {
  rollEvent(save, now);
  const m = currentEvent(now).def.milestones[i];
  if (!m || save.events.claimed.includes(i) || save.events.points < m.points) return null;
  save.events.claimed.push(i);
  grantReward(save, m.reward, now);
  return m.reward;
}

// ———————————————————— повышенный шанс ————————————————————

/** Герой недели в свитке: половина шанса его редкости достаётся ему. Неделя — с понедельника UTC. */
export const RATE_UP_SHARE = 0.5;
export function weekOf(now: number) {
  return Math.floor((dayOf(now) + 3) / 7);
}
export function featuredHero(scroll: ScrollId, now: number): string | null {
  const def = scrollDef(scroll);
  const top = scroll === 'gold' ? 'mythic' : 'legendary';
  if (scroll === 'basic' || scroll === 'ancient' || scroll === 'faction') return null;
  const pool = HEROES.filter((h) => def.pool(h) && h.rarity === top).sort((a, b) => a.id.localeCompare(b.id));
  if (!pool.length) return null;
  return pool[weekOf(now) % pool.length]!.id;
}
export function rateUpEndsAt(now: number) {
  return ((weekOf(now) + 1) * 7 - 3) * DAY;
}

// ———————————————————— сезонный пропуск ————————————————————

/**
 * Сезон — 28 дней, 50 уровней по 100 опыта. Опыт: очки ежедневных заданий, ежедневный вход
 * и недельные задания сезона (6 в неделю, свои у каждой недели). Чтобы взять 50-й уровень,
 * нужно играть почти каждый день — как в пропусках лучших игр жанра.
 * После 50-го уровня каждые 200 опыта — бонусный сундук (без ограничения, но не больше 30 за сезон).
 */
export const PASS_DAYS = 28;
export const PASS_LEVELS = 50;
export const PASS_XP_PER_LEVEL = 100;
export const PASS_MAX_XP = PASS_LEVELS * PASS_XP_PER_LEVEL;
export const PASS_BONUS_XP = 200;
export const PASS_BONUS_MAX = 30;
export const PASS_BONUS_REWARD: ShopReward = {
  gold: 25_000,
  materials: { soulEssence: 25, starDust: 8 },
};
/** Открыть премиум-линию: здесь — за осколки (место под настоящую покупку). */
export const PASS_PREMIUM_SHARDS = 1_500;
/** Облик сезона: премиум-награда последнего уровня, открывается для всех героев. */
export const PASS_SKIN = 'astral';

export interface PassLevel {
  level: number;
  free: ShopReward;
  premium: ShopReward;
  /** Ключевой уровень (каждый 10-й): крупнее в интерфейсе. */
  big?: boolean;
  /** Облик в премиум-линии. */
  skin?: string;
}
export const PASS_REWARDS: PassLevel[] = Array.from({ length: PASS_LEVELS }, (_, i) => {
  const l = i + 1;
  const free: ShopReward =
    l === 50
      ? { shards: 300, materials: { ancientScroll: 2, soulEssence: 120 } }
      : l % 10 === 0
        ? { shards: 150, materials: { ancientScroll: 1, soulEssence: 40 } }
        : l === 25
          ? { materials: { awakenStone: 5, soulEssence: 40 } }
          : l % 5 === 0
            ? { materials: { skillBook: 1, starDust: 15 } }
            : l % 2 === 0
              ? { materials: { xpTome: 3 } }
              : { gold: 8_000 + 400 * l };
  const premium: ShopReward =
    l === 50
      ? { materials: { goldScroll: 1, awakenSigil: 3 }, shards: 300 }
      : l % 10 === 0
        ? { materials: { voidScroll: 1, awakenSigil: 2 }, shards: 100 }
        : l % 5 === 0
          ? { materials: { skillBook: 2, awakenStone: 3 } }
          : l % 3 === 0
            ? { materials: { ancientScroll: 1 } }
            : l % 4 === 0
              ? { materials: { soulEssence: 60 } }
              : { shards: 40, materials: { ore: 20 } };
  return {
    level: l,
    free,
    premium,
    ...(l % 10 === 0 ? { big: true } : {}),
    ...(l === 50 ? { skin: PASS_SKIN } : {}),
  };
});

/** Недельные задания сезона: из пула каждую неделю выпадают 6. */
export interface PassMission {
  id: string;
  event: QuestEvent;
  goal: number;
  xp: number;
}
export const PASS_MISSIONS: PassMission[] = [
  { id: 'campaign', event: 'campaign', goal: 25, xp: 75 },
  { id: 'dungeon', event: 'dungeon', goal: 20, xp: 75 },
  { id: 'tower', event: 'tower', goal: 5, xp: 60 },
  { id: 'arena', event: 'arena', goal: 12, xp: 60 },
  { id: 'raid', event: 'raid', goal: 4, xp: 75 },
  { id: 'expedition', event: 'expedition', goal: 6, xp: 60 },
  { id: 'clan', event: 'clan', goal: 4, xp: 75 },
  { id: 'summon', event: 'summon', goal: 15, xp: 55 },
  { id: 'upgrade', event: 'upgrade', goal: 12, xp: 55 },
  { id: 'idle', event: 'idle', goal: 10, xp: 50 },
];
export const PASS_MISSIONS_PER_WEEK = 6;

export function currentSeason(now: number) {
  const s = Math.floor(dayOf(now) / PASS_DAYS);
  return { season: s, endsAt: (s + 1) * PASS_DAYS * DAY };
}
/** Неделя сезона (0..3), её ключ и конец. */
export function passWeek(now: number) {
  const { season } = currentSeason(now);
  const week = Math.floor((dayOf(now) - season * PASS_DAYS) / 7);
  return { season, week, key: `${season}:${week}`, endsAt: (season * PASS_DAYS + (week + 1) * 7) * DAY };
}
/** Задания недели: одинаковые у всех игроков (по номеру сезона и недели). */
export function passMissions(now: number): PassMission[] {
  const { key } = passWeek(now);
  const rng = new Rng(hashSeed(`pass:${key}`));
  const pool = [...PASS_MISSIONS];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = rng.int(0, i);
    [pool[i], pool[j]] = [pool[j]!, pool[i]!];
  }
  return pool.slice(0, PASS_MISSIONS_PER_WEEK);
}

function rollPass(save: SaveData, now: number) {
  const { season } = currentSeason(now);
  if (save.pass.season !== season)
    save.pass = {
      season,
      xp: 0,
      premium: false,
      free: [],
      prem: [],
      week: '',
      wprog: {},
      wdone: [],
      bonus: 0,
    };
  const { key } = passWeek(now);
  if (save.pass.week !== key) {
    save.pass.week = key;
    save.pass.wprog = {};
    save.pass.wdone = [];
  }
}
export function passLevel(save: SaveData, now: number): { level: number; xp: number; into: number } {
  rollPass(save, now);
  const level = Math.min(PASS_LEVELS, Math.floor(save.pass.xp / PASS_XP_PER_LEVEL));
  const into = level >= PASS_LEVELS ? save.pass.xp - PASS_MAX_XP : save.pass.xp % PASS_XP_PER_LEVEL;
  return { level, xp: save.pass.xp, into };
}
/** Опыт пропуска: очки ежедневных заданий, ежедневный вход и недельные задания. */
export function addPassXp(save: SaveData, n: number, now: number) {
  rollPass(save, now);
  save.pass.xp = Math.min(PASS_MAX_XP + PASS_BONUS_XP * PASS_BONUS_MAX, save.pass.xp + n);
}
/** Прогресс недельных заданий (из trackQuest). Выполненное задание сразу даёт опыт. */
export function trackPassMission(save: SaveData, event: QuestEvent, n: number, now: number) {
  rollPass(save, now);
  for (const m of passMissions(now)) {
    if (m.event !== event || save.pass.wdone.includes(m.id)) continue;
    const v = Math.min(m.goal, (save.pass.wprog[m.id] ?? 0) + n);
    save.pass.wprog[m.id] = v;
    if (v >= m.goal) {
      save.pass.wdone.push(m.id);
      addPassXp(save, m.xp, now);
    }
  }
}
export function passMissionState(save: SaveData, now: number) {
  rollPass(save, now);
  return passMissions(now).map((m) => ({
    def: m,
    value: save.pass.wprog[m.id] ?? 0,
    done: save.pass.wdone.includes(m.id),
  }));
}
export type PassError = 'level' | 'claimed' | 'premium';
export function claimPass(
  save: SaveData,
  level: number,
  track: 'free' | 'premium',
  now = Date.now(),
): ShopReward | PassError {
  rollPass(save, now);
  const def = PASS_REWARDS[level - 1];
  if (!def || passLevel(save, now).level < level) return 'level';
  const list = track === 'free' ? save.pass.free : save.pass.prem;
  if (list.includes(level)) return 'claimed';
  if (track === 'premium' && !save.pass.premium) return 'premium';
  list.push(level);
  const r = track === 'free' ? def.free : def.premium;
  grantReward(save, r, now);
  if (track === 'premium' && def.skin) unlockRewardSkin(save, def.skin);
  return r;
}
/** Бонусные сундуки после 50-го уровня: сколько можно открыть сейчас. */
export function passBonusReady(save: SaveData, now: number): number {
  rollPass(save, now);
  const earned = Math.min(
    PASS_BONUS_MAX,
    Math.floor(Math.max(0, save.pass.xp - PASS_MAX_XP) / PASS_BONUS_XP),
  );
  return Math.max(0, earned - save.pass.bonus);
}
export function claimPassBonus(save: SaveData, now = Date.now()): ShopReward | null {
  if (passBonusReady(save, now) <= 0) return null;
  save.pass.bonus += 1;
  grantReward(save, PASS_BONUS_REWARD, now);
  return PASS_BONUS_REWARD;
}
export function buyPremium(save: SaveData, now = Date.now()): true | 'noShards' | 'already' {
  rollPass(save, now);
  if (save.pass.premium) return 'already';
  if (save.currencies.shards < PASS_PREMIUM_SHARDS) return 'noShards';
  save.currencies.shards -= PASS_PREMIUM_SHARDS;
  save.pass.premium = true;
  return true;
}
export function passClaimable(save: SaveData, now: number): number {
  const { level } = passLevel(save, now);
  let n = passBonusReady(save, now);
  for (let l = 1; l <= level; l++) {
    if (!save.pass.free.includes(l)) n++;
    if (save.pass.premium && !save.pass.prem.includes(l)) n++;
  }
  return n;
}

// ———————————————————— достижения ————————————————————

export type AchievementCat = 'battle' | 'heroes' | 'story' | 'gear' | 'world';
export const ACH_CATS: AchievementCat[] = ['battle', 'heroes', 'story', 'gear', 'world'];

export interface AchievementDef {
  id: string;
  cat: AchievementCat;
  /** Пороги ступеней и награда за каждую. */
  steps: number[];
  reward: (step: number) => ShopReward;
  value: (s: SaveData) => number;
}

const rarityOf = (heroId: string) => HEROES.find((d) => d.id === heroId)?.rarity;
const distinct = (s: SaveData, f: (heroId: string) => boolean) =>
  new Set(s.heroes.filter((h) => f(h.heroId)).map((h) => h.heroId)).size;
const shardsBy = (base: number) => (i: number) => ({ shards: base * (i + 1) });
const mats =
  (m: Partial<Record<MaterialId, number>>) =>
  (i: number): ShopReward => ({
    materials: Object.fromEntries(Object.entries(m).map(([k, v]) => [k, (v ?? 0) * (i + 1)])),
  });
const cleared = (s: SaveData, id: string) => (s.campaign.stars[id] ?? 0) > 0;

export const ACHIEVEMENTS: AchievementDef[] = [
  // ——— бои ———
  {
    id: 'wins',
    cat: 'battle',
    steps: [10, 50, 200, 1000, 3000],
    reward: shardsBy(30),
    value: (s) => s.stats.battlesWon,
  },
  {
    id: 'tower',
    cat: 'battle',
    steps: [10, 25, 50, 75, 100, 150],
    reward: mats({ skillBook: 1, awakenStone: 1 }),
    value: (s) => s.tower.floor,
  },
  {
    id: 'dungeonDeep',
    cat: 'battle',
    steps: [5, 10, 20, 30],
    reward: mats({ ore: 40, soulEssence: 20 }),
    value: (s) => Math.max(0, ...Object.values(s.dungeons)),
  },
  {
    id: 'dungeonAll',
    cat: 'battle',
    steps: [15, 40, 70, DUNGEONS.length * 30],
    reward: shardsBy(60),
    value: (s) => Object.values(s.dungeons).reduce((a, b) => a + b, 0),
  },
  {
    id: 'arenaWins',
    cat: 'battle',
    steps: [5, 25, 100, 300],
    reward: shardsBy(40),
    value: (s) => s.arena.wins,
  },
  {
    id: 'arenaRating',
    cat: 'battle',
    steps: [1100, 1300, 1600, 2000],
    reward: (i) => ({ shards: 80 * (i + 1), materials: { ancientScroll: 1 } }),
    value: (s) => Math.max(s.arena.rating, s.arena.seasonBest ?? 0),
  },
  {
    id: 'raidDiff',
    cat: 'battle',
    steps: [1, 2, 3, 4, 5],
    reward: (i) => ({ materials: { awakenSigil: i + 1, soulEssence: 50 * (i + 1) } }),
    value: (s) => s.raid.unlocked ?? 0,
  },
  {
    id: 'raidBest',
    cat: 'battle',
    steps: [200_000, 1_000_000, 5_000_000, 20_000_000],
    reward: shardsBy(70),
    value: (s) => s.stats.raidBest ?? 0,
  },

  // ——— герои ———
  {
    id: 'summons',
    cat: 'heroes',
    steps: [10, 50, 200, 500, 1000],
    reward: (i) => ({ materials: { ancientScroll: i + 1 } }),
    value: (s) => s.summon.total,
  },
  {
    id: 'collection',
    cat: 'heroes',
    steps: [10, 20, 30, 40, 50],
    reward: shardsBy(50),
    value: (s) => distinct(s, () => true),
  },
  {
    id: 'legendary',
    cat: 'heroes',
    steps: [1, 3, 6, 10],
    reward: shardsBy(100),
    value: (s) => distinct(s, (id) => rarityOf(id) === 'legendary'),
  },
  {
    id: 'mythic',
    cat: 'heroes',
    steps: [1, 2, 4],
    reward: (i) => ({ shards: 200 * (i + 1) }),
    value: (s) => distinct(s, (id) => rarityOf(id) === 'mythic'),
  },
  {
    id: 'fusion',
    cat: 'heroes',
    steps: [1, 2],
    reward: () => ({ materials: { voidScroll: 1 } }),
    value: (s) => distinct(s, (id) => HEROES.find((d) => d.id === id)?.pool === 'fusion'),
  },
  {
    id: 'sixstar',
    cat: 'heroes',
    steps: [1, 3, 5, 10],
    reward: (i) => ({ materials: { awakenStone: 3 * (i + 1) } }),
    value: (s) => s.heroes.filter((h) => h.stars >= 6).length,
  },
  {
    id: 'maxLevel',
    cat: 'heroes',
    steps: [1, 5, 10, 20],
    reward: mats({ xpTome: 10 }),
    value: (s) => s.heroes.filter((h) => h.level >= 60).length,
  },
  {
    id: 'awaken',
    cat: 'heroes',
    steps: [1, 5, 12, 25],
    reward: (i) => ({ materials: { awakenSigil: 2 * (i + 1) } }),
    value: (s) => s.heroes.reduce((a, h) => a + (h.awaken ?? 0), 0),
  },
  {
    id: 'awakenFull',
    cat: 'heroes',
    steps: [1, 3, 6],
    reward: (i) => ({ shards: 250 * (i + 1) }),
    value: (s) => s.heroes.filter((h) => (h.awaken ?? 0) >= 3).length,
  },
  {
    id: 'bond',
    cat: 'heroes',
    steps: [1, 3, 8],
    reward: mats({ soulEssence: 120 }),
    value: (s) => s.heroes.filter((h) => (h.bond ?? 0) >= 5).length,
  },
  {
    id: 'skills',
    cat: 'heroes',
    steps: [1, 10, 30, 60],
    reward: (i) => ({ materials: { skillBook: 2 * (i + 1) } }),
    value: (s) => s.heroes.reduce((a, h) => a + (h.skillLv ?? []).filter((x) => x >= 4).length, 0),
  },
  {
    id: 'skins',
    cat: 'heroes',
    steps: [1, 5, 15],
    reward: shardsBy(60),
    value: (s) => s.skins.filter((k) => !k.startsWith('*:')).length,
  },

  // ——— сюжет ———
  {
    id: 'chapters',
    cat: 'story',
    steps: [1, 2, 4, 6, 8, 13, 18],
    reward: (i) => ({ shards: 100 * (i + 1) }),
    value: (s) => CHAPTERS.filter((c) => c.stages.every((st) => cleared(s, st.id))).length,
  },
  {
    id: 'stars',
    cat: 'story',
    steps: [30, 80, 140, 240, 360, CAMPAIGN_MAX_STARS],
    reward: shardsBy(40),
    value: (s) =>
      CHAPTERS.reduce((a, c) => a + c.stages.reduce((b, st) => b + (s.campaign.stars[st.id] ?? 0), 0), 0),
  },
  {
    id: 'choices',
    cat: 'story',
    steps: [3, 8, 16, 26, 36],
    reward: shardsBy(50),
    value: (s) => Object.keys(s.story.picks).length,
  },
  {
    id: 'path',
    cat: 'story',
    steps: [PATH_THRESHOLD, PATH_THRESHOLD * 2],
    reward: (i) => ({ materials: { ancientScroll: 1 + i, soulEssence: 80 } }),
    value: (s) => Math.abs(s.story.path),
  },
  {
    id: 'branches',
    cat: 'story',
    // По одной тропе на главу: вторую закрывает выбор.
    steps: [1, 4, 9, new Set(BRANCHES.map((b) => b.chapter)).size],
    reward: (i) => ({ shards: 120 * (i + 1) }),
    value: (s) => BRANCHES.filter((b) => b.stages.every((st) => cleared(s, st.id))).length,
  },
  {
    id: 'storyHeroes',
    cat: 'story',
    steps: [1, 2, 4, 8],
    reward: (i) => ({ materials: { awakenStone: 4 * (i + 1) } }),
    value: (s) => distinct(s, (id) => HEROES.find((d) => d.id === id)?.pool === 'story'),
  },

  // ——— снаряжение и святилище ———
  {
    id: 'gear',
    cat: 'gear',
    steps: [1, 5, 15, 30],
    reward: mats({ ore: 50 }),
    value: (s) => s.items.filter((i) => i.level >= 15).length,
  },
  {
    id: 'gearLegend',
    cat: 'gear',
    steps: [1, 6, 18, 36],
    reward: shardsBy(40),
    value: (s) => s.items.filter((i) => i.rarity === 'legendary').length,
  },
  {
    id: 'fullSet',
    cat: 'gear',
    steps: [1, 3, 5],
    reward: mats({ ore: 80, starDust: 10 }),
    value: (s) =>
      s.heroes.filter((h) => {
        const by = new Map<string, number>();
        for (const it of s.items) if (it.heroUid === h.uid) by.set(it.set, (by.get(it.set) ?? 0) + 1);
        return [...by.values()].some((n) => n >= 4);
      }).length,
  },
  {
    id: 'release',
    cat: 'gear',
    steps: [10, 50, 200],
    reward: mats({ soulEssence: 60 }),
    value: (s) => s.sanctum.released,
  },
  {
    id: 'forge',
    cat: 'gear',
    steps: [1, 5, 20],
    reward: (i) => ({ materials: { awakenSigil: i + 1 } }),
    value: (s) => s.sanctum.forged,
  },

  // ——— мир и клан ———
  {
    id: 'camp',
    cat: 'world',
    steps: [3, 6, 10],
    reward: (i) => ({ gold: 50_000 * (i + 1) }),
    value: (s) => s.camp.level,
  },
  {
    id: 'expeditions',
    cat: 'world',
    steps: [5, 25, 100, 300],
    reward: (i) => ({ gold: 30_000 * (i + 1) }),
    value: (s) => s.stats.expeditions ?? 0,
  },
  {
    id: 'clan',
    cat: 'world',
    steps: [5, 30, 100, 300],
    reward: (i) => ({ shards: 50 * (i + 1), materials: { soulEssence: 30 * (i + 1) } }),
    value: (s) => s.stats.clan ?? 0,
  },
  {
    id: 'login',
    cat: 'world',
    steps: [7, 28, 90, 180],
    reward: shardsBy(60),
    value: (s) => s.login.claimed,
  },
];

/** Трофеи — по одному за каждую полученную ступень; рубежи трофеев дают особые награды. */
export interface TrophyMilestone {
  at: number;
  reward: ShopReward;
  skin?: string;
}
export const TROPHY_SKIN = 'ember';
export const TROPHY_MILESTONES: TrophyMilestone[] = [
  { at: 10, reward: { shards: 200 } },
  { at: 25, reward: { materials: { ancientScroll: 3, soulEssence: 150 } } },
  { at: 45, reward: { shards: 300, materials: { awakenSigil: 4 } }, skin: TROPHY_SKIN },
  { at: 70, reward: { materials: { voidScroll: 1, awakenSigil: 6 } } },
  { at: 100, reward: { materials: { goldScroll: 1 }, shards: 500 } },
];
export const ACH_TOTAL_STEPS = ACHIEVEMENTS.reduce((a, x) => a + x.steps.length, 0);

export function trophies(save: SaveData): number {
  return save.achievements.filter((k) => !k.startsWith('trophy:')).length;
}

export function achievementState(save: SaveData) {
  return ACHIEVEMENTS.map((a) => {
    const v = a.value(save);
    return {
      def: a,
      value: v,
      steps: a.steps.map((need, i) => ({
        need,
        done: v >= need,
        claimed: save.achievements.includes(`${a.id}:${i}`),
      })),
    };
  });
}
export function claimAchievement(
  save: SaveData,
  id: string,
  step: number,
  now = Date.now(),
): ShopReward | null {
  const a = ACHIEVEMENTS.find((x) => x.id === id);
  const need = a?.steps[step];
  const key = `${id}:${step}`;
  if (!a || need == null || save.achievements.includes(key) || a.value(save) < need) return null;
  // Ступени берутся по порядку.
  if (step > 0 && !save.achievements.includes(`${id}:${step - 1}`)) return null;
  save.achievements.push(key);
  const r = a.reward(step);
  grantReward(save, r, now);
  return r;
}
/** Забрать все готовые ступени разом; вернёт число полученных ступеней. */
export function claimAllAchievements(save: SaveData, now = Date.now()): number {
  let n = 0;
  for (let again = true; again;) {
    again = false;
    for (const a of achievementState(save)) {
      const i = a.steps.findIndex((s) => !s.claimed);
      if (i >= 0 && a.steps[i]!.done && claimAchievement(save, a.def.id, i, now)) {
        n++;
        again = true;
      }
    }
  }
  return n;
}
export function trophyState(save: SaveData) {
  const have = trophies(save);
  return TROPHY_MILESTONES.map((m, i) => ({
    ...m,
    done: have >= m.at,
    claimed: save.achievements.includes(`trophy:${i}`),
  }));
}
export function claimTrophy(save: SaveData, i: number, now = Date.now()): ShopReward | null {
  const m = TROPHY_MILESTONES[i];
  if (!m || trophies(save) < m.at || save.achievements.includes(`trophy:${i}`)) return null;
  save.achievements.push(`trophy:${i}`);
  grantReward(save, m.reward, now);
  if (m.skin) unlockRewardSkin(save, m.skin);
  return m.reward;
}
export function achievementsClaimable(save: SaveData): number {
  const steps = achievementState(save).reduce(
    (n, a) => n + (a.steps.find((s) => !s.claimed)?.done ? 1 : 0),
    0,
  );
  return steps + trophyState(save).filter((m) => m.done && !m.claimed).length;
}

/** Есть ли что забрать (для красной точки): события, пропуск, достижения. */
export function liveopsReady(save: SaveData, now: number): number {
  const ev = eventState(save, now);
  const evReady = ev.def.milestones.filter((m, i) => ev.points >= m.points && !ev.claimed.includes(i)).length;
  return evReady + passClaimable(save, now) + achievementsClaimable(save);
}
