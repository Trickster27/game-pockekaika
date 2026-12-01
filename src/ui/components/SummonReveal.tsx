import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { heroDef } from '@/content';
import { HERO_RARITY_ORDER, type HeroRarity } from '@/core/types';
import { useT } from '@/i18n';
import { platform } from '@/state/services';
import type { OwnedHero } from '@/save/schema';
import { unitArtUrl } from '@/assets/art';
import { ELEMENT_COLOR, FACTION_COLOR, RARITY_COLOR } from '../colors';
import { Stars } from './HeroTile';
import './summonfx.css';

/**
 * Призыв в три такта:
 * 1) портал всегда начинает одинаково и разгорается ступенями: синий → фиолетовый → золото → алый.
 *    Сколько ступеней он пройдёт, заранее не видно, а иногда он вспыхивает следующим цветом и гаснет;
 * 2) карты лежат одинаковыми рубашками; редкая карта перед открытием дрожит и набирает свой свет;
 * 3) эпический и лучше получают отдельный показ крупным планом.
 * «Пропустить» доступно всегда; при «уменьшении движения» анимации короче и без тряски.
 */
const RANK = (r: HeroRarity) => HERO_RARITY_ORDER.indexOf(r);
const NEUTRAL = '#9d8fd8';
const STEP_MS = 720;
const LADDER: HeroRarity[] = ['rare', 'epic', 'legendary', 'mythic'];

/** Ступени портала: до лучшей редкости и, иногда, ложная вспышка следующей. */
function portalSteps(best: HeroRarity, seed: string): { colors: string[]; fizzle: boolean } {
  const n = Math.max(1, RANK(best) - RANK('rare') + 1);
  const colors = [NEUTRAL, ...LADDER.slice(0, n).map((r) => RARITY_COLOR[r])];
  if (RANK(best) < RANK('rare')) colors.length = 1;
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  // Ложная вспышка: примерно в каждом третьем призыве без легендарки.
  const fizzle = RANK(best) < RANK('legendary') && h % 3 === 0;
  return { colors, fizzle };
}
const reduced = () =>
  typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export function SummonReveal(props: {
  heroes: OwnedHero[];
  newIds: Set<string>;
  onClose: () => void;
  onAgain: () => void;
}) {
  const t = useT();
  const p = platform();
  const best = useMemo(
    () =>
      props.heroes
        .map((h) => heroDef(h.heroId).rarity)
        .reduce((a, r) => (RANK(r) > RANK(a) ? r : a), 'common' as HeroRarity),
    [props.heroes],
  );
  // «Новый!» — только на первой копии героя, которого раньше не было.
  const firstNew = useMemo(() => {
    const seen = new Set<string>();
    return props.heroes.map((h) => {
      if (!props.newIds.has(h.heroId) || seen.has(h.heroId)) return false;
      seen.add(h.heroId);
      return true;
    });
  }, [props.heroes, props.newIds]);
  const steps = useMemo(() => portalSteps(best, props.heroes[0]?.uid ?? ''), [best, props.heroes]);
  const [phase, setPhase] = useState<'portal' | 'cards'>('portal');
  const [step, setStep] = useState(0);
  const [fizz, setFizz] = useState(false);
  const [charging, setCharging] = useState<number | null>(null);
  const [flipped, setFlipped] = useState<boolean[]>(() => props.heroes.map(() => false));
  const [spot, setSpot] = useState<number | null>(null);
  const autoRef = useRef(false);
  const chargeRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => void (chargeRef.current && clearTimeout(chargeRef.current)), []);
  const done = flipped.every(Boolean) && spot === null;

  // Такт 1: портал разгорается по ступеням; каждая — толчок и звук.
  useEffect(() => {
    if (phase !== 'portal') return;
    if (reduced()) {
      const id = setTimeout(() => setPhase('cards'), 500);
      return () => clearTimeout(id);
    }
    const last = steps.colors.length - 1;
    const timers: ReturnType<typeof setTimeout>[] = [];
    let at = 600;
    for (let k = 1; k <= last; k++) {
      timers.push(
        setTimeout(() => {
          setStep(k);
          p.audio.play(k >= 3 ? 'victory' : 'reward');
          p.haptics.impact(k >= 2 ? 'heavy' : 'medium');
        }, at),
      );
      at += STEP_MS + k * 120;
    }
    if (steps.fizzle) {
      // Свет тянется к следующему цвету — и срывается.
      timers.push(setTimeout(() => setFizz(true), at - 200));
      timers.push(setTimeout(() => setFizz(false), at + 380));
      at += 520;
    }
    timers.push(setTimeout(() => setPhase('cards'), at + 500));
    return () => timers.forEach(clearTimeout);
  }, [phase, steps, p]);

  const reveal = useCallback(
    (i: number, withSpot: boolean) => {
      setFlipped((f) => (f[i] ? f : f.map((x, k) => (k === i ? true : x))));
      const r = heroDef(props.heroes[i]!.heroId).rarity;
      if (RANK(r) >= 2 && withSpot) {
        setSpot(i);
        p.audio.play(RANK(r) >= 3 ? 'victory' : 'reward');
        p.haptics.notify('success');
      } else p.audio.play('tap');
    },
    [props.heroes, p],
  );

  // Редкая карта сначала дрожит и набирает свет, потом переворачивается.
  const flip = useCallback(
    (i: number, withSpot = true) => {
      const r = heroDef(props.heroes[i]!.heroId).rarity;
      if (RANK(r) >= 2 && withSpot && !reduced()) {
        setCharging(i);
        p.haptics.impact('light');
        chargeRef.current = setTimeout(
          () => {
            chargeRef.current = null;
            setCharging(null);
            reveal(i, true);
          },
          RANK(r) >= 3 ? 1000 : 650,
        );
        return;
      }
      reveal(i, withSpot);
    },
    [props.heroes, p, reveal],
  );

  // Такт 2: по одному кадру открываем карты, пока не дошли до эпика/легендарки.
  useEffect(() => {
    if (phase !== 'cards' || spot !== null || charging !== null || !autoRef.current) return;
    const next = flipped.findIndex((x) => !x);
    if (next < 0) {
      autoRef.current = false;
      return;
    }
    const id = setTimeout(() => flip(next), reduced() ? 60 : 160);
    return () => clearTimeout(id);
  }, [phase, flipped, spot, flip, charging]);

  // Одиночный призыв открывается сам.
  useEffect(() => {
    if (phase === 'cards' && props.heroes.length === 1 && !flipped[0]) {
      const id = setTimeout(() => flip(0), 250);
      return () => clearTimeout(id);
    }
  }, [phase, props.heroes.length, flipped, flip]);

  const openAll = () => {
    autoRef.current = true;
    const next = flipped.findIndex((x) => !x);
    if (next >= 0 && charging === null) flip(next);
  };
  const skip = () => {
    autoRef.current = false;
    if (chargeRef.current) clearTimeout(chargeRef.current);
    chargeRef.current = null;
    setCharging(null);
    setSpot(null);
    setFlipped(props.heroes.map(() => true));
    setPhase('cards');
  };

  if (phase === 'portal') {
    const final = step === steps.colors.length - 1;
    const color = fizz ? RARITY_COLOR[LADDER[Math.min(LADDER.length - 1, step)]!] : steps.colors[step]!;
    // Тряска и вспышка — только когда портал реально дошёл до золота.
    const big = final && RANK(best) >= RANK('legendary') ? ` sr--${best}` : '';
    return (
      <div
        className={`sr sr--portal sr-step${step}${fizz ? ' is-fizzle' : ''}${big}`}
        style={{ ['--pc' as string]: color }}
        onClick={() => setPhase('cards')}
        role="presentation"
      >
        <div className="sr-portal" key={step}>
          <i className="sr-runes" />
          <i className="sr-ring r1" />
          <i className="sr-ring r2" />
          <i className="sr-ring r3" />
          <i className="sr-core" />
          <i className="sr-pillar" />
          {Array.from({ length: 14 }, (_, k) => (
            <i key={k} className="sr-spark" style={{ ['--k' as string]: k }} />
          ))}
        </div>
        <p className="sr-hint">{t('summon.fx.charging')}</p>
        <button
          type="button"
          className="sr-skip chip"
          onClick={(e) => {
            e.stopPropagation();
            skip();
          }}
        >
          {t('summon.fx.skip')}
        </button>
      </div>
    );
  }

  const sp = spot !== null ? props.heroes[spot]! : null;
  const sd = sp ? heroDef(sp.heroId) : null;
  return (
    <div className={`sr sr--cards${props.heroes.length === 1 ? ' is-one' : ''}`}>
      <div className="sr-grid">
        {props.heroes.map((h, i) => {
          const d = heroDef(h.heroId);
          return (
            <button
              key={h.uid}
              type="button"
              className={`sr-card${flipped[i] ? ' is-open' : ''}${charging === i ? ' is-charging' : ''} r-${d.rarity}`}
              style={{
                ['--rc' as string]: RARITY_COLOR[d.rarity],
                ['--fc' as string]: FACTION_COLOR[d.faction],
                animationDelay: `${i * 60}ms`,
              }}
              onClick={() => !flipped[i] && charging === null && flip(i)}
              aria-label={flipped[i] ? d.name : t('summon.fx.tapCard')}
            >
              <span className="sr-card__inner">
                <span className="sr-card__back">
                  <i />
                </span>
                <span className="sr-card__face">
                  <img src={unitArtUrl(d.art)} alt="" />
                  <b>{d.name}</b>
                  <Stars n={h.stars} />
                  {firstNew[i] && <em className="sr-new">{t('summon.new')}</em>}
                </span>
              </span>
            </button>
          );
        })}
      </div>
      <div className="sr-btns">
        {!done ? (
          <>
            <button type="button" className="btn" onClick={skip}>
              {t('summon.fx.skip')}
            </button>
            <button type="button" className="btn btn--gold" onClick={openAll}>
              {t('summon.fx.openAll')}
            </button>
          </>
        ) : (
          <>
            <button type="button" className="btn" onClick={props.onClose}>
              {t('summon.done')}
            </button>
            <button type="button" className="btn btn--gold" onClick={props.onAgain}>
              {t('summon.again')}
            </button>
          </>
        )}
      </div>

      {sp && sd && (
        <div
          className={`sr-spot r-${sd.rarity}`}
          style={{
            ['--rc' as string]: RARITY_COLOR[sd.rarity],
            ['--ec' as string]: ELEMENT_COLOR[sd.element],
          }}
          onClick={() => setSpot(null)}
          role="presentation"
        >
          <i className="sr-rays" />
          <span className="sr-spot__rar">{t(`labels.rarity.${sd.rarity}`)}</span>
          <img src={unitArtUrl(sd.art)} alt={sd.name} />
          <h2>{sd.name}</h2>
          <p>{sd.title}</p>
          <div className="tags">
            <span className="tag" style={{ color: ELEMENT_COLOR[sd.element] }}>
              {t(`labels.element.${sd.element}`)}
            </span>
            <span className="tag">{t(`labels.role.${sd.role}`)}</span>
            <span className="tag" style={{ color: FACTION_COLOR[sd.faction] }}>
              {t(`labels.factionShort.${sd.faction}`)}
            </span>
          </div>
          {spot !== null && firstNew[spot] && <em className="sr-new big">{t('summon.new')}</em>}
          <small>{t('summon.fx.tapContinue')}</small>
        </div>
      )}
    </div>
  );
}
