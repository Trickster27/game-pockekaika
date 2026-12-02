import { useState } from 'react';
import { heroDef } from '@/content';
import { AWAKEN_STAT, MAX_AWAKEN, isStoryHero } from '@/core/stats';
import {
  MAX_BOND,
  awakenChecks,
  awakenCopies,
  awakenCost,
  awakenRushCost,
  bondCopies,
  canAwakenRarity,
  claimAwaken,
  feedBond,
  startAwaken,
} from '@/game';
import { formatNumber, useT } from '@/i18n';
import { useGame } from '@/state/store';
import type { MaterialId, OwnedHero, SaveData } from '@/save/schema';
import { formatDuration, useNow } from '../hooks';
import { HeroTile } from './HeroTile';
import { MaterialIcon } from './MaterialIcon';
import { IconGold } from './icons';
import { SheetBg } from './SheetBg';

const ROMAN = ['', 'I', 'II', 'III'];

type Run = (fn: (s: SaveData) => unknown, ok?: string) => boolean;

/** Что даёт ступень пробуждения (для окна подтверждения и карточки героя). */
function awakenPerks(stage: number): { key: string; params?: Record<string, string | number> }[] {
  const prev = AWAKEN_STAT[stage - 1]!,
    cur = AWAKEN_STAT[stage]!;
  const pct = Math.round((cur.k / prev.k - 1) * 100);
  const out: { key: string; params?: Record<string, string | number> }[] = [
    { key: 'awaken.perkStats', params: { pct, spd: cur.spd - prev.spd } },
  ];
  if (stage === 2) out.push({ key: 'awaken.perkUlt' });
  if (stage === 3) out.push({ key: 'awaken.perkPassive' });
  return out;
}

/** Кнопка пробуждения в карточке героя: показывает цену или идущий ритуал. */
export function AwakenButton({ hero, onOpen }: { hero: OwnedHero; onOpen: () => void }) {
  const t = useT();
  const now = useNow(1000);
  const d = heroDef(hero.heroId);
  if (!canAwakenRarity(d.rarity) || isStoryHero(d))
    return (
      <button type="button" className="btn" disabled>
        {isStoryHero(d) ? t('awaken.story') : t('awaken.fromEpic')}
      </button>
    );
  if (hero.awakenAt)
    return (
      <button type="button" className="btn btn--gold aw-btn" onClick={onOpen}>
        {now >= hero.awakenAt
          ? t('awaken.claim', { n: ROMAN[hero.awaken + 1]! })
          : t('awaken.inRitual', { time: formatDuration(hero.awakenAt - now) })}
      </button>
    );
  const c = awakenCost(hero);
  if (!c)
    return (
      <button type="button" className="btn" disabled>
        {t('awaken.max')}
      </button>
    );
  return (
    <button type="button" className="btn aw-btn" onClick={onOpen}>
      {t('awaken.button', { n: ROMAN[hero.awaken + 1]! })}
      <small>
        <MaterialIcon id="awakenStone" /> {c.stones}
        {c.sigils > 0 && (
          <>
            {' '}
            <MaterialIcon id="awakenSigil" /> {c.sigils}
          </>
        )}
      </small>
    </button>
  );
}

const CHECK_ICON: Partial<Record<string, MaterialId>> = {
  stones: 'awakenStone',
  sigils: 'awakenSigil',
  essence: 'soulEssence',
};

export function AwakenSheet({ hero, onClose, onRun }: { hero: OwnedHero; onClose: () => void; onRun: Run }) {
  const t = useT();
  const save = useGame((s) => s.save)!;
  const now = useNow(1000);
  const [copy, setCopy] = useState<string | null>(null);
  const [sure, setSure] = useState(false);
  const d = heroDef(hero.heroId);
  const next = hero.awaken + 1;

  if (hero.awakenAt) {
    const ready = now >= hero.awakenAt;
    const rush = awakenRushCost(hero, now);
    return (
      <SheetBg onClick={onClose}>
        <div className="sheet2 aw-sheet" onClick={(e) => e.stopPropagation()}>
          <h3>{t('awaken.ritualTitle', { name: d.name, n: ROMAN[next]! })}</h3>
          <div className="aw-ritual">
            <i />
            <b>{ready ? t('awaken.ready') : formatDuration(hero.awakenAt - now)}</b>
          </div>
          <p className="screen-sub" style={{ margin: 0 }}>
            {t('awaken.ritualHint')}
          </p>
          {ready ? (
            <button
              type="button"
              className="btn btn--gold"
              onClick={() =>
                onRun((s) => claimAwaken(s, hero.uid, Date.now()), t('awaken.done', { n: ROMAN[next]! })) &&
                onClose()
              }
            >
              {t('awaken.claim', { n: ROMAN[next]! })}
            </button>
          ) : (
            <button
              type="button"
              className="btn btn--gold"
              disabled={save.currencies.shards < rush}
              onClick={() =>
                onRun(
                  (s) => claimAwaken(s, hero.uid, Date.now(), true),
                  t('awaken.done', { n: ROMAN[next]! }),
                ) && onClose()
              }
            >
              {t('awaken.rush', { n: formatNumber(rush) })}
            </button>
          )}
        </div>
      </SheetBg>
    );
  }

  const cost = awakenCost(hero);
  if (!cost || hero.awaken >= MAX_AWAKEN) return null;
  const checks = awakenChecks(save, hero);
  const copies = cost.copyLevel ? awakenCopies(save, hero) : [];
  const ok = checks.every((c) => c.have >= c.need) && (!cost.copyLevel || !!copy);
  return (
    <SheetBg onClick={onClose}>
      <div className="sheet2 aw-sheet" onClick={(e) => e.stopPropagation()}>
        <h3>{t('awaken.title', { name: d.name, n: ROMAN[next]! })}</h3>
        <ul className="aw-perks">
          {awakenPerks(next).map((p) => (
            <li key={p.key}>{t(p.key, p.params)}</li>
          ))}
        </ul>
        <div className="aw-needs">
          {checks.map((c) => (
            <div key={c.id} className={c.have >= c.need ? 'is-ok' : 'is-low'}>
              {CHECK_ICON[c.id] ? (
                <MaterialIcon id={CHECK_ICON[c.id]!} />
              ) : c.id === 'gold' ? (
                <IconGold />
              ) : (
                <span className="aw-needs__i">{c.id === 'level' ? '★' : '⧉'}</span>
              )}
              <span>{t(`awaken.need.${c.id}`, { lv: cost.copyLevel })}</span>
              <b>
                {c.id === 'level'
                  ? `${c.have >= c.need ? '✓' : '✗'}`
                  : `${formatNumber(Math.min(c.have, 999_999_999))} / ${formatNumber(c.need)}`}
              </b>
            </div>
          ))}
        </div>
        <p className="screen-sub" style={{ margin: 0 }}>
          {t('awaken.time', { h: cost.hours })}
        </p>
        {cost.copyLevel > 0 && (
          <>
            <p className="screen-sub" style={{ margin: 0 }}>
              {t('awaken.pickCopy', { lv: cost.copyLevel })}
            </p>
            {copies.length ? (
              <div className="hgrid">
                {copies.map((c) => (
                  <HeroTile
                    key={c.uid}
                    def={heroDef(c.heroId)}
                    owned={c}
                    selected={copy === c.uid}
                    onClick={() => setCopy(copy === c.uid ? null : c.uid)}
                  />
                ))}
              </div>
            ) : (
              <p className="tr-note">{t('awaken.noCopies', { lv: cost.copyLevel })}</p>
            )}
          </>
        )}
        {sure && <p className="tr-warn">{t('awaken.confirmText', { h: cost.hours })}</p>}
        <button
          type="button"
          className="btn btn--gold"
          disabled={!ok}
          onClick={() => {
            if (!sure) return setSure(true);
            if (onRun((s) => startAwaken(s, hero.uid, Date.now(), copy ?? undefined), t('awaken.started')))
              onClose();
          }}
        >
          {!ok ? t('awaken.notEnough') : sure ? t('awaken.confirm') : t('awaken.start', { n: ROMAN[next]! })}
        </button>
      </div>
    </SheetBg>
  );
}

export function BondSheet({ hero, onClose, onRun }: { hero: OwnedHero; onClose: () => void; onRun: Run }) {
  const t = useT();
  const save = useGame((s) => s.save)!;
  const [pick, setPick] = useState<string | null>(null);
  const d = heroDef(hero.heroId);
  const bond = hero.bond ?? 0;
  const copies = bondCopies(save, hero);
  return (
    <SheetBg onClick={onClose}>
      <div className="sheet2" onClick={(e) => e.stopPropagation()}>
        <h3>{t('bond.title', { name: d.name })}</h3>
        <div className="bond-pips">
          {Array.from({ length: MAX_BOND }, (_, i) => (
            <i key={i} className={i < bond ? 'on' : ''} />
          ))}
        </div>
        <ul className="aw-perks">
          <li>{t('bond.perkStats', { pct: bond * 4 })}</li>
          <li className={bond >= 3 ? '' : 'off'}>{t('bond.perk3')}</li>
          <li className={bond >= 5 ? '' : 'off'}>{t('bond.perk5')}</li>
        </ul>
        {bond >= MAX_BOND ? (
          <p className="screen-sub">{t('bond.max')}</p>
        ) : copies.length ? (
          <>
            <p className="screen-sub" style={{ margin: 0 }}>
              {t('bond.pick')}
            </p>
            <div className="hgrid">
              {copies.map((c) => (
                <HeroTile
                  key={c.uid}
                  def={heroDef(c.heroId)}
                  owned={c}
                  selected={pick === c.uid}
                  onClick={() => setPick(pick === c.uid ? null : c.uid)}
                />
              ))}
            </div>
            <button
              type="button"
              className="btn btn--gold"
              disabled={!pick}
              onClick={() => {
                if (pick && onRun((s) => feedBond(s, hero.uid, pick), t('bond.done', { n: bond + 1 })))
                  setPick(null);
              }}
            >
              {t('bond.feed')}
            </button>
          </>
        ) : (
          <p className="screen-sub">{t('bond.noCopies')}</p>
        )}
      </div>
    </SheetBg>
  );
}
