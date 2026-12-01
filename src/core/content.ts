import type { Element, Faction, HeroRarity, Role, Stats } from './types';

/** Статусы. Баффы вешаются на союзников, дебаффы — на врагов (с проверкой меткости). */
export type StatusId =
  | 'stun'
  | 'poison'
  | 'defDown'
  | 'atkDown'
  | 'slow'
  | 'atkUp'
  | 'defUp'
  | 'haste'
  | 'taunt'
  /** Горение: урон от атаки поджигателя в начале хода и вдвое меньше лечения. */
  | 'burn'
  /** Метка: цель получает больше урона. */
  | 'mark'
  /** Немота: только базовая атака. */
  | 'silence'
  /** Регенерация: лечение в начале хода. */
  | 'regen'
  /** Оберег: новые ослабления не ложатся. */
  | 'ward';

export const BUFFS: readonly StatusId[] = ['atkUp', 'defUp', 'haste', 'taunt', 'regen', 'ward'];
export const DEBUFFS: readonly StatusId[] = [
  'stun',
  'poison',
  'defDown',
  'atkDown',
  'slow',
  'burn',
  'mark',
  'silence',
];

/** Сила статусов. */
export const STATUS_POWER = {
  atkUp: 0.25,
  atkDown: 0.25,
  defUp: 0.5,
  defDown: 0.5,
  haste: 0.3,
  slow: 0.3,
  /** Яд: доля макс. HP за ход (одно наложение). */
  poison: 0.05,
  /** Сколько наложений яда может висеть одновременно. */
  poisonStacks: 5,
  /** Горение: доля атаки поджигателя за ход; лечение горящего — ×(1 − burnHeal). */
  burn: 0.45,
  burnHeal: 0.5,
  /** Метка: +25% входящего урона. */
  mark: 0.25,
  /** Регенерация: доля макс. HP за ход. */
  regen: 0.07,
} as const;

/** Кому применяется эффект навыка. target — выбранная цель. */
export type Scope =
  | 'target'
  | 'self'
  | 'allEnemies'
  | 'allAllies'
  | 'randomEnemies3'
  | 'lowestAlly'
  | 'otherAllies'
  /** Павший союзник (последний погибший) — для воскрешения. */
  | 'deadAlly';

export type EffectDef =
  | {
      kind: 'damage';
      to?: Scope;
      mult: number;
      stat?: 'atk' | 'def' | 'hp';
      hits?: number;
      defIgnore?: number;
      /** Казнь: по цели ниже 35% здоровья урон ×(1 + execute). */
      execute?: number;
      /** Вампиризм удара: доля нанесённого урона лечит бьющего. */
      lifesteal?: number;
      /** +доля урона за каждое ослабление на цели (до 4). */
      perDebuff?: number;
    }
  | { kind: 'heal'; to?: Scope; pct: number }
  | { kind: 'shield'; to?: Scope; pct: number; turns: number }
  | { kind: 'status'; to?: Scope; status: StatusId; turns: number; chance?: number }
  | { kind: 'turnMeter'; to?: Scope; amount: number }
  | { kind: 'cleanse'; to?: Scope }
  /** Воскрешение павшего союзника с долей здоровья (раз за бой на каждого). */
  | { kind: 'revive'; to?: Scope; pct: number }
  /** Снять с цели усиления и щит. */
  | { kind: 'dispel'; to?: Scope };

export interface SkillDef {
  id: string;
  name: string;
  desc: string;
  /** Через сколько собственных ходов навык снова доступен. 0 — всегда. */
  cooldown: number;
  /** Что выбирает игрок: врага, союзника или ничего (массовый навык). */
  target: 'enemy' | 'ally' | 'none';
  effects: EffectDef[];
  /** Визуальный тип для рендера анимации. */
  fx?: string;
  /** Навык усилен пробуждением II. */
  awakened?: boolean;
}

/** Пассивная способность (описание параметров; тексты — в content/passives). */
export interface PassiveSpec {
  kind:
    | 'lifesteal'
    | 'execute'
    | 'vsDebuffed'
    | 'onHit'
    | 'startStatus'
    | 'healBoost'
    | 'lastStand'
    | 'killRush'
    | 'thorns'
    | 'firstStrike'
    | 'guardian'
    | 'desperate';
  value?: number;
  status?: StatusId;
  turns?: number;
  chance?: number;
  allies?: boolean;
}

export interface HeroDef {
  id: string;
  name: string;
  title: string;
  faction: Faction;
  element: Element;
  rarity: HeroRarity;
  role: Role;
  art: string;
  skills: string[];
  mod?: Partial<Stats>;
  lore?: string;
  /** Особый пул призыва: такие герои выпадают только из своего свитка. */
  /** Особый пул: только из своего свитка, слиянием или наградой сюжета (story). */
  pool?: 'void' | 'gold' | 'fusion' | 'story';
  /** Пассивная способность. */
  passive?: PassiveSpec;
}

export interface EnemyDef {
  id: string;
  name: string;
  element: Element;
  role: Role;
  art: string;
  skills: string[];
  mod?: Partial<Stats>;
  boss?: boolean;
  /** Шипы: доля полученного от навыка урона, которая возвращается атакующему (0.2 = 20%). */
  thorns?: number;
}

export interface ContentDb {
  hero(id: string): HeroDef | undefined;
  enemy(id: string): EnemyDef | undefined;
  skill(id: string): SkillDef | undefined;
}
