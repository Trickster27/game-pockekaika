import { describe, expect, it } from 'vitest';
import ru from '../src/i18n/ru.json';
import en from '../src/i18n/en.json';
import { SKINS } from '@/content';
import {
  ACHIEVEMENTS,
  ACH_TOTAL_STEPS,
  PASS_BONUS_MAX,
  PASS_BONUS_XP,
  PASS_DAYS,
  PASS_LEVELS,
  PASS_MAX_XP,
  PASS_MISSIONS,
  PASS_MISSIONS_PER_WEEK,
  PASS_REWARDS,
  PASS_SKIN,
  TROPHY_MILESTONES,
  addPassXp,
  achievementsClaimable,
  buyPremium,
  claimAllAchievements,
  claimPass,
  claimPassBonus,
  claimTrophy,
  passBonusReady,
  passLevel,
  passMissionState,
  passMissions,
  passWeek,
  setHeroSkin,
  trackQuest,
  trophies,
} from '@/game';
import { createNewSave, SAVE_VERSION } from '@/save/schema';
import { migrate } from '@/save/migrations';
import { normalizeSave } from '@/save';

const DAY = 86_400_000;
const T0 = 700 * PASS_DAYS * DAY + 3_600_000;

describe('сезонный пропуск: 50 уровней', () => {
  it('каждый 10-й уровень — ключевой, облик сезона на 50-м в премиуме', () => {
    expect(PASS_REWARDS).toHaveLength(PASS_LEVELS);
    expect(PASS_REWARDS.filter((p) => p.big)).toHaveLength(5);
    expect(PASS_REWARDS[49]!.skin).toBe(PASS_SKIN);
    expect(SKINS.find((s) => s.id === PASS_SKIN)?.reward).toBe('pass');
  });

  it('недельные задания: 6 разных, одинаковы внутри недели и меняются со следующей', () => {
    const a = passMissions(T0);
    expect(a).toHaveLength(PASS_MISSIONS_PER_WEEK);
    expect(new Set(a.map((m) => m.id)).size).toBe(PASS_MISSIONS_PER_WEEK);
    expect(passMissions(T0 + 2 * DAY).map((m) => m.id)).toEqual(a.map((m) => m.id));
    const weeks = [0, 1, 2, 3].map((w) =>
      passMissions(T0 + w * 7 * DAY)
        .map((m) => m.id)
        .join(),
    );
    expect(new Set(weeks).size).toBeGreaterThan(1);
    expect(passWeek(T0 + 8 * DAY).week).toBe(1);
  });

  it('за выполненное задание сразу начисляется опыт, один раз; новая неделя сбрасывает прогресс', () => {
    const s = createNewSave(T0);
    const m = passMissions(T0)[0]!;
    trackQuest(s, m.event, m.goal - 1, T0);
    const before = s.pass.xp;
    trackQuest(s, m.event, 1, T0);
    expect(s.pass.xp - before).toBeGreaterThanOrEqual(m.xp);
    const st = passMissionState(s, T0).find((x) => x.def.id === m.id)!;
    expect(st.done).toBe(true);
    const xp = s.pass.xp;
    trackQuest(s, m.event, 50, T0);
    expect(s.pass.xp - xp).toBeLessThan(m.xp + 200); // только опыт других заданий/событий
    const next = T0 + 7 * DAY;
    expect(passMissionState(s, next).every((x) => !x.done && x.value === 0)).toBe(true);
  });

  it('все задания в пуле — существующие события, опыта за сезон хватает впритык на 50 уровней', () => {
    for (const m of PASS_MISSIONS) expect(m.goal).toBeGreaterThan(0);
    // Ежедневный максимум: 110 очков заданий + 20 за вход; плюс 4 недели заданий.
    const weekly = [0, 1, 2, 3].reduce(
      (a, w) => a + passMissions(T0 + w * 7 * DAY).reduce((b, m) => b + m.xp, 0),
      0,
    );
    const total = PASS_DAYS * 130 + weekly;
    expect(total).toBeGreaterThanOrEqual(PASS_MAX_XP);
    expect(total).toBeLessThan(PASS_MAX_XP * 1.25);
  });

  it('облик сезона открывается всем героям; бонусные сундуки после 50-го уровня', () => {
    const s = createNewSave(T0);
    s.currencies.shards = 5000;
    addPassXp(s, PASS_MAX_XP, T0);
    expect(passLevel(s, T0).level).toBe(PASS_LEVELS);
    const h = s.heroes[0]!;
    expect(setHeroSkin(s, h.uid, PASS_SKIN)).toBe('locked');
    expect(claimPass(s, 50, 'premium', T0)).toBe('premium');
    expect(buyPremium(s, T0)).toBe(true);
    expect(typeof claimPass(s, 50, 'premium', T0)).toBe('object');
    expect(setHeroSkin(s, h.uid, PASS_SKIN)).toBe(true);
    expect(passBonusReady(s, T0)).toBe(0);
    addPassXp(s, PASS_BONUS_XP * 2 + 50, T0);
    expect(passBonusReady(s, T0)).toBe(2);
    expect(claimPassBonus(s, T0)).toBeTruthy();
    expect(claimPassBonus(s, T0)).toBeTruthy();
    expect(claimPassBonus(s, T0)).toBeNull();
    addPassXp(s, 1e9, T0);
    expect(passBonusReady(s, T0)).toBe(PASS_BONUS_MAX - 2);
  });
});

describe('достижения и трофеи', () => {
  it('много достижений, у каждого есть название и описание на двух языках', () => {
    expect(ACHIEVEMENTS.length).toBeGreaterThanOrEqual(30);
    expect(new Set(ACHIEVEMENTS.map((a) => a.id)).size).toBe(ACHIEVEMENTS.length);
    for (const a of ACHIEVEMENTS) {
      for (let i = 1; i < a.steps.length; i++) expect(a.steps[i]!).toBeGreaterThan(a.steps[i - 1]!);
      for (const d of [ru, en] as unknown as { events: Record<string, Record<string, string>> }[]) {
        expect(d.events.ach![a.id], a.id).toBeTruthy();
        expect(d.events.achDesc![a.id], a.id).toBeTruthy();
      }
    }
    expect(TROPHY_MILESTONES[TROPHY_MILESTONES.length - 1]!.at).toBeLessThanOrEqual(ACH_TOTAL_STEPS);
  });

  it('«Забрать всё» берёт ступени по порядку; трофеи считаются, рубеж открывает облик', () => {
    const s = createNewSave(T0);
    s.stats.battlesWon = 5000;
    s.summon.total = 1000;
    s.tower.floor = 150;
    expect(achievementsClaimable(s)).toBe(3);
    const n = claimAllAchievements(s, T0);
    expect(n).toBe(5 + 5 + 6);
    expect(trophies(s)).toBe(16);
    expect(claimTrophy(s, 0, T0)).toBeTruthy();
    expect(claimTrophy(s, 0, T0)).toBeNull();
    expect(claimTrophy(s, 2, T0)).toBeNull(); // нужно 45
    expect(trophies(s)).toBe(16);
  });
});

describe('сейв v20', () => {
  it('миграция добавляет недельные задания пропуска, нормализация их сохраняет', () => {
    const old = createNewSave(T0) as unknown as Record<string, unknown>;
    old.version = 19;
    old.pass = { season: 3, xp: 250, premium: true, free: [1], prem: [] };
    const m = migrate(old);
    expect(m.version).toBe(SAVE_VERSION);
    expect(m.pass).toMatchObject({ season: 3, xp: 250, premium: true, week: '', wdone: [], bonus: 0 });
    const n = normalizeSave({ ...m, pass: { ...(m.pass as object), wprog: { raid: 2, bad: 'x' } } });
    expect(n.pass.wprog).toEqual({ raid: 2 });
  });
});

describe('обнуление прогресса', () => {
  it('письмо-извинение с подарком приходит один раз на обнуление', async () => {
    const { resetMail, RESET_GIFT, claimMail } = await import('@/game');
    const s = createNewSave(T0);
    resetMail(s, '2026-12', T0);
    resetMail(s, '2026-12', T0);
    const m = s.mail.items.filter((x) => x.title === 'mail.reset.title');
    expect(m).toHaveLength(1);
    const shards = s.currencies.shards;
    expect(claimMail(s, m[0]!.id, T0)).toEqual(RESET_GIFT);
    expect(s.currencies.shards - shards).toBe(RESET_GIFT.shards);
  });
});
