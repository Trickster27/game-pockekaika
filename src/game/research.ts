import {
  RESEARCH,
  RESEARCH_MAX,
  researchCost,
  researchDef,
  researchRushCost,
  type ResearchId,
} from '@/content/research';
import type { SaveData } from '@/save/schema';
import { campLevel } from './camp';

export interface ResearchState {
  levels: Partial<Record<ResearchId, number>>;
  /** Идущее исследование: что, до какого уровня и когда закончится. */
  active: { id: ResearchId; level: number; startAt: number; endAt: number } | null;
}
export function newResearchState(): ResearchState {
  return { levels: {}, active: null };
}

type WithResearch = { research?: ResearchState };

export function researchLevel(save: WithResearch, id: ResearchId): number {
  return Math.max(0, Math.min(RESEARCH_MAX, save.research?.levels[id] ?? 0));
}
/** Суммарная прибавка исследования (уровень × за уровень). */
export function researchValue(save: WithResearch, id: ResearchId): number {
  const d = researchDef(id);
  return d ? researchLevel(save, id) * d.per : 0;
}
/** Множитель: 1 + прибавка. */
export function researchMult(save: WithResearch, id: ResearchId): number {
  return 1 + researchValue(save, id);
}

export type ResearchError = 'busy' | 'max' | 'locked' | 'camp' | 'gold' | 'mat' | 'shards' | 'none';

/** Открыт ли узел: лагерь нужного уровня и предыдущий узел ветви изучен до 2-го уровня. */
export function researchOpen(save: SaveData, id: ResearchId): true | 'camp' | 'locked' {
  const d = researchDef(id)!;
  if (campLevel(save).level < d.camp) return 'camp';
  const branch = RESEARCH.filter((r) => r.branch === d.branch);
  const i = branch.indexOf(d);
  if (i > 0 && researchLevel(save, branch[i - 1]!.id) < 2) return 'locked';
  return true;
}

/** Завершить исследование, если время вышло. Возвращает id завершённого. */
export function settleResearch(save: SaveData, now: number): ResearchId | null {
  const a = save.research.active;
  if (!a || a.endAt > now) return null;
  save.research.levels[a.id] = Math.max(researchLevel(save, a.id), a.level);
  save.research.active = null;
  return a.id;
}

export function startResearch(save: SaveData, id: ResearchId, now: number): true | ResearchError {
  settleResearch(save, now);
  if (save.research.active) return 'busy';
  const d = researchDef(id);
  if (!d) return 'none';
  const lv = researchLevel(save, id);
  if (lv >= RESEARCH_MAX) return 'max';
  const open = researchOpen(save, id);
  if (open !== true) return open;
  const c = researchCost(d, lv + 1);
  if (save.currencies.gold < c.gold) return 'gold';
  if ((save.materials[d.mat] ?? 0) < c.mat) return 'mat';
  save.currencies.gold -= c.gold;
  save.materials[d.mat] -= c.mat;
  save.research.active = { id, level: lv + 1, startAt: now, endAt: now + c.hours * 3_600_000 };
  return true;
}

export function rushResearch(save: SaveData, now: number): true | ResearchError {
  const a = save.research.active;
  if (!a) return 'none';
  const cost = researchRushCost(a.endAt - now);
  if (save.currencies.shards < cost) return 'shards';
  save.currencies.shards -= cost;
  a.endAt = now;
  settleResearch(save, now);
  return true;
}

/** Готово ли исследование к завершению или можно начать новое (для точки). */
export function researchReady(save: SaveData, now: number): boolean {
  const a = save.research.active;
  if (a) return a.endAt <= now;
  return RESEARCH.some((r) => researchOpen(save, r.id) === true && researchLevel(save, r.id) < RESEARCH_MAX);
}
