import type { RegionId } from './territory';

/**
 * Механики врагов по главам: у каждой земли Каэлмора свой «закон боя», против которого нужен свой отряд.
 * Обычные враги главы живут по её закону, а босс на половине здоровья входит во вторую фазу.
 * Те же законы действуют в боях за зоны карты войны (по области) и на тропах после боссов.
 */
export type MechId =
  | 'veil'
  | 'drowned'
  | 'molten'
  | 'dusk'
  | 'storm'
  | 'rift'
  | 'glass'
  | 'roots'
  // Книги III–IV
  | 'frost'
  | 'memory'
  | 'rot'
  | 'clockwork'
  | 'lunar'
  | 'tide'
  | 'dragonfire'
  | 'dream'
  | 'hunger'
  | 'end';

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
  // ═════════ Книга III ═════════
  {
    id: 'frost',
    icon: '❄',
    name: { ru: 'Стужа', en: 'Deep Frost' },
    desc: {
      ru: 'Удар врага может заморозить героя: замедление на 2 хода (25%).',
      en: 'An enemy hit may freeze a hero: slowed for 2 turns (25%).',
    },
    phase: {
      ru: 'Ледяной панцирь (20%), отряд скован холодом, один герой застывает.',
      en: 'Ice armour (20%), the team is chilled and one hero freezes solid.',
    },
    tip: {
      ru: 'Очищение, ускорение и сопротивление; оберег не даёт замёрзнуть.',
      en: 'Cleanse, haste and resistance; ward stops the freeze.',
    },
  },
  {
    id: 'memory',
    icon: '🗿',
    name: { ru: 'Память камня', en: 'Stone Memory' },
    desc: {
      ru: 'Павший враг злит остальных: +8% атаки каждому выжившему.',
      en: 'A fallen enemy angers the rest: +8% ATK to every survivor.',
    },
    phase: {
      ru: 'Босс поднимает павших (30%) и впадает в ярость.',
      en: 'The boss raises the fallen (30%) and flies into a rage.',
    },
    tip: {
      ru: 'Бить по всем ровно и добивать разом; ослабление атаки.',
      en: 'Spread damage evenly and finish them together; attack-down.',
    },
  },
  {
    id: 'rot',
    icon: '☣',
    name: { ru: 'Гниль', en: 'The Rot' },
    desc: {
      ru: 'Удар врага может отравить героя (25%).',
      en: 'An enemy hit may poison a hero (25%).',
    },
    phase: {
      ru: 'Чумное облако: по два яда каждому герою, босс регенерирует.',
      en: 'Plague cloud: two poisons on every hero, the boss regenerates.',
    },
    tip: { ru: 'Очищение, лечение всем, регенерация.', en: 'Cleanse, group heals, regeneration.' },
  },
  {
    id: 'clockwork',
    icon: '⚙',
    name: { ru: 'Заводной ритм', en: 'Clockwork Rhythm' },
    desc: {
      ru: 'Каждый 3-й ход врагов механизмы взводятся: +18% шкалы хода всем врагам.',
      en: 'Every 3rd enemy turn the gears wind up: +18% turn meter to all enemies.',
    },
    phase: {
      ru: 'Перегрев: босс ускоряется, усиливается и чинится на 10%.',
      en: 'Overclock: the boss speeds up, powers up and repairs 10%.',
    },
    tip: {
      ru: 'Замедление, оглушение и сбив шкалы хода.',
      en: 'Slow, stun and turn-meter reduction.',
    },
  },
  {
    id: 'lunar',
    icon: '🌙',
    name: { ru: 'Лунный свет', en: 'Moonlight' },
    desc: {
      ru: 'Враги лечатся на 15% нанесённого урона (босс — на половину).',
      en: 'Enemies heal for 15% of damage dealt (the boss for half).',
    },
    phase: {
      ru: 'Полнолуние: босс очищается, лечится на 15% и берёт оберег.',
      en: 'Full moon: the boss cleanses, heals 15% and gains a ward.',
    },
    tip: {
      ru: 'Ослабление атаки, щиты; горение режет их лечение.',
      en: 'Attack-down and shields; burn cuts their healing.',
    },
  },
  // ═════════ Книга IV ═════════
  {
    id: 'tide',
    icon: '🌊',
    name: { ru: 'Прилив', en: 'High Tide' },
    desc: {
      ru: 'Каждый 3-й ход врагов волна смывает 12% шкалы хода всем героям.',
      en: 'Every 3rd enemy turn a wave washes 12% turn meter off every hero.',
    },
    phase: {
      ru: 'Девятый вал: 8% здоровья каждому герою и замедление.',
      en: 'The ninth wave: 8% HP to every hero and slow.',
    },
    tip: {
      ru: 'Скорость, ускорение и прибавка шкалы хода.',
      en: 'Speed, haste and turn-meter boosts.',
    },
  },
  {
    id: 'dragonfire',
    icon: '🐉',
    name: { ru: 'Драконье пламя', en: 'Dragonfire' },
    desc: {
      ru: 'Удар врага может поджечь героя (22%): горение режет лечение.',
      en: 'An enemy hit may set a hero ablaze (22%): burn cuts healing.',
    },
    phase: {
      ru: 'Дыхание дракона: 10% здоровья каждому герою и горение.',
      en: 'Dragon breath: 10% HP to every hero and burn.',
    },
    tip: {
      ru: 'Очищение, оберег, сопротивление и щиты.',
      en: 'Cleanse, ward, resistance and shields.',
    },
  },
  {
    id: 'dream',
    icon: '💤',
    name: { ru: 'Миражи', en: 'Mirages' },
    desc: {
      ru: 'У каждого врага мираж: первый удар по нему почти не ранит (15%).',
      en: 'Every enemy has a mirage: the first hit on it barely hurts (15%).',
    },
    phase: {
      ru: 'Босс прячется за новым миражом и погружает отряд в немоту.',
      en: 'The boss hides behind a new mirage and silences the team.',
    },
    tip: {
      ru: 'Многократные удары и удары по всем рассеивают миражи.',
      en: 'Multi-hits and area attacks dispel the mirages.',
    },
  },
  {
    id: 'hunger',
    icon: '🕳',
    name: { ru: 'Голод пустоты', en: 'Void Hunger' },
    desc: {
      ru: 'Удар врага может сожрать одно усиление героя (35%).',
      en: 'An enemy hit may devour one of the hero’s buffs (35%).',
    },
    phase: {
      ru: 'Пиршество: босс выпивает 8% здоровья каждого героя и лечится.',
      en: 'The feast: the boss drains 8% HP from every hero and heals.',
    },
    tip: {
      ru: 'Щиты и лечение вместо усилений; быстрый урон.',
      en: 'Shields and heals instead of buffs; fast damage.',
    },
  },
  {
    id: 'end',
    icon: '☄',
    name: { ru: 'Конец звёзд', en: 'End of Stars' },
    desc: {
      ru: 'Каждый 4-й ход врагов звёзды гаснут: +5% атаки всем врагам.',
      en: 'Every 4th enemy turn a star dies: +5% ATK to all enemies.',
    },
    phase: {
      ru: 'Пожиратель сбрасывает облик: щит (30%), павшие встают (30%), ускорение.',
      en: 'The Devourer sheds its form: shield (30%), the fallen rise (30%), haste.',
    },
    tip: {
      ru: 'Решает скорость: сильнейший отряд и быстрые убийства.',
      en: 'Speed decides it: your strongest team and fast kills.',
    },
  },
];

/** Закон каждой главы кампании (по номеру главы 1..18). */
export const CHAPTER_MECH: Record<number, MechId> = {
  1: 'veil',
  2: 'drowned',
  3: 'molten',
  4: 'dusk',
  5: 'storm',
  6: 'rift',
  7: 'glass',
  8: 'roots',
  9: 'frost',
  10: 'memory',
  11: 'rot',
  12: 'clockwork',
  13: 'lunar',
  14: 'tide',
  15: 'dragonfire',
  16: 'dream',
  17: 'hunger',
  18: 'end',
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
  chill: 0.25,
  frostPhase: 0.2,
  memory: 0.08,
  memoryRaise: 0.3,
  rot: 0.25,
  clockEvery: 3,
  clockTm: 0.18,
  clockPhaseHeal: 0.1,
  moonLeech: 0.15,
  lunarPhaseHeal: 0.15,
  tideEvery: 3,
  tideTm: 0.12,
  tidePhase: 0.08,
  ignite: 0.22,
  breath: 0.1,
  mirage: 0.15,
  steal: 0.35,
  hungerPhase: 0.08,
  doomEvery: 4,
  doom: 0.05,
  endPhase: 0.3,
  endRaise: 0.3,
} as const;
