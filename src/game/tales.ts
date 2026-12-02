import {
  TALE_FIRST,
  TALE_REPLAY,
  TALE_REPLAY_ENERGY,
  TALE_SHOP,
  currentTale,
  taleWaves,
  taleWeek,
  type TaleDef,
} from '@/content/tales';
import { riftTeamRank } from '@/content/rift';
import type { BattleResult, BattleSetup } from '@/core/battle';
import type { SaveData } from '@/save/schema';
import { makeSetup, teamHeroes, teamSpecs } from './battleSetup';
import { grantReward } from './shop';
import { unlockRewardSkin } from './skins';
import { regenEnergy } from './energy';
import { energyRegenMs } from './camp';

export interface TaleState {
  week: number;
  cleared: number[];
  tokens: number;
  bought: Record<string, number>;
}
export function newTaleState(): TaleState {
  return { week: -1, cleared: [], tokens: 0, bought: {} };
}

/** Новая неделя — новое сказание: прогресс и знаки сбрасываются (облик остаётся навсегда). */
export function taleRoll(save: SaveData, now: number): TaleState {
  const { week } = taleWeek(now);
  if (save.tale.week !== week) save.tale = { week, cleared: [], tokens: 0, bought: {} };
  return save.tale;
}

/** Открыт ли акт: наступил его день и пройден предыдущий. */
export function taleActOpen(save: SaveData, act: number, now: number): 'open' | 'day' | 'prev' {
  const st = taleRoll(save, now);
  if (act > taleWeek(now).day) return 'day';
  if (act > 0 && !st.cleared.includes(act - 1)) return 'prev';
  return 'open';
}

export type TaleError = 'day' | 'prev' | 'energy' | 'noTeam' | 'tokens' | 'limit' | 'none';

/** Бой акта: первый раз бесплатно, повтор — за энергию. */
export function taleBegin(save: SaveData, act: number, now: number, seed: number): BattleSetup | TaleError {
  const st = taleRoll(save, now);
  const tale = currentTale(now);
  if (!tale.acts[act]) return 'none';
  const open = taleActOpen(save, act, now);
  if (open !== 'open') return open;
  const team = teamHeroes(save);
  if (!team.length) return 'noTeam';
  if (st.cleared.includes(act)) {
    regenEnergy(save.currencies, now, energyRegenMs(save));
    if (save.currencies.energy < TALE_REPLAY_ENERGY) return 'energy';
    save.currencies.energy -= TALE_REPLAY_ENERGY;
  }
  const lvl = Math.round(riftTeamRank(team));
  return makeSetup(teamSpecs(save), taleWaves(tale, act, lvl), seed, tale.law);
}

/** Итог акта: знаки (первое прохождение — много, повтор — немного). */
export function taleFinish(save: SaveData, act: number, result: BattleResult, now: number): number {
  const st = taleRoll(save, now);
  if (result.winner !== 'ally') return 0;
  const first = !st.cleared.includes(act);
  const got = first ? (TALE_FIRST[act] ?? 50) : TALE_REPLAY;
  if (first) st.cleared.push(act);
  st.tokens += got;
  return got;
}

export function taleBuy(save: SaveData, id: string, now: number): true | TaleError {
  const st = taleRoll(save, now);
  const it = TALE_SHOP.find((x) => x.id === id);
  if (!it) return 'none';
  const tale = currentTale(now);
  const n = st.bought[id] ?? 0;
  const skinOwned = it.reward.skin && save.skins.includes(`*:${tale.skin}`);
  if (n >= it.limit || skinOwned) return 'limit';
  if (st.tokens < it.price) return 'tokens';
  st.tokens -= it.price;
  st.bought[id] = n + 1;
  if (it.reward.skin) unlockRewardSkin(save, tale.skin);
  else grantReward(save, it.reward, now);
  return true;
}

/** Есть ли что сделать в сказании (точка): открытый непройденный акт. */
export function taleReady(save: SaveData, now: number): boolean {
  const tale: TaleDef = currentTale(now);
  return tale.acts.some(
    (_, i) => taleActOpen(save, i, now) === 'open' && !taleRoll(save, now).cleared.includes(i),
  );
}
