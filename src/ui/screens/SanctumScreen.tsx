import { useMemo, useState } from 'react';
import { heroDef } from '@/content';
import { HERO_RARITY_ORDER, type HeroRarity } from '@/core/types';
import {
  CRUCIBLE,
  ESSENCE_SHOP,
  buyEssence,
  busyUids,
  crucibleChance,
  essenceBought,
  forgeHeroes,
  massReleaseList,
  releaseHeroes,
  releaseValue,
  sanctumBlock,
  type CrucibleResult,
  type MassReleaseFilter,
} from '@/game';
import { formatNumber, useT } from '@/i18n';
import { useGame } from '@/state/store';
import { platform } from '@/state/services';
import type { MaterialId, OwnedHero } from '@/save/schema';
import { unitArtUrl } from '@/assets/art';
import { HeroTile, Stars } from '../components/HeroTile';
import { MaterialIcon } from '../components/MaterialIcon';
import { RARITY_COLOR } from '../colors';
import { useNow } from '../hooks';
import './screens.css';
import './heroes.css';
import './summon.css';
import './sanctum.css';
import { SheetBg } from '../components/SheetBg';

type Tab = 'release' | 'crucible' | 'shop';

/** Святилище душ: растворение лишних героев, горнило и лавка эссенции. */
export default function SanctumScreen() {
  const t = useT();
  const save = useGame((s) => s.save)!;
  const [tab, setTab] = useState<Tab>('release');
  return (
    <div className="sanc">
      <section className="sanc__head">
        <MaterialIcon id="soulEssence" />
        <div>
          <b>{formatNumber(save.materials.soulEssence)}</b>
          <small>{t('labels.material.soulEssence')}</small>
        </div>
        <p>{t('sanctum.hint')}</p>
      </section>
      <div className="seg" role="tablist">
        {(['release', 'crucible', 'shop'] as Tab[]).map((x) => (
          <button key={x} type="button" role="tab" aria-pressed={tab === x} onClick={() => setTab(x)}>
            {t(`sanctum.tab.${x}`)}
          </button>
        ))}
      </div>
      {tab === 'release' && <Release />}
      {tab === 'crucible' && <Crucible />}
      {tab === 'shop' && <EssenceShop />}
    </div>
  );
}

function useRun() {
  const t = useT();
  const updateSave = useGame((s) => s.updateSave);
  const showToast = useGame((s) => s.showToast);
  const p = platform();
  return <R,>(
    fn: (s: NonNullable<ReturnType<typeof useGame.getState>['save']>) => R,
  ): Exclude<R, string> | null => {
    let res: R | null = null;
    updateSave((s) => {
      res = fn(s);
    });
    if (typeof res === 'string') {
      showToast(t(`sanctum.err.${res as string}`));
      p.haptics.notify('warning');
      return null;
    }
    return res as Exclude<R, string> | null;
  };
}

function sortForSanctum(list: OwnedHero[]) {
  const rank = (h: OwnedHero) => HERO_RARITY_ORDER.indexOf(heroDef(h.heroId).rarity);
  return [...list].sort((a, b) => rank(a) - rank(b) || a.stars - b.stars || a.level - b.level);
}

function Release() {
  const t = useT();
  const save = useGame((s) => s.save)!;
  const showToast = useGame((s) => s.showToast);
  const run = useRun();
  const [picked, setPicked] = useState<string[]>([]);
  const [mass, setMass] = useState(false);
  const [f, setF] = useState<MassReleaseFilter>({ maxRarity: 'rare', maxStars: 3, keepOne: true });
  const busy = busyUids(save);
  const list = useMemo(
    () => sortForSanctum(save.heroes.filter((h) => !sanctumBlock(save, h, busy))),
    [save, busy],
  );
  const chosen = list.filter((h) => picked.includes(h.uid));
  const gain = chosen.reduce(
    (a, h) => {
      const v = releaseValue(h);
      return { essence: a.essence + v.essence, tomes: a.tomes + v.tomes };
    },
    { essence: 0, tomes: 0 },
  );
  const precious = chosen.some((h) => HERO_RARITY_ORDER.indexOf(heroDef(h.heroId).rarity) >= 3);
  const [sure, setSure] = useState(false);
  const massList = massReleaseList(save, f);

  const doRelease = (uids: string[]) => {
    const r = run((s) => releaseHeroes(s, uids));
    if (!r) return;
    showToast(t('sanctum.released', { n: r.count, e: formatNumber(r.essence), tomes: r.tomes }));
    platform().audio.play('reward');
    setPicked([]);
    setSure(false);
    setMass(false);
  };

  return (
    <>
      <p className="screen-sub">{t('sanctum.releaseHint')}</p>
      <button type="button" className="btn" onClick={() => setMass(true)}>
        ♻ {t('sanctum.mass')}
      </button>
      {list.length === 0 ? (
        <p className="screen-sub">{t('sanctum.nobody')}</p>
      ) : (
        <div className="hgrid sanc__grid">
          {list.map((h) => (
            <HeroTile
              key={h.uid}
              def={heroDef(h.heroId)}
              owned={h}
              selected={picked.includes(h.uid)}
              onClick={() =>
                setPicked((p) => (p.includes(h.uid) ? p.filter((u) => u !== h.uid) : [...p, h.uid]))
              }
            />
          ))}
        </div>
      )}
      {picked.length > 0 && (
        <div className="sanc__bar">
          <span>
            {t('sanctum.gain', { n: chosen.length })} <MaterialIcon id="soulEssence" />{' '}
            {formatNumber(gain.essence)}
            {gain.tomes > 0 && (
              <>
                {' '}
                <MaterialIcon id="xpTome" /> {gain.tomes}
              </>
            )}
          </span>
          <button
            type="button"
            className="btn btn--gold"
            onClick={() => (precious && !sure ? setSure(true) : doRelease(picked))}
          >
            {precious && !sure ? t('sanctum.sureRare') : t('sanctum.release')}
          </button>
        </div>
      )}
      {mass && (
        <SheetBg onClick={() => setMass(false)}>
          <div className="sheet2" onClick={(e) => e.stopPropagation()}>
            <h3>{t('sanctum.mass')}</h3>
            <small className="screen-sub" style={{ margin: 0 }}>
              {t('sanctum.massHint')}
            </small>
            <span className="screen-sub" style={{ margin: 0 }}>
              {t('sanctum.massRarity')}
            </span>
            <div className="chips">
              {(['common', 'rare', 'epic'] as HeroRarity[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  aria-pressed={f.maxRarity === r}
                  onClick={() => setF({ ...f, maxRarity: r })}
                >
                  <i style={{ ['--c' as string]: RARITY_COLOR[r] }} />
                  {t(`labels.rarity.${r}`)}
                </button>
              ))}
            </div>
            <label className="screen-sub" style={{ margin: 0, display: 'grid', gap: 4 }}>
              {t('sanctum.massStars', { n: f.maxStars })}
              <input
                type="range"
                min={1}
                max={6}
                value={f.maxStars}
                onChange={(e) => setF({ ...f, maxStars: Number(e.target.value) })}
              />
            </label>
            <label className="sanc__check">
              <input
                type="checkbox"
                checked={f.keepOne}
                onChange={(e) => setF({ ...f, keepOne: e.target.checked })}
              />
              {t('sanctum.keepOne')}
            </label>
            <button
              type="button"
              className="btn btn--gold"
              disabled={!massList.length}
              onClick={() => doRelease(massList.map((h) => h.uid))}
            >
              {massList.length
                ? t('sanctum.massGo', {
                    n: massList.length,
                    e: formatNumber(massList.reduce((a, h) => a + releaseValue(h).essence, 0)),
                  })
                : t('sanctum.massNone')}
            </button>
          </div>
        </SheetBg>
      )}
    </>
  );
}

function Crucible() {
  const t = useT();
  const save = useGame((s) => s.save)!;
  const run = useRun();
  const [rarity, setRarity] = useState<HeroRarity>('common');
  const [picked, setPicked] = useState<string[]>([]);
  const [result, setResult] = useState<CrucibleResult | null>(null);
  const rule = CRUCIBLE.find((c) => c.from === rarity)!;
  const busy = busyUids(save);
  const list = sortForSanctum(
    save.heroes.filter((h) => heroDef(h.heroId).rarity === rarity && !sanctumBlock(save, h, busy)),
  );
  const chance = crucibleChance(save, rarity);
  const heat = save.sanctum.heat[rarity] ?? 0;
  const toggle = (uid: string) =>
    setPicked((p) =>
      p.includes(uid) ? p.filter((u) => u !== uid) : p.length < rule.count ? [...p, uid] : p,
    );

  return (
    <>
      <p className="screen-sub">{t('sanctum.crucibleHint')}</p>
      <div className="chips">
        {CRUCIBLE.map((c) => (
          <button
            key={c.from}
            type="button"
            aria-pressed={rarity === c.from}
            onClick={() => {
              setRarity(c.from);
              setPicked([]);
            }}
          >
            <i style={{ ['--c' as string]: RARITY_COLOR[c.from] }} />
            {t(`labels.rarity.${c.from}`)} ×{c.count}
          </button>
        ))}
      </div>
      <section
        className="crc"
        style={{ ['--rc' as string]: RARITY_COLOR[rule.to], ['--fc' as string]: RARITY_COLOR[rarity] }}
      >
        <div className="crc__slots">
          {Array.from({ length: rule.count }, (_, i) => {
            const h = save.heroes.find((x) => x.uid === picked[i]);
            return (
              <button key={i} type="button" className="crc__slot" onClick={() => h && toggle(h.uid)}>
                {h ? <img src={unitArtUrl(heroDef(h.heroId).art)} alt="" /> : <i>+</i>}
              </button>
            );
          })}
        </div>
        <div className="crc__odds">
          <span>{t('sanctum.chance', { rarity: t(`labels.rarity.${rule.to}`) })}</span>
          <b>{Math.round(chance * 1000) / 10}%</b>
          <div className="crc__heat">
            <i style={{ width: `${Math.min(100, (chance / Math.max(chance, 0.6)) * 100)}%` }} />
          </div>
          <small>
            {heat > 0
              ? t('sanctum.heat', { n: heat, p: Math.round(rule.heat * 1000) / 10 })
              : t('sanctum.heatCold', { p: Math.round(rule.heat * 1000) / 10 })}
          </small>
        </div>
        <button
          type="button"
          className="btn btn--gold"
          disabled={picked.length !== rule.count}
          onClick={() => {
            const r = run((s) => forgeHeroes(s, picked, Date.now()));
            if (!r) return;
            setPicked([]);
            setResult(r);
            const p = platform();
            p.audio.play(r.success ? 'victory' : 'reward');
            p.haptics.notify(r.success ? 'success' : 'warning');
          }}
        >
          {t('sanctum.forge', { n: picked.length, of: rule.count })}
        </button>
      </section>
      {list.length === 0 ? (
        <p className="screen-sub">{t('sanctum.nobodyRarity')}</p>
      ) : (
        <div className="hgrid sanc__grid">
          {list.map((h) => (
            <HeroTile
              key={h.uid}
              def={heroDef(h.heroId)}
              owned={h}
              selected={picked.includes(h.uid)}
              onClick={() => toggle(h.uid)}
            />
          ))}
        </div>
      )}
      {result && <ForgeReveal r={result} onClose={() => setResult(null)} />}
    </>
  );
}

function ForgeReveal({ r, onClose }: { r: CrucibleResult; onClose: () => void }) {
  const t = useT();
  const d = heroDef(r.hero.heroId);
  return (
    <div
      className={`crc-fx${r.success ? ' is-win' : ''}`}
      style={{ ['--rc' as string]: RARITY_COLOR[d.rarity] }}
      onClick={onClose}
      role="presentation"
    >
      <i className="crc-fx__fire" />
      <b className="crc-fx__verdict">{r.success ? t('sanctum.win') : t('sanctum.lose')}</b>
      <img src={unitArtUrl(d.art)} alt={d.name} />
      <h2>{d.name}</h2>
      <Stars n={r.hero.stars} />
      <span className="tag" style={{ color: RARITY_COLOR[d.rarity] }}>
        {t(`labels.rarity.${d.rarity}`)}
      </span>
      {!r.success && r.essence > 0 && <p>{t('sanctum.loseGain', { e: r.essence })}</p>}
      <small>{t('summon.fx.tapContinue')}</small>
    </div>
  );
}

function EssenceShop() {
  const t = useT();
  const save = useGame((s) => s.save)!;
  const showToast = useGame((s) => s.showToast);
  const run = useRun();
  const now = useNow(60_000);
  return (
    <div className="offers sanc__shop">
      {ESSENCE_SHOP.map((o) => {
        const n = essenceBought(save, o, now);
        const left = o.limit.count - n;
        const mat = Object.keys(o.reward.materials ?? {})[0] as MaterialId;
        const qty = o.reward.materials?.[mat] ?? 1;
        return (
          <div key={o.id} className="offer">
            <MaterialIcon id={mat} />
            <b>
              {t(`labels.material.${mat}`)} ×{qty}
            </b>
            <small>{t(o.limit.per === 'day' ? 'sanctum.leftDay' : 'sanctum.leftWeek', { n: left })}</small>
            <button
              type="button"
              className="btn btn--gold"
              disabled={left <= 0 || save.materials.soulEssence < o.price}
              onClick={() => {
                if (run((s) => buyEssence(s, o.id, Date.now())) === true) showToast(t('sanctum.bought'));
              }}
            >
              <MaterialIcon id="soulEssence" /> {formatNumber(o.price)}
            </button>
          </div>
        );
      })}
    </div>
  );
}
