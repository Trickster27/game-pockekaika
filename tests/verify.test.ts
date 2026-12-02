import { describe, expect, it } from 'vitest';
import { db } from '@/content';
import { Battle, chooseAction, replayBattle } from '@/core/battle';
import { bossSetup, pvpSetup, verifyBattle, warSetup, AUTO_SLACK } from '@/game';
import { createNewSave } from '@/save/schema';

const NOW = 1_800_000_000_000;
const strong = () => {
  const s = createNewSave(NOW);
  for (const h of s.heroes) {
    h.level = 40;
    h.stars = 5;
  }
  return s;
};

/** Сыграть бой «как игрок»: ручные ходы с выбором последней цели, враги — ИИ. */
function play(setup: ReturnType<typeof bossSetup>) {
  const b = new Battle(setup, db);
  for (;;) {
    const u = b.nextActor();
    if (!u) break;
    const a = chooseAction(b, u);
    if (u.side === 'ally') {
      // Игрок бьёт последнюю цель из доступных — не так, как ИИ.
      const sk = u.skills[a.skillIndex]!;
      const targets = sk.target === 'enemy' ? b.validTargets(u, sk) : [];
      b.act(u.uid, a.skillIndex, targets.length ? targets[targets.length - 1]!.uid : a.targetUid);
    } else b.act(u.uid, a.skillIndex, a.targetUid);
  }
  return b.result!;
}

describe('проверка боёв на сервере', () => {
  it('переигровка по ходам даёт тот же урон и исход', () => {
    const s = strong();
    const setup = bossSetup(s, 5, 100, 12345);
    const r = play(setup);
    const again = replayBattle(setup, db, r.actions!);
    expect(again.ok).toBe(true);
    expect(again.result.damage).toBe(r.damage);
    expect(again.result.winner).toBe(r.winner);
    const v = verifyBattle(bossSetup(s, 5, 100, 12345), {
      damage: r.damage!,
      won: false,
      actions: r.actions,
    });
    expect(v).toMatchObject({ ok: true, damage: r.damage });
  });

  it('завышенный урон срезается до настоящего', () => {
    const s = strong();
    const setup = warSetup(s, 'mist-1', 100, 777);
    const r = play(setup);
    const v = verifyBattle(warSetup(s, 'mist-1', 100, 777), {
      damage: r.damage! * 10,
      won: true,
      actions: r.actions,
    });
    expect(v.ok).toBe(true);
    expect(v.damage).toBe(r.damage);
    expect(v.won).toBe(r.winner === 'ally');
  });

  it('чужие или поддельные ходы — оценка по авто-бою', () => {
    const s = strong();
    const setup = pvpSetup(s, [{ defId: 'ardan', kind: 'hero', level: 60, stars: 6 }], 99);
    const v = verifyBattle(setup, { damage: 10_000_000, won: true, actions: [[3, 'zzz']] });
    expect(v.ok).toBe(false);
    const auto = new Battle(
      pvpSetup(s, [{ defId: 'ardan', kind: 'hero', level: 60, stars: 6 }], 99),
      db,
    ).run();
    expect(v.damage).toBeLessThanOrEqual(Math.round((auto.damage ?? 0) * AUTO_SLACK));
    expect(v.won).toBe(auto.winner === 'ally');
  });

  it('выход из боя на время засчитывается по ходам до выхода', () => {
    const s = strong();
    const b = new Battle(bossSetup(s, 50, 100, 5), db);
    for (let k = 0; k < 6; k++) {
      const u = b.nextActor()!;
      const a = chooseAction(b, u);
      b.act(u.uid, a.skillIndex, a.targetUid);
    }
    b.surrender();
    const v = verifyBattle(bossSetup(s, 50, 100, 5), {
      damage: b.damage,
      won: false,
      actions: b.allyActions,
      surrendered: true,
    });
    expect(v.ok).toBe(true);
    expect(v.damage).toBe(b.damage);
  });
});
