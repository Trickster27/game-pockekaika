import { currentTale } from '@/content/tales';
import { taleBegin, taleFinish, trackQuest } from '@/game';
import type { BattleResult } from '@/core/battle';
import { tr, useI18n } from '@/i18n';
import { useGame, type RewardLine } from './store';

/** Бой акта сказания. */
export function startTaleAct(act: number): boolean {
  const g = useGame.getState();
  let res: ReturnType<typeof taleBegin> = 'none';
  g.updateSave((s) => {
    res = taleBegin(s, act, Date.now(), Math.floor(Math.random() * 2 ** 31));
  });
  const r = res as ReturnType<typeof taleBegin>;
  if (typeof r === 'string') {
    g.showToast(tr(`tale.err.${r}`));
    return false;
  }
  const tale = currentTale(Date.now());
  const en = useI18n.getState().locale === 'en';
  const a = tale.acts[act]!;
  g.startBattle({
    title: en ? a.name.en : a.name.ru,
    subtitle: en ? tale.name.en : tale.name.ru,
    scene: tale.scene,
    setup: r,
    returnTo: 'events',
    ...(a.boss ? { mode: 'boss' as const } : {}),
    finish: (b: BattleResult) => {
      let got = 0;
      useGame.getState().updateSave((s) => {
        got = taleFinish(s, act, b, Date.now());
        if (b.winner === 'ally') trackQuest(s, 'campaign');
      });
      const lines: RewardLine[] = [];
      if (got) lines.push({ icon: 'star', label: tr('tale.tokens'), value: `+${got}` });
      return lines;
    },
  });
  return true;
}
