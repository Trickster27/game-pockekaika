import { useState } from 'react';
import {
  CONSTELLATIONS,
  RELICS,
  RELIC_MAX_LEVEL,
  RELIC_SLOTS,
  SLOT_CHAPTERS,
  relicDef,
  relicPower,
  relicUpgradeCost,
  type Constellation,
  type Facet,
  type RelicDef,
  type RelicEffect,
} from '@/content/relics';
import {
  relicFacet,
  relicLevel,
  relicOwned,
  relicSlotsOpen,
  resonates,
  setRelicFacet,
  socketRelic,
  socketedConstellations,
  upgradeRelic,
} from '@/game';
import { formatNumber, useI18n, useT } from '@/i18n';
import { useGame } from '@/state/store';
import { platform } from '@/state/services';
import type { SaveData } from '@/save/schema';
import { RelicIcon } from '../components/RelicIcon';
import { SheetBg } from '../components/SheetBg';
import { MaterialIcon } from '../components/MaterialIcon';
import './screens.css';
import './relics.css';

type T = ReturnType<typeof useT>;

/** Текст грани с итоговой силой. */
function effectText(t: T, e: RelicEffect, power: number): string {
  const v = e.v * power;
  const pct = (x: number) => `${Math.round(x * 100)}%`;
  switch (e.kind) {
    case 'stat':
      return t('relic.fx.stat', {
        stat: t(`labels.stat.${e.stat}`),
        v: e.stat === 'spd' ? `+${Math.round(v)}` : `+${pct(v)}`,
      });
    case 'startRegen':
      return t('relic.fx.startRegen', { n: Math.round(e.v + (power - 1) * 2) });
    default:
      return t(`relic.fx.${e.kind}`, { v: pct(v) });
  }
}

/** Реликварий: Осколки Зари — реликвии отряда с гранями Зари и Пепла. */
export default function RelicsScreen() {
  const t = useT();
  const locale = useI18n((s) => s.locale);
  const save = useGame((s) => s.save)!;
  const [pick, setPick] = useState<string | null>(null);
  const [slotPick, setSlotPick] = useState<number | null>(null);
  const open = relicSlotsOpen(save);
  const cons = socketedConstellations(save);
  const path = save.story.path;
  const L = (x: { ru: string; en: string }) => (locale === 'en' ? x.en : x.ru);
  const owned = RELICS.filter((r) => relicOwned(save, r)).length;

  return (
    <div className="rel">
      <h2 className="screen-title">{t('relic.title')}</h2>
      <p className="screen-sub">{t('relic.hint')}</p>

      <section className="rel__crown">
        <div className="rel__path">
          {t('relic.path')}:{' '}
          <b className={path >= 4 ? 'dawn' : path <= -4 ? 'ash' : ''}>
            {path >= 4 ? t('relic.dawn') : path <= -4 ? t('relic.ash') : t('relic.noPath')}
          </b>
        </div>
        <div className="rel__slots">
          {Array.from({ length: RELIC_SLOTS }, (_, i) => {
            const id = save.relics.slots[i];
            const locked = i >= open;
            return (
              <button
                key={i}
                type="button"
                className={`rel__slot${locked ? ' is-locked' : ''}${id ? ' is-full' : ''}`}
                disabled={locked}
                onClick={() => (id ? setPick(id) : setSlotPick(i))}
              >
                {locked ? (
                  <small>🔒 {t('relic.slotNeed', { n: SLOT_CHAPTERS[i]! })}</small>
                ) : id ? (
                  <>
                    <RelicIcon id={id} size={62} level={relicLevel(save, id)} />
                    <small className={relicFacet(save, id)}>
                      {relicFacet(save, id) === 'dawn' ? '☀' : '🔥'} {L(relicDef(id)!.name)}
                    </small>
                  </>
                ) : (
                  <small>+ {t('relic.empty')}</small>
                )}
              </button>
            );
          })}
        </div>
        <div className="rel__cons">
          {(Object.keys(CONSTELLATIONS) as Constellation[]).map((c) => {
            const n = cons[c] ?? 0;
            const k = CONSTELLATIONS[c];
            return (
              <span key={c} className={n >= 2 ? 'on' : ''}>
                {k.icon} {L(k.name)} {n}/3
                {n >= 2 && (
                  <em>
                    {' '}
                    · {t(`labels.stat.${k.stat}`)} +{Math.round(k.v * (n >= 3 ? 2 : 1) * 100)}%
                    {n >= 3 ? ` · ${t('relic.fullSet')}` : ''}
                  </em>
                )}
              </span>
            );
          })}
        </div>
      </section>

      <h3 className="rel__h">{t('relic.collection', { n: owned, max: RELICS.length })}</h3>
      <div className="rel__grid">
        {RELICS.map((r) => {
          const has = relicOwned(save, r);
          const lv = relicLevel(save, r.id);
          return (
            <button
              key={r.id}
              type="button"
              className={`rel__card${has ? '' : ' is-locked'}${save.relics.slots.includes(r.id) ? ' is-on' : ''}`}
              onClick={() => setPick(r.id)}
            >
              <RelicIcon id={r.id} size={52} level={lv} dim={!has} />
              <b>{L(r.name)}</b>
              {has ? (
                <span className="rel__lv">
                  {Array.from({ length: RELIC_MAX_LEVEL }, (_, i) => (
                    <i key={i} className={i < lv ? 'on' : ''} />
                  ))}
                </span>
              ) : (
                <small>{sourceText(t, r)}</small>
              )}
            </button>
          );
        })}
      </div>

      {pick && <RelicSheet id={pick} onClose={() => setPick(null)} />}
      {slotPick != null && <SlotSheet slot={slotPick} onClose={() => setSlotPick(null)} />}
    </div>
  );
}

function sourceText(t: T, r: RelicDef): string {
  const s = r.source;
  if (s.kind === 'chapter') return t('relic.src.chapter', { n: s.chapter });
  if (s.kind === 'branch') return t(`relic.src.${s.path}`);
  return t('relic.src.tower', { n: s.floor });
}

function useRun() {
  const t = useT();
  const updateSave = useGame((s) => s.updateSave);
  const showToast = useGame((s) => s.showToast);
  return (fn: (s: SaveData) => true | string, ok?: string) => {
    let r: true | string = 'locked';
    updateSave((s) => {
      r = fn(s);
    });
    const res = r as true | string;
    if (res === true) {
      if (ok) showToast(ok);
      platform().haptics.impact('light');
    } else showToast(t(`relic.err.${res}`));
    return res === true;
  };
}

/** Выбор осколка для пустого гнезда. */
function SlotSheet({ slot, onClose }: { slot: number; onClose: () => void }) {
  const t = useT();
  const locale = useI18n((s) => s.locale);
  const save = useGame((s) => s.save)!;
  const run = useRun();
  const list = RELICS.filter((r) => relicOwned(save, r));
  return (
    <SheetBg onClick={onClose}>
      <div className="sheet2" onClick={(e) => e.stopPropagation()}>
        <h3 style={{ margin: 0 }}>{t('relic.pickTitle', { n: slot + 1 })}</h3>
        {list.length === 0 && <p className="screen-sub">{t('relic.none')}</p>}
        <div className="rel__grid">
          {list.map((r) => (
            <button
              key={r.id}
              type="button"
              className={`rel__card${save.relics.slots.includes(r.id) ? ' is-on' : ''}`}
              onClick={() => {
                if (run((s) => socketRelic(s, slot, r.id), t('relic.socketed'))) onClose();
              }}
            >
              <RelicIcon id={r.id} size={48} level={relicLevel(save, r.id)} />
              <b>{locale === 'en' ? r.name.en : r.name.ru}</b>
              <small>{effectText(t, r[relicFacet(save, r.id)], 1)}</small>
            </button>
          ))}
        </div>
      </div>
    </SheetBg>
  );
}

/** Карточка осколка: грани, сияние, гнёзда. */
function RelicSheet({ id, onClose }: { id: string; onClose: () => void }) {
  const t = useT();
  const locale = useI18n((s) => s.locale);
  const save = useGame((s) => s.save)!;
  const run = useRun();
  const d = relicDef(id)!;
  const has = relicOwned(save, d);
  const lv = relicLevel(save, id);
  const facet = relicFacet(save, id);
  const cons = socketedConstellations(save);
  const full = (cons[d.constellation] ?? 0) >= 3 && save.relics.slots.includes(id);
  const slot = save.relics.slots.indexOf(id);
  const open = relicSlotsOpen(save);
  const cost = relicUpgradeCost(lv);
  const L = (x: { ru: string; en: string }) => (locale === 'en' ? x.en : x.ru);

  const facetCard = (f: Facet) => {
    const res = resonates(save, f);
    return (
      <button
        key={f}
        type="button"
        className={`rel__facet ${f}${facet === f ? ' is-on' : ''}`}
        disabled={!has}
        onClick={() => run((s) => setRelicFacet(s, id, f))}
      >
        <b>
          {f === 'dawn' ? '☀ ' + t('relic.dawn') : '🔥 ' + t('relic.ash')}
          {res && <em> · {t('relic.resonance')}</em>}
        </b>
        <span>{effectText(t, d[f], relicPower(lv, res, full))}</span>
        {facet === f && <small>{t('relic.active')}</small>}
      </button>
    );
  };

  return (
    <SheetBg onClick={onClose}>
      <div className="sheet2 rel__sheet" onClick={(e) => e.stopPropagation()}>
        <div className="rel__top">
          <RelicIcon id={id} size={84} level={lv} dim={!has} />
          <div>
            <h3 style={{ margin: 0 }}>{L(d.name)}</h3>
            <small>
              {CONSTELLATIONS[d.constellation].icon} {L(CONSTELLATIONS[d.constellation].name)} ·{' '}
              {t('relic.level', { n: lv, max: RELIC_MAX_LEVEL })}
            </small>
            <p className="rel__lore">{L(d.lore)}</p>
          </div>
        </div>
        {!has && <p className="rel__src">🔒 {sourceText(t, d)}</p>}
        <p className="screen-sub" style={{ margin: 0 }}>
          {t('relic.facetHint')}
        </p>
        <div className="rel__facets">{(['dawn', 'ash'] as Facet[]).map(facetCard)}</div>
        {has && (
          <div className="rel__acts">
            {slot >= 0 ? (
              <button type="button" className="btn" onClick={() => run((s) => socketRelic(s, slot, null))}>
                {t('relic.remove')}
              </button>
            ) : (
              Array.from({ length: open }, (_, i) => (
                <button
                  key={i}
                  type="button"
                  className="btn"
                  onClick={() => run((s) => socketRelic(s, i, id), t('relic.socketed'))}
                >
                  {t('relic.toSlot', { n: i + 1 })}
                </button>
              ))
            )}
          </div>
        )}
        {has && lv < RELIC_MAX_LEVEL && (
          <div className="rel__up">
            <span>
              <MaterialIcon id="starDust" /> {formatNumber(cost.starDust)} · 🪙 {formatNumber(cost.gold)}
              {cost.awakenSigil > 0 && (
                <>
                  {' '}
                  · <MaterialIcon id="awakenSigil" /> {cost.awakenSigil}
                </>
              )}
            </span>
            <button
              type="button"
              className="btn btn--gold"
              onClick={() => run((s) => upgradeRelic(s, id), t('relic.upgraded'))}
            >
              ✦ {t('relic.upgrade', { n: lv + 1 })}
            </button>
          </div>
        )}
      </div>
    </SheetBg>
  );
}
