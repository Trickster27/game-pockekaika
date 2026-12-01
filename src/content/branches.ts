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
    const level = chapterBoss.level + 2 + i * 2;
    const waves: StageEnemy[][] = [];
    for (let w = 0; w < 3; w++) {
      const last = w === 2 && i === 2;
      if (last) {
        waves.push([
          { id: rng.pick(minions), level, tier: 'champion' },
          { id: rng.pick(minions), level, tier: 'elite' },
          { id: spec.boss ?? chapterBoss.id, level: level + 3, boss: true, ccImmune: spec.chapter >= 4 },
          { id: rng.pick(minions), level, tier: 'elite' },
          { id: rng.pick(minions), level, tier: 'champion' },
        ]);
        continue;
      }
      waves.push(
        Array.from({ length: 5 }, (_, k) => ({
          id: rng.pick(minions),
          level,
          tier:
            k === 0 && w > 0 ? ('champion' as const) : k < 2 + i ? ('elite' as const) : ('normal' as const),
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
