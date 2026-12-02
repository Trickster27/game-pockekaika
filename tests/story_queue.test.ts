import { describe, expect, it } from 'vitest';
import { useGame } from '@/state/store';
import { missedChoice } from '@/state/story';
import { createNewSave } from '@/save/schema';

describe('сцены сюжета: очередь и пропущенный выбор', () => {
  it('вступление следующей главы не затирает развязку босса — встаёт следом', () => {
    useGame.setState({ story: null });
    const g = useGame.getState();
    g.playStory({ id: 'c1-outro' });
    let started = false;
    g.playStory({ id: 'c2-intro', then: () => (started = true) });
    expect(useGame.getState().story?.id).toBe('c1-outro');
    // Игрок закрыл развязку: дальше — вступление, потом бой.
    const cur = useGame.getState().story!;
    useGame.getState().playStory(null);
    cur.then?.();
    expect(useGame.getState().story?.id).toBe('c2-intro');
    const next = useGame.getState().story!;
    useGame.getState().playStory(null);
    next.then?.();
    expect(started).toBe(true);
  });

  it('босс главы побеждён, а выбор не сделан — сцена с выбором найдётся снова', () => {
    const s = createNewSave(1_800_000_000_000);
    for (let i = 1; i <= 10; i++) s.campaign.stars[`1-${i}`] = 3;
    useGame.setState({ save: s, story: null });
    expect(missedChoice()?.id).toBe('c1-outro');
    s.story.picks['c1-outro'] = 'free';
    expect(missedChoice()).toBeNull();
  });
});
