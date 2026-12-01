import { describe, expect, it } from 'vitest';
import { branchDef } from '@/content';
import { applyStageResult, isBranchOpen, isStageUnlocked, pathBonus } from '@/game';
import { createNewSave } from '@/save/schema';
import type { BattleResult } from '@/core/battle';

const NOW = 1_800_000_000_000;
const win = { winner: 'ally', stars: 3 } as BattleResult;

describe('боковые тропы кампании', () => {
  it('тропа открыта только выбранным флагом и после победы над боссом главы', () => {
    const s = createNewSave(NOW);
    const b = branchDef('b2d')!;
    expect(isBranchOpen(s, b)).toBe(false);
    s.story.flags.push('c2.save');
    expect(isBranchOpen(s, b)).toBe(false);
    s.campaign.stars['2-10'] = 1;
    expect(isBranchOpen(s, b)).toBe(true);
    expect(isStageUnlocked(s, 'b2d-1')).toBe(true);
    expect(isStageUnlocked(s, 'b2d-2')).toBe(false);
    // Вторая тропа главы закрыта.
    expect(isStageUnlocked(s, 'b2e-1')).toBe(false);
  });

  it('последний этап тропы Зари приводит героя — один раз', () => {
    const s = createNewSave(NOW);
    s.story.flags.push('c2.save');
    s.campaign.stars['2-10'] = 1;
    applyStageResult(s, 'b2d-1', win);
    applyStageResult(s, 'b2d-2', win);
    expect(isStageUnlocked(s, 'b2d-3')).toBe(true);
    const r = applyStageResult(s, 'b2d-3', win);
    expect(r.branch?.heroUid).toBeTruthy();
    expect(s.heroes.filter((h) => h.heroId === 'irma')).toHaveLength(1);
    const again = applyStageResult(s, 'b2d-3', win);
    expect(again.branch).toBeUndefined();
    expect(s.heroes.filter((h) => h.heroId === 'irma')).toHaveLength(1);
  });

  it('тропа Пепла даёт ресурсы, а не героя', () => {
    const s = createNewSave(NOW);
    s.story.flags.push('c2.shard');
    s.campaign.stars['2-10'] = 1;
    s.campaign.stars['b2e-1'] = 3;
    s.campaign.stars['b2e-2'] = 3;
    const gold = s.materials.goldScroll;
    const r = applyStageResult(s, 'b2e-3', win);
    expect(r.branch?.heroUid).toBeUndefined();
    expect(s.materials.goldScroll).toBe(gold + 1);
  });

  it('Путь даёт бонус к наградам кампании', () => {
    const s = createNewSave(NOW);
    expect(pathBonus(s).kind).toBeNull();
    s.story.path = 5;
    expect(pathBonus(s)).toMatchObject({ kind: 'dawn', heroXp: 0.1 });
    s.story.path = -4;
    expect(pathBonus(s)).toMatchObject({ kind: 'ember', gold: 0.1 });
  });
});
