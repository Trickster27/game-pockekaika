import { BRANCHES, CHAPTERS, PATH_THRESHOLD } from '@/content';
import {
  CONSTELLATIONS,
  RELICS,
  RELIC_MAX_LEVEL,
  RELIC_SLOTS,
  SLOT_CHAPTERS,
  relicDef,
  relicPower,
  relicUpgradeCost,
  type ActiveRelic,
  type Constellation,
  type Facet,
  type RelicDef,
} from '@/content/relics';
import type { SaveData } from '@/save/schema';
import { researchValue } from './research';

const cleared = (save: SaveData, id: string) => (save.campaign.stars[id] ?? 0) > 0;

/** Пройдено глав целиком. */
export function chaptersCleared(save: SaveData): number {
  return CHAPTERS.filter((c) => c.stages.every((s) => cleared(save, s.id))).length;
}

/** Открыт ли осколок (по условию добычи — так его получают и старые сейвы, без отдельной выдачи). */
export function relicOwned(save: SaveData, r: RelicDef): boolean {
  const s = r.source;
  if (s.kind === 'chapter') {
    const ch = CHAPTERS.find((c) => c.id === s.chapter);
    const boss = ch?.stages[ch.stages.length - 1];
    return !!boss && cleared(save, boss.id);
  }
  if (s.kind === 'branch') {
    const want = s.path === 'dawn' ? 'dawn' : 'ember';
    return BRANCHES.some((b) => b.path === want && b.stages.every((st) => cleared(save, st.id)));
  }
  return save.tower.floor >= s.floor;
}

export function ownedRelics(save: SaveData): RelicDef[] {
  return RELICS.filter((r) => relicOwned(save, r));
}

/** Сколько гнёзд реликвария открыто. */
export function relicSlotsOpen(save: SaveData): number {
  const n = chaptersCleared(save);
  return SLOT_CHAPTERS.filter((need) => n >= need).length;
}

export function relicLevel(save: SaveData, id: string): number {
  return Math.max(1, Math.min(RELIC_MAX_LEVEL, save.relics.levels[id] ?? 1));
}
export function relicFacet(save: SaveData, id: string): Facet {
  return save.relics.facet[id] ?? 'dawn';
}

/** Путь героя совпадает с гранью — резонанс. */
export function resonates(save: SaveData, facet: Facet): boolean {
  return facet === 'dawn' ? save.story.path >= PATH_THRESHOLD : save.story.path <= -PATH_THRESHOLD;
}

/** Созвездия в гнёздах: сколько осколков каждого. */
export function socketedConstellations(save: SaveData): Partial<Record<Constellation, number>> {
  const out: Partial<Record<Constellation, number>> = {};
  for (const id of save.relics.slots) {
    const d = id ? relicDef(id) : undefined;
    if (d) out[d.constellation] = (out[d.constellation] ?? 0) + 1;
  }
  return out;
}

/** Что уходит в бой: грани осколков в открытых гнёздах и бонусы созвездий. */
export function activeRelics(save: SaveData): ActiveRelic[] {
  const open = relicSlotsOpen(save);
  const cons = socketedConstellations(save);
  const out: ActiveRelic[] = [];
  save.relics.slots.slice(0, open).forEach((id) => {
    const d = id ? relicDef(id) : undefined;
    if (!d || !relicOwned(save, d)) return;
    const facet = relicFacet(save, d.id);
    const full = (cons[d.constellation] ?? 0) >= 3;
    out.push({
      id: d.id,
      effect: d[facet],
      power: relicPower(relicLevel(save, d.id), resonates(save, facet), full),
    });
  });
  const boss = researchValue(save, 'bossDmg');
  if (boss > 0) out.push({ id: 'research:bossDmg', effect: { kind: 'bossDmg', v: boss }, power: 1 });
  for (const [c, n] of Object.entries(cons) as [Constellation, number][]) {
    if (n < 2) continue;
    const k = CONSTELLATIONS[c];
    out.push({ id: `const:${c}`, effect: { kind: 'stat', stat: k.stat, v: k.v }, power: n >= 3 ? 2 : 1 });
  }
  return out;
}

export type RelicError = 'locked' | 'slot' | 'max' | 'gold' | 'starDust' | 'awakenSigil';

/** Вставить осколок в гнездо (null — вынуть). Осколок может стоять только в одном гнезде. */
export function socketRelic(save: SaveData, slot: number, id: string | null): true | RelicError {
  if (slot < 0 || slot >= RELIC_SLOTS || slot >= relicSlotsOpen(save)) return 'slot';
  if (id) {
    const d = relicDef(id);
    if (!d || !relicOwned(save, d)) return 'locked';
    save.relics.slots = save.relics.slots.map((x) => (x === id ? null : x));
  }
  while (save.relics.slots.length < RELIC_SLOTS) save.relics.slots.push(null);
  save.relics.slots[slot] = id;
  return true;
}

export function setRelicFacet(save: SaveData, id: string, facet: Facet): true | RelicError {
  const d = relicDef(id);
  if (!d || !relicOwned(save, d)) return 'locked';
  save.relics.facet[id] = facet;
  return true;
}

/** Цена сияния со скидкой исследования «Огранка». */
export function relicCost(save: SaveData, level: number) {
  const c = relicUpgradeCost(level);
  const k = 1 - researchValue(save, 'relicCost');
  return { gold: Math.round(c.gold * k), starDust: Math.round(c.starDust * k), awakenSigil: c.awakenSigil };
}

/** Сияние осколка: золото, звёздная пыль, на высоких ступенях — печати пробуждения. */
export function upgradeRelic(save: SaveData, id: string): true | RelicError {
  const d = relicDef(id);
  if (!d || !relicOwned(save, d)) return 'locked';
  const lv = relicLevel(save, id);
  if (lv >= RELIC_MAX_LEVEL) return 'max';
  const c = relicCost(save, lv);
  if (save.currencies.gold < c.gold) return 'gold';
  if (save.materials.starDust < c.starDust) return 'starDust';
  if (save.materials.awakenSigil < c.awakenSigil) return 'awakenSigil';
  save.currencies.gold -= c.gold;
  save.materials.starDust -= c.starDust;
  save.materials.awakenSigil -= c.awakenSigil;
  save.relics.levels[id] = lv + 1;
  return true;
}

/** Есть ли пустое открытое гнездо и свободный осколок (для подсказки-точки). */
export function relicsReady(save: SaveData): boolean {
  const open = relicSlotsOpen(save);
  const free = ownedRelics(save).filter((r) => !save.relics.slots.includes(r.id));
  return free.length > 0 && save.relics.slots.slice(0, open).some((x) => !x);
}
