import { db } from '@/content';
import { REGION_MECH } from '@/content/mechanics';
import { zoneDef } from '@/content/territory';
import { replayBattle, simulate, type BattleResult, type BattleSetup, type UnitSpec } from '@/core/battle';
import type { SaveData } from '@/save/schema';
import { makeSetup, teamSpecs } from './battleSetup';
import { CLAN, bossElement, bossHp, bossSpec } from './clan';
import { garrisonWaves } from './war';

/**
 * Бои, итог которых засчитывает сервер: Страж Разлома, война за зоны, PvP-арена.
 * Сборщики setup — одни и те же на телефоне и на сервере (Edge Function verify-battle),
 * поэтому бой можно переиграть по записанным ходам и сверить урон и победу.
 */
export function bossSetup(save: SaveData, level: number, day: number, seed: number): BattleSetup {
  return {
    allies: teamSpecs(save),
    waves: [[bossSpec(level, bossElement(day), bossHp(level))]],
    seed,
    bossTurns: CLAN.bossTurns,
  };
}

export function warSetup(save: SaveData, zone: string, day: number, seed: number): BattleSetup {
  const z = zoneDef(zone)!;
  return makeSetup(teamSpecs(save), garrisonWaves(zone, day), seed, REGION_MECH[z.region]);
}

export function pvpSetup(
  save: SaveData,
  defender: (Omit<UnitSpec, 'kind'> & { kind?: UnitSpec['kind'] })[],
  seed: number,
): BattleSetup {
  return {
    allies: teamSpecs(save),
    waves: [defender.map((u) => ({ ...u, kind: 'hero' as const }))],
    seed,
  };
}

export interface Verdict {
  /** Ходы подошли к этому бою (иначе — оценка по авто-бою). */
  ok: boolean;
  reason?: string;
  damage: number;
  won: boolean;
}

/** Сколько урона можно засчитать, если ходы не сошлись: авто-бой × 1,3 (сильная ручная игра). */
export const AUTO_SLACK = 1.3;
/** Расхождение заявленного урона с переигранным, которое прощаем (округления на разных устройствах). */
export const DAMAGE_TOLERANCE = 0.03;

/**
 * Проверка боя: переиграть по ходам. Заявленный урон засчитывается, если он не больше переигранного
 * (с допуском); иначе — переигранный. Если ходы не подходят — оценка по авто-бою.
 */
export function verifyBattle(
  setup: BattleSetup,
  claim: { damage: number; won: boolean; actions?: [number, string | null][]; surrendered?: boolean },
): Verdict {
  const r = replayBattle(setup, db, claim.actions ?? [], !!claim.surrendered);
  if (r.ok) {
    const real = r.result.damage ?? 0;
    const damage =
      claim.damage <= real * (1 + DAMAGE_TOLERANCE)
        ? Math.min(claim.damage, Math.round(real * (1 + DAMAGE_TOLERANCE)))
        : real;
    return { ok: true, damage: Math.max(0, damage), won: r.result.winner === 'ally' };
  }
  const auto: BattleResult = simulate(setup, db).result;
  const cap = Math.round((auto.damage ?? 0) * AUTO_SLACK);
  return {
    ok: false,
    reason: r.reason,
    damage: Math.max(0, Math.min(claim.damage, cap)),
    won: claim.won && auto.winner === 'ally',
  };
}
