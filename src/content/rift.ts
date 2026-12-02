import { Rng, hashSeed } from '@/core/rng';
import type { RelicEffect } from './relics';
import type { MechId } from './mechanics';
import type { MaterialId } from '@/save/schema';

type ShopRewardLike = { gold?: number; shards?: number; materials?: Partial<Record<MaterialId, number>> };

/**
 * Глубины Разлома — недельная вылазка-рогалик (по мотивам Лабиринта AFK Arena, «Пустоты» Raid и Slay the Spire).
 *
 * - Маршрут недели: 12 ярусов по 3 узла, из узла можно пойти в соседние узлы следующего яруса.
 *   На 6-м ярусе — Страж Глубин, перед последним — привал, на 12-м — Сердце Разлома. Маршрут общий для всех.
 * - Отряд берётся на всю вылазку; здоровье переносится между боями, павшие остаются павшими.
 * - Отголоски — бонусы только на эту вылазку: выбор одного из трёх после боя (у элиты и стража — реже и сильнее).
 * - Закон недели — механика одной из глав действует во всех боях вылазки.
 * - Награды за глубину 4/8/12 — раз в неделю. Вылазку можно начать заново, маршрут тот же.
 */
export type RiftNodeKind = 'battle' | 'elite' | 'event' | 'camp' | 'shop' | 'treasure' | 'guardian' | 'heart';

export interface RiftNode {
  id: string;
  layer: number;
  lane: number;
  kind: RiftNodeKind;
  /** Куда можно пойти дальше (id узлов следующего яруса). */
  next: string[];
}

export const RIFT_LAYERS = 12;
export const RIFT_LANES = 3;
export const GUARDIAN_LAYER = 5; // 6-й ярус (с нуля)

export type EchoRarity = 'common' | 'rare' | 'epic';
export interface EchoDef {
  id: string;
  rarity: EchoRarity;
  icon: string;
  name: { ru: string; en: string };
  effect: RelicEffect;
}

export const ECHOES: EchoDef[] = [
  // обычные
  {
    id: 'e_spark',
    rarity: 'common',
    icon: '⚔',
    name: { ru: 'Искра ярости', en: 'Spark of Fury' },
    effect: { kind: 'stat', stat: 'atk', v: 0.06 },
  },
  {
    id: 'e_bark',
    rarity: 'common',
    icon: '🛡',
    name: { ru: 'Кора терпения', en: 'Bark of Patience' },
    effect: { kind: 'stat', stat: 'def', v: 0.08 },
  },
  {
    id: 'e_sap',
    rarity: 'common',
    icon: '❤',
    name: { ru: 'Сок корней', en: 'Root Sap' },
    effect: { kind: 'stat', stat: 'hp', v: 0.08 },
  },
  {
    id: 'e_wind',
    rarity: 'common',
    icon: '💨',
    name: { ru: 'Попутный ветер', en: 'Tailwind' },
    effect: { kind: 'startTm', v: 0.1 },
  },
  {
    id: 'e_veil',
    rarity: 'common',
    icon: '🌫',
    name: { ru: 'Обрывок вуали', en: 'Veil Scrap' },
    effect: { kind: 'startShield', v: 0.06 },
  },
  {
    id: 'e_eye',
    rarity: 'common',
    icon: '👁',
    name: { ru: 'Зоркий глаз', en: 'Keen Eye' },
    effect: { kind: 'stat', stat: 'critRate', v: 0.05 },
  },
  {
    id: 'e_thorn',
    rarity: 'common',
    icon: '🌵',
    name: { ru: 'Колючая броня', en: 'Thorny Mail' },
    effect: { kind: 'thorns', v: 0.06 },
  },
  {
    id: 'e_dew',
    rarity: 'common',
    icon: '💧',
    name: { ru: 'Утренняя роса', en: 'Morning Dew' },
    effect: { kind: 'startRegen', v: 2 },
  },
  // редкие
  {
    id: 'r_hunger',
    rarity: 'rare',
    icon: '🩸',
    name: { ru: 'Голод Разлома', en: 'Rift Hunger' },
    effect: { kind: 'lifesteal', v: 0.07 },
  },
  {
    id: 'r_coup',
    rarity: 'rare',
    icon: '🗡',
    name: { ru: 'Удар милосердия', en: 'Coup de Grâce' },
    effect: { kind: 'execute', v: 0.2 },
  },
  {
    id: 'r_feast',
    rarity: 'rare',
    icon: '🍖',
    name: { ru: 'Пир победителя', en: "Victor's Feast" },
    effect: { kind: 'killHeal', v: 0.04 },
  },
  {
    id: 'r_cinder',
    rarity: 'rare',
    icon: '🔥',
    name: { ru: 'Тлеющий клинок', en: 'Cinder Blade' },
    effect: { kind: 'critBurn', v: 0.35 },
  },
  {
    id: 'r_giant',
    rarity: 'rare',
    icon: '👑',
    name: { ru: 'Сокрушитель гигантов', en: 'Giant Slayer' },
    effect: { kind: 'bossDmg', v: 0.12 },
  },
  {
    id: 'r_gale',
    rarity: 'rare',
    icon: '🌪',
    name: { ru: 'Шквал', en: 'Gale' },
    effect: { kind: 'stat', stat: 'spd', v: 6 },
  },
  {
    id: 'r_edge',
    rarity: 'rare',
    icon: '✴',
    name: { ru: 'Острая грань', en: 'Keen Edge' },
    effect: { kind: 'stat', stat: 'critDmg', v: 0.18 },
  },
  {
    id: 'r_might',
    rarity: 'rare',
    icon: '💪',
    name: { ru: 'Сила глубин', en: 'Might of the Deep' },
    effect: { kind: 'stat', stat: 'atk', v: 0.1 },
  },
  // эпические
  {
    id: 'x_phoenix',
    rarity: 'epic',
    icon: '🕊',
    name: { ru: 'Перо феникса', en: 'Phoenix Feather' },
    effect: { kind: 'guardian', v: 0.35 },
  },
  {
    id: 'x_bulwark',
    rarity: 'epic',
    icon: '🏰',
    name: { ru: 'Бастион', en: 'Bulwark' },
    effect: { kind: 'startShield', v: 0.15 },
  },
  {
    id: 'x_rush',
    rarity: 'epic',
    icon: '⚡',
    name: { ru: 'Первый удар', en: 'First Strike' },
    effect: { kind: 'startTm', v: 0.25 },
  },
  {
    id: 'x_wrath',
    rarity: 'epic',
    icon: '☄',
    name: { ru: 'Гнев Солнца', en: 'Wrath of the Sun' },
    effect: { kind: 'stat', stat: 'atk', v: 0.18 },
  },
  {
    id: 'x_vamp',
    rarity: 'epic',
    icon: '🦇',
    name: { ru: 'Кровавая луна', en: 'Blood Moon' },
    effect: { kind: 'lifesteal', v: 0.12 },
  },
];

export function echoDef(id: string): EchoDef | undefined {
  return ECHOES.find((e) => e.id === id);
}

/** Монеты Разлома за бои и цены лавки. */
export const RIFT_COINS: Partial<Record<RiftNodeKind, number>> = {
  battle: 25,
  elite: 50,
  guardian: 80,
  treasure: 30,
};
export const RIFT_SHOP = { heal: 40, revive: 70, echo: 60, rareEcho: 110 } as const;
/** Привал: лечение всем или подъём павшего. */
export const CAMP_HEAL = 0.35;
export const CAMP_REVIVE = 0.5;

/** Награды за глубину (раз в неделю). */
export const RIFT_MILESTONES: { depth: number; reward: ShopRewardLike }[] = [
  { depth: 4, reward: { gold: 60_000, materials: { starDust: 20, soulEssence: 60 } } },
  { depth: 8, reward: { shards: 200, materials: { ancientScroll: 2, awakenStone: 6 } } },
  { depth: 12, reward: { shards: 300, materials: { awakenSigil: 3, voidScroll: 1 } } },
];

/** Закон недели. */
const LAWS: MechId[] = ['veil', 'drowned', 'molten', 'dusk', 'storm', 'rift', 'glass', 'roots'];
export function riftLaw(week: number): MechId {
  return LAWS[((week % LAWS.length) + LAWS.length) % LAWS.length]!;
}

/** Маршрут недели (детерминирован по номеру недели). */
export function riftMap(week: number): RiftNode[] {
  const rng = new Rng(hashSeed(`rift:${week}`));
  const nodes: RiftNode[] = [];
  const pick = (): RiftNodeKind => {
    const r = rng.next();
    return r < 0.46
      ? 'battle'
      : r < 0.6
        ? 'elite'
        : r < 0.78
          ? 'event'
          : r < 0.86
            ? 'shop'
            : r < 0.93
              ? 'treasure'
              : 'camp';
  };
  for (let l = 0; l < RIFT_LAYERS; l++) {
    const lanes = l === RIFT_LAYERS - 1 ? 1 : RIFT_LANES;
    for (let n = 0; n < lanes; n++) {
      const kind: RiftNodeKind =
        l === RIFT_LAYERS - 1
          ? 'heart'
          : l === GUARDIAN_LAYER
            ? 'guardian'
            : l === RIFT_LAYERS - 2
              ? 'camp'
              : l === 0
                ? 'battle'
                : l === GUARDIAN_LAYER + 1
                  ? 'treasure'
                  : pick();
      nodes.push({ id: `${l}-${n}`, layer: l, lane: lanes === 1 ? 1 : n, kind, next: [] });
    }
  }
  for (const nd of nodes) {
    if (nd.layer >= RIFT_LAYERS - 1) continue;
    const nextLayer = nodes.filter((x) => x.layer === nd.layer + 1);
    nd.next = nextLayer.filter((x) => Math.abs(x.lane - nd.lane) <= 1).map((x) => x.id);
  }
  return nodes;
}

/** События Разлома: два выбора, у каждого — свой исход. */
export type RiftEventId = 'spring' | 'merchant' | 'fallen' | 'voice' | 'chest' | 'altar';
export const RIFT_EVENTS: RiftEventId[] = ['spring', 'merchant', 'fallen', 'voice', 'chest', 'altar'];
export function riftEventAt(week: number, nodeId: string): RiftEventId {
  const rng = new Rng(hashSeed(`rift-ev:${week}:${nodeId}`));
  return rng.pick(RIFT_EVENTS);
}

/**
 * Круги Разлома (по мотивам сложностей Лабиринта AFK Arena и «Жара» Hades): сила врагов не подстраивается
 * под отряд, а задана кругом. Победа над Сердцем открывает следующий круг навсегда; награды растут с кругом.
 * base — уровень врагов первого яруса; chapters — из скольких глав берутся враги; enrage — ярость боссов.
 * Подобрано симуляцией вылазки с переносом здоровья: I — первые дни, IV — месяц, VIII — три месяца,
 * X — только полностью раскачанный отряд.
 */
export interface RiftCircle {
  n: number;
  base: number;
  /** Прирост уровня за ярус (по умолчанию RIFT_SCALE.perLayer). */
  step?: number;
  chapters: number;
  enrage: number;
  /** Множитель недельных наград за глубину. */
  mult: number;
  /** Разовая награда за первую победу над Сердцем этого круга. */
  first: ShopRewardLike;
}
export const RIFT_CIRCLES: RiftCircle[] = [
  {
    n: 1,
    base: 3,
    step: 2,
    chapters: 2,
    enrage: 0.04,
    mult: 1,
    first: { shards: 150, materials: { soulEssence: 100 } },
  },
  {
    n: 2,
    base: 40,
    chapters: 4,
    enrage: 0.045,
    mult: 1.4,
    first: { shards: 250, materials: { ancientScroll: 2, awakenStone: 10 } },
  },
  {
    n: 3,
    base: 95,
    chapters: 6,
    enrage: 0.05,
    mult: 1.8,
    first: { shards: 350, materials: { goldScroll: 1, awakenStone: 15 } },
  },
  {
    n: 4,
    base: 150,
    chapters: 8,
    enrage: 0.055,
    mult: 2.2,
    first: { shards: 450, materials: { goldScroll: 1, awakenSigil: 4 } },
  },
  {
    n: 5,
    base: 185,
    chapters: 10,
    enrage: 0.06,
    mult: 2.6,
    first: { shards: 600, materials: { goldScroll: 2, awakenSigil: 6 } },
  },
  {
    n: 6,
    base: 215,
    chapters: 12,
    enrage: 0.065,
    mult: 3,
    first: { shards: 750, materials: { goldScroll: 2, voidScroll: 1, awakenSigil: 8 } },
  },
  {
    n: 7,
    base: 262,
    chapters: 14,
    enrage: 0.07,
    mult: 3.5,
    first: { shards: 900, materials: { goldScroll: 3, voidScroll: 2, awakenSigil: 10 } },
  },
  {
    n: 8,
    base: 315,
    chapters: 16,
    enrage: 0.075,
    mult: 4,
    first: { shards: 1100, materials: { goldScroll: 3, voidScroll: 2, awakenSigil: 12 } },
  },
  {
    n: 9,
    base: 388,
    chapters: 18,
    enrage: 0.08,
    mult: 4.6,
    first: { shards: 1400, materials: { goldScroll: 4, voidScroll: 3, awakenSigil: 15 } },
  },
  {
    n: 10,
    base: 458,
    chapters: 18,
    enrage: 0.085,
    mult: 5.2,
    first: { shards: 2000, materials: { goldScroll: 5, voidScroll: 4, awakenSigil: 20 } },
  },
];
export const RIFT_MAX_CIRCLE = RIFT_CIRCLES.length;
export function riftCircle(n: number): RiftCircle {
  return RIFT_CIRCLES[Math.max(1, Math.min(RIFT_MAX_CIRCLE, Math.floor(n))) - 1]!;
}

/** Сила врагов на ярусе круга: +3 уровня за ярус, у элиты, Стража и Сердца — сверху. */
export const RIFT_SCALE = { perLayer: 3, elite: 6, guardian: 12, heart: 22 };
export function riftEnemyLevel(circle: number, layer: number, kind: RiftNodeKind): number {
  const bonus =
    kind === 'elite'
      ? RIFT_SCALE.elite
      : kind === 'guardian'
        ? RIFT_SCALE.guardian
        : kind === 'heart'
          ? RIFT_SCALE.heart
          : 0;
  const c = riftCircle(circle);
  // На I круге и надбавки ярусов мягче: он открывается ещё в первые дни игры.
  const k = c.n === 1 ? 0.6 : 1;
  return Math.max(3, Math.round(c.base + layer * (c.step ?? RIFT_SCALE.perLayer) + bonus * k));
}

/** «Ранг» отряда для силы врагов Разлома: уровень, звёзды и пробуждение (звёзды дают героям больше, чем уровни). */
export function riftTeamRank(heroes: { level: number; stars: number; awaken?: number }[]): number {
  if (!heroes.length) return 1;
  const avg = (f: (h: { level: number; stars: number; awaken?: number }) => number) =>
    heroes.reduce((a, h) => a + f(h), 0) / heroes.length;
  return avg((h) => h.level) + (avg((h) => h.stars) - 3) * 8 + avg((h) => h.awaken ?? 0) * 6;
}
