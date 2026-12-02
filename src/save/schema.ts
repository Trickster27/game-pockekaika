import type { ExpeditionState } from '@/game/expeditions';
import type { RaidState } from '@/game/raid';
import type { RiftState } from '@/game/rift';
import type { ResearchState } from '@/game/research';
import type { TaleState } from '@/game/tales';
/**
 * Формат сохранения. При любом изменении структуры:
 * 1) увеличьте SAVE_VERSION;
 * 2) добавьте шаг в migrations.ts, который переводит версию N-1 в N;
 * 3) добавьте тест на этот шаг.
 */
export const SAVE_VERSION = 28;

export type BattleSpeed = 1 | 2 | 3;
export type Locale = 'ru' | 'en' | 'uk';

export interface Settings {
  sound: boolean;
  volume: number;
  /** Фоновая музыка и её громкость. */
  music: boolean;
  musicVolume: number;
  haptics: boolean;
  battleSpeed: BattleSpeed;
  autoBattle: boolean;
  /** В авто-бою сильные навыки (с перезарядкой) нажимает игрок. */
  manualUlts: boolean;
  notifications: boolean;
  locale: Locale;
}

export interface Currencies {
  gold: number;
  /** Осколки зари — премиальная внутриигровая валюта (без реальных платежей). */
  shards: number;
  energy: number;
  /** Когда энергия последний раз пересчитывалась (unix ms). */
  energyUpdatedAt: number;
}

export interface PlayerProfile {
  name: string;
  level: number;
  xp: number;
}

/** Герой в коллекции игрока. */
export interface OwnedHero {
  uid: string;
  heroId: string;
  level: number;
  xp: number;
  stars: number;
  /** Ступень пробуждения 0..3 (только эпические и выше, на 6★ и 60 уровне). */
  awaken: number;
  /** Идёт ритуал следующей ступени пробуждения: до этого момента герой занят. */
  awakenAt?: number;
  /** Узы 0..5: скормленные копии этого же героя. */
  bond?: number;
  /** Под замком: не растворяется, не уходит в горнило и на корм. */
  locked?: boolean;
  obtainedAt: number;
  /** Уровни навыков 1..4 (по порядку навыков героя). */
  skillLv?: number[];
  /** Изученные таланты (id узлов). */
  talents?: string[];
  /** Выбранный облик (ключ арта); нет — облик по умолчанию. */
  skin?: string;
}

export interface CampaignProgress {
  /** Лучшие звёзды по этапам: { '1-3': 2 }. */
  stars: Record<string, number>;
}

/** Материалы прокачки. */
export type MaterialId =
  | 'xpTome'
  | 'starDust'
  | 'awakenStone'
  | 'scroll'
  | 'ore'
  | 'ancientScroll'
  | 'factionScroll'
  | 'voidScroll'
  | 'goldScroll'
  | 'skillBook'
  /** Эссенция душ — из растворённых героев; тратится в Святилище душ. */
  | 'soulEssence'
  /** Печать пробуждения — для II и III ступени пробуждения. */
  | 'awakenSigil';
export const MATERIAL_IDS: readonly MaterialId[] = [
  'xpTome',
  'starDust',
  'awakenStone',
  'scroll',
  'ancientScroll',
  'factionScroll',
  'voidScroll',
  'goldScroll',
  'skillBook',
  'ore',
  'soulEssence',
  'awakenSigil',
];

export interface TeamPreset {
  name: string;
  uids: string[];
}

export interface SummonState {
  /** Состояние RNG призыва: перезагрузка не меняет результат следующего призыва. */
  rng: number;
  /** Призывов подряд без легендарного героя. */
  sinceLegendary: number;
  /** Призывов подряд без эпического или легендарного героя. */
  sinceEpic: number;
  total: number;
  /** Призывов подряд без лучшей редкости — по каждому свитку (кроме обычного). */
  pity: Record<string, number>;
  /** Эпический или лучше: счётчик по свиткам с такой гарантией. */
  epicPity: Record<string, number>;
}

export interface ShopState {
  /** Покупки: id предложения → { период, количество }. */
  bought: Record<string, { period: string; count: number }>;
}

/** Предмет снаряжения. Типы слотов/сетов/характеристик — строки, описанные в content/gear. */
export interface Item {
  uid: string;
  slot: string;
  set: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  level: number;
  main: string;
  /** Доп. характеристики; reforged — эту перековали (перековать можно одну на предмет). */
  subs: { stat: string; value: number; rolls: number; reforged?: boolean }[];
  heroUid: string | null;
  /** Под замком: нельзя продать или разобрать (в том числе массово). */
  locked: boolean;
}

export interface ArenaState {
  rating: number;
  wins: number;
  losses: number;
  /** Бои за день (лимит билетов). */
  day: string;
  battlesToday: number;
  leagueClaimedDay: string;
  /** Номер обновления списка соперников. */
  refresh: number;
  /** Сезон арены (номер двухнедельного периода) и лучший рейтинг за сезон. */
  season?: number;
  seasonBest?: number;
}

export interface MailItem {
  id: string;
  /** Ключи перевода заголовка и текста (или готовый текст). */
  title: string;
  body: string;
  params?: Record<string, string | number>;
  reward?: {
    gold?: number;
    shards?: number;
    energy?: number;
    materials?: Partial<Record<MaterialId, number>>;
  };
  at: number;
  read?: boolean;
  claimed?: boolean;
}

export interface QuestState {
  day: string;
  progress: Record<string, number>;
  claimed: string[];
  chests: number[];
}

export interface LoginState {
  /** День, за который награда уже получена. */
  lastClaimDay: string;
  /** Сколько дней всего получено (номер следующей награды = claimed % 28). */
  claimed: number;
}

export interface ClanSaveState {
  coins: number;
  bought: Record<string, { period: string; count: number }>;
}

export interface SaveData {
  version: number;
  /** Случайный id сейва: пригодится облачной синхронизации. */
  saveId: string;
  createdAt: number;
  updatedAt: number;
  /** Последний момент, когда игрок был в игре: от него считаются idle-награды. */
  lastSeenAt: number;
  player: PlayerProfile;
  currencies: Currencies;
  settings: Settings;
  heroes: OwnedHero[];
  /** uid героев в боевой команде (до 5). */
  team: string[];
  campaign: CampaignProgress;
  /** Счётчик для uid новых героев и предметов. */
  seq: number;
  materials: Record<MaterialId, number>;
  /** Сохранённые составы команды. */
  presets: TeamPreset[];
  idle: { lastClaimAt: number };
  summon: SummonState;
  shop: ShopState;
  items: Item[];
  /** Состояние RNG выпадения и улучшения снаряжения. */
  gearRng: number;
  /** Подземелья: максимальный пройденный уровень. */
  dungeons: Record<string, number>;
  /** Башня: максимальный пройденный этаж. */
  tower: { floor: number };
  arena: ArenaState;
  quests: QuestState;
  login: LoginState;
  /** Клан: монеты клана и покупки в клановом магазине (сам клан живёт на сервере). */
  clan: ClanSaveState;
  /** Обучение: текущий шаг; done — пройдено или пропущено. */
  tutorial: { step: number; done: boolean; rewarded?: boolean };
  /** Текущее событие: его ключ, очки и полученные ступени. */
  events: { key: string; points: number; claimed: number[] };
  /**
   * Сезонный пропуск: сезон, опыт, премиум и полученные награды по уровням;
   * недельные задания (ключ недели, прогресс, выполненные) и открытые бонусные сундуки.
   */
  pass: {
    season: number;
    xp: number;
    premium: boolean;
    free: number[];
    prem: number[];
    week: string;
    wprog: Record<string, number>;
    wdone: string[];
    bonus: number;
  };
  /** Полученные достижения: «id:ступень». */
  achievements: string[];
  /** Уровень лагеря (1..10). */
  camp: { level: number };
  /** Тренировочный зал: кто и до какого времени тренируется. */
  training: { slots: { heroUid: string; startAt: number; endAt: number; xpPerHour: number; gold: number }[] };
  /** Экспедиции: доска поручений на день и отряды в пути. */
  expeditions: ExpeditionState;
  /** Еженедельный рейд: урон за неделю, лучшая попытка, попытки сегодня. */
  raid: RaidState;
  stats: {
    battlesWon: number;
    battlesLost: number;
    expeditions?: number;
    raidBest?: number;
    /** Бои в клане: Страж Разлома и война за зоны. */
    clan?: number;
  };
  /**
   * Сюжет: просмотренные сцены, флаги выборов, Путь (Заря > 0, Пепел < 0)
   * и что выбрано в каждой сцене с выбором.
   */
  story: { seen: string[]; flags: string[]; path: number; picks: Record<string, string> };
  /** Почта: письма от игры (подарки, награды сезонов, возвращение). sent — системные письма, что уже отправлены. */
  mail: { items: MailItem[]; seq: number; sent: string[] };
  /** Испытание дня: попытки сегодня и пройденные уровни по видам испытаний. */
  trial: { day: string; used: number; best: Record<string, number> };
  /** Открытые облики героев. */
  skins: string[];
  /** Святилище душ: жар горнила по редкостям (растёт от неудач) и покупки в лавке эссенции. */
  sanctum: SanctumState;
  /** Парные связки: число побед, где пара сражалась вместе (id связки → победы). */
  duos: Record<string, number>;
  /** Осколки Зари: сияние, выбранная грань и гнёзда реликвария. Сами осколки открываются по условиям. */
  relics: { levels: Record<string, number>; facet: Record<string, 'dawn' | 'ash'>; slots: (string | null)[] };
  /** Глубины Разлома: неделя, текущая вылазка, лучшая глубина и награды за глубину. */
  rift: RiftState;
  /** Архив Хранителей: уровни исследований и идущее исследование. */
  research: ResearchState;
  /** Сказание недели: пройденные акты, знаки и покупки в лавке сказания. */
  tale: TaleState;
  /** Разделы, о чьём открытии уже рассказали (карточка «Открыто новое»). */
  seenFeatures: string[];
  /** Очки дружбы и покупки в лавке дружбы. */
  friendPoints: number;
  friendShop: Record<string, { period: string; count: number }>;
}

export interface SanctumState {
  heat: Record<string, number>;
  bought: Record<string, { period: string; count: number }>;
  /** Сколько героев растворено и переплавлено (для достижений). */
  released: number;
  forged: number;
}

export function newSanctum(): SanctumState {
  return { heat: {}, bought: {}, released: 0, forged: 0 };
}

export const MAX_TEAM = 5;

export const STARTER_HERO_IDS = ['rikht', 'ivy', 'grav', 'chirk', 'dorn'] as const;

export function starterHeroes(now: number): OwnedHero[] {
  return STARTER_HERO_IDS.map((heroId, i) => ({
    uid: `h${i + 1}`,
    heroId,
    level: 1,
    xp: 0,
    stars: 1,
    awaken: 0,
    obtainedAt: now,
  }));
}

export const DEFAULT_SETTINGS: Settings = {
  sound: true,
  volume: 0.7,
  music: true,
  musicVolume: 0.5,
  haptics: true,
  battleSpeed: 1,
  autoBattle: false,
  manualUlts: false,
  notifications: true,
  locale: 'ru',
};

function randomId(): string {
  const c = globalThis.crypto;
  if (c?.randomUUID) return c.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (ch) => {
    const r = (Math.random() * 16) | 0;
    return (ch === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

export function createNewSave(now: number = Date.now()): SaveData {
  return {
    version: SAVE_VERSION,
    saveId: randomId(),
    createdAt: now,
    updatedAt: now,
    lastSeenAt: now,
    player: { name: 'Хранитель', level: 1, xp: 0 },
    currencies: { gold: 1000, shards: 300, energy: 60, energyUpdatedAt: now },
    settings: { ...DEFAULT_SETTINGS },
    heroes: starterHeroes(now),
    team: STARTER_HERO_IDS.map((_, i) => `h${i + 1}`),
    campaign: { stars: {} },
    seq: STARTER_HERO_IDS.length + 1,
    materials: {
      xpTome: 5,
      starDust: 0,
      awakenStone: 0,
      scroll: 3,
      ore: 20,
      ancientScroll: 1,
      factionScroll: 0,
      voidScroll: 0,
      goldScroll: 0,
      skillBook: 2,
      soulEssence: 0,
      awakenSigil: 0,
    },
    sanctum: newSanctum(),
    clan: { coins: 0, bought: {} },
    tutorial: { step: 0, done: false },
    camp: { level: 1 },
    events: { key: '', points: 0, claimed: [] },
    pass: { season: -1, xp: 0, premium: false, free: [], prem: [], week: '', wprog: {}, wdone: [], bonus: 0 },
    achievements: [],
    training: { slots: [] },
    expeditions: { day: '', freeUsed: false, paid: 0, seq: 0, board: [] },
    story: { seen: [], flags: [], path: 0, picks: {} },
    mail: { items: [], seq: 0, sent: [] },
    trial: { day: '', used: 0, best: {} },
    skins: [],
    raid: { week: '', damage: 0, best: 0, claimed: [], day: '', used: 0, extra: 0 },
    presets: defaultPresets(),
    idle: { lastClaimAt: now },
    summon: newSummonState(now),
    shop: { bought: {} },
    items: [],
    gearRng: (now ^ 0x51ed270b) >>> 0,
    dungeons: {},
    tower: { floor: 0 },
    arena: newArena(),
    quests: { day: '', progress: {}, claimed: [], chests: [] },
    login: { lastClaimDay: '', claimed: 0 },
    stats: { battlesWon: 0, battlesLost: 0 },
    duos: {},
    relics: { levels: {}, facet: {}, slots: [null, null, null] },
    rift: { week: -1, run: null, best: 0, claimed: [], paid: [0, 0, 0], circle: 1, cleared: 0 },
    research: { levels: {}, active: null },
    tale: { week: -1, cleared: [], tokens: 0, bought: {} },
    seenFeatures: [],
    friendPoints: 0,
    friendShop: {},
  };
}

export function defaultPresets(): TeamPreset[] {
  return [
    { name: 'Состав 1', uids: [] },
    { name: 'Состав 2', uids: [] },
    { name: 'Состав 3', uids: [] },
  ];
}

export function newSummonState(seed: number): SummonState {
  return {
    rng: (seed ^ 0x9e3779b9) >>> 0,
    sinceLegendary: 0,
    sinceEpic: 0,
    total: 0,
    pity: {},
    epicPity: {},
  };
}

export function newArena(): ArenaState {
  return { rating: 1000, wins: 0, losses: 0, day: '', battlesToday: 0, leagueClaimedDay: '', refresh: 0 };
}
