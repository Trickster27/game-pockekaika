import { describe, expect, it } from 'vitest';
import { FEATURES, featureOpen, markFeatureSeen, newFeature, screenOpen, visibleQuests } from '@/game';
import { useGame } from '@/state/store';
import { createNewSave, SAVE_VERSION } from '@/save/schema';
import { migrate } from '@/save/migrations';

const NOW = 1_800_000_000_000;

describe('постепенное открытие разделов', () => {
  it('разделы открываются по уровню, Реликварий — после босса 1-й главы', () => {
    const s = createNewSave(NOW);
    expect(featureOpen(s, 'tower')).toBe(false);
    expect(screenOpen(s, 'campaign')).toBe(true);
    s.player.level = 8;
    expect(featureOpen(s, 'tower')).toBe(true);
    expect(featureOpen(s, 'relics')).toBe(false);
    s.campaign.stars['1-10'] = 1;
    expect(featureOpen(s, 'relics')).toBe(true);
    const levels = FEATURES.filter((f) => f.id !== 'relics').map((f) => f.level);
    expect([...levels].sort((a, b) => a - b)).toEqual(levels);
  });

  it('карточка «Открыто новое» — по одной, один раз', () => {
    const s = createNewSave(NOW);
    expect(newFeature(s)).toBeNull();
    s.player.level = 5;
    expect(newFeature(s)?.id).toBe('training');
    markFeatureSeen(s, 'training');
    expect(newFeature(s)?.id).toBe('dungeons');
    markFeatureSeen(s, 'dungeons');
    expect(newFeature(s)).toBeNull();
  });

  it('закрытый экран не открывается; задания закрытых разделов скрыты', () => {
    const s = createNewSave(NOW);
    useGame.setState({ save: s, screen: 'camp' });
    useGame.getState().go('rift');
    expect(useGame.getState().screen).toBe('camp');
    useGame.getState().go('campaign');
    expect(useGame.getState().screen).toBe('campaign');
    expect(visibleQuests(s).some((q) => q.event === 'arena')).toBe(false);
    s.player.level = 10;
    expect(visibleQuests(s).some((q) => q.event === 'arena')).toBe(true);
  });

  it('сейв v26: у давних игроков открытое уже показано', () => {
    const old = createNewSave(NOW) as unknown as Record<string, unknown>;
    old.version = 25;
    (old.player as { level: number }).level = 15;
    delete old.seenFeatures;
    const m = migrate(old) as { version: number; seenFeatures: string[] };
    expect(m.version).toBe(SAVE_VERSION);
    expect(m.seenFeatures).toContain('clan');
    expect(m.seenFeatures).not.toContain('rift');
  });
});
