import { affinity } from '../elements';
import { applyBonus, activeFactionBonus, factionCounts } from '../factions';
import { MECH, type MechId } from '@/content/mechanics';
import type { ActiveRelic } from '@/content/relics';
import { DUOS, DUO_COOLDOWN, duoComboMult, duoStatMult, type DuoDef } from '@/content/duos';
import { debuffChance, rollDamage } from '../formulas';
import { Rng } from '../rng';
import { baseStats, isStoryHero, statsAt } from '../stats';
import {
  BUFFS,
  DEBUFFS,
  STATUS_POWER,
  type ContentDb,
  type EffectDef,
  type PassiveSpec,
  type Scope,
  type SkillDef,
  type StatusId,
} from '../content';
import type { Stats } from '../types';
import type { BattleEvent, BattleResult, BattleSetup, BattleUnit, Side, UnitReport, UnitSpec } from './types';
import { chooseAction } from './ai';

export const TM_FULL = 1000;
const DEFAULT_MAX_TURNS = 300;
/** Яд по боссу с общим пулом здоровья: не больше стольких атак отравителя за тик. */
export const POOLED_POISON_ATK = 1.2;
/** Яд от пассивки слабее яда от навыка: он срабатывает от обычных атак. */
export const PASSIVE_POISON = 0.5;
/** Множители боссов поверх обычного роста. */
const BOSS_MULT = { hp: 3.2, atk: 1.15, def: 1.2 };
/** Ранги врагов: элита и чемпионы заметно крепче обычных. */
export const TIER_MULT = {
  normal: { hp: 1, atk: 1, def: 1, spd: 0, acc: 0 },
  elite: { hp: 1.6, atk: 1.2, def: 1.15, spd: 4, acc: 10 },
  champion: { hp: 2.4, atk: 1.35, def: 1.3, spd: 8, acc: 20 },
} as const;

function buildUnit(spec: UnitSpec, side: Side, slot: number, db: ContentDb, uid: string): BattleUnit {
  const def = spec.kind === 'hero' ? db.hero(spec.defId) : db.enemy(spec.defId);
  if (!def) throw new Error(`Нет описания бойца: ${spec.kind}/${spec.defId}`);
  const rarity = 'rarity' in def ? def.rarity : null;
  const story = 'pool' in def && isStoryHero(def);
  const awaken =
    spec.kind === 'hero' && !story ? Math.max(0, Math.min(3, spec.awaken ?? (spec.awakened ? 1 : 0))) : 0;
  let stats = statsAt(
    baseStats(def.role, rarity, def.mod, story),
    spec.level,
    spec.stars ?? 1,
    awaken,
    spec.bond ?? 0,
  );
  const boss = spec.boss ?? ('boss' in def && def.boss === true);
  if (boss) {
    stats = {
      ...stats,
      hp: Math.round(stats.hp * BOSS_MULT.hp),
      atk: Math.round(stats.atk * BOSS_MULT.atk),
      def: Math.round(stats.def * BOSS_MULT.def),
    };
  }
  const tier = spec.tier ?? 'normal';
  if (tier !== 'normal') {
    const m = TIER_MULT[tier];
    stats = {
      ...stats,
      hp: Math.round(stats.hp * m.hp),
      atk: Math.round(stats.atk * m.atk),
      def: Math.round(stats.def * m.def),
      spd: stats.spd + m.spd,
      acc: stats.acc + m.acc,
    };
  }
  if (spec.bonusPct) {
    stats = { ...stats };
    for (const [k, v] of Object.entries(spec.bonusPct) as [keyof Stats, number][])
      stats[k] = Math.round(stats[k] * (1 + v));
  }
  if (spec.bonus) {
    stats = { ...stats };
    for (const [k, v] of Object.entries(spec.bonus) as [keyof Stats, number][]) stats[k] += v;
  }
  const skills = def.skills.map((id, i) => {
    const s = db.skill(id);
    if (!s) throw new Error(`Нет навыка ${id} у ${def.id}`);
    const lv = levelSkill(s, spec.skillLv?.[i] ?? 1);
    // Пробуждение II: сильнейший навык (последний) становится пробуждённым.
    return awaken >= 2 && i === def.skills.length - 1 && def.skills.length > 1
      ? awakenSkill(lv, def.role)
      : lv;
  });
  const passive =
    'passive' in def && def.passive ? (awaken >= 3 ? awakenPassive(def.passive) : def.passive) : undefined;
  if (spec.hpMax) stats = { ...stats, hp: Math.round(spec.hpMax) };
  return {
    uid,
    side,
    slot,
    defId: def.id,
    kind: spec.kind,
    name: def.name,
    art: def.art,
    element: spec.element ?? def.element,
    faction: 'faction' in def ? def.faction : undefined,
    role: def.role,
    level: spec.level,
    boss,
    tier,
    stats,
    hp:
      spec.hpNow != null
        ? Math.max(1, Math.min(stats.hp, Math.round(spec.hpNow)))
        : Math.max(1, Math.round(stats.hp * (spec.hpFrac ?? 1))),
    shield: 0,
    shieldTurns: 0,
    tm: 0,
    skills,
    cooldowns: skills.map(() => 0),
    statuses: [],
    alive: true,
    ccImmune: spec.ccImmune ?? false,
    thorns: Math.max(0, Math.min(0.8, spec.thorns ?? ('thorns' in def ? (def.thorns ?? 0) : 0))),
    ...(passive ? { passive } : {}),
    ...(spec.skin ? { skin: spec.skin } : {}),
    pooled: spec.hpMax != null,
    enrage: spec.enrage ?? 0,
    enrageStacks: 0,
  };
}

/**
 * Пробуждённый навык (ступень II): сила ×1,3, перезарядка на 1 короче и добавка по роли —
 * атакующий пробивает 30% защиты, защитник прикрывает отряд щитом, поддержка ускоряет союзников,
 * лекарь снимает с них ослабления.
 */
export function awakenSkill(s: SkillDef, role: string): SkillDef {
  const effects: EffectDef[] = s.effects.map((e) =>
    e.kind === 'damage'
      ? {
          ...e,
          mult: e.mult * 1.3,
          ...(role === 'attacker' ? { defIgnore: Math.min(0.6, (e.defIgnore ?? 0) + 0.3) } : {}),
        }
      : e.kind === 'heal' || e.kind === 'shield'
        ? { ...e, pct: e.pct * 1.3 }
        : e,
  );
  if (role === 'defender') effects.push({ kind: 'shield', to: 'allAllies', pct: 0.12, turns: 2 });
  if (role === 'support') effects.push({ kind: 'turnMeter', to: 'allAllies', amount: 0.15 });
  if (role === 'healer') effects.push({ kind: 'cleanse', to: 'allAllies' });
  return { ...s, cooldown: s.cooldown > 1 ? s.cooldown - 1 : s.cooldown, effects, awakened: true };
}

/** Пробуждение III: пассивка в полтора раза сильнее (шанс — до 100%). */
export function awakenPassive(p: PassiveSpec): PassiveSpec {
  return {
    ...p,
    ...(p.value != null ? { value: p.kind === 'thorns' ? Math.min(0.6, p.value * 1.5) : p.value * 1.5 } : {}),
    ...(p.chance != null ? { chance: Math.min(1, p.chance * 1.5) } : {}),
    ...(p.turns != null ? { turns: p.turns + 1 } : {}),
  };
}

/** Навык с учётом уровня: урон, лечение и щиты +10% за уровень выше первого; на 4-м уровне перезарядка −1. */
export function levelSkill(s: SkillDef, lv: number): SkillDef {
  const l = Math.max(1, Math.min(4, Math.floor(lv)));
  if (l === 1) return s;
  const k = 1 + 0.1 * (l - 1);
  return {
    ...s,
    cooldown: l >= 4 && s.cooldown > 1 ? s.cooldown - 1 : s.cooldown,
    effects: s.effects.map((e) =>
      e.kind === 'damage'
        ? { ...e, mult: e.mult * k }
        : e.kind === 'heal' || e.kind === 'shield'
          ? { ...e, pct: e.pct * k }
          : e,
    ),
  };
}

/** Действующие характеристики с учётом баффов и дебаффов. */
export function effective(u: BattleUnit): Stats {
  const has = (id: StatusId) => u.statuses.some((s) => s.id === id);
  const s = { ...u.stats };
  if (has('atkUp')) s.atk *= 1 + STATUS_POWER.atkUp;
  if (has('atkDown')) s.atk *= 1 - STATUS_POWER.atkDown;
  if (has('defUp')) s.def *= 1 + STATUS_POWER.defUp;
  if (has('defDown')) s.def *= 1 - STATUS_POWER.defDown;
  if (has('haste')) s.spd *= 1 + STATUS_POWER.haste;
  if (has('slow')) s.spd *= 1 - STATUS_POWER.slow;
  return s;
}

/**
 * Пошаговый бой. Логика полностью детерминирована seed-ом.
 * Использование: nextActor() → (ручной выбор или chooseAction) → act(); или run() для авто-боя.
 * Всё, что происходит, складывается в log — его проигрывает рендер.
 */
export class Battle {
  readonly rng: Rng;
  readonly log: BattleEvent[] = [];
  units: BattleUnit[] = [];
  wave = 0;
  turn = 0;
  result: BattleResult | null = null;
  private uidSeq = 0;
  private readonly maxTurns: number;
  /** Урон союзников: всего и по каждому. */
  damage = 0;
  readonly damageBy: Record<string, number> = {};
  /** Ходы босса (для боя на время). */
  bossTurns = 0;
  /** Ходы врагов за бой (ритмы законов «Заводной ритм», «Прилив», «Конец звёзд»). */
  private enemyTurns = 0;
  /** Статистика бойцов (переживает смену волн). */
  private readonly stats = new Map<string, UnitReport>();

  constructor(
    readonly setup: BattleSetup,
    readonly db: ContentDb,
  ) {
    this.rng = new Rng(setup.seed);
    this.maxTurns = setup.maxTurns ?? DEFAULT_MAX_TURNS;
    const allies = setup.allies.map((s, i) => buildUnit(s, 'ally', i, db, `a${i}`));
    if (setup.factionBonus !== false) {
      const counts = factionCounts(allies.map((a) => a.faction));
      for (const a of allies) {
        if (!a.faction) continue;
        const bonus = activeFactionBonus(a.faction, counts.get(a.faction) ?? 0);
        if (bonus) {
          a.stats = applyBonus(a.stats, bonus);
          a.hp = Math.round(a.stats.hp * (setup.allies[a.slot]?.hpFrac ?? 1));
        }
      }
    }
    this.units = allies;
    if (setup.duos !== false) this.initDuos(allies, setup.allies);
    for (const a of allies) this.track(a);
    this.spawnWave(0);
    this.emit({ t: 'start', wave: 1, waves: setup.waves.length });
    this.initPassives(allies);
    this.initRelics(setup.allies.find((s) => s.relics?.length)?.relics ?? []);
    this.initMech(this.enemies);
  }

  get allies() {
    return this.units.filter((u) => u.side === 'ally');
  }
  get enemies() {
    return this.units.filter((u) => u.side === 'enemy');
  }
  unit(uid: string): BattleUnit | undefined {
    return this.units.find((u) => u.uid === uid);
  }
  aliveOf(side: Side): BattleUnit[] {
    return this.units.filter((u) => u.side === side && u.alive);
  }

  private emit(e: BattleEvent) {
    this.log.push(e);
  }

  private spawnWave(index: number) {
    const specs = this.setup.waves[index] ?? [];
    this.units = this.units.filter((u) => u.side === 'ally');
    const spawned = specs.map((s, i) => buildUnit(s, 'enemy', i, this.db, `e${index}_${i}_${this.uidSeq++}`));
    this.units.push(...spawned);
    for (const u of spawned) this.track(u);
    this.wave = index;
    // Связки врагов-героев (защита арены): только текущей волны.
    if (this.setup.duos !== false && spawned.some((u) => u.kind === 'hero')) {
      this.duos = this.duos.filter((d) => d.a.side === 'ally');
      this.initDuos(spawned, specs);
    }
    if (index > 0) this.emit({ t: 'wave', wave: index + 1, spawned: spawned.map((u) => u.uid) });
    // Пассивы врагов-героев (арена, PvP); у первой волны — после события start.
    if (index > 0) this.initPassives(spawned);
    if (index > 0) this.initMech(spawned);
    else this.pendingPassives = spawned;
  }

  private pendingPassives: BattleUnit[] = [];
  /** Индекс навыка, который сейчас применяется (для пассивов «при обычной атаке»). */
  private curSkill = -1;
  /** Активные парные связки: оба героя, близость, ход, с которого приём снова доступен. */
  private duos: { def: DuoDef; a: BattleUnit; b: BattleUnit; rank: number; readyAt: number }[] = [];

  /** Парные связки: бонус обоим и готовность совместного приёма. Защитные команды арены — тоже. */
  private initDuos(units: BattleUnit[], specs: UnitSpec[]) {
    for (const d of DUOS) {
      const a = units.find((u) => u.kind === 'hero' && u.defId === d.heroes[0]);
      const b = units.find((u) => u.kind === 'hero' && u.defId === d.heroes[1]);
      if (!a || !b || a.side !== b.side) continue;
      const rank = Math.max(specs[a.slot]?.duo?.[d.id] ?? 1, specs[b.slot]?.duo?.[d.id] ?? 1);
      const v = d.value * duoStatMult(rank);
      for (const u of [a, b]) {
        const frac = u.hp / Math.max(1, u.stats.hp);
        if (d.stat === 'spd') u.stats = { ...u.stats, spd: u.stats.spd + Math.round(v) };
        else if (d.stat === 'critRate') u.stats = { ...u.stats, critRate: u.stats.critRate + v };
        else u.stats = applyBonus(u.stats, { [d.stat]: v });
        u.hp = Math.round(u.stats.hp * frac);
      }
      this.duos.push({ def: d, a, b, rank, readyAt: 0 });
    }
  }

  /** Активные связки (для интерфейса боя). */
  activeDuos(): { id: string; a: string; b: string; rank: number }[] {
    return this.duos.map((d) => ({ id: d.def.id, a: d.a.uid, b: d.b.uid, rank: d.rank }));
  }

  /** После ульты героя из пары напарник отвечает совместным приёмом. */
  private duoFollowUp(u: BattleUnit, target: BattleUnit | undefined) {
    for (const d of this.duos) {
      if (this.result) return;
      if (d.a !== u && d.b !== u) continue;
      const partner = d.a === u ? d.b : d.a;
      if (!partner.alive || this.turn < d.readyAt) continue;
      if (partner.statuses.some((s) => s.id === 'stun')) continue;
      d.readyAt = this.turn + DUO_COOLDOWN;
      const k = duoComboMult(d.rank);
      const foes = this.aliveOf(partner.side === 'ally' ? 'enemy' : 'ally');
      const focus =
        target && target.alive && target.side !== partner.side
          ? target
          : foes.length
            ? foes.reduce((x, y) => (x.hp <= y.hp ? x : y))
            : undefined;
      const scaled = d.def.effects.map((e): EffectDef => {
        if (e.kind === 'damage') return { ...e, mult: e.mult * k };
        if (e.kind === 'heal' || e.kind === 'shield' || e.kind === 'revive') return { ...e, pct: e.pct * k };
        return e;
      });
      const touched = new Set<string>();
      for (const e of scaled)
        for (const x of this.resolveScope(partner, e.to ?? 'target', focus)) touched.add(x.uid);
      if (!touched.size && !scaled.some((e) => e.to === 'self')) continue;
      this.emit({
        t: 'duo',
        duo: d.def.id,
        uid: partner.uid,
        from: u.uid,
        targets: [...touched],
        fx: d.def.fx,
      });
      this.stat(partner).duos += 1;
      const prev = this.curSkill;
      this.curSkill = -1;
      for (const e of scaled)
        for (const x of this.resolveScope(partner, e.to ?? 'target', focus)) {
          if (!x.alive && e.kind !== 'heal' && e.kind !== 'revive') continue;
          this.applyEffect(partner, x, e);
        }
      this.curSkill = prev;
      this.checkEnd();
    }
  }
  /** Статус наложен пассивкой: яд слабее, а по боссу считается от атаки, а не от его запаса здоровья. */
  private fromPassive = false;

  /** Пассивы на старте: шипы, первый ход, стартовые усиления. */
  private initPassives(list: BattleUnit[]) {
    const all = [...list, ...this.pendingPassives];
    this.pendingPassives = [];
    for (const u of all) {
      const p = u.passive;
      if (!p) continue;
      if (p.kind === 'thorns') u.thorns = Math.min(0.8, u.thorns + (p.value ?? 0));
      if (p.kind === 'firstStrike') u.tm = Math.min(TM_FULL, u.tm + (p.value ?? 0) * TM_FULL);
      if (p.kind === 'startStatus' && p.status) {
        const targets = p.allies ? this.aliveOf(u.side) : [u];
        for (const t of targets) this.applyStatus(u, t, p.status, p.turns ?? 2, 1);
      }
    }
  }

  /** Множитель урона от пассива атакующего. */
  private passiveMult(src: BattleUnit, dst: BattleUnit): number {
    const p = src.passive;
    if (!p) return 1;
    const v = p.value ?? 0;
    if (p.kind === 'execute' && dst.hp / dst.stats.hp < 0.35) return 1 + v;
    if (p.kind === 'vsDebuffed' && dst.statuses.some((s) => DEBUFFS.includes(s.id))) return 1 + v;
    if (p.kind === 'desperate' && src.hp / src.stats.hp < 0.5) return 1 + v;
    return 1;
  }

  /** Защита союзников: лучший «страж» среди живых соратников цели (кроме неё самой). */
  private guardOf(dst: BattleUnit): number {
    let g = 0;
    for (const f of this.aliveOf(dst.side))
      if (f !== dst && f.passive?.kind === 'guardian') g = Math.max(g, f.passive.value ?? 0);
    return g;
  }

  /** Продвигает шкалу хода до следующего бойца. Обрабатывает яд и оглушение. null — бой окончен. */
  nextActor(): BattleUnit | null {
    while (!this.result) {
      const alive = this.units.filter((u) => u.alive);
      let best: BattleUnit | null = null;
      let bestT = Infinity;
      for (const u of alive) {
        const spd = Math.max(1, effective(u).spd);
        const t = Math.max(0, (TM_FULL - u.tm) / spd);
        if (t < bestT - 1e-9 || (Math.abs(t - bestT) <= 1e-9 && best && this.tieBreak(u, best))) {
          bestT = t;
          best = u;
        }
      }
      if (!best) return null;
      for (const u of alive) u.tm += Math.max(1, effective(u).spd) * bestT;
      best.tm = 0;
      this.turn += 1;
      if (this.turn > this.maxTurns) {
        this.finish('draw');
        return null;
      }
      this.emit({ t: 'turn', uid: best.uid, turn: this.turn });

      // Яд срабатывает в начале хода носителя и игнорирует защиту и щит.
      for (const p of best.statuses.filter((s) => s.id === 'poison')) {
        if (!best.alive) break;
        const lost = Math.min(best.hp, p.value);
        best.hp = Math.max(0, best.hp - p.value);
        const psrc = this.unit(p.source);
        this.tally(psrc, best, lost);
        this.note(psrc, best, lost, false);
        this.emit({ t: 'poison', uid: best.uid, amount: p.value, hp: best.hp });
        if (best.hp <= 0) {
          if (psrc) this.stat(psrc).kills += 1;
          this.kill(best);
        }
      }
      // Горение: урон от атаки поджигателя, мимо щита.
      for (const b of best.statuses.filter((s) => s.id === 'burn')) {
        if (!best.alive) break;
        const lost = Math.min(best.hp, b.value);
        best.hp = Math.max(0, best.hp - b.value);
        const bsrc = this.unit(b.source);
        this.tally(bsrc, best, lost);
        this.note(bsrc, best, lost, false);
        this.emit({ t: 'poison', uid: best.uid, amount: b.value, hp: best.hp, kind: 'burn' });
        if (best.hp <= 0) {
          if (bsrc) this.stat(bsrc).kills += 1;
          this.kill(best);
        }
      }
      // Регенерация.
      if (best.alive && best.statuses.some((s) => s.id === 'regen')) {
        const before = best.hp;
        best.hp = Math.min(
          best.stats.hp,
          best.hp + this.healAmount(best, best.stats.hp * STATUS_POWER.regen),
        );
        if (best.hp > before) this.emit({ t: 'heal', uid: best.uid, amount: best.hp - before, hp: best.hp });
      }
      if (!best.alive) {
        this.checkEnd();
        continue;
      }
      if (best.statuses.some((s) => s.id === 'stun')) {
        this.emit({ t: 'stunned', uid: best.uid });
        this.endTurn(best);
        this.afterTurn(best);
        continue;
      }
      return best;
    }
    return null;
  }

  private tieBreak(a: BattleUnit, b: BattleUnit): boolean {
    const sa = effective(a).spd,
      sb = effective(b).spd;
    if (sa !== sb) return sa > sb;
    if (a.side !== b.side) return a.side === 'ally';
    return a.slot < b.slot;
  }

  /** Прогноз очереди: кто будет ходить следующими (без изменения состояния). */
  previewOrder(count: number): string[] {
    const sim = this.units
      .filter((u) => u.alive)
      .map((u) => ({ u, tm: u.tm, spd: Math.max(1, effective(u).spd) }));
    const out: string[] = [];
    while (out.length < count && sim.length) {
      let best = sim[0]!;
      let bestT = Infinity;
      for (const x of sim) {
        const t = Math.max(0, (TM_FULL - x.tm) / x.spd);
        if (t < bestT - 1e-9 || (Math.abs(t - bestT) <= 1e-9 && this.tieBreak(x.u, best.u))) {
          bestT = t;
          best = x;
        }
      }
      for (const x of sim) x.tm += x.spd * bestT;
      best.tm = 0;
      out.push(best.u.uid);
    }
    return out;
  }

  isReady(u: BattleUnit, skillIndex: number): boolean {
    // Немота: доступна только базовая атака.
    if (skillIndex > 0 && u.statuses.some((s) => s.id === 'silence')) return false;
    return (u.cooldowns[skillIndex] ?? 1) <= 0;
  }

  /** Сколько лечения дойдёт до цели (горение вдвое режет лечение). */
  private healAmount(dst: BattleUnit, raw: number): number {
    const burning = dst.statuses.some((s) => s.id === 'burn');
    return Math.round(raw * (burning ? 1 - STATUS_POWER.burnHeal : 1));
  }

  /** Куда можно направить навык. Провокация заставляет бить по себе. */
  validTargets(u: BattleUnit, skill: SkillDef): BattleUnit[] {
    if (skill.target === 'none') return [];
    const side: Side = skill.target === 'enemy' ? (u.side === 'ally' ? 'enemy' : 'ally') : u.side;
    const list = this.aliveOf(side);
    if (skill.target === 'enemy') {
      const taunters = list.filter((x) => x.statuses.some((s) => s.id === 'taunt'));
      if (taunters.length) return taunters;
    }
    return list;
  }

  /** Ходы союзников по порядку (навык, цель) — для проверки боя на сервере. */
  readonly allyActions: [number, string | null][] = [];

  /** Выполнить ход. Возвращает события этого хода. */
  act(uid: string, skillIndex: number, targetUid?: string): BattleEvent[] {
    const from = this.log.length;
    const u = this.unit(uid);
    if (!u || !u.alive || this.result) throw new Error('act: этот боец не может ходить');
    if (u.side === 'ally') this.allyActions.push([skillIndex, targetUid ?? null]);
    const skill = u.skills[skillIndex];
    if (!skill) throw new Error('act: нет такого навыка');
    if (!this.isReady(u, skillIndex)) throw new Error('act: навык на перезарядке');

    let target: BattleUnit | undefined;
    if (skill.target !== 'none') {
      const valid = this.validTargets(u, skill);
      target = valid.find((x) => x.uid === targetUid) ?? valid[0];
      if (!target) throw new Error('act: нет доступной цели');
    }

    const touched = new Set<string>();
    const allTargets = (scope: Scope): BattleUnit[] => this.resolveScope(u, scope, target);
    for (const eff of skill.effects) for (const x of allTargets(eff.to ?? 'target')) touched.add(x.uid);
    this.emit({ t: 'skill', uid: u.uid, skill: skill.id, skillIndex, targets: [...touched], fx: skill.fx });
    this.curSkill = skillIndex;

    for (const eff of skill.effects) {
      for (const x of allTargets(eff.to ?? 'target')) {
        if (!x.alive && eff.kind !== 'heal' && eff.kind !== 'revive') continue;
        this.applyEffect(u, x, eff);
      }
    }
    if (skillIndex > 0 && skillIndex === u.skills.length - 1) this.stat(u).ults += 1;
    // Ульта героя из пары — напарник отвечает совместным приёмом.
    if (skillIndex > 0 && skillIndex === u.skills.length - 1 && u.kind === 'hero' && !this.result)
      this.duoFollowUp(u, target);
    u.cooldowns[skillIndex] = skill.cooldown;
    this.endTurn(u);
    this.checkEnd();
    this.afterTurn(u);
    return this.log.slice(from);
  }

  private resolveScope(u: BattleUnit, scope: Scope, target?: BattleUnit): BattleUnit[] {
    const foes = this.aliveOf(u.side === 'ally' ? 'enemy' : 'ally');
    const friends = this.aliveOf(u.side);
    switch (scope) {
      case 'target':
        return target ? [target] : [];
      case 'self':
        return [u];
      case 'allEnemies':
        return foes;
      case 'allAllies':
        return friends;
      case 'otherAllies':
        return friends.filter((f) => f !== u);
      case 'lowestAlly':
        return friends.length
          ? [friends.reduce((a, b) => (a.hp / a.stats.hp <= b.hp / b.stats.hp ? a : b))]
          : [];
      case 'randomEnemies3': {
        const out: BattleUnit[] = [];
        for (let i = 0; i < 3 && foes.length; i++) out.push(this.rng.pick(foes));
        return out;
      }
      case 'deadAlly': {
        const dead = this.units.filter((x) => x.side === u.side && !x.alive && !x.revived && !x.pooled);
        if (!dead.length) return [];
        return [dead.reduce((a, b) => ((a.diedAt ?? 0) >= (b.diedAt ?? 0) ? a : b))];
      }
    }
  }

  private applyEffect(src: BattleUnit, dst: BattleUnit, eff: EffectDef) {
    switch (eff.kind) {
      case 'damage': {
        const hits = eff.hits ?? 1;
        const se = effective(src);
        const de = effective(dst);
        const powerStat = eff.stat ?? 'atk';
        const power = powerStat === 'hp' ? src.stats.hp : se[powerStat];
        let pm = this.passiveMult(src, dst);
        if (dst.statuses.some((s) => s.id === 'mark')) pm *= 1 + STATUS_POWER.mark;
        if (eff.execute && dst.hp / dst.stats.hp < 0.35) pm *= 1 + eff.execute;
        if (src.side === 'ally' && dst.side === 'enemy') {
          if (dst.boss && this.relic.bossDmg) pm *= 1 + this.relic.bossDmg;
          if (this.relic.execute && dst.hp / dst.stats.hp < 0.35) pm *= 1 + this.relic.execute;
        }
        if (eff.perDebuff) {
          const n = Math.min(4, dst.statuses.filter((s) => DEBUFFS.includes(s.id)).length);
          pm *= 1 + eff.perDebuff * n;
        }
        let dealt = 0;
        for (let h = 0; h < hits && dst.alive; h++) {
          const r = rollDamage(
            {
              power,
              multiplier: (eff.mult / hits) * pm,
              def: de.def,
              critRate: se.critRate,
              critDmg: se.critDmg,
              affinity: affinity(src.element, dst.element),
              defIgnore: eff.defIgnore,
            },
            this.rng,
          );
          dealt += this.dealDamage(src, dst, r.amount, r.crit);
        }
        if (this.relic.lifesteal && src.side === 'ally' && dst.side === 'enemy' && dealt > 0 && src.alive) {
          const before = src.hp;
          src.hp = Math.min(src.stats.hp, src.hp + this.healAmount(src, dealt * this.relic.lifesteal));
          if (src.hp > before) {
            this.stat(src).healed += src.hp - before;
            this.emit({ t: 'heal', uid: src.uid, amount: src.hp - before, hp: src.hp });
          }
        }
        if (eff.lifesteal && dealt > 0 && src.alive) {
          const before = src.hp;
          src.hp = Math.min(src.stats.hp, src.hp + this.healAmount(src, dealt * eff.lifesteal));
          if (src.hp > before) {
            this.stat(src).healed += src.hp - before;
            this.emit({ t: 'heal', uid: src.uid, amount: src.hp - before, hp: src.hp });
          }
        }
        const p = src.passive;
        if (p && src.alive && src.side !== dst.side) {
          if (p.kind === 'lifesteal' && dealt > 0) {
            const before = src.hp;
            src.hp = Math.min(src.stats.hp, src.hp + Math.round(dealt * (p.value ?? 0)));
            if (src.hp > before) {
              this.stat(src).healed += src.hp - before;
              this.emit({ t: 'heal', uid: src.uid, amount: src.hp - before, hp: src.hp });
            }
          }
          if (p.kind === 'onHit' && p.status && this.curSkill === 0 && dst.alive) {
            this.fromPassive = true;
            this.applyStatus(src, dst, p.status, p.turns ?? 2, p.chance ?? 0.3);
            this.fromPassive = false;
          }
        }
        return;
      }
      case 'heal': {
        if (!dst.alive) return;
        const boost = src.passive?.kind === 'healBoost' ? 1 + (src.passive.value ?? 0) : 1;
        const amount = this.healAmount(dst, dst.stats.hp * eff.pct * boost);
        const before = dst.hp;
        dst.hp = Math.min(dst.stats.hp, dst.hp + amount);
        this.stat(src).healed += dst.hp - before;
        this.emit({ t: 'heal', uid: dst.uid, amount: dst.hp - before, hp: dst.hp });
        return;
      }
      case 'shield': {
        const amount = Math.round(src.stats.hp * eff.pct);
        this.stat(src).shielded += Math.max(0, amount - dst.shield);
        dst.shield = Math.max(dst.shield, amount);
        dst.shieldTurns = Math.max(dst.shieldTurns, eff.turns);
        this.emit({ t: 'shield', uid: dst.uid, amount: dst.shield });
        return;
      }
      case 'status':
        this.applyStatus(src, dst, eff.status, eff.turns, eff.chance ?? 1);
        return;
      case 'turnMeter': {
        const before = dst.tm;
        let delta = eff.amount * TM_FULL;
        if (delta < 0 && dst.side !== src.side && dst.ccImmune) {
          this.emit({ t: 'immune', uid: dst.uid, what: 'tm' });
          return;
        }
        // Сбить шкалу хода врагу — это дебафф: проверяем сопротивление.
        if (delta < 0 && dst.side !== src.side) {
          const ch = debuffChance(
            1,
            effective(src).acc,
            effective(dst).res,
            affinity(src.element, dst.element),
          );
          if (!this.rng.chance(ch)) delta = 0;
        }
        dst.tm = Math.max(0, Math.min(TM_FULL, dst.tm + delta));
        this.emit({ t: 'tm', uid: dst.uid, delta: dst.tm - before, tm: dst.tm });
        return;
      }
      case 'cleanse': {
        const removed = dst.statuses.filter((s) => DEBUFFS.includes(s.id)).map((s) => s.id);
        dst.statuses = dst.statuses.filter((s) => !DEBUFFS.includes(s.id));
        if (removed.length) this.emit({ t: 'cleanse', uid: dst.uid, removed });
        return;
      }
      case 'dispel': {
        if (!dst.alive) return;
        const removed = dst.statuses.filter((s) => BUFFS.includes(s.id)).map((s) => s.id);
        dst.statuses = dst.statuses.filter((s) => !BUFFS.includes(s.id));
        const hadShield = dst.shield > 0;
        dst.shield = 0;
        dst.shieldTurns = 0;
        if (removed.length || hadShield) this.emit({ t: 'dispel', uid: dst.uid, removed });
        return;
      }
      case 'revive': {
        if (dst.alive || dst.revived || dst.side !== src.side) return;
        dst.alive = true;
        dst.revived = true;
        dst.hp = Math.max(1, Math.round(dst.stats.hp * eff.pct));
        dst.tm = 0;
        this.stat(dst).alive = true;
        this.stat(src).healed += dst.hp;
        this.emit({ t: 'revive', uid: dst.uid, hp: dst.hp });
        return;
      }
    }
  }

  private applyStatus(src: BattleUnit, dst: BattleUnit, id: StatusId, turns: number, baseChance: number) {
    if (!dst.alive) return;
    if (id === 'stun' && dst.ccImmune && dst.side !== src.side) {
      this.emit({ t: 'immune', uid: dst.uid, what: 'stun' });
      return;
    }
    const isDebuff = DEBUFFS.includes(id);
    // Оберег: ослабления не ложатся.
    if (isDebuff && dst.side !== src.side && dst.statuses.some((s) => s.id === 'ward')) {
      this.emit({ t: 'status', uid: dst.uid, status: id, turns, landed: false });
      return;
    }
    if (isDebuff && dst.side !== src.side) {
      const ch = debuffChance(
        baseChance,
        effective(src).acc,
        effective(dst).res,
        affinity(src.element, dst.element),
      );
      if (!this.rng.chance(ch)) {
        this.emit({ t: 'status', uid: dst.uid, status: id, turns, landed: false });
        return;
      }
    } else if (baseChance < 1 && !this.rng.chance(baseChance)) {
      return;
    }
    const fresh = src.uid === dst.uid;
    if (id === 'poison') {
      const stacks = dst.statuses.filter((s) => s.id === 'poison');
      if (stacks.length >= STATUS_POWER.poisonStacks) {
        const oldest = stacks.reduce((a, b) => (a.turns <= b.turns ? a : b));
        oldest.turns = Math.max(oldest.turns, turns);
      } else {
        dst.statuses.push({
          id,
          turns,
          value: Math.max(
            1,
            Math.round(
              (dst.pooled || (this.fromPassive && dst.boss)
                ? Math.min(dst.stats.hp * STATUS_POWER.poison, src.stats.atk * POOLED_POISON_ATK)
                : dst.stats.hp * STATUS_POWER.poison) * (this.fromPassive ? PASSIVE_POISON : 1),
            ),
          ),
          source: src.uid,
          fresh,
        });
      }
    } else {
      // Противоположные статусы гасят друг друга.
      const opposite: Partial<Record<StatusId, StatusId>> = {
        atkUp: 'atkDown',
        atkDown: 'atkUp',
        defUp: 'defDown',
        defDown: 'defUp',
        haste: 'slow',
        slow: 'haste',
      };
      const opp = opposite[id];
      if (opp) dst.statuses = dst.statuses.filter((s) => s.id !== opp);
      const cur = dst.statuses.find((s) => s.id === id);
      // Горение бьёт от атаки поджигателя (по боссу с общим пулом — так же, без доли HP).
      const value = id === 'burn' ? Math.max(1, Math.round(src.stats.atk * STATUS_POWER.burn)) : 0;
      if (cur) {
        cur.turns = Math.max(cur.turns, turns);
        cur.fresh = cur.fresh || fresh;
        if (value > cur.value) {
          cur.value = value;
          cur.source = src.uid;
        }
      } else dst.statuses.push({ id, turns, value, source: src.uid, fresh });
    }
    if (isDebuff && dst.side !== src.side) this.stat(src).debuffs += 1;
    this.emit({ t: 'status', uid: dst.uid, status: id, turns, landed: true });
  }

  private dealDamage(
    src: BattleUnit,
    dst: BattleUnit,
    amount: number,
    crit: boolean,
    reflect = false,
    chained = false,
  ): number {
    const mech = this.setup.mech;
    // Миражи: первый удар по врагу проходит сквозь мираж.
    if (
      mech === 'dream' &&
      dst.mirage &&
      !reflect &&
      !chained &&
      src.side === 'ally' &&
      dst.side === 'enemy'
    ) {
      dst.mirage = false;
      amount = Math.max(1, Math.round(amount * MECH.mirage));
      this.emit({ t: 'mech', mech, uid: dst.uid, what: 'mirage' });
    }
    // Стеклянные панцири: обычные удары по врагам слабее, критические — сильнее.
    if (mech === 'glass' && !reflect && !chained && dst.side === 'enemy' && src.side === 'ally')
      amount = Math.max(1, Math.round(amount * (crit ? MECH.glassCrit : MECH.glassNormal)));
    // Сплетённые корни: часть урона расходится на остальных врагов.
    if (mech === 'roots' && !reflect && !chained && dst.side === 'enemy' && src.side === 'ally') {
      const others = this.aliveOf('enemy').filter((x) => x !== dst);
      if (others.length) {
        const share = Math.floor((amount * MECH.split) / others.length);
        if (share > 0) {
          amount -= share * others.length;
          for (const o of others) this.dealDamage(src, o, share, false, false, true);
        }
      }
    }
    if (!reflect && src.side !== dst.side) {
      const g = this.guardOf(dst);
      if (g > 0) amount = Math.max(1, Math.round(amount * (1 - g)));
    }
    let left = amount;
    let absorbed = 0;
    if (dst.shield > 0) {
      absorbed = Math.min(dst.shield, left);
      dst.shield -= absorbed;
      left -= absorbed;
      if (dst.shield <= 0) dst.shieldTurns = 0;
    }
    const lost = Math.min(dst.hp, left);
    dst.hp = Math.max(0, dst.hp - left);
    this.tally(src, dst, lost);
    this.note(src, dst, lost + absorbed, crit);
    if (dst.hp <= 0 && dst.alive) this.stat(src).kills += 1;
    this.emit({
      t: 'damage',
      uid: dst.uid,
      from: src.uid,
      amount,
      absorbed,
      crit,
      affinity: affinity(src.element, dst.element),
      hp: dst.hp,
      ...(reflect ? { reflect: true } : {}),
    });
    if (dst.hp <= 0 && mech === 'drowned' && dst.side === 'enemy' && !dst.boss && !dst.rose) {
      // Утопленник встаёт снова.
      dst.rose = true;
      dst.hp = Math.max(1, Math.round(dst.stats.hp * MECH.rise));
      dst.statuses = [];
      this.emit({ t: 'mech', mech, uid: dst.uid, what: 'rise' });
      this.emit({ t: 'revive', uid: dst.uid, hp: dst.hp });
    }
    if (dst.hp <= 0) this.kill(dst);
    if (mech && dst.boss && dst.side === 'enemy' && dst.alive && !dst.phased && dst.hp / dst.stats.hp < 0.5)
      this.bossPhase(dst);
    if (src.side === 'ally' && dst.side === 'enemy' && !reflect && !chained) {
      // Осколки: крит поджигает, добивание лечит отряд.
      if (crit && dst.alive && this.relic.critBurn)
        this.applyStatus(src, dst, 'burn', 2, Math.min(1, this.relic.critBurn));
      if (!dst.alive && this.relic.killHeal)
        for (const a of this.aliveOf('ally')) {
          const before = a.hp;
          a.hp = Math.min(a.stats.hp, a.hp + this.healAmount(a, a.stats.hp * this.relic.killHeal));
          if (a.hp > before) {
            this.stat(src).healed += a.hp - before;
            this.emit({ t: 'heal', uid: a.uid, amount: a.hp - before, hp: a.hp });
          }
        }
    }
    // «Последний рубеж»: впервые ниже 35% — щит и ярость.
    const ls = dst.passive;
    if (ls?.kind === 'lastStand' && !dst.lastStandUsed && dst.alive && dst.hp / dst.stats.hp < 0.35) {
      dst.lastStandUsed = true;
      dst.shield = Math.max(dst.shield, Math.round(dst.stats.hp * (ls.value ?? 0.25)));
      dst.shieldTurns = Math.max(dst.shieldTurns, 2);
      this.emit({ t: 'shield', uid: dst.uid, amount: dst.shield });
      this.applyStatus(dst, dst, 'atkUp', 2, 1);
    }
    // Рывок за добивание.
    if (!dst.alive && src.alive && src.side !== dst.side && src.passive?.kind === 'killRush') {
      const before = src.tm;
      src.tm = Math.min(TM_FULL, src.tm + (src.passive.value ?? 0) * TM_FULL);
      this.emit({ t: 'tm', uid: src.uid, delta: src.tm - before, tm: src.tm });
    }
    if (mech && !reflect && !chained && src.side === 'enemy' && dst.side === 'ally' && lost + absorbed > 0)
      this.mechOnHit(mech, src, dst, lost + absorbed);
    // Шипы: часть урона возвращается атакующему (не бесконечно — отражённый урон не отражается снова).
    if (!reflect && !chained && dst.thorns > 0 && src.alive && src.side !== dst.side && lost + absorbed > 0) {
      const back = Math.max(1, Math.round((lost + absorbed) * dst.thorns));
      this.dealDamage(dst, src, back, false, true);
    }
    return lost + absorbed;
  }

  private track(u: BattleUnit) {
    this.stats.set(u.uid, {
      uid: u.uid,
      name: u.name,
      art: u.art,
      side: u.side,
      element: u.element,
      dealt: 0,
      taken: 0,
      healed: 0,
      shielded: 0,
      crits: 0,
      maxCrit: 0,
      kills: 0,
      debuffs: 0,
      ults: 0,
      duos: 0,
      alive: true,
    });
  }
  private stat(u: BattleUnit): UnitReport {
    if (!this.stats.has(u.uid)) this.track(u);
    return this.stats.get(u.uid)!;
  }
  /** Статистика удара: урон источнику, полученный урон цели, криты. */
  private note(src: BattleUnit | undefined, dst: BattleUnit, amount: number, crit: boolean) {
    this.stat(dst).taken += amount;
    if (!src || src.side === dst.side) return;
    const s = this.stat(src);
    s.dealt += amount;
    if (crit) {
      s.crits += 1;
      s.maxCrit = Math.max(s.maxCrit, amount);
    }
  }

  /** Отчёт по бойцам на текущий момент. */
  report(): UnitReport[] {
    return [...this.stats.values()].map((r) => ({ ...r, alive: this.unit(r.uid)?.alive ?? false }));
  }

  /** Учёт урона союзников по врагам. */
  private tally(src: BattleUnit | undefined, dst: BattleUnit, lost: number) {
    if (!src || src.side !== 'ally' || dst.side !== 'enemy' || lost <= 0) return;
    this.damage += lost;
    this.damageBy[src.uid] = (this.damageBy[src.uid] ?? 0) + lost;
  }

  /** После хода: ярость босса и лимит ходов босса. */
  private afterTurn(u: BattleUnit) {
    // Буря: после хода врага молния может ударить случайного героя.
    if (this.setup.mech === 'storm' && u.side === 'enemy' && !this.result) {
      const heroes = this.aliveOf('ally');
      if (heroes.length && this.rng.chance(MECH.stormChance)) {
        const h = this.rng.pick(heroes);
        this.emit({ t: 'mech', mech: 'storm', uid: h.uid, what: 'storm' });
        this.dealDamage(u, h, Math.max(1, Math.round(h.stats.hp * MECH.storm)), false, false, true);
        this.checkEnd();
      }
    }
    if (u.side === 'enemy' && !this.result) this.mechRhythm(u);
    if (u.side !== 'enemy' || !u.boss) return;
    this.bossTurns += 1;
    if (u.alive && u.enrage > 0) {
      u.enrageStacks += 1;
      u.stats = { ...u.stats, atk: Math.round(u.stats.atk * (1 + u.enrage)) };
      this.emit({ t: 'enrage', uid: u.uid, stacks: u.enrageStacks, atk: u.stats.atk });
    }
    const limit = this.setup.bossTurns;
    if (limit && this.bossTurns >= limit && !this.result) this.finish('draw');
  }

  /** Игрок сдаётся (бой на время: урон засчитывается). */
  surrender() {
    if (this.result) return;
    this.finish('enemy', true);
  }

  /** Действующие в бою грани Осколков Зари (суммарно). */
  private relic = { bossDmg: 0, killHeal: 0, guardian: 0, critBurn: 0, execute: 0, lifesteal: 0 };
  private guardianUsed = false;

  /** Осколки Зари: характеристики и стартовые эффекты отряда, остальное — во время боя. */
  private initRelics(list: ActiveRelic[]) {
    const allies = this.allies;
    for (const r of list) {
      const e = r.effect;
      const v = e.v * r.power;
      switch (e.kind) {
        case 'stat':
          for (const a of allies) {
            const frac = a.hp / Math.max(1, a.stats.hp);
            if (e.stat === 'spd') a.stats = { ...a.stats, spd: a.stats.spd + Math.round(v) };
            else if (e.stat === 'critRate' || e.stat === 'critDmg')
              a.stats = { ...a.stats, [e.stat]: a.stats[e.stat] + v };
            else a.stats = applyBonus(a.stats, { [e.stat]: v });
            a.hp = Math.round(a.stats.hp * frac);
          }
          break;
        case 'startShield':
          for (const a of allies) {
            a.shield = Math.max(a.shield, Math.round(a.stats.hp * v));
            a.shieldTurns = Math.max(a.shieldTurns, 2);
            this.emit({ t: 'shield', uid: a.uid, amount: a.shield });
          }
          break;
        case 'startTm':
          for (const a of allies) a.tm = Math.min(TM_FULL, a.tm + v * TM_FULL);
          break;
        case 'startRegen':
          for (const a of allies) this.applyStatus(a, a, 'regen', Math.round(e.v + (r.power - 1) * 2), 1);
          break;
        case 'thorns':
          for (const a of allies) a.thorns = Math.min(0.8, a.thorns + v);
          break;
        default:
          this.relic[e.kind] += v;
      }
    }
  }

  /** Закон главы для новых врагов: вуаль, шипы, восстановление. */
  private initMech(list: BattleUnit[]) {
    const mech = this.setup.mech;
    if (!mech) return;
    for (const u of list) {
      if (!u.alive || u.side !== 'enemy') continue;
      if (mech === 'veil') {
        u.shield = Math.max(u.shield, Math.round(u.stats.hp * MECH.veil * (u.boss ? 0.7 : 1)));
        u.shieldTurns = 99;
        this.emit({ t: 'mech', mech, uid: u.uid, what: 'veil' });
        this.emit({ t: 'shield', uid: u.uid, amount: u.shield });
      }
      if (mech === 'molten' && !u.boss) u.thorns = Math.max(u.thorns, MECH.thorns);
      if (mech === 'dusk') this.applyStatus(u, u, 'regen', 99, 1);
      if (mech === 'dream' && !u.boss) u.mirage = true;
    }
  }

  /** Вторая фаза босса на половине здоровья. */
  private bossPhase(b: BattleUnit) {
    const mech = this.setup.mech;
    if (!mech) return;
    b.phased = true;
    this.emit({ t: 'mech', mech, uid: b.uid, what: 'phase' });
    const heroes = this.aliveOf('ally');
    const raise = (pct: number) => {
      for (const m of this.units)
        if (m.side === 'enemy' && !m.alive && !m.boss && !m.pooled) {
          m.alive = true;
          m.hp = Math.max(1, Math.round(m.stats.hp * pct));
          m.tm = 0;
          m.statuses = [];
          this.stat(m).alive = true;
          this.emit({ t: 'revive', uid: m.uid, hp: m.hp });
        }
    };
    switch (mech) {
      case 'veil':
      case 'rift':
        b.shield = Math.max(
          b.shield,
          Math.round(b.stats.hp * (mech === 'veil' ? MECH.veilPhase : MECH.riftPhase)),
        );
        b.shieldTurns = 99;
        this.emit({ t: 'shield', uid: b.uid, amount: b.shield });
        return;
      case 'drowned':
        return raise(MECH.raise);
      case 'roots':
        return raise(MECH.rootsRaise);
      case 'molten':
        this.applyStatus(b, b, 'atkUp', 3, 1);
        for (const h of heroes) this.applyStatus(b, h, 'burn', 2, 0.8);
        return;
      case 'dusk': {
        const removed = b.statuses.filter((s) => DEBUFFS.includes(s.id)).map((s) => s.id);
        b.statuses = b.statuses.filter((s) => !DEBUFFS.includes(s.id));
        if (removed.length) this.emit({ t: 'cleanse', uid: b.uid, removed });
        const before = b.hp;
        b.hp = Math.min(b.stats.hp, b.hp + Math.round(b.stats.hp * MECH.duskPhaseHeal));
        this.emit({ t: 'heal', uid: b.uid, amount: b.hp - before, hp: b.hp });
        return;
      }
      case 'storm':
        this.applyStatus(b, b, 'haste', 3, 1);
        for (const h of heroes)
          this.dealDamage(b, h, Math.max(1, Math.round(h.stats.hp * MECH.storm)), false, false, true);
        return;
      case 'glass':
        b.stats = { ...b.stats, def: Math.round(b.stats.def * 0.6), atk: Math.round(b.stats.atk * 1.3) };
        return;
      case 'frost': {
        b.shield = Math.max(b.shield, Math.round(b.stats.hp * MECH.frostPhase));
        b.shieldTurns = 99;
        this.emit({ t: 'shield', uid: b.uid, amount: b.shield });
        for (const h of heroes) this.applyStatus(b, h, 'slow', 2, 0.9);
        if (heroes.length) this.applyStatus(b, this.rng.pick(heroes), 'stun', 1, 0.8);
        return;
      }
      case 'memory':
        raise(MECH.memoryRaise);
        this.applyStatus(b, b, 'atkUp', 3, 1);
        return;
      case 'rot':
        for (const h of heroes) {
          this.applyStatus(b, h, 'poison', 3, 0.9);
          this.applyStatus(b, h, 'poison', 3, 0.9);
        }
        this.applyStatus(b, b, 'regen', 3, 1);
        return;
      case 'clockwork': {
        this.applyStatus(b, b, 'haste', 3, 1);
        this.applyStatus(b, b, 'atkUp', 3, 1);
        this.healMech(b, MECH.clockPhaseHeal);
        return;
      }
      case 'lunar': {
        const removed = b.statuses.filter((s) => DEBUFFS.includes(s.id)).map((s) => s.id);
        b.statuses = b.statuses.filter((s) => !DEBUFFS.includes(s.id));
        if (removed.length) this.emit({ t: 'cleanse', uid: b.uid, removed });
        this.applyStatus(b, b, 'ward', 2, 1);
        this.healMech(b, MECH.lunarPhaseHeal);
        return;
      }
      case 'tide':
        for (const h of heroes) {
          this.dealDamage(b, h, Math.max(1, Math.round(h.stats.hp * MECH.tidePhase)), false, false, true);
          this.applyStatus(b, h, 'slow', 2, 0.8);
        }
        return;
      case 'dragonfire':
        for (const h of heroes) {
          this.dealDamage(b, h, Math.max(1, Math.round(h.stats.hp * MECH.breath)), false, false, true);
          this.applyStatus(b, h, 'burn', 2, 0.9);
        }
        return;
      case 'dream':
        b.mirage = true;
        for (const h of heroes) this.applyStatus(b, h, 'silence', 1, 0.7);
        return;
      case 'hunger': {
        let took = 0;
        for (const h of heroes) {
          const d = Math.max(1, Math.round(h.stats.hp * MECH.hungerPhase));
          took += this.dealDamage(b, h, d, false, false, true);
        }
        this.healMech(b, 0, took);
        return;
      }
      case 'end':
        b.shield = Math.max(b.shield, Math.round(b.stats.hp * MECH.endPhase));
        b.shieldTurns = 99;
        this.emit({ t: 'shield', uid: b.uid, amount: b.shield });
        raise(MECH.endRaise);
        this.applyStatus(b, b, 'haste', 3, 1);
        return;
    }
  }

  /** Лечение по закону главы: доля здоровья (или ровно flat единиц). */
  private healMech(u: BattleUnit, pct: number, flat = 0) {
    if (!u.alive) return;
    const before = u.hp;
    u.hp = Math.min(u.stats.hp, u.hp + Math.round(u.stats.hp * pct + flat));
    if (u.hp > before) this.emit({ t: 'heal', uid: u.uid, amount: u.hp - before, hp: u.hp });
  }

  /** Законы, что срабатывают от удара врага по герою. */
  private mechOnHit(mech: MechId, src: BattleUnit, dst: BattleUnit, dealt: number) {
    switch (mech) {
      case 'frost':
        if (dst.alive && this.rng.chance(MECH.chill)) {
          this.emit({ t: 'mech', mech, uid: dst.uid, what: 'chill' });
          this.applyStatus(src, dst, 'slow', 2, 1);
        }
        return;
      case 'rot':
        if (dst.alive && this.rng.chance(MECH.rot)) {
          this.emit({ t: 'mech', mech, uid: dst.uid, what: 'rot' });
          this.applyStatus(src, dst, 'poison', 2, 1);
        }
        return;
      case 'dragonfire':
        if (dst.alive && this.rng.chance(MECH.ignite)) {
          this.emit({ t: 'mech', mech, uid: dst.uid, what: 'flame' });
          this.applyStatus(src, dst, 'burn', 2, 1);
        }
        return;
      case 'lunar':
        if (src.alive && !src.boss) this.healMech(src, 0, dealt * MECH.moonLeech);
        else if (src.alive) this.healMech(src, 0, dealt * MECH.moonLeech * 0.5);
        return;
      case 'hunger': {
        const buffs = dst.statuses.filter((s) => BUFFS.includes(s.id));
        if (dst.alive && buffs.length && this.rng.chance(MECH.steal)) {
          const gone = this.rng.pick(buffs);
          dst.statuses = dst.statuses.filter((s) => s !== gone);
          this.emit({ t: 'mech', mech, uid: dst.uid, what: 'hunger' });
          this.emit({ t: 'dispel', uid: dst.uid, removed: [gone.id] });
        }
        return;
      }
    }
  }

  /** Ритмы законов: что случается каждые несколько ходов врагов. */
  private mechRhythm(u: BattleUnit) {
    const mech = this.setup.mech;
    if (mech !== 'clockwork' && mech !== 'tide' && mech !== 'end') return;
    this.enemyTurns += 1;
    const foes = this.aliveOf('enemy');
    if (mech === 'clockwork' && this.enemyTurns % MECH.clockEvery === 0) {
      this.emit({ t: 'mech', mech, uid: u.uid, what: 'gear' });
      for (const f of foes) {
        const before = f.tm;
        f.tm = Math.min(TM_FULL, f.tm + MECH.clockTm * TM_FULL);
        this.emit({ t: 'tm', uid: f.uid, delta: f.tm - before, tm: f.tm });
      }
    }
    if (mech === 'tide' && this.enemyTurns % MECH.tideEvery === 0) {
      const heroes = this.aliveOf('ally');
      if (heroes[0]) this.emit({ t: 'mech', mech, uid: heroes[0].uid, what: 'wave' });
      for (const h of heroes) {
        const before = h.tm;
        h.tm = Math.max(0, h.tm - MECH.tideTm * TM_FULL);
        this.emit({ t: 'tm', uid: h.uid, delta: h.tm - before, tm: h.tm });
      }
    }
    if (mech === 'end' && this.enemyTurns % MECH.doomEvery === 0) {
      this.emit({ t: 'mech', mech, uid: u.uid, what: 'doom' });
      for (const f of foes) f.stats = { ...f.stats, atk: Math.round(f.stats.atk * (1 + MECH.doom)) };
    }
  }

  private kill(u: BattleUnit) {
    if (!u.alive) return;
    u.diedAt = this.turn * 100 + this.log.length;
    u.alive = false;
    u.hp = 0;
    u.statuses = [];
    u.shield = 0;
    u.tm = 0;
    this.emit({ t: 'death', uid: u.uid });
    // Осколок-хранитель: первый павший герой встаёт снова.
    if (u.side === 'ally' && this.relic.guardian && !this.guardianUsed && !u.revived) {
      this.guardianUsed = true;
      u.alive = true;
      u.revived = true;
      u.hp = Math.max(1, Math.round(u.stats.hp * Math.min(1, this.relic.guardian)));
      this.stat(u).alive = true;
      this.emit({ t: 'revive', uid: u.uid, hp: u.hp });
    }
    // Память камня: павший враг злит остальных.
    if (this.setup.mech === 'memory' && u.side === 'enemy' && !u.boss && !this.result) {
      const rest = this.aliveOf('enemy');
      if (rest.length) {
        this.emit({ t: 'mech', mech: 'memory', uid: u.uid, what: 'rage' });
        for (const f of rest) f.stats = { ...f.stats, atk: Math.round(f.stats.atk * (1 + MECH.memory)) };
      }
    }
    // Нестабильность Разлома: павший враг взрывается.
    if (this.setup.mech === 'rift' && u.side === 'enemy' && !u.boss && !this.result) {
      const heroes = this.aliveOf('ally');
      if (heroes.length) {
        this.emit({ t: 'mech', mech: 'rift', uid: u.uid, what: 'blast' });
        for (const h of heroes)
          this.dealDamage(u, h, Math.max(1, Math.round(h.stats.hp * MECH.blast)), false, false, true);
      }
    }
  }

  /** Конец хода: тикают длительности статусов, щита и перезарядки. */
  private endTurn(u: BattleUnit) {
    for (let i = 0; i < u.cooldowns.length; i++) u.cooldowns[i] = Math.max(0, (u.cooldowns[i] ?? 0) - 1);
    const keep = [];
    for (const s of u.statuses) {
      if (s.fresh) {
        s.fresh = false;
        keep.push(s);
        continue;
      }
      s.turns -= 1;
      if (s.turns > 0) keep.push(s);
      else this.emit({ t: 'statusEnd', uid: u.uid, status: s.id });
    }
    u.statuses = keep;
    if (u.shieldTurns > 0) {
      u.shieldTurns -= 1;
      if (u.shieldTurns === 0 && u.shield > 0) u.shield = 0;
    }
  }

  private checkEnd() {
    if (this.result) return;
    if (this.aliveOf('ally').length === 0) return this.finish('enemy');
    if (this.aliveOf('enemy').length === 0) {
      if (this.wave + 1 < this.setup.waves.length) {
        // Новая волна: союзники сохраняют HP, но шкала хода обнуляется у всех.
        this.spawnWave(this.wave + 1);
        for (const a of this.allies) a.tm = 0;
        return;
      }
      this.finish('ally');
    }
  }

  private finish(winner: Side | 'draw', surrendered = false) {
    const alliesAlive = this.aliveOf('ally').length;
    const lost = this.setup.allies.length - alliesAlive;
    const stars = winner === 'ally' ? (Math.max(1, 3 - lost) as 1 | 2 | 3) : 0;
    this.result = {
      winner,
      stars,
      turns: this.turn,
      alliesAlive,
      damage: this.damage,
      damageBy: { ...this.damageBy },
      bossTurns: this.bossTurns,
      alliesHp: this.allies.map((a) => (a.alive ? a.hp / Math.max(1, a.stats.hp) : 0)),
      actions: this.allyActions.map((x) => [...x] as [number, string | null]),
      report: this.report(),
      ...(surrendered ? { surrendered } : {}),
    };
    this.emit({ t: 'end', winner, stars, turns: this.turn });
  }

  /** Авто-бой до конца. */
  run(): BattleResult {
    for (;;) {
      const u = this.nextActor();
      if (!u) break;
      const a = chooseAction(this, u);
      this.act(u.uid, a.skillIndex, a.targetUid);
    }
    return this.result!;
  }
}

/** Удобный запуск авто-боя целиком. */
export function simulate(
  setup: BattleSetup,
  db: ContentDb,
): { result: BattleResult; log: BattleEvent[]; battle: Battle } {
  const battle = new Battle(setup, db);
  const result = battle.run();
  return { result, log: battle.log, battle };
}

/**
 * Переиграть бой по записанным ходам союзников (враги ходят по ИИ — он детерминирован).
 * Используется сервером для проверки урона и победы. ok=false — ходы не подходят к этому бою.
 */
export function replayBattle(
  setup: BattleSetup,
  db: ContentDb,
  actions: readonly (readonly [number, string | null])[],
  surrendered = false,
): { ok: boolean; result: BattleResult; reason?: string } {
  const battle = new Battle(setup, db);
  let i = 0;
  for (;;) {
    const u = battle.nextActor();
    if (!u) break;
    if (u.side === 'ally') {
      const a = actions[i++];
      if (!a) {
        // Ходы кончились до конца боя: игрок вышел из боя (бой на время засчитывается).
        if (surrendered) {
          battle.surrender();
          break;
        }
        return { ok: false, result: battle.run(), reason: 'short' };
      }
      const [skill, target] = a;
      if (!battle.isReady(u, skill)) return { ok: false, result: battle.run(), reason: 'cooldown' };
      try {
        battle.act(u.uid, skill, target ?? undefined);
      } catch {
        return { ok: false, result: battle.run(), reason: 'act' };
      }
    } else {
      const a = chooseAction(battle, u);
      battle.act(u.uid, a.skillIndex, a.targetUid);
    }
  }
  if (i < actions.length) return { ok: false, result: battle.result!, reason: 'long' };
  return { ok: true, result: battle.result! };
}
