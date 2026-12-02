import { useState } from 'react';
import { enemyDef, heroDef } from '@/content';
import {
  TALE_FIRST,
  TALE_REPLAY,
  TALE_REPLAY_ENERGY,
  TALE_SHOP,
  currentTale,
  taleWeek,
  type TaleAct,
} from '@/content/tales';
import { taleActOpen, taleBuy, taleRoll } from '@/game';
import { useI18n, useT } from '@/i18n';
import { useGame } from '@/state/store';
import { startTaleAct } from '@/state/tales';
import { platform } from '@/state/services';
import { unitStillUrl } from '@/assets/art';
import { skinCss } from '@/content/skins';
import { SheetBg } from './SheetBg';
import { MechCard } from './MechCard';
import { RewardChips } from './RewardChips';
import { formatDuration, useNow } from '../hooks';
import './tale.css';

/** Сказание недели: пять актов с короткими сценами, знаки и лавка сказания. */
export function TaleTab() {
  const t = useT();
  const locale = useI18n((s) => s.locale);
  const save = useGame((s) => s.save)!;
  const updateSave = useGame((s) => s.updateSave);
  const showToast = useGame((s) => s.showToast);
  const now = useNow(30_000);
  const [scene, setScene] = useState<number | null>(null);
  const tale = currentTale(now);
  const st = taleRoll(save, now);
  const w = taleWeek(now);
  const L = (x: { ru: string; en: string }) => (locale === 'en' ? x.en : x.ru);
  const bossArt = enemyDef(tale.boss)?.art ?? tale.boss;

  return (
    <div className="tale">
      <section className={`tale__hero t-${tale.id}`}>
        <img src={unitStillUrl(bossArt)} alt="" />
        <div>
          <small>{t('tale.weekly')}</small>
          <b>{L(tale.name)}</b>
          <p>{L(tale.intro)}</p>
          <span>{t('tale.ends', { time: formatDuration(w.endsAt - now) })}</span>
        </div>
      </section>
      <MechCard id={tale.law} compact />
      <div className="tale__acts">
        {tale.acts.map((a, i) => {
          const open = taleActOpen(save, i, now);
          const done = st.cleared.includes(i);
          return (
            <button
              key={i}
              type="button"
              className={`tale__act${done ? ' is-done' : ''}${open !== 'open' ? ' is-locked' : ''}${a.boss ? ' is-boss' : ''}`}
              disabled={open !== 'open'}
              onClick={() => setScene(i)}
            >
              <i>{done ? '✓' : a.boss ? '👑' : i + 1}</i>
              <span>
                <b>{L(a.name)}</b>
                <small>
                  {open === 'day'
                    ? t('tale.opensDay', { n: i + 1 })
                    : open === 'prev'
                      ? t('tale.needPrev')
                      : done
                        ? t('tale.replay', { n: TALE_REPLAY, e: TALE_REPLAY_ENERGY })
                        : t('tale.first', { n: TALE_FIRST[i]! })}
                </small>
              </span>
            </button>
          );
        })}
      </div>

      <section className="card tale__shop">
        <div className="tale__shophead">
          <b>{t('tale.shop')}</b>
          <span>
            ✦ {st.tokens} {t('tale.tokensShort')}
          </span>
        </div>
        {TALE_SHOP.map((it) => {
          const n = st.bought[it.id] ?? 0;
          const skinOwned = it.reward.skin && save.skins.includes(`*:${tale.skin}`);
          const out = n >= it.limit || skinOwned;
          return (
            <div key={it.id} className={`tale__item${it.reward.skin ? ' is-skin' : ''}`}>
              {it.reward.skin ? (
                <span className="tale__skin">
                  <img src={unitStillUrl('knight')} alt="" style={{ filter: skinCss(tale.skin) }} />
                  <b>{t('tale.skin', { name: t(`skin.${tale.skin}`) })}</b>
                </span>
              ) : (
                <RewardChips r={it.reward} />
              )}
              <small>
                {Math.min(n, it.limit)}/{it.limit}
              </small>
              <button
                type="button"
                className="btn btn--gold"
                disabled={!!out}
                onClick={() => {
                  let r: ReturnType<typeof taleBuy> = 'none';
                  updateSave((s) => {
                    r = taleBuy(s, it.id, Date.now());
                  });
                  const res = r as ReturnType<typeof taleBuy>;
                  if (res === true) {
                    showToast(t('tale.bought'));
                    platform().audio.play('reward');
                  } else showToast(t(`tale.err.${res}`));
                }}
              >
                {out ? '✓' : `✦ ${it.price}`}
              </button>
            </div>
          );
        })}
      </section>

      {scene != null && (
        <Scene act={tale.acts[scene]!} onClose={() => setScene(null)} onFight={() => startTaleAct(scene)} />
      )}
    </div>
  );
}

function Scene({ act, onClose, onFight }: { act: TaleAct; onClose: () => void; onFight: () => void }) {
  const t = useT();
  const locale = useI18n((s) => s.locale);
  const L = (x: { ru: string; en: string }) => (locale === 'en' ? x.en : x.ru);
  return (
    <SheetBg onClick={onClose}>
      <div className="sheet2 tale__scene" onClick={(e) => e.stopPropagation()}>
        <h3>{L(act.name)}</h3>
        {act.lines.map((l, i) => {
          const art = l.who
            ? l.kind === 'enemy'
              ? (enemyDef(l.who)?.art ?? l.who)
              : heroDef(l.who).art
            : null;
          const name = l.who ? (l.kind === 'enemy' ? enemyDef(l.who)?.name : heroDef(l.who).name) : null;
          return (
            <div
              key={i}
              className={`tale__line${l.who ? '' : ' is-narr'}${l.kind === 'enemy' ? ' is-foe' : ''}`}
            >
              {art && <img src={unitStillUrl(art)} alt="" />}
              <p>
                {name && <b>{name}</b>}
                {L(l.text)}
              </p>
            </div>
          );
        })}
        <button type="button" className="btn btn--gold" onClick={onFight}>
          ⚔ {t('tale.fight')}
        </button>
      </div>
    </SheetBg>
  );
}
