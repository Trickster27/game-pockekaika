import { Rng, hashSeed } from '@/core/rng';

export interface StageEnemy {
  id: string;
  level: number;
  boss?: boolean;
  tier?: 'normal' | 'elite' | 'champion';
  /** Механики босса: иммунитет к контролю, ярость за ход, шипы. */
  ccImmune?: boolean;
  enrage?: number;
  thorns?: number;
}

export interface StageDef {
  id: string;
  chapter: number;
  index: number;
  name: string;
  boss: boolean;
  waves: StageEnemy[][];
  energy: number;
  rewards: { gold: number; heroXp: number; playerXp: number };
  firstClear: { gold: number; shards: number };
  /** Этап боковой тропы (id тропы). */
  branch?: string;
}

export interface ChapterDef {
  id: number;
  name: string;
  desc: string;
  /** Ключ фона для рендера. */
  scene: import('@/render/pixi/battle/background').SceneKey;
  stages: StageDef[];
}

interface ChapterSpec {
  name: string;
  desc: string;
  scene: ChapterDef['scene'];
  /** Прислужники главы: первые два — с первых этапов, остальные появляются дальше. */
  minions: [string, string, ...string[]];
  boss: string;
  /** Уровень врагов на первом этапе и у босса. Кривая сверена симуляцией профилей игрока (день 1…150). */
  levels: [number, number];
  energy: number;
  /** Ярость босса (прирост атаки за его ход) и иммунитет к оглушению. */
  bossEnrage?: number;
  bossCcImmune?: boolean;
  stageNames: string[];
}

const SPECS: ChapterSpec[] = [
  {
    name: 'Мглистые пустоши',
    desc: 'Пустоши у края Мглы. Здесь бродят призраки и гончие с кристаллами на спине.',
    scene: 'mist',
    minions: ['wraith', 'hound', 'shade_archer', 'gloom_knight'],
    boss: 'colossus',
    levels: [1, 13],
    energy: 6,
    stageNames: [
      'Опушка Мглы',
      'Сгоревший хутор',
      'Тропа гончих',
      'Плачущие камни',
      'Мёртвый брод',
      'Пепельный курган',
      'Стонущий лес',
      'Разрушенный маяк',
      'Порог Мглы',
      'Логово Колосса',
    ],
  },
  {
    name: 'Затонувший собор',
    desc: 'Собор под водой. Свет падает из окна-розы, в нефах плавают угри.',
    scene: 'cathedral',
    minions: ['drowned', 'eel', 'siren', 'crab'],
    boss: 'abbess',
    levels: [15, 30],
    energy: 8,
    stageNames: [
      'Затопленная паперть',
      'Галерея утопленников',
      'Хор глубин',
      'Ризница',
      'Неф угрей',
      'Колокольня',
      'Крипта',
      'Купель',
      'Алтарь приливов',
      'Покои Настоятельницы',
    ],
  },
  {
    name: 'Горнило Бездны',
    desc: 'Вулканическая кузня демонов. По земле текут лавовые реки.',
    scene: 'forge',
    minions: ['imp', 'golem', 'firedrake', 'cultist'],
    boss: 'emberlord',
    levels: [32, 52],
    energy: 10,
    stageNames: [
      'Пепельный тракт',
      'Плавильни',
      'Мост через лаву',
      'Кузня бесов',
      'Шлаковые копи',
      'Огненный зал',
      'Тигли',
      'Сердце горнила',
      'Трон углей',
      'Престол Владыки',
    ],
  },
  {
    name: 'Сумрачный предел',
    desc: 'Край мира, где Солнце навсегда застыло в затмении. Свет и тьма здесь воюют сами с собой.',
    scene: 'dusk',
    minions: ['dusk_wisp', 'eclipse_wolf', 'shard_golem', 'dusk_priest', 'star_lancer'],
    boss: 'eclipse_queen',
    levels: [52, 75],
    energy: 12,
    stageNames: [
      'Граница теней',
      'Поле застывших звёзд',
      'Волчья лощина',
      'Осколочный каньон',
      'Храм сумерек',
      'Мост затмения',
      'Хрустальный лес',
      'Обсерватория',
      'Венец полумрака',
      'Трон Королевы Затмения',
    ],
  },
  {
    name: 'Небесная цитадель',
    desc: 'Крепость Короля Бурь среди облаков. Сюда ведёт последняя тропа из Сумрачного предела.',
    scene: 'sky',
    minions: ['sky_sentinel', 'storm_harpy', 'sun_acolyte', 'cloud_serpent', 'gilded_knight'],
    boss: 'storm_king',
    levels: [72, 96],
    energy: 14,
    stageNames: [
      'Облачный мост',
      'Гнёзда гарпий',
      'Золотые ворота',
      'Сад ветров',
      'Звонница грома',
      'Небесные казармы',
      'Змеиный перевал',
      'Храм полудня',
      'Шпиль молний',
      'Трон Короля Бурь',
    ],
  },
  {
    name: 'Звёздный разлом',
    desc: 'Трещина в небе за троном Короля Бурь. Пустота мёртвых звёзд, где каждая тварь возвращает удар.',
    scene: 'rift',
    minions: ['rift_spawn', 'void_mirror', 'star_wraith', 'null_priest', 'rift_spawn'],
    boss: 'void_herald',
    levels: [92, 120],
    energy: 16,
    stageNames: [
      'Край трещины',
      'Мост из мёртвых звёзд',
      'Зеркальный зал',
      'Рой Разлома',
      'Безмолвный хор',
      'Обломки неба',
      'Тропа отражений',
      'Чертог пустоты',
      'Глаз бури',
      'Престол Глашатая',
    ],
  },
  // ═════════ Книга II ═════════
  {
    name: 'Стеклянная пустыня',
    desc: 'Сюда упали самые горячие осколки и сплавили песок в стекло. Звездоеды кормятся остатками света.',
    scene: 'glass',
    minions: ['glass_scorpion', 'star_eater', 'glass_knight', 'dune_priest'],
    boss: 'sun_eater',
    levels: [116, 150],
    energy: 18,
    stageNames: [
      'Кромка стекла',
      'Поющие барханы',
      'Караванная тропа',
      'Гнездо скорпионов',
      'Оазис миражей',
      'Стеклянный лес',
      'Храм дюн',
      'Ожог неба',
      'Пасть пустыни',
      'Логово Солнцееда',
    ],
  },
  {
    name: 'Корни мира',
    desc: 'Под Каэлмором растут корни, что держат землю. В их сердце спит ядро Солнца — и к нему ползёт Пожиратель.',
    scene: 'roots',
    minions: ['root_horror', 'heart_warden', 'devourer_spawn', 'star_eater'],
    boss: 'devourer_avatar',
    levels: [146, 184],
    energy: 20,
    stageNames: [
      'Спуск в корни',
      'Светящийся мох',
      'Узел корней',
      'Гнилая чаща',
      'Колыбель семян',
      'Сок мира',
      'Стражи сердца',
      'Прорыв пустоты',
      'Преддверие ядра',
      'Сердце мира',
    ],
  },
  // ═════════ Книга III: Пепел звёзд ═════════
  {
    name: 'Ледяной предел',
    desc: 'Без целого Солнца север замёрз. Метель здесь живая — и служит той, что крадёт тепло у костров.',
    scene: 'frost',
    minions: ['frost_wolf', 'rime_archer', 'frost_troll', 'ice_maiden'],
    boss: 'morana',
    levels: [178, 192],
    energy: 20,
    bossEnrage: 0.03,
    stageNames: [
      'Последний костёр',
      'Волчий наст',
      'Замёрзший тракт',
      'Ледяные зубья',
      'Деревня без огня',
      'Тролличий перевал',
      'Хрустальная роща',
      'Озеро зеркал',
      'Врата метели',
      'Чертог Мораны',
    ],
  },
  {
    name: 'Город Первых Хранителей',
    desc: 'Руины столицы Ордена, которой нет на картах. Здесь первые Хранители решили разбить Солнце — и камень это помнит.',
    scene: 'ruins',
    minions: ['warden_ghost', 'gargoyle', 'lich_scribe', 'oath_knight'],
    boss: 'orvin',
    levels: [190, 214],
    energy: 20,
    bossEnrage: 0.03,
    stageNames: [
      'Заросшие ворота',
      'Улица статуй',
      'Площадь клятв',
      'Горгульи шпили',
      'Великая библиотека',
      'Зал летописей',
      'Склеп Хранителей',
      'Мост присяги',
      'Башня звездочётов',
      'Трон Первого Хранителя',
    ],
  },
  {
    name: 'Чумные топи',
    desc: 'Там, куда упала кровь раненого Пожирателя, земля сгнила в болото. Туман здесь кашляет.',
    scene: 'swamp',
    minions: ['bog_toad', 'mire_wisp', 'rot_golem', 'plague_doctor'],
    boss: 'rot_mother',
    levels: [208, 226],
    energy: 20,
    bossEnrage: 0.035,
    bossCcImmune: true,
    stageNames: [
      'Гнилая гать',
      'Жабьи кочки',
      'Огоньки на воде',
      'Деревня на сваях',
      'Чумной лазарет',
      'Топь костей',
      'Грибной лес',
      'Чёрный омут',
      'Гнездо мух',
      'Колыбель Матери Гнили',
    ],
  },
  {
    name: 'Часовой город',
    desc: 'Гномы строили машину, чтобы собрать Солнце заново. Машина достроила себя сама — и решила, что люди ей мешают.',
    scene: 'clock',
    minions: ['clock_guard', 'steam_spider', 'brass_gunner', 'gear_tinker'],
    boss: 'grand_engine',
    levels: [220, 232],
    energy: 20,
    bossEnrage: 0.035,
    bossCcImmune: true,
    stageNames: [
      'Паровые ворота',
      'Улица шестерён',
      'Литейный квартал',
      'Паучьи пути',
      'Башня маятника',
      'Цех латуни',
      'Мастерская мастеров',
      'Сердечник',
      'Главная пружина',
      'Зал Великого Механизма',
    ],
  },
  {
    name: 'Лунный храм',
    desc: 'Луна — сестра Солнца — сто лет держала цепи Пожирателя. Теперь её жрицы решили, что мир должен уснуть, чтобы цепи не порвались.',
    scene: 'moon',
    minions: ['moon_moth', 'werewolf', 'silver_sentinel', 'moon_priestess'],
    boss: 'irel',
    levels: [228, 244],
    energy: 22,
    bossEnrage: 0.04,
    bossCcImmune: true,
    stageNames: [
      'Серебряная лестница',
      'Сад мотыльков',
      'Волчья ночь',
      'Зеркальный пруд',
      'Галерея затмений',
      'Келья сна',
      'Колоннада стражей',
      'Купол звёзд',
      'Лунные цепи',
      'Алтарь Ирэль',
    ],
  },
  // ═════════ Книга IV: Последний рассвет ═════════
  {
    name: 'Море бурь',
    desc: 'Цепи Луны ослабли, и Пожиратель потянулся к миру через море. Корабли идут ко дну, а из глубины поднимается Кракен.',
    scene: 'sea',
    minions: ['corsair', 'sharkman', 'reef_golem', 'sea_witch'],
    boss: 'kraken',
    levels: [250, 300],
    energy: 22,
    bossEnrage: 0.04,
    bossCcImmune: true,
    stageNames: [
      'Гавань утопленных',
      'Палуба корсаров',
      'Акульи рифы',
      'Остров-маяк',
      'Кладбище кораблей',
      'Штормовой пролив',
      'Коралловый храм',
      'Око шторма',
      'Бездонная впадина',
      'Логово Кракена',
    ],
  },
  {
    name: 'Драконий хребет',
    desc: 'Последние драконы спят на хребте, согревая горы своим огнём. Пустота шепчет им во сне — и один уже проснулся.',
    scene: 'dragon',
    minions: ['drakonid', 'wyvern', 'dragon_guard', 'ash_shaman'],
    boss: 'ignar',
    levels: [280, 306],
    energy: 22,
    bossEnrage: 0.045,
    bossCcImmune: true,
    stageNames: [
      'Подножие пепла',
      'Гнёзда виверн',
      'Тропа чешуи',
      'Святилище огня',
      'Кладка драконов',
      'Обсидиановый мост',
      'Перевал дыхания',
      'Сокровищница',
      'Пик бури',
      'Гнездо Игнара',
    ],
  },
  {
    name: 'Чертоги Сна',
    desc: 'Пожиратель не может войти в мир, пока мир не спит. Поэтому он пришёл в сны — и строит там свою дорогу.',
    scene: 'dream',
    minions: ['sleep_wisp', 'nightmare', 'dream_keeper', 'faceless'],
    boss: 'nightmare_king',
    levels: [310, 355],
    energy: 24,
    bossEnrage: 0.045,
    bossCcImmune: true,
    stageNames: [
      'Порог дрёмы',
      'Лестница вниз',
      'Детская комната',
      'Бесконечный коридор',
      'Сад чужих снов',
      'Безликий бал',
      'Перевёрнутый город',
      'Колодец страхов',
      'Дорога кошмаров',
      'Трон Короля Кошмаров',
    ],
  },
  {
    name: 'Пустотный двор',
    desc: 'За краем снов — двор Пожирателя. Здесь служат те, кто уже был им съеден, и они рады гостям.',
    scene: 'court',
    minions: ['soul_eater', 'void_jester', 'void_knight', 'devourer_spawn'],
    boss: 'void_prince',
    levels: [350, 425],
    energy: 24,
    bossEnrage: 0.05,
    bossCcImmune: true,
    stageNames: [
      'Ворота без стен',
      'Аллея съеденных',
      'Зал шутов',
      'Пиршественный стол',
      'Галерея пустых рам',
      'Казармы теней',
      'Тронный путь',
      'Зеркало голода',
      'Покои Князя',
      'Престол Князя Пустоты',
    ],
  },
  {
    name: 'Сердце Пожирателя',
    desc: 'Внутри бога, который ест звёзды, бьётся сердце из всех проглоченных солнц. Последний бой — за рассвет.',
    scene: 'heart',
    minions: ['void_maw', 'star_shepherd', 'void_knight', 'star_wraith'],
    boss: 'devourer',
    levels: [410, 468],
    energy: 24,
    bossEnrage: 0.05,
    bossCcImmune: true,
    stageNames: [
      'Глотка мира',
      'Река мёртвых звёзд',
      'Кладбище солнц',
      'Пасти без конца',
      'Пастбище звёзд',
      'Жилы пустоты',
      'Свет внутри',
      'Последний страж',
      'Порог сердца',
      'Сердце Пожирателя',
    ],
  },
];

export const STAGES_PER_CHAPTER = 10;

function buildStage(spec: ChapterSpec, chapter: number, index: number): StageDef {
  const id = `${chapter}-${index}`;
  const rng = new Rng(hashSeed(`stage:${id}`));
  const g = (chapter - 1) * STAGES_PER_CHAPTER + index; // сквозной номер этапа
  const [from, to] = spec.levels;
  // Уровень растёт по главе ровно: первый этап — from, босс — to (у босса ещё +2).
  const level = Math.round(from + ((to - 2 - from) * (index - 1)) / (STAGES_PER_CHAPTER - 1));
  const boss = index === STAGES_PER_CHAPTER;
  const waveCount = index <= 3 ? 2 : 3;
  const waves: StageEnemy[][] = [];
  for (let w = 0; w < waveCount; w++) {
    const last = w === waveCount - 1;
    if (boss && last) {
      waves.push([
        { id: spec.minions[0], level },
        {
          id: spec.boss,
          level: level + 2,
          boss: true,
          ...(spec.bossEnrage ? { enrage: spec.bossEnrage } : {}),
          ...(spec.bossCcImmune ? { ccImmune: true } : {}),
        },
        { id: spec.minions[1], level },
      ]);
      continue;
    }
    // В первой главе волны маленькие (обучение), дальше — сразу плотнее.
    const baseSize = chapter === 1 ? (index <= 2 ? 2 : index <= 5 ? 3 : 4) : index <= 3 ? 4 : 5;
    const size = Math.min(5, baseSize + (last && index >= 7 ? 1 : 0));
    const wave: StageEnemy[] = [];
    const pool = index <= 2 ? spec.minions.slice(0, 2) : index <= 5 ? spec.minions.slice(0, 3) : spec.minions;
    // Элита и чемпионы появляются чаще ближе к концу главы и в поздних главах (с потолком).
    const eliteChance =
      chapter === 1 && index < 3 ? 0 : Math.min(0.55, 0.06 + 0.025 * index + 0.05 * (chapter - 1));
    const champChance = index >= 6 ? Math.min(0.3, 0.03 + 0.02 * (chapter - 1)) : 0;
    for (let i = 0; i < size; i++) {
      const r = rng.next();
      const tier = r < champChance ? 'champion' : r < champChance + eliteChance ? 'elite' : 'normal';
      wave.push({ id: rng.pick(pool), level: Math.max(1, level - (w === 0 ? 1 : 0)), tier });
    }
    waves.push(wave);
  }
  return {
    id,
    chapter,
    index,
    name: spec.stageNames[index - 1] ?? `Этап ${id}`,
    boss,
    waves,
    energy: spec.energy,
    rewards: { gold: 120 + 45 * g, heroXp: 60 + 30 * g, playerXp: 10 + 3 * g },
    firstClear: { gold: 300 + 60 * g, shards: boss ? (chapter >= 9 ? 200 : 120) : chapter >= 9 ? 45 : 30 },
  };
}

export const CHAPTERS: ChapterDef[] = SPECS.map((spec, ci) => ({
  id: ci + 1,
  name: spec.name,
  desc: spec.desc,
  scene: spec.scene,
  stages: Array.from({ length: STAGES_PER_CHAPTER }, (_, i) => buildStage(spec, ci + 1, i + 1)),
}));

export const ALL_STAGES: StageDef[] = CHAPTERS.flatMap((c) => c.stages);

/** Этапы боковых троп (их регистрирует content/branches, чтобы не было циклического импорта). */
const EXTRA_STAGES: StageDef[] = [];
export function registerStages(list: StageDef[]) {
  for (const s of list) if (!EXTRA_STAGES.some((x) => x.id === s.id)) EXTRA_STAGES.push(s);
}

export function stageById(id: string): StageDef | undefined {
  return ALL_STAGES.find((s) => s.id === id) ?? EXTRA_STAGES.find((s) => s.id === id);
}

/** Следующий этап после данного (или undefined, если это последний). На тропе — следующий этап тропы. */
export function nextStage(id: string): StageDef | undefined {
  const extra = EXTRA_STAGES.find((s) => s.id === id);
  if (extra) return EXTRA_STAGES.find((s) => s.branch === extra.branch && s.index === extra.index + 1);
  const i = ALL_STAGES.findIndex((s) => s.id === id);
  return i >= 0 ? ALL_STAGES[i + 1] : undefined;
}
