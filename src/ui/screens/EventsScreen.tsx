import { useState } from 'react';
import {
  ACH_CATS,
  ACH_TOTAL_STEPS,
  PASS_BONUS_MAX,
  PASS_BONUS_REWARD,
  PASS_BONUS_XP,
  PASS_LEVELS,
  PASS_PREMIUM_SHARDS,
  PASS_REWARDS,
  PASS_XP_PER_LEVEL,
  achievementState,
  achievementsClaimable,
  buyPremium,
  claimAchievement,
  claimAllAchievements,
  claimEventMilestone,
  claimPass,
  claimPassBonus,
  claimTrophy,
  currentSeason,
  eventState,
  passBonusReady,
  passClaimable,
  passLevel,
  passMissionState,
  passWeek,
  trophies,
  trophyState,
  type AchievementCat,
  type ShopReward,
} from '@/game';
import { skinCss } from '@/content/skins';
import { unitStillUrl } from '@/assets/art';
import { formatCompact, formatNumber, useT } from '@/i18n';
import { useGame } from '@/state/store';
import { platform } from '@/state/services';
import { formatDuration, useNow } from '../hooks';
import { RewardChips as Reward } from '../components/RewardChips';
import { TaleTab } from '../components/TaleTab';
import './screens.css';
import './codex.css';
import './events.css';

type Tab = 'tale' | 'event' | 'pass' | 'achievements';

export default function EventsScreen() {
  const t = useT();
  const [tab, setTab] = useState<Tab>('tale');
  return (
    <>
      <h2 className="screen-title">{t('events.title')}</h2>
      <div className="cx-tabs ev-tabs" role="tablist">
        {(['tale', 'event', 'pass', 'achievements'] as Tab[]).map((x) => (
          <button key={x} type="button" role="tab" aria-selected={tab === x} onClick={() => setTab(x)}>
            {t(`events.tab.${x}`)}
          </button>
        ))}
      </div>
      {tab === 'tale' && <TaleTab />}
      {tab === 'event' && <EventTab />}
      {tab === 'pass' && <PassTab />}
      {tab === 'achievements' && <AchTab />}
    </>
  );
}

function useClaim() {
  const t = useT();
  const showToast = useGame((s) => s.showToast);
  return (ok: boolean) => {
    if (ok) {
      showToast(t('events.claimed'));
      platform().audio.play('reward');
      platform().haptics.notify('success');
    }
  };
}

function EventTab() {
  const t = useT();
  const save = useGame((s) => s.save)!;
  const updateSave = useGame((s) => s.updateSave);
  const done = useClaim();
  const now = useNow(30_000);
  const ev = eventState(save, now);
  const max = ev.def.milestones[ev.def.milestones.length - 1]!.points;
  return (
    <>
      <section className={`card ev-hero k-${ev.def.kind}`}>
        <b>{t(`events.kind.${ev.def.kind}.name`)}</b>
        <p>{t(`events.kind.${ev.def.kind}.desc`)}</p>
        <small>{t('events.ends', { time: formatDuration(ev.endsAt - now) })}</small>
        <div className="pbar ev-bar">
          <i style={{ width: `${Math.min(100, (ev.points / max) * 100)}%` }} />
        </div>
        <span className="ev-pts">{t('events.points', { n: ev.points })}</span>
      </section>
      <div className="ev-steps">
        {ev.def.milestones.map((m, i) => {
          const claimed = ev.claimed.includes(i);
          const ready = ev.points >= m.points && !claimed;
          return (
            <div key={i} className={`ev-step${ready ? ' is-ready' : ''}${claimed ? ' is-done' : ''}`}>
              <b>{m.points}</b>
              <Reward r={m.reward} />
              <button
                type="button"
                className="btn btn--gold"
                disabled={!ready}
                onClick={() => {
                  let r: ShopReward | null = null;
                  updateSave((s) => {
                    r = claimEventMilestone(s, i);
                  });
                  done(!!r);
                }}
              >
                {claimed ? '✓' : ready ? t('clan.claim') : '🔒'}
              </button>
            </div>
          );
        })}
      </div>
    </>
  );
}

function PassTab() {
  const t = useT();
  const save = useGame((s) => s.save)!;
  const updateSave = useGame((s) => s.updateSave);
  const showToast = useGame((s) => s.showToast);
  const done = useClaim();
  const now = useNow(60_000);
  const { level, into } = passLevel(save, now);
  const season = currentSeason(now);
  const week = passWeek(now);
  const missions = passMissionState(save, now);
  const bonus = passBonusReady(save, now);
  const maxed = level >= PASS_LEVELS;
  const claim = (l: number, track: 'free' | 'premium') => {
    let r: ReturnType<typeof claimPass> = 'level';
    updateSave((s) => {
      r = claimPass(s, l, track);
    });
    const res = r as ReturnType<typeof claimPass>;
    if (typeof res === 'string') showToast(t(`events.passErr.${res}`));
    else done(true);
  };
  const claimAll = () => {
    let n = 0;
    updateSave((s) => {
      const lv = passLevel(s, Date.now()).level;
      for (let l = 1; l <= lv; l++) {
        if (typeof claimPass(s, l, 'free') !== 'string') n++;
        if (s.pass.premium && typeof claimPass(s, l, 'premium') !== 'string') n++;
      }
      while (claimPassBonus(s)) n++;
    });
    done(n > 0);
  };
  const ready = passClaimable(save, now);
  return (
    <>
      <section className="card ev-pass">
        <div>
          <b>{t('events.passLevel', { n: level, max: PASS_LEVELS })}</b>
          <small>{t('events.seasonEnds', { time: formatDuration(season.endsAt - now) })}</small>
        </div>
        <div className="pbar ev-bar">
          <i
            style={{
              width: `${(maxed ? Math.min(1, into / PASS_BONUS_XP) : into / PASS_XP_PER_LEVEL) * 100}%`,
            }}
          />
        </div>
        <small className="cx-muted">
          {maxed
            ? t('events.passBonusHow', { xp: PASS_BONUS_XP, n: save.pass.bonus, max: PASS_BONUS_MAX })
            : t('events.passHow', { xp: PASS_XP_PER_LEVEL })}
        </small>
        <div className="ev-pass__acts">
          {!save.pass.premium ? (
            <button
              type="button"
              className="btn btn--gold"
              onClick={() => {
                let r: ReturnType<typeof buyPremium> = 'already';
                updateSave((s) => {
                  r = buyPremium(s);
                });
                const res = r as ReturnType<typeof buyPremium>;
                if (res !== true) showToast(t(`events.passErr.${res}`));
                else done(true);
              }}
            >
              ★ {t('events.premium', { n: formatNumber(PASS_PREMIUM_SHARDS) })}
            </button>
          ) : (
            <p className="ev-prem">★ {t('events.premiumOn')}</p>
          )}
          <button type="button" className="btn" disabled={ready === 0} onClick={claimAll}>
            {t('events.claimAll', { n: ready })}
          </button>
        </div>
      </section>

      <section className="card ev-week">
        <div className="ev-week__head">
          <b>{t('events.weekTitle', { n: week.week + 1 })}</b>
          <small>{t('events.weekEnds', { time: formatDuration(week.endsAt - now) })}</small>
        </div>
        {missions.map((m) => (
          <div key={m.def.id} className={`ev-mis${m.done ? ' is-done' : ''}`}>
            <span>{t(`events.mission.${m.def.id}`, { n: m.def.goal })}</span>
            <div className="pbar">
              <i style={{ width: `${Math.min(100, (m.value / m.def.goal) * 100)}%` }} />
            </div>
            <small>
              {m.done ? '✓' : `${m.value}/${m.def.goal}`} · +{m.def.xp}
            </small>
          </div>
        ))}
      </section>

      {maxed && (
        <section className={`card ev-bonus${bonus > 0 ? ' is-ready' : ''}`}>
          <b>{t('events.bonusChest')}</b>
          <Reward r={PASS_BONUS_REWARD} />
          <button
            type="button"
            className="btn btn--gold"
            disabled={bonus <= 0}
            onClick={() => {
              let r: ShopReward | null = null;
              updateSave((s) => {
                r = claimPassBonus(s);
              });
              done(!!r);
            }}
          >
            {bonus > 0 ? `${t('clan.claim')} ×${bonus}` : '🔒'}
          </button>
        </section>
      )}

      <div className="ev-track">
        <div className="ev-track__head">
          <span />
          <b>{t('events.free')}</b>
          <b className="ev-gold">{t('events.premiumTrack')}</b>
        </div>
        {PASS_REWARDS.map((p) => {
          const open = level >= p.level;
          const fc = save.pass.free.includes(p.level);
          const pc = save.pass.prem.includes(p.level);
          return (
            <div key={p.level} className={`ev-row${open ? ' is-open' : ''}${p.big ? ' is-big' : ''}`}>
              <span className="ev-lv">{p.level}</span>
              <button
                type="button"
                className={`ev-cell${open && !fc ? ' is-ready' : ''}`}
                disabled={!open || fc}
                onClick={() => claim(p.level, 'free')}
              >
                <Reward r={p.free} />
                {fc && <em>✓</em>}
              </button>
              <button
                type="button"
                className={`ev-cell prem${open && !pc && save.pass.premium ? ' is-ready' : ''}`}
                disabled={!open || pc || !save.pass.premium}
                onClick={() => claim(p.level, 'premium')}
              >
                <Reward r={p.premium} />
                {p.skin && <SkinChip id={p.skin} />}
                {pc ? <em>✓</em> : !save.pass.premium && <em>🔒</em>}
              </button>
            </div>
          );
        })}
      </div>
    </>
  );
}

/** Облик-награда: портрет-образец с фильтром облика. */
function SkinChip({ id }: { id: string }) {
  const t = useT();
  return (
    <span className="ev-skin">
      <img src={unitStillUrl('knight')} alt="" style={{ filter: skinCss(id) }} />
      {t('events.skinReward', { name: t(`skin.${id}`) })}
    </span>
  );
}

function AchTab() {
  const t = useT();
  const save = useGame((s) => s.save)!;
  const updateSave = useGame((s) => s.updateSave);
  const done = useClaim();
  const [cat, setCat] = useState<AchievementCat | 'all'>('all');
  const all = achievementState(save);
  const list = all.filter((a) => cat === 'all' || a.def.cat === cat);
  const have = trophies(save);
  const tm = trophyState(save);
  const nextM = tm.find((m) => !m.claimed) ?? tm[tm.length - 1]!;
  const ready = achievementsClaimable(save);
  // Готовые к получению — наверх, полностью закрытые — вниз.
  const order = (a: (typeof all)[number]) => {
    const i = a.steps.findIndex((s) => !s.claimed);
    return i < 0 ? 2 : a.steps[i]!.done ? 0 : 1;
  };
  const sorted = [...list].sort((a, b) => order(a) - order(b));
  return (
    <div className="ev-ach">
      <section className="card ev-trophy">
        <div className="ev-trophy__top">
          <b>🏆 {t('events.trophies', { n: have, max: ACH_TOTAL_STEPS })}</b>
          <button
            type="button"
            className="btn"
            disabled={ready === 0}
            onClick={() => {
              let n = 0;
              updateSave((s) => {
                n = claimAllAchievements(s);
                tm.forEach((_, i) => {
                  if (claimTrophy(s, i)) n++;
                });
              });
              done(n > 0);
            }}
          >
            {t('events.claimAll', { n: ready })}
          </button>
        </div>
        <div className="ev-trophy__line">
          {tm.map((m, i) => (
            <button
              key={i}
              type="button"
              className={`ev-tm${m.claimed ? ' on' : m.done ? ' ready' : ''}`}
              disabled={!m.done || m.claimed}
              onClick={() => {
                let r: ShopReward | null = null;
                updateSave((s) => {
                  r = claimTrophy(s, i);
                });
                done(!!r);
              }}
            >
              <b>{m.at}</b>
              {m.skin ? <SkinMini id={m.skin} /> : <i>{m.claimed ? '✓' : '🎁'}</i>}
            </button>
          ))}
        </div>
        <small className="cx-muted">{t('events.trophyNext', { n: nextM.at })}</small>
        <Reward r={nextM.reward} />
        {nextM.skin && <SkinChip id={nextM.skin} />}
      </section>
      <div className="ev-cats">
        {(['all', ...ACH_CATS] as const).map((c) => {
          const n = all.filter(
            (a) => (c === 'all' || a.def.cat === c) && a.steps.find((s) => !s.claimed)?.done,
          ).length;
          return (
            <button key={c} type="button" className={cat === c ? 'on' : ''} onClick={() => setCat(c)}>
              {t(`events.achCat.${c}`)}
              {n > 0 && <em>{n}</em>}
            </button>
          );
        })}
      </div>
      {sorted.map((a) => {
        const next = a.steps.findIndex((s) => !s.claimed);
        const cur = next < 0 ? a.steps.length - 1 : next;
        const step = a.steps[cur]!;
        const full = next < 0;
        return (
          <section
            key={a.def.id}
            className={`card ev-a${step.done && !step.claimed ? ' is-ready' : ''}${full ? ' is-done' : ''}`}
          >
            <div className="ev-a__top">
              <b>{t(`events.ach.${a.def.id}`)}</b>
              <span>
                {a.steps.map((s, i) => (
                  <i key={i} className={s.claimed ? 'on' : s.done ? 'ready' : ''} />
                ))}
              </span>
            </div>
            <small className="ev-a__desc">{t(`events.achDesc.${a.def.id}`)}</small>
            <div className="pbar">
              <i style={{ width: `${Math.min(100, (a.value / step.need) * 100)}%` }} />
            </div>
            <div className="ev-a__bot">
              <small>
                {formatCompact(Math.min(a.value, step.need))} / {formatCompact(step.need)}
              </small>
              <Reward r={a.def.reward(cur)} />
              <button
                type="button"
                className="btn btn--gold"
                disabled={!step.done || step.claimed}
                onClick={() => {
                  let r: ShopReward | null = null;
                  updateSave((s) => {
                    r = claimAchievement(s, a.def.id, cur);
                  });
                  done(!!r);
                }}
              >
                {full ? '✓' : step.done ? t('clan.claim') : '🔒'}
              </button>
            </div>
          </section>
        );
      })}
    </div>
  );
}

function SkinMini({ id }: { id: string }) {
  return <img className="ev-tm__skin" src={unitStillUrl('knight')} alt="" style={{ filter: skinCss(id) }} />;
}
