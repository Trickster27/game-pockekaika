import { duoRank, duosOf, heroDef } from '@/content';
import type { Role } from '@/core/types';
import type { BattleSetup, UnitSpec } from '@/core/battle';
import type { StageEnemy } from '@/content/campaign';
import { CHAPTER_MECH, type MechId } from '@/content/mechanics';
import type { OwnedHero, SaveData } from '@/save/schema';
import { gearBonus, heroItems } from './gear';
import { depthBonus, mergeBonus } from './depth';
import { busyUids } from './busy';
import { activeRelics } from './relics';
import { researchValue } from './research';

/** Боец для движка: уровень, звёзды и бонусы надетого снаряжения. */
export function heroSpec(h: OwnedHero, save?: SaveData): UnitSpec {
  const spec: UnitSpec = {
    defId: h.heroId,
    kind: 'hero',
    level: h.level,
    stars: h.stars,
    awaken: h.awaken,
  };
  if (h.bond) spec.bond = h.bond;
  if (save) {
    const b = mergeBonus(gearBonus(heroItems(save, h.uid)), depthBonus(save, h));
    spec.bonus = b.flat;
    spec.bonusPct = b.pct;
    // Архив Хранителей: ратные исследования — всем героям.
    if (save.research) {
      const pct = {
        atk: researchValue(save, 'atk'),
        hp: researchValue(save, 'hp'),
        def: researchValue(save, 'def'),
      };
      spec.bonusPct = { ...spec.bonusPct };
      for (const [k, v] of Object.entries(pct) as ['atk' | 'hp' | 'def', number][])
        if (v) spec.bonusPct[k] = (spec.bonusPct[k] ?? 0) + v;
      const crit = researchValue(save, 'crit');
      if (crit) spec.bonus = { ...spec.bonus, critRate: (spec.bonus?.critRate ?? 0) + crit };
    }
  }
  if (h.skillLv?.some((x) => x > 1)) spec.skillLv = [...h.skillLv];
  if (h.skin) spec.skin = h.skin;
  if (save) {
    const duo: Record<string, number> = {};
    for (const d of duosOf(h.heroId)) if (save.duos?.[d.id]) duo[d.id] = duoRank(save.duos[d.id]!);
    if (Object.keys(duo).length) spec.duo = duo;
  }
  return spec;
}

export function teamHeroes(save: SaveData): OwnedHero[] {
  // Герои на тренировке в бой не идут.
  const busy = busyUids(save);
  return save.team
    .filter((uid) => !busy.has(uid))
    .map((uid) => save.heroes.find((h) => h.uid === uid))
    .filter((h): h is OwnedHero => !!h);
}

export function enemySpec(e: StageEnemy): UnitSpec {
  return {
    defId: e.id,
    kind: 'enemy',
    level: e.level,
    boss: e.boss,
    tier: e.tier,
    ...(e.ccImmune ? { ccImmune: true } : {}),
    ...(e.enrage ? { enrage: e.enrage } : {}),
    ...(e.thorns ? { thorns: e.thorns } : {}),
  };
}

export function makeSetup(
  allies: UnitSpec[],
  waves: StageEnemy[][],
  seed: number,
  mech?: MechId,
): BattleSetup {
  return { allies, waves: waves.map((w) => w.map(enemySpec)), seed, ...(mech ? { mech } : {}) };
}

/** Закон боя этапа кампании (по главе; тропы — по главе своего босса). */
export function stageMech(stage: { chapter: number; index?: number }): MechId | undefined {
  // Первые бои игры (обучение) — без закона главы.
  if (stage.chapter === 1 && (stage.index ?? 99) < 3) return undefined;
  return CHAPTER_MECH[stage.chapter];
}

// ———————————————————— аура лидера ————————————————————

/** Аура лидера: первый герой команды даёт бонус всем по своей роли; легендарный и мифический — ×1,5. */
export const LEADER_AURA: Record<Role, { stat: 'atk' | 'def' | 'spd' | 'hp'; pct: number }> = {
  attacker: { stat: 'atk', pct: 0.08 },
  defender: { stat: 'def', pct: 0.12 },
  support: { stat: 'spd', pct: 0.06 },
  healer: { stat: 'hp', pct: 0.08 },
};

export function leaderAura(
  save: SaveData,
): { heroId: string; stat: 'atk' | 'def' | 'spd' | 'hp'; pct: number } | null {
  const leader = teamHeroes(save)[0];
  if (!leader) return null;
  const d = heroDef(leader.heroId);
  const a = LEADER_AURA[d.role];
  const k = d.rarity === 'legendary' || d.rarity === 'mythic' ? 1.5 : 1;
  return { heroId: d.id, stat: a.stat, pct: Math.round(a.pct * k * 1000) / 1000 };
}

/** Боевые описания команды с аурой лидера. */
export function teamSpecs(save: SaveData): UnitSpec[] {
  const aura = leaderAura(save);
  const relics = save.relics ? activeRelics(save) : [];
  return teamHeroes(save).map((h, i) => {
    const s = heroSpec(h, save);
    if (aura) s.bonusPct = { ...s.bonusPct, [aura.stat]: (s.bonusPct?.[aura.stat] ?? 0) + aura.pct };
    // Осколки Зари несёт лидер — так они попадают во все бои отряда.
    if (i === 0 && relics.length) s.relics = relics;
    return s;
  });
}
