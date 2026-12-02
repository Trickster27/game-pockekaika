import type { RegionId } from './territory';

/**
 * Механики врагов по главам: у каждой земли Каэлмора свой «закон боя», против которого нужен свой отряд.
 * Обычные враги главы живут по её закону, а босс на половине здоровья входит во вторую фазу.
 * Те же законы действуют в боях за зоны карты войны (по области) и на тропах после боссов.
 */
export type MechId = 'veil' | 'drowned' | 'molten' | 'dusk' | 'storm' | 'rift' | 'glass' | 'roots';

export interface MechDef {
  id: MechId;
  icon: string;
  name: { ru: string; en: string };
  /** Что делают враги. */
  desc: { ru: string; en: string };
  /** Вторая фаза босса. */
  phase: { ru: string; en: string };
  /** Как справиться. */
  tip: { ru: string; en: string };
}

export const MECHS: MechDef[] = [
  {
    id: 'veil',
    icon: '🌫',
    name: { ru: 'Вуаль Мглы', en: 'Mist Veil' },
    desc: {
      ru: 'Враги входят в бой под щитом Мглы (15% здоровья).',
      en: 'Enemies enter battle under a Mist shield (15% of HP).',
    },
    phase: { ru: 'Босс снова укрывается Вуалью (25%).', en: 'The boss veils itself again (25%).' },
    tip: { ru: 'Снятие усилений и удары по всем.', en: 'Dispels and area attacks.' },
  },
  {
    id: 'drowned',
    icon: '🌊',
    name: { ru: 'Утопленники', en: 'The Drowned' },
    desc: {
      ru: 'Павший враг один раз встаёт снова с 35% здоровья.',
      en: 'A fallen enemy rises once more with 35% HP.',
    },
    phase: { ru: 'Босс поднимает всех павших (40%).', en: 'The boss raises all the fallen (40%).' },
    tip: { ru: 'Удары по всем и добивание.', en: 'Area attacks and executes.' },
  },
  {
    id: 'molten',
    icon: '🔥',
    name: { ru: 'Раскалённая броня', en: 'Molten Armour' },
    desc: {
      ru: 'Враги возвращают 12% полученного урона (шипы).',
      en: 'Enemies reflect 12% of damage taken (thorns).',
    },
    phase: { ru: 'Босс разъяряется и поджигает отряд.', en: 'The boss enrages and sets the team ablaze.' },
    tip: { ru: 'Щиты, вампиризм и мощные одиночные удары.', en: 'Shields, lifesteal and heavy single hits.' },
  },
  {
    id: 'dusk',
    icon: '🌘',
    name: { ru: 'Сумрачное восстановление', en: 'Dusk Mending' },
    desc: {
      ru: 'Враги восстанавливают здоровье каждый ход.',
      en: 'Enemies regenerate health every turn.',
    },
    phase: { ru: 'Босс очищается и лечится на 15%.', en: 'The boss cleanses and heals 15%.' },
    tip: {
      ru: 'Горение и яд режут лечение; немота и оглушение.',
      en: 'Burn and poison cut healing; silence and stun.',
    },
  },
  {
    id: 'storm',
    icon: '⚡',
    name: { ru: 'Буря', en: 'The Storm' },
    desc: {
      ru: 'После хода врага молния может ударить случайного героя (6% здоровья).',
      en: 'After an enemy turn, lightning may strike a random hero (6% HP).',
    },
    phase: {
      ru: 'Босс ускоряется и бьёт молнией весь отряд.',
      en: 'The boss speeds up and strikes the whole team.',
    },
    tip: { ru: 'Щиты, лечение всем и быстрые бои.', en: 'Shields, group heals and quick fights.' },
  },
  {
    id: 'rift',
    icon: '✴',
    name: { ru: 'Нестабильность Разлома', en: 'Rift Instability' },
    desc: {
      ru: 'Павший враг взрывается: 6% здоровья каждому герою.',
      en: 'A fallen enemy explodes: 6% HP to every hero.',
    },
    phase: {
      ru: 'Босс окутывается щитом пустоты (25%).',
      en: 'The boss wraps itself in a void shield (25%).',
    },
    tip: {
      ru: 'Щиты и лечение; не добивать всех разом при слабом отряде.',
      en: 'Shields and heals; don’t wipe them all at once when low.',
    },
  },
  {
    id: 'glass',
    icon: '💎',
    name: { ru: 'Стеклянные панцири', en: 'Glass Shells' },
    desc: {
      ru: 'Обычные удары по врагам слабее на 15%, критические — сильнее на 35%.',
      en: 'Normal hits deal 15% less to enemies, critical hits 35% more.',
    },
    phase: {
      ru: 'Панцирь босса трескается: защита ниже, атака выше.',
      en: 'The boss’s shell cracks: lower DEF, higher ATK.',
    },
    tip: { ru: 'Шанс крита и крит. урон, метки.', en: 'Crit rate, crit damage and marks.' },
  },
  {
    id: 'roots',
    icon: '🌿',
    name: { ru: 'Сплетённые корни', en: 'Entwined Roots' },
    desc: {
      ru: '30% урона по врагу расходится на остальных врагов.',
      en: '30% of damage to an enemy spreads to the other enemies.',
    },
    phase: { ru: 'Корни поднимают павших прислужников (50%).', en: 'Roots raise the fallen minions (50%).' },
    tip: { ru: 'Удары по всем: урон не теряется.', en: 'Area attacks: no damage is wasted.' },
  },
];

/** Закон каждой главы кампании (по номеру главы 1..8). */
export const CHAPTER_MECH: Record<number, MechId> = {
  1: 'veil',
  2: 'drowned',
  3: 'molten',
  4: 'dusk',
  5: 'storm',
  6: 'rift',
  7: 'glass',
  8: 'roots',
};

/** Закон области на карте войны. */
export const REGION_MECH: Record<RegionId, MechId> = {
  mist: 'veil',
  lake: 'drowned',
  forge: 'molten',
  dusk: 'dusk',
  sky: 'storm',
  glass: 'glass',
  roots: 'roots',
};

export function mechDef(id?: MechId | null): MechDef | undefined {
  return id ? MECHS.find((m) => m.id === id) : undefined;
}

/** Сила механик (для движка и подсказок). */
export const MECH = {
  veil: 0.15,
  veilPhase: 0.25,
  rise: 0.35,
  raise: 0.4,
  thorns: 0.12,
  duskPhaseHeal: 0.15,
  stormChance: 0.3,
  storm: 0.06,
  blast: 0.06,
  riftPhase: 0.25,
  glassNormal: 0.85,
  glassCrit: 1.35,
  split: 0.3,
  rootsRaise: 0.5,
} as const;
