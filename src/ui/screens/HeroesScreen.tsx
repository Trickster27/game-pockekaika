import { useMemo, useRef, useState, type TouchEvent } from 'react';
import { HEROES, heroDef } from '@/content';
import { maxLevel, STAT_KEYS, HERO_RARITY_ORDER, ELEMENTS, FACTIONS, ROLES } from '@/core';
import { isStoryHero, maxStarsOf } from '@/core/stats';
import type { Element, Faction, HeroRarity, Role } from '@/core/types';
import {
  setHeroSkin,
  skinOpen,
  capOf,
  busyKind,
  setTeam,
  setLocked,
  heroPower,
  heroStats,
  heroXpToNext,
  isValidFodder,
  starUp,
  starUpCost,
  spendXpTomes,
  xpProgress,
  type ActionError,
} from '@/game';
import { formatNumber, useT } from '@/i18n';
import { useGame } from '@/state/store';
import { platform } from '@/state/services';
import { unitArtUrl, unitStillUrl } from '@/assets/art';
import type { OwnedHero, SaveData } from '@/save/schema';
import { HeroTile, Stars } from '../components/HeroTile';
import { SKINS, skinCss } from '@/content/skins';
import { FilterBar, FilterGroup } from '../components/FilterBar';
import { ELEMENT_COLOR, FACTION_COLOR, RARITY_COLOR } from '../colors';
import { HeroGear } from '../components/HeroGear';
import { HeroSkills, HeroTalents } from '../components/HeroDepth';
import { HeroDuos } from '../components/HeroDuos';
import { HeroCompare } from '../components/HeroCompare';
import { AwakenButton, AwakenSheet, BondSheet } from '../components/HeroAscend';
import { busyUids } from '@/game';
import './screens.css';
import './heroes.css';
import './sanctum.css';
import { SheetBg } from '../components/SheetBg';

type Sort = 'power' | 'level' | 'rarity';

export default function HeroesScreen() {
  const t = useT();
  const save = useGame((s) => s.save)!;
  const go = useGame((s) => s.go);
  const [faction, setFaction] = useState<Faction | 'all'>('all');
  const [element, setElement] = useState<Element | 'all'>('all');
  const [rarity, setRarity] = useState<HeroRarity | 'all'>('all');
  const [role, setRole] = useState<Role | 'all'>('all');
  const [sort, setSort] = useState<Sort>('power');
  const [collection, setCollection] = useState(false);
  const [openUid, setOpenUid] = useState<string | null>(null);

  const list = useMemo(() => {
    const pass = (heroId: string) => {
      const d = heroDef(heroId);
      return (
        (faction === 'all' || d.faction === faction) &&
        (element === 'all' || d.element === element) &&
        (rarity === 'all' || d.rarity === rarity) &&
        (role === 'all' || d.role === role)
      );
    };
    const owned = save.heroes.filter((h) => pass(h.heroId));
    const key = (h: OwnedHero) =>
      sort === 'power'
        ? heroPower(h)
        : sort === 'level'
          ? h.level * 10 + h.stars
          : HERO_RARITY_ORDER.indexOf(heroDef(h.heroId).rarity) * 1000 + h.stars * 100 + h.level;
    owned.sort((a, b) => key(b) - key(a));
    const missing = collection
      ? HEROES.filter((d) => pass(d.id) && !save.heroes.some((h) => h.heroId === d.id))
      : [];
    return { owned, missing };
  }, [save.heroes, faction, element, rarity, role, sort, collection]);

  const opened = openUid ? save.heroes.find((h) => h.uid === openUid) : null;
  if (opened) {
    // Листание героев свайпом — в том же порядке и с теми же фильтрами, что в списке.
    const order = list.owned.some((h) => h.uid === opened.uid) ? list.owned : save.heroes;
    const at = order.findIndex((h) => h.uid === opened.uid);
    const step = (d: number) => {
      if (order.length < 2) return;
      setOpenUid(order[(at + d + order.length) % order.length]!.uid);
    };
    return (
      <HeroDetail
        key={opened.uid}
        hero={opened}
        onBack={() => setOpenUid(null)}
        nav={order.length > 1 ? { at, total: order.length, step } : undefined}
      />
    );
  }

  const distinct = new Set(save.heroes.map((h) => h.heroId)).size;

  return (
    <>
      <h2 className="screen-title">{t('heroes.title')}</h2>
      <div className="heroes-tools">
        <button type="button" className="btn btn--gold" onClick={() => go('codex')}>
          📖 {t('codex.button')}
        </button>
        <button type="button" className="btn" onClick={() => go('fusion')}>
          ⚗ {t('fusion.button')}
        </button>
        <button type="button" className="btn" onClick={() => go('sanctum')}>
          ✧ {t('sanctum.button')}
        </button>
      </div>
      <p className="screen-sub">{t('heroes.owned', { n: distinct, total: HEROES.length })}</p>
      <FilterBar
        active={
          [element !== 'all', rarity !== 'all', role !== 'all', sort !== 'power', collection].filter(Boolean)
            .length
        }
        onReset={() => {
          setElement('all');
          setRarity('all');
          setRole('all');
          setSort('power');
          setCollection(false);
        }}
        primary={
          <>
            <button type="button" aria-pressed={faction === 'all'} onClick={() => setFaction('all')}>
              {t('heroes.all')}
            </button>
            {FACTIONS.map((f) => (
              <button key={f} type="button" aria-pressed={faction === f} onClick={() => setFaction(f)}>
                <i style={{ ['--c' as string]: FACTION_COLOR[f] }} />
                {t(`labels.factionShort.${f}`)}
              </button>
            ))}
          </>
        }
      >
        <FilterGroup label={t('codex.element')}>
          {(['all', ...ELEMENTS] as const).map((e) => (
            <button key={e} type="button" aria-pressed={element === e} onClick={() => setElement(e)}>
              {e !== 'all' && (
                <i
                  style={{ ['--c' as string]: ELEMENT_COLOR[e], borderRadius: 1, transform: 'rotate(45deg)' }}
                />
              )}
              {e === 'all' ? t('heroes.all') : t(`labels.element.${e}`)}
            </button>
          ))}
        </FilterGroup>
        <FilterGroup label={t('ui.rarity')}>
          {(['all', ...HERO_RARITY_ORDER] as const).map((r) => (
            <button key={r} type="button" aria-pressed={rarity === r} onClick={() => setRarity(r)}>
              {r !== 'all' && <i style={{ ['--c' as string]: RARITY_COLOR[r] }} />}
              {r === 'all' ? t('heroes.all') : t(`labels.rarity.${r}`)}
            </button>
          ))}
        </FilterGroup>
        <FilterGroup label={t('codex.role')}>
          {ROLES.map((r) => (
            <button
              key={r}
              type="button"
              aria-pressed={role === r}
              onClick={() => setRole(role === r ? 'all' : r)}
            >
              {t(`labels.role.${r}`)}
            </button>
          ))}
        </FilterGroup>
        <FilterGroup label={t('heroes.sort')}>
          {(['power', 'level', 'rarity'] as Sort[]).map((s) => (
            <button key={s} type="button" aria-pressed={sort === s} onClick={() => setSort(s)}>
              {t(`heroes.sort${s[0]!.toUpperCase()}${s.slice(1)}`)}
            </button>
          ))}
          <button type="button" aria-pressed={collection} onClick={() => setCollection((c) => !c)}>
            {t('heroes.collection')}
          </button>
        </FilterGroup>
      </FilterBar>
      <div className="hgrid">
        {list.owned.map((h) => (
          <HeroTile
            key={h.uid}
            def={heroDef(h.heroId)}
            owned={h}
            inTeam={save.team.includes(h.uid)}
            onClick={() => setOpenUid(h.uid)}
          />
        ))}
        {list.missing.map((d) => (
          <HeroTile key={d.id} def={d} />
        ))}
      </div>
    </>
  );
}

const PCT = new Set(['critRate', 'critDmg']);

interface HeroNav {
  at: number;
  total: number;
  step: (d: number) => void;
}

/** Горизонтальный свайп по карточке героя: влево — следующий, вправо — предыдущий. */
function useSwipe(nav: HeroNav | undefined) {
  const start = useRef<{ x: number; y: number; t: number } | null>(null);
  if (!nav) return {};
  return {
    onTouchStart: (e: TouchEvent) => {
      const el = e.target as HTMLElement;
      // Не мешать прокрутке лент, ползункам и шторкам (портал шторки всплывает через React).
      if (e.touches.length !== 1 || el.closest('.sheet-bg, .sheet2, input, .chips, .seg, [data-noswipe]')) {
        start.current = null;
        return;
      }
      const p0 = e.touches[0]!;
      start.current = { x: p0.clientX, y: p0.clientY, t: e.timeStamp };
    },
    onTouchEnd: (e: TouchEvent) => {
      const s0 = start.current;
      start.current = null;
      if (!s0) return;
      const p1 = e.changedTouches[0];
      if (!p1) return;
      const dx = p1.clientX - s0.x;
      const dy = p1.clientY - s0.y;
      if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.6 || e.timeStamp - s0.t > 700) return;
      platform().haptics.impact('light');
      nav.step(dx < 0 ? 1 : -1);
    },
  };
}

function HeroDetail({ hero, onBack, nav }: { hero: OwnedHero; onBack: () => void; nav?: HeroNav }) {
  const t = useT();
  const save = useGame((s) => s.save)!;
  const updateSave = useGame((s) => s.updateSave);
  const showToast = useGame((s) => s.showToast);
  const [starSheet, setStarSheet] = useState(false);
  const [awakenSheet, setAwakenSheet] = useState(false);
  const [bondSheet, setBondSheet] = useState(false);
  const [comparing, setComparing] = useState(false);
  const d = heroDef(hero.heroId);
  const stats = heroStats(hero, save);
  const cap = capOf(hero);
  const inTeam = save.team.includes(hero.uid);
  const p = platform();
  const swipe = useSwipe(nav);

  const run = (fn: (s: typeof save) => unknown, ok?: string) => {
    let res: unknown;
    updateSave((s) => {
      res = fn(s);
    });
    if (typeof res === 'string') {
      showToast(t(`heroes.err.${res as ActionError}`));
      p.haptics.notify('warning');
      return false;
    }
    if (ok) showToast(ok);
    p.haptics.notify('success');
    p.audio.play('reward');
    return true;
  };

  return (
    <div className="hd" {...swipe}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <button type="button" className="btn" style={{ justifySelf: 'start' }} onClick={onBack}>
          ← {t('heroes.back')}
        </button>
        {nav && (
          <div className="hd__nav">
            <button type="button" className="btn" aria-label="‹" onClick={() => nav.step(-1)}>
              ‹
            </button>
            <span>
              {nav.at + 1}/{nav.total}
            </span>
            <button type="button" className="btn" aria-label="›" onClick={() => nav.step(1)}>
              ›
            </button>
          </div>
        )}
        <button
          type="button"
          className="btn"
          style={{ marginLeft: 'auto' }}
          onClick={() => setComparing(true)}
        >
          ⇄ {t('compare.button')}
        </button>
      </div>
      <section
        className="hd__hero"
        style={{ ['--rc' as string]: RARITY_COLOR[d.rarity], ['--fc' as string]: FACTION_COLOR[d.faction] }}
      >
        <img src={unitArtUrl(d.art)} alt={d.name} style={{ filter: skinCss(hero.skin) }} />
        <div>
          <h2>{d.name}</h2>
          <p className="hd__title">{d.title}</p>
          <Stars n={hero.stars} awaken={hero.awaken} />
          <button
            type="button"
            className={`hd__lock${hero.locked ? ' is-on' : ''}`}
            aria-pressed={!!hero.locked}
            title={t(hero.locked ? 'heroes.unlock' : 'heroes.lock')}
            onClick={() =>
              updateSave((s) => {
                setLocked(s, hero.uid, !hero.locked);
              })
            }
          >
            {hero.locked ? '🔒' : '🔓'}
          </button>
          <div className="tags" style={{ marginTop: 6 }}>
            <span className="tag" style={{ color: RARITY_COLOR[d.rarity] }}>
              {t(`labels.rarity.${d.rarity}`)}
              {isStoryHero(d) ? ` · ${t('heroes.storyTag')}` : ''}
            </span>
            <span className="tag" style={{ color: ELEMENT_COLOR[d.element] }}>
              {t(`labels.element.${d.element}`)}
            </span>
            <span className="tag">{t(`labels.role.${d.role}`)}</span>
            <span className="tag" style={{ color: FACTION_COLOR[d.faction] }}>
              {t(`labels.factionShort.${d.faction}`)}
            </span>
          </div>
          <p style={{ margin: '10px 0 0', fontSize: 13 }}>
            {t('heroes.level', { n: hero.level })} <span style={{ color: 'var(--muted)' }}>/ {cap}</span> ·{' '}
            {t('heroes.power', { n: formatNumber(heroPower(hero, save)) })}
          </p>
          <div className="xpbar">
            <i style={{ width: `${xpProgress(hero) * 100}%` }} />
          </div>
          <small style={{ color: 'var(--muted)', fontSize: 11 }}>
            {hero.level < cap
              ? `${formatNumber(hero.xp)} / ${formatNumber(heroXpToNext(hero.level))}`
              : t('heroes.maxLevel', { n: cap })}
          </small>
        </div>
      </section>
      <div className="skins">
        <small>{t('skin.title')}</small>
        {[undefined, ...SKINS].map((sk) => {
          const locked = !!sk && !skinOpen(save, hero, sk);
          const on = (hero.skin ?? undefined) === sk?.id;
          return (
            <button
              key={sk?.id ?? 'base'}
              type="button"
              className={`skin${on ? ' is-on' : ''}`}
              disabled={locked}
              title={
                locked
                  ? sk!.reward
                    ? t(`skin.from.${sk!.reward}`)
                    : t('skin.locked', { n: sk!.stars })
                  : undefined
              }
              onClick={() => {
                updateSave((s) => {
                  setHeroSkin(s, hero.uid, sk?.id);
                });
                showToast(t('skin.set'));
              }}
            >
              <img src={unitStillUrl(d.art)} alt="" style={{ filter: skinCss(sk?.id) }} />
              <span>{sk ? t(`skin.${sk.id}`) : t('skin.default')}</span>
              {locked && (
                <em>
                  🔒 {sk!.reward ? t(`skin.fromShort.${sk!.reward}`) : t('skin.need', { n: sk!.stars })}
                </em>
              )}
            </button>
          );
        })}
      </div>

      <div className="acts">
        <button
          type="button"
          className="btn"
          disabled={hero.level >= cap || save.materials.xpTome <= 0}
          onClick={() => run((s) => spendXpTomes(s, hero.uid, 1))}
        >
          {t('heroes.useTome', { n: 1 })}
        </button>
        <button
          data-tut="hero-tomax"
          type="button"
          className="btn"
          disabled={hero.level >= cap || save.materials.xpTome <= 0}
          onClick={() => run((s) => spendXpTomes(s, hero.uid, 999))}
        >
          {t('heroes.toMax')}
        </button>
        <button
          type="button"
          className="btn btn--gold"
          disabled={hero.stars >= maxStarsOf(d.rarity)}
          onClick={() => setStarSheet(true)}
        >
          {hero.stars >= maxStarsOf(d.rarity)
            ? t('heroes.starsMax', { n: maxStarsOf(d.rarity) })
            : t('heroes.starUp')}
        </button>
        <AwakenButton hero={hero} onOpen={() => setAwakenSheet(true)} />
        <button type="button" className="btn" onClick={() => setBondSheet(true)}>
          {t('bond.button', { n: hero.bond ?? 0 })}
        </button>
        <button
          type="button"
          className="btn"
          style={{ gridColumn: '1 / -1' }}
          onClick={() => {
            if (!inTeam && busyKind(save, hero.uid))
              return showToast(
                t(
                  busyKind(save, hero.uid) === 'training'
                    ? 'training.inTraining'
                    : busyKind(save, hero.uid) === 'awaken'
                      ? 'awaken.inRitualShort'
                      : 'exp.inExpedition',
                ),
              );
            if (!inTeam && save.team.length >= 5) return showToast(t('heroes.teamFull'));
            updateSave((s) =>
              setTeam(s, inTeam ? s.team.filter((u) => u !== hero.uid) : [...s.team, hero.uid]),
            );
          }}
        >
          {inTeam ? t('heroes.fromTeam') : t('heroes.toTeam')}
        </button>
      </div>
      <p className="screen-sub" style={{ margin: 0 }}>
        {t('heroes.tomes', { n: save.materials.xpTome })}
      </p>

      <section className="card">
        <h3 style={{ fontSize: 16, marginBottom: 6 }}>{t('heroes.stats')}</h3>
        <div className="stat-grid">
          {STAT_KEYS.map((k) => (
            <div key={k}>
              <span>{t(`labels.stat.${k}`)}</span>
              <b>{PCT.has(k) ? `${Math.round(stats[k] * 100)}%` : formatNumber(stats[k])}</b>
            </div>
          ))}
        </div>
      </section>

      <HeroSkills hero={hero} />

      <HeroDuos heroId={hero.heroId} />

      <HeroTalents hero={hero} />

      <HeroGear hero={hero} />

      {d.lore && (
        <section className="card">
          <h3 style={{ fontSize: 16 }}>{t('heroes.lore')}</h3>
          <p style={{ margin: '4px 0 0', color: 'var(--muted)', fontSize: 14 }}>{d.lore}</p>
        </section>
      )}

      {comparing && <HeroCompare base={hero} onClose={() => setComparing(false)} />}
      {starSheet && <StarSheet hero={hero} onClose={() => setStarSheet(false)} onRun={run} />}
      {awakenSheet && <AwakenSheet hero={hero} onClose={() => setAwakenSheet(false)} onRun={run} />}
      {bondSheet && <BondSheet hero={hero} onClose={() => setBondSheet(false)} onRun={run} />}
    </div>
  );
}

function StarSheet(props: {
  hero: OwnedHero;
  onClose: () => void;
  onRun: (fn: (s: SaveData) => unknown, ok?: string) => boolean;
}) {
  const t = useT();
  const save = useGame((s) => s.save)!;
  const { hero } = props;
  const cost = starUpCost(hero.stars, heroDef(hero.heroId).rarity);
  const [picked, setPicked] = useState<string[]>([]);
  // Для повышения звёзд нужен потолок по звёздам (у мифических он ниже их потолка уровня).
  const cap = maxLevel(hero.stars);
  const busy = busyUids(save);
  const fodder = save.heroes.filter(
    (f) => isValidFodder(hero, f) && !save.team.includes(f.uid) && !busy.has(f.uid),
  );
  const ready = hero.level >= cap;
  const toggle = (uid: string) =>
    setPicked((p) =>
      p.includes(uid) ? p.filter((u) => u !== uid) : p.length < cost.fodder ? [...p, uid] : p,
    );
  const done = (useFodder: boolean) => {
    const ok = props.onRun(
      (s) => starUp(s, hero.uid, useFodder ? picked : []),
      t('heroes.starDone', { n: hero.stars + 1 }),
    );
    if (ok) props.onClose();
  };
  return (
    <SheetBg onClick={props.onClose}>
      <div className="sheet2" onClick={(e) => e.stopPropagation()}>
        <h3>{t('heroes.starUpTitle', { n: hero.stars + 1 })}</h3>
        {!ready && <p className="screen-sub">{t('heroes.starUpNeedMax', { n: cap })}</p>}
        <p className="screen-sub" style={{ margin: 0 }}>
          {t('heroes.gold', { n: `${formatNumber(save.currencies.gold)} / ${formatNumber(cost.gold)}` })}
        </p>
        <button
          type="button"
          className="btn btn--gold"
          disabled={!ready || save.materials.starDust < cost.dust}
          onClick={() => done(false)}
        >
          {t('heroes.payDust', { have: save.materials.starDust, need: cost.dust })}
        </button>
        <p className="screen-sub" style={{ margin: '6px 0 0' }}>
          {t('heroes.payFodder', { stars: hero.stars, n: cost.fodder })}
        </p>
        <div className="hgrid">
          {fodder.map((f) => (
            <HeroTile
              key={f.uid}
              def={heroDef(f.heroId)}
              owned={f}
              selected={picked.includes(f.uid)}
              onClick={() => toggle(f.uid)}
            />
          ))}
        </div>
        <button
          type="button"
          className="btn"
          disabled={!ready || picked.length !== cost.fodder}
          onClick={() => done(true)}
        >
          {t('heroes.confirm')} ({picked.length}/{cost.fodder})
        </button>
      </div>
    </SheetBg>
  );
}
