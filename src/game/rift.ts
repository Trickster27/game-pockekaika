import { CHAPTERS, heroDef } from '@/content';
import {
  CAMP_HEAL,
  CAMP_REVIVE,
  ECHOES,
  RIFT_COINS,
  RIFT_LAYERS,
  RIFT_MILESTONES,
  RIFT_SHOP,
  echoDef,
  RIFT_MAX_CIRCLE,
  riftCircle,
  riftEnemyLevel,
  riftEventAt,
  riftLaw,
  riftMap,
  type EchoRarity,
  type RiftEventId,
  type RiftNode,
} from '@/content/rift';
import type { StageEnemy } from '@/content/campaign';
import type { ActiveRelic } from '@/content/relics';
import type { BattleResult, BattleSetup, UnitSpec } from '@/core/battle';
import { Rng, hashSeed } from '@/core/rng';
import type { SaveData } from '@/save/schema';
import { LEADER_AURA, enemySpec, heroSpec, teamHeroes } from './battleSetup';
import { activeRelics } from './relics';
import { weekOf } from './liveops';
import { grantReward, type ShopReward } from './shop';
import { researchMult } from './research';

export type RiftPending =
  | { kind: 'pick'; options: string[] }
  | { kind: 'event'; id: RiftEventId }
  | { kind: 'camp' }
  | { kind: 'shop'; bought: string[]; offer: string[] }
  | { kind: 'done' };

export interface RiftRun {
  seed: number;
  /** Последний пройденный ярус (−1 — вылазка только началась). */
  layer: number;
  lane: number | null;
  /** Герои вылазки (uid) и их здоровье (доля, 0 — пал). */
  team: string[];
  hp: Record<string, number>;
  echoes: string[];
  coins: number;
  /** Круг вылазки (сила врагов и награды). */
  circle: number;
  pending: RiftPending | null;
  /** Вылазка окончена (поражение или Сердце Разлома). */
  over?: 'lost' | 'won';
}

export interface RiftState {
  week: number;
  run: RiftRun | null;
  /** Лучшая глубина недели и полученные награды за глубину. */
  best: number;
  claimed: number[];
  /** Круг, за который на этой неделе уже выдана награда каждой глубины (0 — не выдана). */
  paid: number[];
  /** Открытый круг (навсегда) и наибольший пройденный (Сердце побеждено). */
  circle: number;
  cleared: number;
}

export function newRiftState(): RiftState {
  return { week: -1, run: null, best: 0, claimed: [], paid: [0, 0, 0], circle: 1, cleared: 0 };
}

export function riftRoll(save: SaveData, now: number): RiftState {
  const w = weekOf(now);
  if (save.rift.week !== w)
    save.rift = {
      week: w,
      run: null,
      best: 0,
      claimed: [],
      paid: [0, 0, 0],
      // Открытые и пройденные круги — навсегда, неделя их не сбрасывает.
      circle: save.rift.circle ?? 1,
      cleared: save.rift.cleared ?? 0,
    };
  return save.rift;
}

export function riftNodes(now: number): RiftNode[] {
  return riftMap(weekOf(now));
}
export function riftNode(now: number, id: string): RiftNode | undefined {
  return riftNodes(now).find((n) => n.id === id);
}

/** Куда можно пойти сейчас. */
export function riftReachable(save: SaveData, now: number): string[] {
  const r = riftRoll(save, now).run;
  if (!r || r.over || r.pending) return [];
  const nodes = riftNodes(now);
  if (r.layer < 0) return nodes.filter((n) => n.layer === 0).map((n) => n.id);
  const cur = nodes.find((n) => n.layer === r.layer && n.lane === r.lane);
  return cur?.next ?? [];
}

export function riftAlive(save: SaveData, run: RiftRun): string[] {
  return run.team.filter((uid) => (run.hp[uid] ?? 0) > 0 && save.heroes.some((h) => h.uid === uid));
}

export type RiftError = 'noTeam' | 'active' | 'unreachable' | 'pending' | 'coins' | 'none' | 'circle';

/** Начать вылазку текущим отрядом. */
export function startRiftRun(save: SaveData, now: number, circle?: number): true | RiftError {
  const st = riftRoll(save, now);
  if (st.run && !st.run.over) return 'active';
  const team = teamHeroes(save).map((h) => h.uid);
  if (!team.length) return 'noTeam';
  const c = Math.floor(circle ?? st.circle);
  if (c < 1 || c > Math.min(st.circle, RIFT_MAX_CIRCLE)) return 'circle';
  st.run = {
    seed: hashSeed(`${save.saveId}:${now}`),
    layer: -1,
    lane: null,
    team,
    hp: Object.fromEntries(team.map((u) => [u, 1])),
    echoes: [],
    coins: 0,
    circle: c,
    pending: null,
  };
  return true;
}

export function abandonRift(save: SaveData, now: number) {
  const st = riftRoll(save, now);
  st.run = null;
}

const isCombat = (n: RiftNode) =>
  n.kind === 'battle' || n.kind === 'elite' || n.kind === 'guardian' || n.kind === 'heart';

function echoOptions(
  run: RiftRun,
  week: number,
  nodeId: string,
  weights: Record<EchoRarity, number>,
): string[] {
  const rng = new Rng(hashSeed(`echo:${week}:${nodeId}:${run.seed}`));
  const pool = ECHOES.filter((e) => !run.echoes.includes(e.id));
  const out: string[] = [];
  for (let i = 0; i < 3 && pool.length; i++) {
    const total = weights.common + weights.rare + weights.epic;
    const roll = rng.next() * total;
    const rar: EchoRarity =
      roll < weights.common ? 'common' : roll < weights.common + weights.rare ? 'rare' : 'epic';
    const list = pool.filter((e) => e.rarity === rar && !out.includes(e.id));
    const fallback = pool.filter((e) => !out.includes(e.id));
    const pick = rng.pick(list.length ? list : fallback);
    if (pick) out.push(pick.id);
  }
  return out;
}

const PICK_WEIGHTS: Record<string, Record<EchoRarity, number>> = {
  battle: { common: 70, rare: 28, epic: 2 },
  elite: { common: 10, rare: 65, epic: 25 },
  guardian: { common: 0, rare: 35, epic: 65 },
  treasure: { common: 20, rare: 60, epic: 20 },
};

/** Шаг в узел. Бой — вернёт 'battle' (бой запускает интерфейс); остальное — сразу. */
export function enterRiftNode(save: SaveData, nodeId: string, now: number): 'battle' | true | RiftError {
  const st = riftRoll(save, now);
  const run = st.run;
  if (!run || run.over) return 'none';
  if (run.pending) return 'pending';
  if (!riftReachable(save, now).includes(nodeId)) return 'unreachable';
  const node = riftNode(now, nodeId)!;
  if (isCombat(node)) return riftAlive(save, run).length ? 'battle' : 'noTeam';
  run.layer = node.layer;
  run.lane = node.lane;
  switch (node.kind) {
    case 'event':
      run.pending = { kind: 'event', id: riftEventAt(st.week, node.id) };
      break;
    case 'camp':
      run.pending = { kind: 'camp' };
      break;
    case 'shop': {
      const rng = new Rng(hashSeed(`shop:${st.week}:${node.id}:${run.seed}`));
      const offer = ['heal', 'revive', 'echo', 'rareEcho'].filter(() => true);
      if (rng.chance(0.3)) offer.splice(2, 1);
      run.pending = { kind: 'shop', bought: [], offer };
      break;
    }
    case 'treasure':
      run.coins += RIFT_COINS.treasure ?? 0;
      run.pending = { kind: 'pick', options: echoOptions(run, st.week, node.id, PICK_WEIGHTS.treasure!) };
      break;
  }
  afterDepth(save, now);
  return true;
}

/** Награда, умноженная на k (с округлением; пустые позиции убираются). */
export function scaleReward(r: ShopReward, k: number): ShopReward {
  const m = (v: number) => Math.max(0, Math.round(v * k));
  const out: ShopReward = {};
  if (r.gold) out.gold = m(r.gold);
  if (r.shards) out.shards = m(r.shards);
  if (r.materials)
    out.materials = Object.fromEntries(
      Object.entries(r.materials)
        .map(([key, v]) => [key, m(v ?? 0)] as const)
        .filter(([, v]) => v > 0),
    );
  return out;
}

/** Награды за глубину (раз в неделю) — выдаются сразу. Возвращает полученные. */
function afterDepth(save: SaveData, now: number): ShopReward[] {
  const st = save.rift;
  const run = st.run;
  if (!run) return [];
  const depth = run.layer + 1;
  st.best = Math.max(st.best, depth);
  const got: ShopReward[] = [];
  const c = run.circle ?? 1;
  if (!st.paid) st.paid = [0, 0, 0];
  RIFT_MILESTONES.forEach((m, i) => {
    const prev = st.paid[i] ?? 0;
    if (depth < m.depth || prev >= c) return;
    // Глубина на более высоком круге в ту же неделю доплачивает разницу, а не всю награду заново.
    const k = riftCircle(c).mult - (prev ? riftCircle(prev).mult : 0);
    const r = scaleReward(m.reward, k);
    st.paid[i] = c;
    if (!st.claimed.includes(i)) st.claimed.push(i);
    grantReward(save, r, now);
    got.push(r);
  });
  return got;
}

/** Бой узла: отряд вылазки (здоровье, павшие, Осколки Зари + отголоски) и враги яруса. */
export function riftBattleSetup(
  save: SaveData,
  nodeId: string,
  now: number,
  seed: number,
): BattleSetup | null {
  const st = riftRoll(save, now);
  const run = st.run;
  const node = riftNode(now, nodeId);
  if (!run || !node) return null;
  const alive = riftAlive(save, run);
  const heroes = alive.map((uid) => save.heroes.find((h) => h.uid === uid)!);
  const allies: UnitSpec[] = heroes.map((h) => ({ ...heroSpec(h, save), hpFrac: run.hp[h.uid] ?? 1 }));
  const lead = heroes[0];
  if (lead) {
    const d = heroDef(lead.heroId);
    const a = LEADER_AURA[d.role];
    const pct = a.pct * (d.rarity === 'legendary' || d.rarity === 'mythic' ? 1.5 : 1);
    for (const s of allies) s.bonusPct = { ...s.bonusPct, [a.stat]: (s.bonusPct?.[a.stat] ?? 0) + pct };
  }
  const relics: ActiveRelic[] = [
    ...activeRelics(save),
    ...run.echoes.map((id) => ({ id, effect: echoDef(id)!.effect, power: 1 })),
  ];
  if (allies[0] && relics.length) allies[0].relics = relics;
  // Сила врагов задана кругом (не подстраивается под отряд); каждый отголосок — +2 уровня врагам.
  const waves = riftWaves(st.week, node, run.circle ?? 1, run.echoes.length * 2);
  return { allies, waves: waves.map((w) => w.map(enemySpec)), seed, mech: riftLaw(st.week) };
}

/** Враги узла — из прислужников и боссов всех глав. */
export function riftWaves(week: number, node: RiftNode, circle: number, extraLevels = 0): StageEnemy[][] {
  const rng = new Rng(hashSeed(`rift-w:${week}:${node.id}`));
  const cc = riftCircle(circle);
  // Враги — из глав, доступных кругу: на первых кругах мобы ранних земель, дальше — Книг III–IV.
  const pool = CHAPTERS.filter((c) => c.id <= cc.chapters);
  const minions = [
    ...new Set(
      pool.flatMap((c) =>
        c.stages.flatMap((s) =>
          s.waves
            .flat()
            .filter((e) => !e.boss)
            .map((e) => e.id),
        ),
      ),
    ),
  ].sort();
  const bosses = [
    ...new Set(
      pool.map((c) => c.stages[c.stages.length - 1]!.waves.flat().find((e) => e.boss)?.id).filter(Boolean),
    ),
  ] as string[];
  const lv = riftEnemyLevel(circle, node.layer, node.kind) + extraLevels;
  const wave = (n: number, tier: StageEnemy['tier']): StageEnemy[] =>
    Array.from({ length: n }, () => ({ id: rng.pick(minions), level: lv, tier }));
  switch (node.kind) {
    case 'elite':
      return [wave(3, 'elite'), [...wave(1, 'champion'), ...wave(2, 'elite')]];
    case 'guardian':
    case 'heart':
      return [
        wave(3, 'elite'),
        [
          { id: rng.pick(minions), level: lv, tier: 'champion' },
          {
            id: rng.pick(bosses),
            level: lv + 2,
            boss: true,
            ccImmune: true,
            // Ярость: босс глубин с каждым ходом сильнее — затяжная оборона не спасает.
            enrage: node.kind === 'heart' ? cc.enrage + 0.02 : cc.enrage,
          },
          { id: rng.pick(minions), level: lv, tier: 'champion' },
        ],
      ];
    default: {
      // Глубже — сильнее состав: с 4-го яруса элита, с 8-го во второй волне чемпион.
      const t1: StageEnemy['tier'] = node.layer >= 3 ? 'elite' : 'normal';
      const w2 = wave(node.layer >= 3 ? 4 : 3, node.layer >= 6 ? 'elite' : 'normal');
      if (node.layer >= 7) w2[0] = { ...w2[0]!, tier: 'champion' };
      return [wave(3, t1), w2];
    }
  }
}

export interface RiftOutcome {
  win: boolean;
  coins: number;
  milestones: ShopReward[];
  over?: 'lost' | 'won';
  /** Первая победа на круге: награда и открытый круг. */
  first?: ShopReward;
  unlocked?: number;
}

/** Итог боя узла. */
export function finishRiftBattle(
  save: SaveData,
  nodeId: string,
  result: BattleResult,
  now: number,
): RiftOutcome {
  const st = riftRoll(save, now);
  const run = st.run;
  const node = riftNode(now, nodeId);
  if (!run || !node) return { win: false, coins: 0, milestones: [] };
  const alive = riftAlive(save, run);
  const hp = result.alliesHp ?? [];
  alive.forEach((uid, i) => (run.hp[uid] = Math.max(0, Math.min(1, hp[i] ?? 0))));
  const win = result.winner === 'ally';
  if (!win) {
    run.over = 'lost';
    return { win, coins: 0, milestones: [], over: 'lost' };
  }
  run.layer = node.layer;
  run.lane = node.lane;
  const coins = Math.round((RIFT_COINS[node.kind] ?? 0) * researchMult(save, 'riftCoins'));
  run.coins += coins;
  const milestones = afterDepth(save, now);
  if (node.kind === 'heart' || node.layer >= RIFT_LAYERS - 1) {
    run.over = 'won';
    run.pending = null;
    // Первая победа над Сердцем круга: разовая награда и следующий круг.
    const c = run.circle ?? 1;
    let first: ShopReward | undefined;
    if (c > (st.cleared ?? 0)) {
      st.cleared = c;
      first = riftCircle(c).first;
      grantReward(save, first, now);
      st.circle = Math.min(RIFT_MAX_CIRCLE, Math.max(st.circle ?? 1, c + 1));
    }
    return { win, coins, milestones, over: 'won', ...(first ? { first, unlocked: st.circle } : {}) };
  }
  run.pending = {
    kind: 'pick',
    options: echoOptions(run, st.week, node.id, PICK_WEIGHTS[node.kind] ?? PICK_WEIGHTS.battle!),
  };
  return { win, coins, milestones };
}

export function pickEcho(save: SaveData, id: string | null, now: number): true | RiftError {
  const run = riftRoll(save, now).run;
  if (!run || run.pending?.kind !== 'pick') return 'none';
  if (id && !run.pending.options.includes(id)) return 'none';
  if (id) run.echoes.push(id);
  else run.coins += 15; // отказ от отголоска — немного монет
  run.pending = null;
  return true;
}

const healAll = (save: SaveData, run: RiftRun, pct: number) => {
  for (const uid of riftAlive(save, run)) run.hp[uid] = Math.min(1, (run.hp[uid] ?? 0) + pct);
};
const reviveOne = (run: RiftRun, pct: number, uid?: string): boolean => {
  const dead = run.team.filter((u) => (run.hp[u] ?? 0) <= 0);
  const who = uid && dead.includes(uid) ? uid : dead[0];
  if (!who) return false;
  run.hp[who] = pct;
  return true;
};

/** Привал: вылечить всех или поднять павшего. */
export function riftCamp(
  save: SaveData,
  choice: 'heal' | 'revive',
  now: number,
  uid?: string,
): true | RiftError {
  const run = riftRoll(save, now).run;
  if (!run || run.pending?.kind !== 'camp') return 'none';
  if (choice === 'heal') healAll(save, run, CAMP_HEAL);
  else if (!reviveOne(run, CAMP_REVIVE, uid)) return 'none';
  run.pending = null;
  return true;
}

/** Лавка Разлома. */
export function riftShopBuy(save: SaveData, item: keyof typeof RIFT_SHOP, now: number): true | RiftError {
  const st = riftRoll(save, now);
  const run = st.run;
  if (!run || run.pending?.kind !== 'shop') return 'none';
  const p = run.pending;
  if (p.bought.includes(item) || !p.offer.includes(item)) return 'none';
  const price = RIFT_SHOP[item];
  if (run.coins < price) return 'coins';
  if (item === 'revive' && !run.team.some((u) => (run.hp[u] ?? 0) <= 0)) return 'none';
  run.coins -= price;
  p.bought.push(item);
  if (item === 'heal') healAll(save, run, 0.3);
  if (item === 'revive') reviveOne(run, 0.4);
  if (item === 'echo' || item === 'rareEcho') {
    const opts = echoOptions(
      run,
      st.week,
      `shop-${item}-${p.bought.length}`,
      item === 'echo' ? { common: 60, rare: 40, epic: 0 } : { common: 0, rare: 60, epic: 40 },
    );
    if (opts[0]) run.echoes.push(opts[0]);
  }
  return true;
}
export function riftShopLeave(save: SaveData, now: number) {
  const run = riftRoll(save, now).run;
  if (run?.pending?.kind === 'shop') run.pending = null;
}

/** События: выбор 0 или 1. */
export function riftEventChoose(save: SaveData, choice: 0 | 1, now: number): { ok: boolean; note: string } {
  const st = riftRoll(save, now);
  const run = st.run;
  if (!run || run.pending?.kind !== 'event') return { ok: false, note: '' };
  const id = run.pending.id;
  const rng = new Rng(hashSeed(`rift-evr:${st.week}:${run.layer}:${run.seed}`));
  const gain = (w: Record<EchoRarity, number>) => {
    const o = echoOptions(run, st.week, `ev-${run.layer}-${choice}`, w)[0];
    if (o) run.echoes.push(o);
    return o ?? '';
  };
  const hurt = (pct: number) => {
    for (const uid of riftAlive(save, run)) run.hp[uid] = Math.max(0.05, (run.hp[uid] ?? 0) - pct);
  };
  let note = '';
  switch (id) {
    case 'spring':
      if (choice === 0) {
        healAll(save, run, 0.3);
        note = 'healed';
      } else note = `echo:${gain({ common: 100, rare: 0, epic: 0 })}`;
      break;
    case 'merchant':
      if (choice === 0) {
        if (run.coins < 30) return { ok: false, note: 'coins' };
        run.coins -= 30;
        note = `echo:${gain({ common: 0, rare: 100, epic: 0 })}`;
      } else note = 'left';
      break;
    case 'fallen':
      if (choice === 0) {
        if (reviveOne(run, 0.4)) note = 'revived';
        else {
          run.coins += 30;
          note = 'coins';
        }
      } else
        note = `echo:${run.echoes.includes('e_veil') ? gain({ common: 0, rare: 100, epic: 0 }) : (run.echoes.push('e_veil'), 'e_veil')}`;
      break;
    case 'voice':
      if (choice === 0) {
        healAll(save, run, 0.2);
        note = `echo:${run.echoes.includes('e_dew') ? '' : (run.echoes.push('e_dew'), 'e_dew')}`;
      } else {
        hurt(0.15);
        note = `echo:${gain({ common: 0, rare: 0, epic: 100 })}`;
      }
      break;
    case 'chest':
      if (choice === 0) {
        if (rng.chance(0.6)) note = `echo:${gain({ common: 0, rare: 100, epic: 0 })}`;
        else {
          hurt(0.2);
          note = 'trap';
        }
      } else note = 'left';
      break;
    case 'altar':
      if (choice === 0) {
        if (run.coins < 25) return { ok: false, note: 'coins' };
        run.coins -= 25;
        note = `echo:${run.echoes.includes('e_sap') ? gain({ common: 0, rare: 100, epic: 0 }) : (run.echoes.push('e_sap'), 'e_sap')}`;
      } else {
        healAll(save, run, 0.15);
        note = 'healed';
      }
      break;
  }
  run.pending = null;
  return { ok: true, note };
}

/** Можно ли зайти (для точки на кнопке): вылазки нет или ждёт ход. */
export function riftReady(save: SaveData, now: number): boolean {
  const st = riftRoll(save, now);
  return !st.run ? st.best === 0 : !st.run.over && !!st.run.pending;
}
