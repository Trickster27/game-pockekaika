import {
  AWAKEN_MIN_RARITY,
  MAX_AWAKEN,
  MAX_STARS,
  heroLevelCap,
  isStoryHero,
  maxLevel,
  maxStarsOf,
} from '@/core/stats';
import { heroDef } from '@/content';
import type { HeroRarity } from '@/core/types';
import { MAX_TEAM, type OwnedHero, type SaveData } from '@/save/schema';
import { addHeroXp, heroXpToNext } from './progression';
import { busyUids, isBusy } from './busy';
import { researchValue } from './research';

export const XP_TOME_VALUE = 1500;

/** Цена повышения звёзд: золото + либо герои-копии, либо звёздная пыль. */
/** Потолок уровня героя с учётом редкости (мифические — сразу 60). */
export function capOf(h: OwnedHero): number {
  return heroLevelCap(heroDef(h.heroId).rarity, h.stars);
}

/** Во сколько раз дороже звёзды и пробуждение у героя этой редкости. */
export const RARITY_COST: Record<HeroRarity, number> = {
  common: 0.5,
  rare: 0.8,
  epic: 1,
  legendary: 1.4,
  mythic: 2,
};
const STAR_DUST = [0, 15, 45, 110, 260, 600];

/** Цена повышения звёзд: золото + либо герои-копии (с теми же звёздами или выше), либо звёздная пыль. */
export function starUpCost(stars: number, rarity: HeroRarity = 'epic') {
  const k = RARITY_COST[rarity];
  return {
    gold: Math.round((800 * Math.pow(stars, 2.3) * k) / 100) * 100,
    fodder: stars,
    dust: Math.round((STAR_DUST[Math.max(1, Math.min(5, stars))] ?? 600) * k),
  };
}

/** С какими звёздами герой приходит из призыва. */
export const RARITY_START_STARS: Record<HeroRarity, number> = {
  common: 1,
  rare: 2,
  epic: 3,
  legendary: 4,
  mythic: 5,
};

export function addHero(save: SaveData, heroId: string, now = Date.now()): OwnedHero {
  const d = heroDef(heroId);
  const h: OwnedHero = {
    uid: `h${save.seq++}`,
    heroId,
    level: 1,
    xp: 0,
    stars: RARITY_START_STARS[d.rarity],
    awaken: 0,
    obtainedAt: now,
  };
  save.heroes.push(h);
  if (save.team.length < MAX_TEAM) save.team.push(h.uid);
  return h;
}

export function findHero(save: SaveData, uid: string): OwnedHero | undefined {
  return save.heroes.find((h) => h.uid === uid);
}

export function removeHeroes(save: SaveData, uids: string[]) {
  const set = new Set(uids);
  save.heroes = save.heroes.filter((h) => !set.has(h.uid));
  save.team = save.team.filter((u) => !set.has(u));
  for (const p of save.presets) p.uids = p.uids.filter((u) => !set.has(u));
}

export type ActionError =
  | 'notFound'
  | 'maxLevel'
  | 'noTomes'
  | 'notMaxLevel'
  | 'maxStars'
  | 'noGold'
  | 'noFodder'
  | 'badFodder'
  | 'noDust'
  | 'notSixStar'
  | 'awakened'
  | 'noStones'
  | 'noSigils'
  | 'noEssence'
  | 'noCopy'
  | 'badCopy'
  | 'cantAwaken'
  | 'inRitual'
  | 'notReady'
  | 'noShards'
  | 'busy'
  | 'locked'
  | 'maxBond';

/** Тратит тома опыта, пока герой не упрётся в потолок или не кончатся тома. Возвращает число потраченных томов. */
export function spendXpTomes(save: SaveData, uid: string, count: number): { used: number } | ActionError {
  const h = findHero(save, uid);
  if (!h) return 'notFound';
  if (h.level >= capOf(h)) return 'maxLevel';
  if (save.materials.xpTome <= 0) return 'noTomes';
  let used = 0;
  while (used < count && save.materials.xpTome > 0 && h.level < capOf(h)) {
    addHeroXp(h, XP_TOME_VALUE);
    save.materials.xpTome -= 1;
    used++;
  }
  return { used };
}

/** Можно ли использовать героя как «корм» для повышения звёзд target. */
export function isValidFodder(target: OwnedHero, f: OwnedHero): boolean {
  return f.uid !== target.uid && f.stars >= target.stars && !f.locked;
}

/** Повышение звёзд. fodder — uid героев-копий; если пусто, тратится звёздная пыль. */
export function starUp(save: SaveData, uid: string, fodder: string[] = []): { stars: number } | ActionError {
  const h = findHero(save, uid);
  if (!h) return 'notFound';
  if (h.stars >= Math.min(MAX_STARS, maxStarsOf(heroDef(h.heroId).rarity))) return 'maxStars';
  if (h.level < maxLevel(h.stars)) return 'notMaxLevel';
  const cost = starUpCost(h.stars, heroDef(h.heroId).rarity);
  if (save.currencies.gold < cost.gold) return 'noGold';
  if (fodder.length) {
    if (fodder.length !== cost.fodder) return 'noFodder';
    if (fodder.some((u) => isBusy(save, u))) return 'badFodder';
    const list = fodder.map((u) => findHero(save, u));
    if (list.some((f) => !f || !isValidFodder(h, f))) return 'badFodder';
    removeHeroes(save, fodder);
  } else {
    if (save.materials.starDust < cost.dust) return 'noDust';
    save.materials.starDust -= cost.dust;
  }
  save.currencies.gold -= cost.gold;
  h.stars += 1;
  // Накопленный сверх потолка опыт сразу идёт в уровни.
  const xp = h.xp;
  h.xp = 0;
  addHeroXp(h, xp);
  return { stars: h.stars };
}

// ———————————————————— пробуждение ————————————————————

export interface AwakenStage {
  stones: number;
  sigils: number;
  gold: number;
  essence: number;
  /** Нужна копия этого же героя не ниже такого уровня (0 — не нужна). */
  copyLevel: number;
  /** Сколько длится ритуал (герой занят). */
  hours: number;
}

/**
 * Три ступени пробуждения (для эпических и выше, на 6★ и 60 уровне). Каждая — ритуал на часы,
 * во время которого герой не воюет. II и III требуют печатей пробуждения (подземелья, башня, рейд)
 * и эссенции душ, III — ещё и прокачанную копию этого героя.
 */
export const AWAKEN_STAGES: AwakenStage[] = [
  { stones: 40, sigils: 0, gold: 150_000, essence: 0, copyLevel: 0, hours: 8 },
  { stones: 80, sigils: 6, gold: 400_000, essence: 600, copyLevel: 0, hours: 24 },
  { stones: 150, sigils: 15, gold: 1_000_000, essence: 1500, copyLevel: 40, hours: 48 },
];
/** Ускорить ритуал: 1 осколок за каждые 2 минуты. */
export const AWAKEN_RUSH_MIN_PER_SHARD = 2;

export function canAwakenRarity(r: HeroRarity): boolean {
  return AWAKEN_MIN_RARITY.includes(r);
}

/** Цена следующей ступени пробуждения героя (null — пробуждать нельзя или уже III). */
export function awakenCost(h: OwnedHero): AwakenStage | null {
  const d = heroDef(h.heroId);
  const r = d.rarity;
  // Сюжетные герои не пробуждаются — это их потолок ниже легендарных из свитков.
  if (!canAwakenRarity(r) || isStoryHero(d) || h.awaken >= MAX_AWAKEN) return null;
  const st = AWAKEN_STAGES[h.awaken]!;
  const k = r === 'epic' ? 0.6 : r === 'mythic' ? 1.5 : 1;
  const round = (x: number, step: number) => Math.round((x * k) / step) * step;
  return {
    stones: round(st.stones, 1),
    sigils: round(st.sigils, 1),
    gold: round(st.gold, 10_000),
    essence: round(st.essence, 10),
    copyLevel: st.copyLevel,
    hours: st.hours,
  };
}

/** Копии, которые годятся для пробуждения III: тот же герой, нужный уровень, свободен и не под замком. */
export function awakenCopies(save: SaveData, h: OwnedHero): OwnedHero[] {
  const c = awakenCost(h);
  if (!c || !c.copyLevel) return [];
  const busy = busyUids(save);
  return save.heroes.filter(
    (x) =>
      x.uid !== h.uid &&
      x.heroId === h.heroId &&
      x.level >= c.copyLevel &&
      !x.locked &&
      !busy.has(x.uid) &&
      !save.team.includes(x.uid),
  );
}

export type AwakenCheck = {
  id: 'level' | 'stones' | 'sigils' | 'gold' | 'essence' | 'copy';
  need: number;
  have: number;
};

/** Список требований следующей ступени с тем, что есть у игрока (для окна подтверждения). */
export function awakenChecks(save: SaveData, h: OwnedHero): AwakenCheck[] {
  const c = awakenCost(h);
  if (!c) return [];
  const out: AwakenCheck[] = [
    { id: 'level', need: 60, have: h.stars >= MAX_STARS ? h.level : Math.min(h.level, 59) },
    { id: 'stones', need: c.stones, have: save.materials.awakenStone },
    { id: 'gold', need: c.gold, have: save.currencies.gold },
  ];
  if (c.sigils) out.push({ id: 'sigils', need: c.sigils, have: save.materials.awakenSigil });
  if (c.essence) out.push({ id: 'essence', need: c.essence, have: save.materials.soulEssence });
  if (c.copyLevel) out.push({ id: 'copy', need: 1, have: awakenCopies(save, h).length });
  return out;
}

/** Начать ритуал следующей ступени. copyUid — копия героя для III ступени. */
export function startAwaken(
  save: SaveData,
  uid: string,
  now = Date.now(),
  copyUid?: string,
): { until: number } | ActionError {
  const h = findHero(save, uid);
  if (!h) return 'notFound';
  if (h.awakenAt) return 'inRitual';
  if (h.awaken >= MAX_AWAKEN) return 'awakened';
  const c = awakenCost(h);
  if (!c) return 'cantAwaken';
  if (h.stars < MAX_STARS || h.level < maxLevel(MAX_STARS)) return 'notSixStar';
  if (isBusy(save, uid)) return 'busy';
  if (save.materials.awakenStone < c.stones) return 'noStones';
  if (save.materials.awakenSigil < c.sigils) return 'noSigils';
  if (save.materials.soulEssence < c.essence) return 'noEssence';
  if (save.currencies.gold < c.gold) return 'noGold';
  if (c.copyLevel) {
    if (!copyUid) return 'noCopy';
    if (!awakenCopies(save, h).some((x) => x.uid === copyUid)) return 'badCopy';
  }
  save.materials.awakenStone -= c.stones;
  save.materials.awakenSigil -= c.sigils;
  save.materials.soulEssence -= c.essence;
  save.currencies.gold -= c.gold;
  if (c.copyLevel && copyUid) removeHeroes(save, [copyUid]);
  h.awakenAt = now + Math.round(c.hours * 3_600_000 * (1 - researchValue(save, 'awakenTime')));
  // Герой в ритуале уходит из отряда, как на тренировке.
  save.team = save.team.filter((u) => u !== uid);
  return { until: h.awakenAt };
}

export function awakenRushCost(h: OwnedHero, now = Date.now()): number {
  if (!h.awakenAt) return 0;
  return Math.max(1, Math.ceil((h.awakenAt - now) / 60_000 / AWAKEN_RUSH_MIN_PER_SHARD));
}

/** Завершить ритуал: по времени бесплатно, раньше — за осколки (rush). */
export function claimAwaken(
  save: SaveData,
  uid: string,
  now = Date.now(),
  rush = false,
): { awaken: number } | ActionError {
  const h = findHero(save, uid);
  if (!h) return 'notFound';
  if (!h.awakenAt) return 'notReady';
  if (now < h.awakenAt) {
    if (!rush) return 'notReady';
    const price = awakenRushCost(h, now);
    if (save.currencies.shards < price) return 'noShards';
    save.currencies.shards -= price;
  }
  delete h.awakenAt;
  h.awaken = Math.min(MAX_AWAKEN, h.awaken + 1);
  return { awaken: h.awaken };
}

/** Ближайшее окончание ритуала (для уведомления). */
export function nextAwakenEnd(save: SaveData): number | null {
  const ends = save.heroes.map((h) => h.awakenAt ?? 0).filter((x) => x > 0);
  return ends.length ? Math.min(...ends) : null;
}

// ———————————————————— узы и замок ————————————————————

export const MAX_BOND = 5;

/** Копии для уз: тот же герой, свободен, не в отряде и не под замком. */
export function bondCopies(save: SaveData, h: OwnedHero): OwnedHero[] {
  const busy = busyUids(save);
  return save.heroes.filter(
    (x) =>
      x.uid !== h.uid && x.heroId === h.heroId && !x.locked && !busy.has(x.uid) && !save.team.includes(x.uid),
  );
}

/** Скормить копию этого же героя: +1 ступень уз (до 5). Опыт копии возвращается томами. */
export function feedBond(
  save: SaveData,
  uid: string,
  copyUid: string,
): { bond: number; tomes: number } | ActionError {
  const h = findHero(save, uid);
  if (!h) return 'notFound';
  if ((h.bond ?? 0) >= MAX_BOND) return 'maxBond';
  const c = bondCopies(save, h).find((x) => x.uid === copyUid);
  if (!c) return 'badCopy';
  const tomes = Math.floor(heroTotalXp(c) / XP_TOME_VALUE / 2);
  removeHeroes(save, [copyUid]);
  h.bond = (h.bond ?? 0) + 1;
  save.materials.xpTome += tomes;
  return { bond: h.bond, tomes };
}

export function setLocked(save: SaveData, uid: string, locked: boolean) {
  const h = findHero(save, uid);
  if (!h) return;
  if (locked) h.locked = true;
  else delete h.locked;
}

/** Весь опыт, вложенный в героя (уровни + текущий). */
export function heroTotalXp(h: OwnedHero): number {
  let xp = h.xp;
  for (let l = 1; l < h.level; l++) xp += heroXpToNext(l);
  return xp;
}

export function setTeam(save: SaveData, uids: string[]) {
  const owned = new Set(save.heroes.map((h) => h.uid));
  const busy = busyUids(save);
  save.team = [...new Set(uids.filter((u) => owned.has(u) && !busy.has(u)))].slice(0, MAX_TEAM);
}

/**
 * Переставить героев отряда: ячейка from ↔ ячейка to. Отряд хранится без пропусков,
 * поэтому перенос на свободную ячейку ставит героя последним.
 */
export function moveTeamSlot(save: SaveData, from: number, to: number) {
  const team = [...save.team];
  if (from < 0 || from >= team.length || from === to) return;
  if (to >= team.length) {
    const [u] = team.splice(from, 1);
    team.push(u!);
  } else {
    [team[from], team[to]] = [team[to]!, team[from]!];
  }
  setTeam(save, team);
}

/**
 * Поставить героя в ячейку отряда. Уже в отряде — обмен местами; ячейка занята — замена
 * (прежний герой уходит в запас); свободна — герой добавляется последним.
 */
export function placeInTeam(save: SaveData, uid: string, slot: number): true | 'busy' | 'missing' {
  if (!save.heroes.some((h) => h.uid === uid)) return 'missing';
  const at = save.team.indexOf(uid);
  if (at >= 0) {
    moveTeamSlot(save, at, slot);
    return true;
  }
  if (busyUids(save).has(uid)) return 'busy';
  const team = [...save.team];
  if (slot < team.length) team[slot] = uid;
  else if (team.length < MAX_TEAM) team.push(uid);
  else team[MAX_TEAM - 1] = uid;
  setTeam(save, team);
  return true;
}

export function xpProgress(h: OwnedHero): number {
  if (h.level >= capOf(h)) return 1;
  return Math.min(1, h.xp / heroXpToNext(h.level));
}
