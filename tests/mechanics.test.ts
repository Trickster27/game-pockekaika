import { describe, expect, it } from 'vitest';
import { HEROES, db } from '@/content';
import { Battle, chooseAction } from '@/core/battle';
import type { ContentDb, HeroDef, SkillDef } from '@/core/content';
import type { UnitSpec } from '@/core/battle';
import { SIGNATURE_FX } from '@/render/pixi/battle/signatures';

/** Тестовый герой с заданными навыками (база — любой атакующий). */
function rig(skills: SkillDef[]): ContentDb {
  const base = HEROES.find((h) => h.role === 'attacker' && h.rarity === 'rare')!;
  const hero: HeroDef = { ...base, id: 'tst', skills: skills.map((s) => s.id), passive: undefined };
  const map = new Map(skills.map((s) => [s.id, s]));
  return {
    hero: (id) => (id === 'tst' ? hero : db.hero(id)),
    enemy: (id) => db.enemy(id),
    skill: (id) => map.get(id) ?? db.skill(id),
  };
}
const basic: SkillDef = {
  id: 't_basic',
  name: 'a',
  desc: '',
  cooldown: 0,
  target: 'enemy',
  effects: [{ kind: 'damage', mult: 1 }],
};
const sk = (id: string, effects: SkillDef['effects'], target: SkillDef['target'] = 'enemy'): SkillDef => ({
  id,
  name: id,
  desc: '',
  cooldown: 0,
  target,
  effects,
});
const hero = (lv = 30): UnitSpec => ({ defId: 'tst', kind: 'hero', level: lv, stars: 3 });
const foe = (lv = 30): UnitSpec => ({ defId: 'wraith', kind: 'enemy', level: lv });

function battle(skills: SkillDef[], allies = [hero()], enemies = [foe(), foe()]) {
  return new Battle({ allies, waves: [enemies], seed: 7, factionBonus: false }, rig([basic, ...skills]));
}

describe('новые механики боя', () => {
  it('горение жжёт в начале хода и режет лечение вдвое', () => {
    const b = battle([sk('t_burn', [{ kind: 'status', status: 'burn', turns: 3 }])]);
    const a = b.allies[0]!;
    const e = b.enemies[0]!;
    a.stats = { ...a.stats, acc: 999 };
    b.act(a.uid, 1, e.uid);
    const burn = e.statuses.find((s) => s.id === 'burn');
    expect(burn?.value).toBe(Math.round(a.stats.atk * 0.45));
    e.tm = 999;
    const before = e.hp;
    b.nextActor();
    expect(e.hp).toBe(before - burn!.value);
  });

  it('метка: по цели бьют на 25% сильнее', () => {
    const hit = (marked: boolean) => {
      const b = battle([]);
      const e = b.enemies[0]!;
      if (marked) e.statuses.push({ id: 'mark', turns: 2, value: 0, source: 'x', fresh: false });
      const hp = e.hp;
      b.act(b.allies[0]!.uid, 0, e.uid);
      return hp - e.hp;
    };
    const plain = hit(false),
      marked = hit(true);
    expect(marked / plain).toBeGreaterThan(1.2);
    expect(marked / plain).toBeLessThan(1.3);
  });

  it('немота оставляет только базовую атаку — и ИИ это учитывает', () => {
    const b = battle([sk('t_big', [{ kind: 'damage', mult: 3 }])]);
    const a = b.allies[0]!;
    a.statuses.push({ id: 'silence', turns: 2, value: 0, source: 'x', fresh: false });
    expect(b.isReady(a, 1)).toBe(false);
    expect(chooseAction(b, a).skillIndex).toBe(0);
    expect(() => b.act(a.uid, 1, b.enemies[0]!.uid)).toThrow();
  });

  it('оберег не пропускает ослабления', () => {
    const b = battle([sk('t_stun', [{ kind: 'status', status: 'stun', turns: 1 }])]);
    const a = b.allies[0]!;
    a.stats = { ...a.stats, acc: 999 };
    const e = b.enemies[0]!;
    e.statuses.push({ id: 'ward', turns: 2, value: 0, source: 'x', fresh: false });
    b.act(a.uid, 1, e.uid);
    expect(e.statuses.some((s) => s.id === 'stun')).toBe(false);
  });

  it('казнь сильнее по раненым, вампиризм лечит бьющего', () => {
    const b = battle([sk('t_exec', [{ kind: 'damage', mult: 1, execute: 1, lifesteal: 0.5 }])]);
    const a = b.allies[0]!;
    a.hp = Math.round(a.stats.hp / 2);
    const e = b.enemies[0]!;
    e.stats = { ...e.stats, hp: 1_000_000 };
    e.hp = 300_000;
    const hp0 = e.hp,
      ahp = a.hp;
    b.act(a.uid, 1, e.uid);
    const dealt = hp0 - e.hp;
    expect(a.hp - ahp).toBe(Math.round(dealt * 0.5));
    // та же атака по здоровому — слабее
    const b2 = battle([sk('t_exec', [{ kind: 'damage', mult: 1, execute: 1 }])]);
    const e2 = b2.enemies[0]!;
    e2.stats = { ...e2.stats, hp: 1_000_000 };
    e2.hp = 1_000_000;
    b2.act(b2.allies[0]!.uid, 1, e2.uid);
    expect(dealt / (1_000_000 - e2.hp)).toBeGreaterThan(1.7);
  });

  it('воскрешение поднимает последнего павшего один раз', () => {
    const b = battle([sk('t_rez', [{ kind: 'revive', to: 'deadAlly', pct: 0.4 }], 'none')], [hero(), hero()]);
    const [a, f] = b.allies as [(typeof b.allies)[0], (typeof b.allies)[0]];
    f!.alive = false;
    f!.hp = 0;
    f!.diedAt = 5;
    expect(chooseAction(b, a!).skillIndex).toBe(1);
    b.act(a!.uid, 1);
    expect(f!.alive).toBe(true);
    expect(f!.hp).toBe(Math.round(f!.stats.hp * 0.4));
    f!.alive = false;
    a!.cooldowns[1] = 0;
    b.act(a!.uid, 1);
    expect(f!.alive).toBe(false);
  });

  it('снятие усилений убирает баффы и щит', () => {
    const b = battle([sk('t_disp', [{ kind: 'dispel' }])]);
    const e = b.enemies[0]!;
    e.statuses.push({ id: 'atkUp', turns: 2, value: 0, source: 'x', fresh: false });
    e.shield = 500;
    e.shieldTurns = 2;
    b.act(b.allies[0]!.uid, 1, e.uid);
    expect(e.statuses).toHaveLength(0);
    expect(e.shield).toBe(0);
  });

  it('у каждого легендарного и мифического — своя фирменная анимация, ни с кем не общая', () => {
    const top = HEROES.filter((h) => h.rarity === 'legendary' || h.rarity === 'mythic');
    const owner = new Map<string, string>();
    for (const h of top) {
      const sig = h.skills
        .map((id) => db.skill(id)!.fx ?? '')
        .filter((fx) => SIGNATURE_FX.has(fx) || fx === 'pillars');
      expect(sig.length, h.id).toBeGreaterThan(0);
      for (const fx of sig) {
        expect(owner.get(fx) ?? h.id, `${fx}: ${h.id} и ${owner.get(fx)}`).toBe(h.id);
        owner.set(fx, h.id);
      }
      expect(h.skills.map((id) => db.skill(id)!.fx)).not.toContain('meteor');
    }
  });
});
