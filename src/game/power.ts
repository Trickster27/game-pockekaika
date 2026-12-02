import { baseStats, isStoryHero, power, statsAt } from '@/core/stats';
import { TIER_MULT } from '@/core/battle';
import { enemyDef, heroDef } from '@/content';
import type { StageDef } from '@/content/campaign';
import type { OwnedHero, SaveData } from '@/save/schema';
import { teamHeroes } from './battleSetup';
import { applyGear, gearBonus, heroItems } from './gear';
import { depthBonus, mergeBonus } from './depth';
import { researchValue } from './research';

/** Характеристики героя; если передан сейв — вместе со снаряжением. */
export function heroStats(h: OwnedHero, save?: SaveData) {
  const d = heroDef(h.heroId);
  const story = isStoryHero(d);
  const s = statsAt(
    baseStats(d.role, d.rarity, d.mod, story),
    h.level,
    h.stars,
    story ? 0 : h.awaken,
    h.bond ?? 0,
  );
  if (!save) return s;
  const g = applyGear(s, mergeBonus(gearBonus(heroItems(save, h.uid)), depthBonus(save, h)));
  // Ратные исследования Архива входят в силу (как и в бою — через heroSpec).
  if (!save.research) return g;
  const k = (id: 'atk' | 'hp' | 'def') => 1 + researchValue(save, id);
  return {
    ...g,
    atk: Math.round(g.atk * k('atk')),
    hp: Math.round(g.hp * k('hp')),
    def: Math.round(g.def * k('def')),
    critRate: g.critRate + researchValue(save, 'crit'),
  };
}

export function heroPower(h: OwnedHero, save?: SaveData): number {
  return power(heroStats(h, save));
}

export function teamPower(save: SaveData): number {
  return teamHeroes(save).reduce((a, h) => a + heroPower(h, save), 0);
}

/** Рекомендуемая сила: самая сильная волна этапа (боссы с множителем). */
export function stagePower(stage: StageDef): number {
  let best = 0;
  for (const w of stage.waves) {
    let sum = 0;
    for (const e of w) {
      const d = enemyDef(e.id);
      const t = TIER_MULT[e.tier ?? 'normal'];
      sum +=
        power(statsAt(baseStats(d.role, null, d.mod), e.level)) *
        (e.boss ? 2.2 : 1) *
        ((t.hp + t.atk + t.def) / 3);
    }
    best = Math.max(best, sum);
  }
  return Math.round(best * 1.1);
}
