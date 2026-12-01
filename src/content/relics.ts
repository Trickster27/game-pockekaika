import type { Stats } from '@/core/types';

/**
 * Осколки Зари — реликвии отряда (по мотивам реликвий/артефактов лучших RPG жанра, но под нашу историю).
 *
 * Солнце Каэлмора раскололось; в каждом осколке — память о свете и отголосок земли, где он упал.
 * - Реликварий: до трёх гнёзд, гнёзда открываются по мере прохождения глав.
 * - У осколка две грани: Заря (оберегает) и Пепел (жжёт). Игрок настраивает осколок на одну из них.
 *   Грань, совпадающая с Путём героя из сюжета, звучит в резонанс — сильнее на 40%.
 * - Сияние 1–5: каждая ступень +25% к силе грани.
 * - Созвездия: два осколка одного созвездия в гнёздах — бонус созвездия, три — двойной и «сияние» граней.
 * - Добыча: боссы глав, тропы Зари и Пепла, рубежи башни; позже — Глубины Разлома.
 */
export type RelicEffect =
  /** Щит всем союзникам в начале боя (доля здоровья). */
  | { kind: 'startShield'; v: number }
  /** Шкала хода всем в начале боя (доля). */
  | { kind: 'startTm'; v: number }
  /** Характеристика всем (доля; скорость — очки). */
  | {
      kind: 'stat';
      stat: keyof Pick<Stats, 'hp' | 'atk' | 'def' | 'spd' | 'critRate' | 'critDmg'>;
      v: number;
    }
  /** Урон по боссам (доля). */
  | { kind: 'bossDmg'; v: number }
  /** Добивание врага лечит весь отряд (доля здоровья). */
  | { kind: 'killHeal'; v: number }
  /** Первый павший герой встаёт снова (доля здоровья). */
  | { kind: 'guardian'; v: number }
  /** Восстановление всем в начале боя (ходы). */
  | { kind: 'startRegen'; v: number }
  /** Крит поджигает цель (шанс). */
  | { kind: 'critBurn'; v: number }
  /** Урон по раненым врагам ниже 35% (доля). */
  | { kind: 'execute'; v: number }
  /** Вампиризм отряда (доля урона). */
  | { kind: 'lifesteal'; v: number }
  /** Шипы всем (доля полученного урона). */
  | { kind: 'thorns'; v: number };

export type Constellation = 'crown' | 'blade' | 'shield' | 'tear';
export type Facet = 'dawn' | 'ash';

/** Откуда берётся осколок. */
export type RelicSource =
  { kind: 'chapter'; chapter: number } | { kind: 'branch'; path: Facet } | { kind: 'tower'; floor: number };

export interface RelicDef {
  id: string;
  name: { ru: string; en: string };
  lore: { ru: string; en: string };
  constellation: Constellation;
  /** Цвет кристалла. */
  color: string;
  dawn: RelicEffect;
  ash: RelicEffect;
  source: RelicSource;
}

export const RELICS: RelicDef[] = [
  {
    id: 'colossus',
    name: { ru: 'Осколок Колосса', en: 'Shard of the Colossus' },
    lore: {
      ru: 'Колосс носил его в груди вместо сердца. Камень ещё тёплый.',
      en: 'The Colossus wore it in its chest instead of a heart. The stone is still warm.',
    },
    constellation: 'shield',
    color: '#9a8cff',
    dawn: { kind: 'startShield', v: 0.1 },
    ash: { kind: 'bossDmg', v: 0.12 },
    source: { kind: 'chapter', chapter: 1 },
  },
  {
    id: 'abbess',
    name: { ru: 'Слеза Аббатисы', en: "The Abbess's Tear" },
    lore: {
      ru: 'Капля света, которую Аббатиса прятала под водой сто лет.',
      en: 'A drop of light the Abbess hid beneath the water for a hundred years.',
    },
    constellation: 'tear',
    color: '#5fd8e8',
    dawn: { kind: 'startRegen', v: 2 },
    ash: { kind: 'lifesteal', v: 0.08 },
    source: { kind: 'chapter', chapter: 2 },
  },
  {
    id: 'ember',
    name: { ru: 'Уголь Горнила', en: 'Ember of the Forge' },
    lore: {
      ru: 'Не гаснет даже в воде. Кузнецы Бездны ковали им цепи.',
      en: 'It does not go out even in water. Abyss smiths forged chains with it.',
    },
    constellation: 'blade',
    color: '#ff7a3a',
    dawn: { kind: 'thorns', v: 0.08 },
    ash: { kind: 'critBurn', v: 0.35 },
    source: { kind: 'chapter', chapter: 3 },
  },
  {
    id: 'eclipse',
    name: { ru: 'Кольцо затмения', en: 'Eclipse Ring' },
    lore: {
      ru: 'Обод погасшего Солнца. Внутри — чернота, по краю — огонь.',
      en: 'The rim of the darkened Sun. Black within, fire along the edge.',
    },
    constellation: 'crown',
    color: '#ffb347',
    dawn: { kind: 'stat', stat: 'def', v: 0.1 },
    ash: { kind: 'execute', v: 0.2 },
    source: { kind: 'chapter', chapter: 4 },
  },
  {
    id: 'storm',
    name: { ru: 'Искра бури', en: 'Storm Spark' },
    lore: {
      ru: 'Король Бурь держал её в короне. Она до сих пор щёлкает в ладони.',
      en: 'The Storm King kept it in his crown. It still crackles in your palm.',
    },
    constellation: 'blade',
    color: '#9fd0ff',
    dawn: { kind: 'startTm', v: 0.15 },
    ash: { kind: 'stat', stat: 'spd', v: 8 },
    source: { kind: 'chapter', chapter: 5 },
  },
  {
    id: 'herald',
    name: { ru: 'Глаз Вестника', en: "The Herald's Eye" },
    lore: {
      ru: 'Он смотрел из Разлома. Теперь смотрит туда, куда скажешь.',
      en: 'It watched from the Rift. Now it looks wherever you tell it.',
    },
    constellation: 'crown',
    color: '#c88aff',
    dawn: { kind: 'guardian', v: 0.35 },
    ash: { kind: 'stat', stat: 'critRate', v: 0.08 },
    source: { kind: 'chapter', chapter: 6 },
  },
  {
    id: 'sunglass',
    name: { ru: 'Солнечное стекло', en: 'Sunglass' },
    lore: {
      ru: 'Песок, расплавленный падением Солнца. В нём застыл полдень.',
      en: 'Sand melted by the falling Sun. Noon is frozen within it.',
    },
    constellation: 'tear',
    color: '#ffe08a',
    dawn: { kind: 'stat', stat: 'hp', v: 0.1 },
    ash: { kind: 'stat', stat: 'critDmg', v: 0.15 },
    source: { kind: 'chapter', chapter: 7 },
  },
  {
    id: 'heartseed',
    name: { ru: 'Семя Сердца', en: 'Heartseed' },
    lore: {
      ru: 'Последний осколок упал в Корни мира и пророс. Из него ещё может вырасти день.',
      en: 'The last shard fell into the Roots of the World and sprouted. A new day may yet grow from it.',
    },
    constellation: 'shield',
    color: '#8fe08a',
    dawn: { kind: 'killHeal', v: 0.06 },
    ash: { kind: 'stat', stat: 'atk', v: 0.1 },
    source: { kind: 'chapter', chapter: 8 },
  },
  {
    id: 'mercy',
    name: { ru: 'Осколок милосердия', en: 'Shard of Mercy' },
    lore: {
      ru: 'Его отдают тому, кто протянул руку врагу. Он светит мягче остальных.',
      en: 'It is given to one who offered a hand to an enemy. It shines softer than the rest.',
    },
    constellation: 'tear',
    color: '#ffd9f0',
    dawn: { kind: 'killHeal', v: 0.05 },
    ash: { kind: 'startShield', v: 0.08 },
    source: { kind: 'branch', path: 'dawn' },
  },
  {
    id: 'wrath',
    name: { ru: 'Осколок гнева', en: 'Shard of Wrath' },
    lore: {
      ru: 'Его забирают у поверженного, не оставляя ему ничего. Он жжёт пальцы.',
      en: 'It is taken from the fallen, leaving them nothing. It burns the fingers.',
    },
    constellation: 'blade',
    color: '#ff4a4a',
    dawn: { kind: 'stat', stat: 'def', v: 0.08 },
    ash: { kind: 'stat', stat: 'atk', v: 0.12 },
    source: { kind: 'branch', path: 'ash' },
  },
  {
    id: 'summit',
    name: { ru: 'Осколок вершины', en: 'Summit Shard' },
    lore: {
      ru: 'Лежал на пятидесятом этаже башни. Оттуда видно, где кончается Мгла.',
      en: 'It lay on the fiftieth floor of the tower. From there you can see where the Mist ends.',
    },
    constellation: 'crown',
    color: '#d8d4ff',
    dawn: { kind: 'startTm', v: 0.12 },
    ash: { kind: 'bossDmg', v: 0.15 },
    source: { kind: 'tower', floor: 50 },
  },
  {
    id: 'starlight',
    name: { ru: 'Звёздный осколок', en: 'Starlight Shard' },
    lore: {
      ru: 'Сотый этаж. Говорят, это не часть Солнца, а звезда, упавшая за ним следом.',
      en: 'The hundredth floor. Some say it is not part of the Sun, but a star that fell after it.',
    },
    constellation: 'shield',
    color: '#bfe8ff',
    dawn: { kind: 'guardian', v: 0.3 },
    ash: { kind: 'stat', stat: 'critDmg', v: 0.2 },
    source: { kind: 'tower', floor: 100 },
  },
];

export const RELIC_MAX_LEVEL = 5;
export const RELIC_SLOTS = 3;
/** Сколько гнёзд открыто: по числу пройденных глав. */
export const SLOT_CHAPTERS = [1, 3, 5] as const;
/** Резонанс с Путём: грань, совпадающая с Путём, сильнее. */
export const RESONANCE = 1.4;

/** Бонус созвездия за два осколка одного созвездия в гнёздах; три — вдвое и +20% граням. */
export const CONSTELLATIONS: Record<
  Constellation,
  { name: { ru: string; en: string }; stat: 'atk' | 'def' | 'hp' | 'critRate'; v: number; icon: string }
> = {
  crown: { name: { ru: 'Корона', en: 'Crown' }, stat: 'atk', v: 0.06, icon: '♛' },
  blade: { name: { ru: 'Клинок', en: 'Blade' }, stat: 'critRate', v: 0.05, icon: '⚔' },
  shield: { name: { ru: 'Щит', en: 'Shield' }, stat: 'def', v: 0.08, icon: '⛨' },
  tear: { name: { ru: 'Слеза', en: 'Tear' }, stat: 'hp', v: 0.08, icon: '💧' },
};

/** Цена сияния: уровень n → n+1. */
export function relicUpgradeCost(level: number): { gold: number; starDust: number; awakenSigil: number } {
  return { gold: 40_000 * level, starDust: 25 * level, awakenSigil: level >= 3 ? level - 2 : 0 };
}

/** Сила грани: сияние +25% за ступень, резонанс с Путём ×1,4, три осколка созвездия +20%. */
export function relicPower(level: number, resonant: boolean, fullSet = false): number {
  return (1 + 0.25 * (Math.max(1, level) - 1)) * (resonant ? RESONANCE : 1) * (fullSet ? 1.2 : 1);
}

export function relicDef(id: string): RelicDef | undefined {
  return RELICS.find((r) => r.id === id);
}

/** Что попадает в бой: грань осколка с итоговой силой. */
export interface ActiveRelic {
  id: string;
  effect: RelicEffect;
  /** Множитель силы (сияние, резонанс, созвездие). */
  power: number;
}
