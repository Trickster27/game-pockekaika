import { DUOS, DUO_RANKS, activeDuos, duoRank, type DuoDef } from '@/content/duos';
import type { SaveData } from '@/save/schema';
import { teamHeroes } from './battleSetup';

/** Победы пары вместе и близость (1..5) с прогрессом до следующей. */
export function duoProgress(save: SaveData, id: string) {
  const wins = save.duos[id] ?? 0;
  const rank = duoRank(wins);
  const next = DUO_RANKS[rank] ?? null;
  const from = DUO_RANKS[rank - 1] ?? 0;
  return { wins, rank, next, into: next == null ? 1 : (wins - from) / (next - from) };
}

/** Связки, которые сейчас работают в отряде. */
export function teamDuos(save: SaveData): DuoDef[] {
  return activeDuos(teamHeroes(save).map((h) => h.heroId));
}

/** Есть ли у игрока второй герой пары. */
export function duoOwned(save: SaveData, d: DuoDef): [boolean, boolean] {
  const ids = new Set(save.heroes.map((h) => h.heroId));
  return [ids.has(d.heroes[0]), ids.has(d.heroes[1])];
}

/** Победа в бою: счётчик побед и рост близости пар отряда. */
export function countWin(save: SaveData) {
  save.stats.battlesWon += 1;
  for (const d of teamDuos(save)) save.duos[d.id] = (save.duos[d.id] ?? 0) + 1;
}

export { DUOS };
