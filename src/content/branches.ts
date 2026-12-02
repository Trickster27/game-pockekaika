import { Rng, hashSeed } from '@/core/rng';
import type { ShopReward } from '@/game/shop';
import { CHAPTERS, registerStages, type StageDef, type StageEnemy } from './campaign';

/**
 * Боковые тропы кампании. После победы над боссом главы игрок делает выбор в диалоге — и тот
 * открывает одну из двух троп по три этапа (вторая для него закрыта навсегда). Тропа Зари
 * (милосердие) в главах 2–5 приводит в отряд поверженного босса как героя; тропа Пепла даёт
 * силу ресурсами. Этапы тропы сложнее основных: враги выше уровнем, больше элиты и чемпионов.
 */
export interface BranchDef {
  id: string;
  chapter: number;
  /** Флаг выбора, который открывает тропу. */
  flag: string;
  path: 'dawn' | 'ember';
  name: { ru: string; en: string };
  /** Награда за прохождение тропы (первое прохождение последнего этапа). */
  reward: ShopReward;
  /** Герой, который присоединяется в конце тропы. */
  hero?: string;
  stages: StageDef[];
}

interface Spec {
  id: string;
  chapter: number;
  flag: string;
  path: 'dawn' | 'ember';
  name: [string, string];
  stageNames: [string, string, string];
  reward: ShopReward;
  hero?: string;
  /** Босс финального этапа (эхо босса главы или свой). */
  boss?: string;
}

const SPECS: Spec[] = [
  {
    id: 'b7d',
    chapter: 7,
    flag: 'c7.share',
    path: 'dawn',
    name: ['Караванные тропы', 'The Caravan Trails'],
    stageNames: ['Первый костёр', 'Звездоеды над тропой', 'Стоянка кочевников'],
    reward: { materials: { soulEssence: 500, awakenStone: 15, skillBook: 4 } },
  },
  {
    id: 'b7e',
    chapter: 7,
    flag: 'c7.key',
    path: 'ember',
    name: ['Храм дюн', 'The Dune Temple'],
    stageNames: ['Ступени храма', 'Жрецы солнца', 'Алтарь плавки'],
    reward: { materials: { goldScroll: 2, awakenSigil: 4 } },
  },
  {
    id: 'b8d',
    chapter: 8,
    flag: 'c8.seal',
    path: 'dawn',
    name: ['Печать корней', 'The Seal of Roots'],
    stageNames: ['Подъём по корням', 'Отродья у трещины', 'Печать'],
    reward: { shards: 1500, materials: { goldScroll: 2, awakenSigil: 8, soulEssence: 800 } },
  },
  {
    id: 'b8e',
    chapter: 8,
    flag: 'c8.strike',
    path: 'ember',
    name: ['За край неба', 'Beyond the Edge of the Sky'],
    stageNames: ['Трещина изнутри', 'Пасть пустоты', 'Рана бога'],
    reward: { shards: 1500, materials: { goldScroll: 3, voidScroll: 2, soulEssence: 500 } },
  },
  {
    id: 'b1d',
    chapter: 1,
    flag: 'c1.free',
    path: 'dawn',
    name: ['Тропа памяти', 'The Path of Memory'],
    stageNames: ['Шепчущий туман', 'Брошенная деревня', 'Колодец имён'],
    reward: { materials: { ancientScroll: 1, xpTome: 10 } },
  },
  {
    id: 'b1e',
    chapter: 1,
    flag: 'c1.take',
    path: 'ember',
    name: ['Кристальные копи', 'The Crystal Mines'],
    stageNames: ['Штольня', 'Повозки без возниц', 'Сердце копей'],
    reward: { gold: 20_000, materials: { ore: 150, soulEssence: 40 } },
  },
  {
    id: 'b2d',
    chapter: 2,
    flag: 'c2.save',
    path: 'dawn',
    name: ['Путь фонаря', 'The Lantern’s Way'],
    stageNames: ['Страх тишины', 'Страх забвения', 'Поверхность'],
    reward: { materials: { starDust: 30 } },
    hero: 'irma',
    boss: 'abbess',
  },
  {
    id: 'b2e',
    chapter: 2,
    flag: 'c2.shard',
    path: 'ember',
    name: ['Глубинная сокровищница', 'The Deep Vault'],
    stageNames: ['Затопленный спуск', 'Логово угрей', 'Сундуки ордена'],
    reward: { materials: { goldScroll: 1, soulEssence: 120 } },
  },
  {
    id: 'b3d',
    chapter: 3,
    flag: 'c3.heal',
    path: 'dawn',
    name: ['Разбитые руны', 'Broken Runes'],
    stageNames: ['Кузня Западного ветра', 'Кузня Пепла', 'Главная кузня'],
    reward: { materials: { ore: 200 } },
    hero: 'ashkar',
    boss: 'emberlord',
  },
  {
    id: 'b3e',
    chapter: 3,
    flag: 'c3.hammer',
    path: 'ember',
    name: ['Кладовая Горнила', 'The Forge Vault'],
    stageNames: ['Слитки', 'Печати', 'Чертежи короны'],
    reward: { gold: 40_000, materials: { awakenSigil: 3, voidScroll: 1 } },
  },
  {
    id: 'b4d',
    chapter: 4,
    flag: 'c4.share',
    path: 'dawn',
    name: ['Стража тени', 'The Shadow Guard'],
    stageNames: ['Первый дозор', 'Ночные волки', 'Трон затмения'],
    reward: { materials: { awakenStone: 10 } },
    hero: 'nyxara',
    boss: 'eclipse_queen',
  },
  {
    id: 'b4e',
    chapter: 4,
    flag: 'c4.take',
    path: 'ember',
    name: ['Тень, отброшенная назад', 'The Shadow Cast Back'],
    stageNames: ['Тени ущелья', 'Тени храма', 'Тень трона'],
    reward: { materials: { goldScroll: 2, soulEssence: 200 } },
  },
  {
    id: 'b5d',
    chapter: 5,
    flag: 'c5.spare',
    path: 'dawn',
    name: ['Часовые облаков', 'Sentinels of the Clouds'],
    stageNames: ['Мост молний', 'Шпиль клятв', 'Последний часовой'],
    reward: { materials: { skillBook: 4 } },
    hero: 'varkan',
    boss: 'storm_king',
  },
  {
    id: 'b5e',
    chapter: 5,
    flag: 'c5.crown',
    path: 'ember',
    name: ['Сокровищница бурь', 'The Storm Vault'],
    stageNames: ['Заряженный зал', 'Хранители', 'Казна цитадели'],
    reward: { materials: { goldScroll: 1, awakenSigil: 4, soulEssence: 300 } },
  },
  {
    id: 'b6d',
    chapter: 6,
    flag: 'c6.hide',
    path: 'dawn',
    name: ['Тропа Хранителей', 'The Wardens’ Path'],
    stageNames: ['Сходящиеся лучи', 'Тихие звёзды', 'Сердце Разлома'],
    reward: { materials: { awakenSigil: 5, soulEssence: 400, awakenStone: 20 } },
  },
  {
    id: 'b6e',
    chapter: 6,
    flag: 'c6.lure',
    path: 'ember',
    name: ['Ложный маяк', 'The False Beacon'],
    stageNames: ['Подъём', 'Стая пустоты', 'Вершина Разлома'],
    reward: { materials: { goldScroll: 2, voidScroll: 2 } },
  },
  // ═════════ Книга III ═════════
  {
    id: 'b9d',
    chapter: 9,
    flag: 'c9.warm',
    path: 'dawn',
    name: ['Оттепель', 'The Thaw'],
    stageNames: ['Тёплый ветер', 'Слёзы ведьмы', 'Первая капель'],
    reward: { materials: { skillBook: 4, soulEssence: 600 } },
    hero: 'morana_dawn',
    boss: 'morana',
  },
  {
    id: 'b9e',
    chapter: 9,
    flag: 'c9.crown',
    path: 'ember',
    name: ['Ледяная корона', 'The Crown of Ice'],
    stageNames: ['Хрустальный трон', 'Стражи стужи', 'Корона зимы'],
    reward: { shards: 1800, materials: { goldScroll: 2, awakenSigil: 6, awakenStone: 30 } },
  },
  {
    id: 'b10d',
    chapter: 10,
    flag: 'c10.forgive',
    path: 'dawn',
    name: ['Суд города', 'The City’s Judgement'],
    stageNames: ['Призраки братьев', 'Мост присяги', 'Дописанная страница'],
    reward: { materials: { skillBook: 4, soulEssence: 700 } },
    hero: 'orvin_dawn',
    boss: 'orvin',
  },
  {
    id: 'b10e',
    chapter: 10,
    flag: 'c10.shard',
    path: 'ember',
    name: ['Склеп Хранителей', 'The Wardens’ Crypt'],
    stageNames: ['Спящие стражи', 'Зал мечей', 'Осколок рассвета'],
    reward: { shards: 2000, materials: { goldScroll: 2, awakenSigil: 8, awakenStone: 35 } },
  },
  {
    id: 'b11d',
    chapter: 11,
    flag: 'c11.cleanse',
    path: 'dawn',
    name: ['Чистая вода', 'Clean Water'],
    stageNames: ['Первый исток', 'Грибная чаща', 'Луг'],
    reward: { shards: 1500, materials: { soulEssence: 1200, awakenStone: 40, skillBook: 4 } },
  },
  {
    id: 'b11e',
    chapter: 11,
    flag: 'c11.poison',
    path: 'ember',
    name: ['Чёрный омут', 'The Black Pool'],
    stageNames: ['Кипящая вода', 'Рой', 'Котёл'],
    reward: { shards: 2200, materials: { goldScroll: 3, voidScroll: 2, awakenSigil: 8 } },
  },
  {
    id: 'b12d',
    chapter: 12,
    flag: 'c12.retune',
    path: 'dawn',
    name: ['Новый завод', 'A New Winding'],
    stageNames: ['Сердечник', 'Слуги механизма', 'Главная пружина'],
    reward: { shards: 1600, materials: { soulEssence: 1300, awakenStone: 45, skillBook: 5 } },
  },
  {
    id: 'b12e',
    chapter: 12,
    flag: 'c12.melt',
    path: 'ember',
    name: ['Плавильня', 'The Furnace'],
    stageNames: ['Нижний ярус', 'Строй стражей', 'Печь'],
    reward: { shards: 2400, materials: { goldScroll: 3, voidScroll: 2, awakenSigil: 10 } },
  },
  {
    id: 'b13d',
    chapter: 13,
    flag: 'c13.lift',
    path: 'dawn',
    name: ['Натянуть цепи', 'Pulling the Chains Taut'],
    stageNames: ['Колонны купола', 'Стражи без короны', 'Последние цепи'],
    reward: { materials: { skillBook: 5, soulEssence: 900 } },
    hero: 'irel_dawn',
    boss: 'irel',
  },
  {
    id: 'b13e',
    chapter: 13,
    flag: 'c13.silver',
    path: 'ember',
    name: ['Купол звёзд', 'The Dome of Stars'],
    stageNames: ['Серебряные слитки', 'Копья храма', 'Лунное серебро'],
    reward: { shards: 2600, materials: { goldScroll: 3, voidScroll: 3, awakenSigil: 10 } },
  },
  // ═════════ Книга IV ═════════
  {
    id: 'b14d',
    chapter: 14,
    flag: 'c14.calm',
    path: 'dawn',
    name: ['Тихая вода', 'Still Water'],
    stageNames: ['Первый риф', 'Второй риф', 'Колыбельная глубины'],
    reward: { shards: 1800, materials: { soulEssence: 1500, awakenStone: 50, skillBook: 5 } },
  },
  {
    id: 'b14e',
    chapter: 14,
    flag: 'c14.fleet',
    path: 'ember',
    name: ['Флот Дрейка', 'Drake’s Fleet'],
    stageNames: ['Паруса на горизонте', 'Абордаж', 'Бортовой залп'],
    reward: { shards: 2800, materials: { goldScroll: 4, voidScroll: 2, awakenSigil: 12 } },
  },
  {
    id: 'b15d',
    chapter: 15,
    flag: 'c15.dream',
    path: 'dawn',
    name: ['Сон дракона', 'The Dragon’s Dream'],
    stageNames: ['Зелёные горы', 'Чёрная тень', 'Отец'],
    reward: { materials: { skillBook: 6, soulEssence: 1100 } },
    hero: 'ignar_dawn',
    boss: 'ignar',
  },
  {
    id: 'b15e',
    chapter: 15,
    flag: 'c15.fire',
    path: 'ember',
    name: ['Пик бури', 'Storm Peak'],
    stageNames: ['Лиловый огонь', 'Стражи гнезда', 'Огонь в руках'],
    reward: { shards: 3000, materials: { goldScroll: 4, voidScroll: 3, awakenSigil: 12 } },
  },
  {
    id: 'b16d',
    chapter: 16,
    flag: 'c16.wakeall',
    path: 'dawn',
    name: ['Колыбельная наоборот', 'A Lullaby in Reverse'],
    stageNames: ['Первый город', 'Цепкие кошмары', 'Доброе утро'],
    reward: { shards: 2000, materials: { soulEssence: 1800, awakenStone: 60, skillBook: 6 } },
  },
  {
    id: 'b16e',
    chapter: 16,
    flag: 'c16.crown',
    path: 'ember',
    name: ['Трон кошмаров', 'The Throne of Nightmares'],
    stageNames: ['Холод короны', 'Испытание', 'Хозяин снов'],
    reward: { shards: 3200, materials: { goldScroll: 4, voidScroll: 3, awakenSigil: 14 } },
  },
  {
    id: 'b17d',
    chapter: 17,
    flag: 'c17.prisoners',
    path: 'dawn',
    name: ['Души домой', 'Souls Going Home'],
    stageNames: ['Клетки из снов', 'Светлая тропа', 'Свободные'],
    reward: { shards: 2200, materials: { soulEssence: 2000, awakenStone: 70, skillBook: 7 } },
  },
  {
    id: 'b17e',
    chapter: 17,
    flag: 'c17.feast',
    path: 'ember',
    name: ['Пир', 'The Feast'],
    stageNames: ['Бесконечный стол', 'Сытая стража', 'Пустой стол'],
    reward: { shards: 3500, materials: { goldScroll: 5, voidScroll: 3, awakenSigil: 15 } },
  },
  {
    id: 'b18d',
    chapter: 18,
    flag: 'c18.newsun',
    path: 'dawn',
    name: ['Новое Солнце', 'A New Sun'],
    stageNames: ['Жилы пустоты', 'Последнее дыхание', 'Целое Солнце'],
    reward: { shards: 5000, materials: { goldScroll: 5, soulEssence: 3000, awakenSigil: 15, skillBook: 8 } },
    boss: 'devourer',
  },
  {
    id: 'b18e',
    chapter: 18,
    flag: 'c18.star',
    path: 'ember',
    name: ['Голодная звезда', 'The Hungry Star'],
    stageNames: ['Сопротивление солнц', 'Сердце в руках', 'Новая звезда'],
    reward: { shards: 5000, materials: { goldScroll: 6, voidScroll: 4, awakenSigil: 20 } },
    boss: 'devourer',
  },
];

function build(spec: Spec): BranchDef {
  const ch = CHAPTERS[spec.chapter - 1]!;
  const bossStage = ch.stages.at(-1)!;
  const chapterBoss = bossStage.waves.flat().find((e) => e.boss)!;
  const minions = [
    ...new Set(
      ch.stages
        .flatMap((s) => s.waves.flat())
        .filter((e) => !e.boss)
        .map((e) => e.id),
    ),
  ];
  const rng = new Rng(hashSeed(`branch:${spec.id}`));
  const stages: StageDef[] = spec.stageNames.map((name, i) => {
    // Тропы выше уровнем, чем босс главы, — но в конце Книги IV (там финалы сюжета) мягче:
    // иначе концовку не увидит даже полностью раскачанный отряд (сверено симуляцией).
    const lift = spec.chapter >= 16 ? -(spec.chapter - 15) * 9 : 2;
    const level = chapterBoss.level + lift + i * 2;
    const waves: StageEnemy[][] = [];
    for (let w = 0; w < 3; w++) {
      const last = w === 2 && i === 2;
      // Финальные тропы Книги IV (главы 16–18) — без чемпионов и с меньшей свитой босса.
      const soft = spec.chapter >= 16;
      if (last) {
        waves.push(
          soft
            ? [
                { id: rng.pick(minions), level, tier: 'elite' },
                {
                  id: spec.boss ?? chapterBoss.id,
                  level: level + 3,
                  boss: true,
                  ccImmune: true,
                  ...(chapterBoss.enrage ? { enrage: chapterBoss.enrage } : {}),
                },
                { id: rng.pick(minions), level, tier: 'elite' },
              ]
            : [
                { id: rng.pick(minions), level, tier: 'champion' },
                { id: rng.pick(minions), level, tier: 'elite' },
                {
                  id: spec.boss ?? chapterBoss.id,
                  level: level + 3,
                  boss: true,
                  ccImmune: spec.chapter >= 4,
                },
                { id: rng.pick(minions), level, tier: 'elite' },
                { id: rng.pick(minions), level, tier: 'champion' },
              ],
        );
        continue;
      }
      waves.push(
        Array.from({ length: soft ? 4 : 5 }, (_, k) => ({
          id: rng.pick(minions),
          level,
          tier:
            k === 0 && w > 0 && !soft
              ? ('champion' as const)
              : k < (soft ? 1 : 2) + i
                ? ('elite' as const)
                : ('normal' as const),
        })),
      );
    }
    const g = (spec.chapter - 1) * 10 + 10;
    return {
      id: `${spec.id}-${i + 1}`,
      chapter: spec.chapter,
      index: i + 1,
      name,
      boss: i === 2,
      waves,
      energy: bossStage.energy + 2,
      rewards: { gold: 200 + 60 * g, heroXp: 100 + 40 * g, playerXp: 15 + 4 * g },
      firstClear: { gold: 500 + 80 * g, shards: i === 2 ? 150 : 40 },
      branch: spec.id,
    };
  });
  return {
    id: spec.id,
    chapter: spec.chapter,
    flag: spec.flag,
    path: spec.path,
    name: { ru: spec.name[0], en: spec.name[1] },
    reward: spec.reward,
    ...(spec.hero ? { hero: spec.hero } : {}),
    stages,
  };
}

export const BRANCHES: BranchDef[] = SPECS.map(build);
export const BRANCH_STAGES: StageDef[] = BRANCHES.flatMap((b) => b.stages);
registerStages(BRANCH_STAGES);

export function branchDef(id: string): BranchDef | undefined {
  return BRANCHES.find((b) => b.id === id);
}

export function chapterBranches(chapter: number): BranchDef[] {
  return BRANCHES.filter((b) => b.chapter === chapter);
}
