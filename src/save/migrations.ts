import { SAVE_VERSION, starterHeroes, defaultPresets, newSummonState, newArena } from './schema';
import { FEATURES } from '@/game/features';

/** Сырые данные сейва неизвестной версии. */
export type RawSave = Record<string, unknown> & { version?: unknown };

/** Шаг миграции: принимает сейв версии N-1 и возвращает версию N. */
export type Migration = (save: RawSave) => RawSave;

/**
 * Реестр миграций: ключ — версия, В КОТОРУЮ переводит шаг.
 * Пример для будущей версии 2:
 *   2: (s) => ({ ...s, version: 2, heroes: [] }),
 */
export const MIGRATIONS: Record<number, Migration> = {
  // Версия 0 — сейвы без поля version (прототипы). Приводим к схеме 1.
  1: (s) => ({ ...s, version: 1 }),
  // v2: коллекция героев, команда и прогресс кампании. Старым сейвам выдаём стартовую команду.
  2: (s) => {
    const now = typeof s.updatedAt === 'number' ? s.updatedAt : Date.now();
    const heroes = starterHeroes(now);
    return {
      ...s,
      version: 2,
      heroes,
      team: heroes.map((h) => h.uid),
      campaign: { stars: {} },
      seq: heroes.length + 1,
      stats: { battlesWon: 0, battlesLost: 0 },
    };
  },
  // v3: материалы прокачки и сохранённые составы.
  3: (s) => ({
    ...s,
    version: 3,
    materials: { xpTome: 5, starDust: 0, awakenStone: 0 },
    presets: defaultPresets(),
  }),
  // v4: idle-награды, призыв, магазин, свитки призыва.
  4: (s) => {
    const now = typeof s.updatedAt === 'number' ? s.updatedAt : Date.now();
    const materials = { ...(s.materials as Record<string, number>), scroll: 3 };
    return {
      ...s,
      version: 4,
      materials,
      idle: { lastClaimAt: now },
      summon: newSummonState(now),
      shop: { bought: {} },
    };
  },
  // v5: снаряжение и подземелья.
  5: (s) => ({
    ...s,
    version: 5,
    items: [],
    gearRng: ((typeof s.updatedAt === 'number' ? s.updatedAt : 1) ^ 0x51ed270b) >>> 0,
    dungeons: {},
  }),
  // v6: башня, арена, задания, награды за вход.
  6: (s) => ({
    ...s,
    version: 6,
    tower: { floor: 0 },
    arena: newArena(),
    quests: { day: '', progress: {}, claimed: [], chests: [] },
    login: { lastClaimDay: '', claimed: 0 },
  }),
  // v7: рунная руда для Кузни.
  7: (s) => ({ ...s, version: 7, materials: { ...(s.materials as Record<string, number>), ore: 20 } }),
  // v8: клановые монеты и покупки в клановом магазине.
  8: (s) => ({ ...s, version: 8, clan: { coins: 0, bought: {} } }),
  // v9: замок на предметах.
  9: (s) => ({
    ...s,
    version: 9,
    items: Array.isArray(s.items)
      ? s.items.map((i) => (i && typeof i === 'object' ? { ...(i as object), locked: false } : i))
      : [],
  }),
  // v10: обучение. Тем, кто уже играл, оно не показывается.
  10: (s) => {
    const st = (s.stats ?? {}) as { battlesWon?: number; battlesLost?: number };
    const played = (st.battlesWon ?? 0) + (st.battlesLost ?? 0) > 0;
    return { ...s, version: 10, tutorial: { step: 0, done: played } };
  },
  // v11: новые свитки призыва (по одному древнему в подарок) и гарантии по каждому свитку.
  11: (s) => ({
    ...s,
    version: 11,
    materials: {
      ...(s.materials as Record<string, number>),
      ancientScroll: 1,
      factionScroll: 0,
      voidScroll: 0,
      goldScroll: 0,
    },
    summon: { ...(s.summon as object), pity: {}, epicPity: {} },
  }),
  // v12: уровень лагеря.
  12: (s) => ({ ...s, version: 12, camp: { level: 1 } }),
  // v13: тренировочный зал.
  13: (s) => ({ ...s, version: 13, training: { slots: [] } }),
  // v14: книги навыков (2 в подарок), уровни навыков и таланты героев.
  14: (s) => ({ ...s, version: 14, materials: { ...(s.materials as Record<string, number>), skillBook: 2 } }),
  // v15: события, сезонный пропуск, достижения.
  15: (s) => ({
    ...s,
    version: 15,
    events: { key: '', points: 0, claimed: [] },
    pass: { season: -1, xp: 0, premium: false, free: [], prem: [] },
    achievements: [],
  }),
  // v16: экспедиции и еженедельный рейд.
  16: (s) => ({
    ...s,
    version: 16,
    expeditions: { day: '', freeUsed: false, paid: 0, seq: 0, board: [] },
    raid: { week: '', damage: 0, best: 0, claimed: [], day: '', used: 0, extra: 0 },
  }),
  // v17: сюжет, почта, испытание дня, облики. Сцены уже пройденных глав можно прочитать в «Летописи».
  17: (s) => ({
    ...s,
    version: 17,
    story: { seen: [] },
    mail: { items: [], seq: 0, sent: [] },
    trial: { day: '', used: 0, best: {} },
    skins: [],
  }),
  // v18: ступени пробуждения вместо флага, узы и замок героев, Святилище душ, новые материалы.
  18: (s) => ({
    ...s,
    version: 18,
    heroes: Array.isArray(s.heroes)
      ? s.heroes.map((h) => {
          if (!h || typeof h !== 'object') return h;
          const { awakened, ...rest } = h as Record<string, unknown>;
          return { ...rest, awaken: awakened === true ? 1 : 0 };
        })
      : s.heroes,
    materials: { ...(s.materials as Record<string, number>), soulEssence: 0, awakenSigil: 0 },
    sanctum: { heat: {}, bought: {}, released: 0, forged: 0 },
  }),
  // v19: выборы в сюжете — флаги, Путь (Заря/Пепел) и выбранные варианты; развилки кампании.
  19: (s) => ({
    ...s,
    version: 19,
    story: {
      seen: (s.story as { seen?: unknown } | undefined)?.seen ?? [],
      flags: [],
      path: 0,
      picks: {},
    },
  }),
  // v20: пропуск на 50 уровней — недельные задания и бонусные сундуки; счётчик боёв в клане.
  20: (s) => ({
    ...s,
    version: 20,
    pass: {
      ...((s.pass as object | undefined) ?? { season: -1, xp: 0, premium: false, free: [], prem: [] }),
      week: '',
      wprog: {},
      wdone: [],
      bonus: 0,
    },
  }),
  // v21: парные связки героев — победы вместе.
  21: (s) => ({ ...s, version: 21, duos: {} }),
  // v22: Осколки Зари — реликварий.
  22: (s) => ({ ...s, version: 22, relics: { levels: {}, facet: {}, slots: [null, null, null] } }),
  // v23: Глубины Разлома.
  23: (s) => ({ ...s, version: 23, rift: { week: -1, run: null, best: 0, claimed: [] } }),
  // v24: Архив Хранителей — исследования лагеря.
  24: (s) => ({ ...s, version: 24, research: { levels: {}, active: null } }),
  // v25: Сказание недели.
  25: (s) => ({ ...s, version: 25, tale: { week: -1, cleared: [], tokens: 0, bought: {} } }),
  // v26: постепенное открытие разделов. У давних игроков уже открытое считается показанным (без лишних карточек).
  26: (s) => {
    const lvl = Number((s.player as { level?: number } | undefined)?.level ?? 1);
    const stars = ((s.campaign as { stars?: Record<string, number> } | undefined)?.stars ?? {}) as Record<
      string,
      number
    >;
    const seen = FEATURES.filter((f) => (f.id === 'relics' ? (stars['1-10'] ?? 0) > 0 : lvl >= f.level)).map(
      (f) => f.id,
    );
    return { ...s, version: 26, seenFeatures: seen };
  },
  // v27: очки дружбы и лавка дружбы.
  27: (s) => ({ ...s, version: 27, friendPoints: 0, friendShop: {} }),
  // v28: Круги Разлома. Всё уже полученное на этой неделе считается выданным за I круг; идущая вылазка — I круг.
  28: (s) => {
    const r = (s.rift ?? {}) as Record<string, unknown>;
    const claimed = Array.isArray(r.claimed) ? (r.claimed as number[]) : [];
    const run = r.run && typeof r.run === 'object' ? { ...(r.run as object), circle: 1 } : null;
    return {
      ...s,
      version: 28,
      rift: { ...r, run, paid: [0, 1, 2].map((i) => (claimed.includes(i) ? 1 : 0)), circle: 1, cleared: 0 },
    };
  },
};

export class SaveVersionError extends Error {}

export function readVersion(raw: RawSave): number {
  const v = raw.version;
  if (v === undefined) return 0;
  if (typeof v !== 'number' || !Number.isInteger(v) || v < 0)
    throw new SaveVersionError(`Некорректная версия сейва: ${String(v)}`);
  return v;
}

/** Последовательно применяет миграции, пока сейв не дойдёт до target. */
export function migrate(
  raw: RawSave,
  target: number = SAVE_VERSION,
  migrations: Record<number, Migration> = MIGRATIONS,
): RawSave {
  let cur = readVersion(raw);
  if (cur > target) {
    throw new SaveVersionError(`Сейв из более новой версии игры (${cur} > ${target}). Обновите игру.`);
  }
  let data = raw;
  while (cur < target) {
    const step = migrations[cur + 1];
    if (!step) throw new SaveVersionError(`Нет миграции ${cur} → ${cur + 1}`);
    data = step(data);
    cur += 1;
    if (readVersion(data) !== cur) data = { ...data, version: cur };
  }
  return data;
}
