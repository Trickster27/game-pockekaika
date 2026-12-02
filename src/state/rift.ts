import { echoDef } from '@/content/rift';
import { enterRiftNode, finishRiftBattle, riftBattleSetup, riftNode, trackQuest } from '@/game';
import type { BattleResult } from '@/core/battle';
import { formatNumber, tr, useI18n } from '@/i18n';
import { useGame, type RewardLine } from './store';
import { rewardLines } from './clan';

/** Шагнуть в узел Разлома: бой запускается здесь, остальные узлы обрабатывает экран. */
export function goRiftNode(nodeId: string): boolean {
  const g = useGame.getState();
  let res: ReturnType<typeof enterRiftNode> = 'none';
  g.updateSave((s) => {
    res = enterRiftNode(s, nodeId, Date.now());
  });
  const r = res as ReturnType<typeof enterRiftNode>;
  if (r === true) return true;
  if (r !== 'battle') {
    g.showToast(tr(`rift.err.${r}`));
    return false;
  }
  const now = Date.now();
  const node = riftNode(now, nodeId)!;
  const setup = riftBattleSetup(g.save!, nodeId, now, Math.floor(Math.random() * 2 ** 31));
  if (!setup) return false;
  g.startBattle({
    title: tr(`rift.kind.${node.kind}`),
    subtitle: tr('rift.layerN', { n: node.layer + 1 }),
    scene: 'rift',
    setup,
    returnTo: 'rift',
    ...(node.kind === 'guardian' || node.kind === 'heart' ? { mode: 'boss' as const } : {}),
    finish: (b: BattleResult) => {
      let out: ReturnType<typeof finishRiftBattle> | null = null;
      useGame.getState().updateSave((s) => {
        out = finishRiftBattle(s, nodeId, b, Date.now());
        if (b.winner === 'ally') trackQuest(s, 'dungeon');
      });
      const o = out as ReturnType<typeof finishRiftBattle> | null;
      const lines: RewardLine[] = [];
      if (!o) return lines;
      if (o.coins) lines.push({ icon: 'star', label: tr('rift.coins'), value: `+${formatNumber(o.coins)}` });
      if (o.over === 'lost') lines.push({ icon: 'star', label: tr('rift.lost'), value: '' });
      if (o.over === 'won') lines.push({ icon: 'level', label: tr('rift.won'), value: '✦' });
      for (const m of o.milestones) lines.push(...rewardLines(m));
      if (o.first) {
        lines.push({ icon: 'level', label: tr('rift.firstClear'), value: '✦' });
        lines.push(...rewardLines(o.first));
      }
      if (o.unlocked && o.first)
        lines.push({ icon: 'level', label: tr('rift.unlocked', { n: o.unlocked }), value: '🔓' });
      return lines;
    },
  });
  return true;
}

export function echoName(id: string): string {
  const e = echoDef(id);
  if (!e) return id;
  return useI18n.getState().locale === 'en' ? e.name.en : e.name.ru;
}
