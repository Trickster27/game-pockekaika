import { useEffect, useState } from 'react';
import {
  RESEARCH,
  RESEARCH_BRANCHES,
  RESEARCH_MAX,
  researchCost,
  researchDef,
  researchRushCost,
  type ResearchBranch,
  type ResearchDef,
} from '@/content/research';
import { campLevel, researchLevel, researchOpen, rushResearch, settleResearch, startResearch } from '@/game';
import { formatNumber, useT } from '@/i18n';
import { useGame } from '@/state/store';
import { platform } from '@/state/services';
import type { SaveData } from '@/save/schema';
import { MaterialIcon } from '../components/MaterialIcon';
import { formatDuration, useNow } from '../hooks';
import './screens.css';
import './research.css';

/** Значение исследования для подписи: проценты или «+N». */
function valueText(d: ResearchDef, level: number): string {
  if (d.id === 'duoGrowth') return level ? `1/${6 - level}` : '—';
  return `${d.id === 'energy' || d.id === 'relicCost' || d.id === 'awakenTime' ? '−' : '+'}${Math.round(d.per * level * 100)}%`;
}

/** Архив Хранителей: древо исследований лагеря. */
export default function ResearchScreen() {
  const t = useT();
  const save = useGame((s) => s.save)!;
  const updateSave = useGame((s) => s.updateSave);
  const showToast = useGame((s) => s.showToast);
  const now = useNow(1000);
  const [branch, setBranch] = useState<ResearchBranch>('economy');
  const a = save.research.active;

  // Готовое исследование завершается само при открытии экрана.
  useEffect(() => {
    if (a && a.endAt <= now) {
      updateSave((s) => {
        settleResearch(s, Date.now());
      });
      showToast(t('research.done', { name: t(`research.name.${a.id}`) }));
      platform().audio.play('reward');
    }
  }, [a, now, updateSave, showToast, t]);

  const run = (fn: (s: SaveData) => true | string, ok?: string) => {
    let r: true | string = 'none';
    updateSave((s) => {
      r = fn(s);
    });
    const res = r as true | string;
    if (res === true) {
      if (ok) showToast(ok);
      platform().haptics.impact('light');
    } else showToast(t(`research.err.${res}`));
  };

  const ad = a ? researchDef(a.id)! : null;
  return (
    <div className="rsch">
      <h2 className="screen-title">{t('research.title')}</h2>
      <p className="screen-sub">{t('research.hint')}</p>
      <section className={`card rsch__active${a ? '' : ' is-idle'}`}>
        {a && ad ? (
          <>
            <div className="rsch__ahead">
              <i>{ad.icon}</i>
              <div>
                <b>
                  {t(`research.name.${a.id}`)} · {t('research.lvl', { n: a.level })}
                </b>
                <small>{t('research.left', { time: formatDuration(Math.max(0, a.endAt - now)) })}</small>
              </div>
            </div>
            <div className="pbar">
              <i
                style={{
                  width: `${Math.min(100, ((now - a.startAt) / Math.max(1, a.endAt - a.startAt)) * 100)}%`,
                }}
              />
            </div>
            <button type="button" className="btn" onClick={() => run((s) => rushResearch(s, Date.now()))}>
              ⚡ {t('research.rush', { n: researchRushCost(Math.max(0, a.endAt - now)) })}
            </button>
          </>
        ) : (
          <span>{t('research.idle')}</span>
        )}
      </section>
      <div className="seg" role="tablist">
        {RESEARCH_BRANCHES.map((b) => (
          <button key={b} type="button" role="tab" aria-pressed={branch === b} onClick={() => setBranch(b)}>
            {t(`research.branch.${b}`)}
          </button>
        ))}
      </div>
      <div className="rsch__tree">
        {RESEARCH.filter((r) => r.branch === branch).map((d, i) => {
          const lv = researchLevel(save, d.id);
          const open = researchOpen(save, d.id);
          const max = lv >= RESEARCH_MAX;
          const c = max ? null : researchCost(d, lv + 1);
          const busy = a?.id === d.id;
          return (
            <section
              key={d.id}
              className={`rsch__node${open === true ? '' : ' is-locked'}${max ? ' is-max' : ''}`}
            >
              {i > 0 && <span className="rsch__link" />}
              <div className="rsch__top">
                <i>{d.icon}</i>
                <div>
                  <b>{t(`research.name.${d.id}`)}</b>
                  <small>{t(`research.desc.${d.id}`)}</small>
                </div>
                <span className="rsch__val">
                  {valueText(d, lv)}
                  {!max && <em> → {valueText(d, lv + 1)}</em>}
                </span>
              </div>
              <div className="rsch__pips">
                {Array.from({ length: RESEARCH_MAX }, (_, k) => (
                  <i key={k} className={k < lv ? 'on' : busy && k === lv ? 'go' : ''} />
                ))}
              </div>
              {open !== true ? (
                <small className="rsch__lock">
                  🔒{' '}
                  {open === 'camp'
                    ? t('research.needCamp', { n: d.camp, cur: campLevel(save).level })
                    : t('research.needPrev')}
                </small>
              ) : max ? (
                <small className="rsch__lock">✓ {t('research.max')}</small>
              ) : (
                c && (
                  <div className="rsch__cost">
                    <span>
                      🪙 {formatNumber(c.gold)} · <MaterialIcon id={d.mat} /> {c.mat} · ⏳{' '}
                      {formatDuration(c.hours * 3_600_000)}
                    </span>
                    <button
                      type="button"
                      className="btn btn--gold"
                      disabled={!!a}
                      onClick={() => run((s) => startResearch(s, d.id, Date.now()), t('research.started'))}
                    >
                      {busy
                        ? t('research.going')
                        : a
                          ? t('research.busy')
                          : t('research.start', { n: lv + 1 })}
                    </button>
                  </div>
                )
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
