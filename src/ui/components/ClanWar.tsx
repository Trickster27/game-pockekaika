import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import { ZONES, regionDef, zoneDef } from '@/content/territory';
import { WAR, canAttackZone, warIncome } from '@/game';
import { formatNumber, useI18n, useT } from '@/i18n';
import { claimWarIncomeAction, loadWar, startWarBattle } from '@/state/clan';
import type { WarState } from '@/online/clanTypes';
import type { MapZoneLook } from './WorldMap3D';
import { RewardChips } from './RewardChips';
import { MechCard } from './MechCard';
import { REGION_MECH } from '@/content/mechanics';
import { formatDuration, useNow } from '../hooks';
import './war.css';

const WorldMap3D = lazy(() => import('./WorldMap3D'));

/** Вкладка «Война»: 3D-карта мира, зоны кланов, атака и защита, доход с земель. */
export function ClanWar() {
  const t = useT();
  const locale = useI18n((s) => s.locale);
  const now = useNow(30_000);
  const [st, setSt] = useState<WarState | null>(null);
  const [sel, setSel] = useState<string | null>(null);
  const reload = useCallback(() => {
    void loadWar().then(setSt);
  }, []);
  useEffect(reload, [reload]);

  const looks = useMemo(() => {
    const out: Record<string, MapZoneLook> = {};
    if (!st) return out;
    for (const z of ZONES) {
      const owner = st.owners[z.id] ?? null;
      out[z.id] = {
        owner,
        color: owner ? (st.clans[owner]?.color ?? '#ffffff') : null,
        tag: owner ? st.clans[owner]?.tag : undefined,
        mine: owner === st.myClan,
        attackable: canAttackZone(z.id, st.myClan, st.owners) && owner !== st.myClan,
      };
    }
    return out;
  }, [st]);

  if (!st) return <p className="screen-sub">{t('war.loading')}</p>;
  const myZones = ZONES.filter((z) => st.owners[z.id] === st.myClan);
  const income = warIncome(myZones);
  const z = sel ? zoneDef(sel) : null;
  const owner = z ? (st.owners[z.id] ?? null) : null;
  const ownerInfo = owner ? st.clans[owner] : null;
  const rows = z ? st.today.filter((x) => x.zone === z.id) : [];
  const mine = rows.find((x) => x.clan === st.myClan);
  const rival = rows.find((x) => x.clan !== st.myClan);
  const canHit = z ? canAttackZone(z.id, st.myClan, st.owners) : false;
  const ownDef = owner === st.myClan;
  const resetIn = (Math.floor(now / 86_400_000) + 1) * 86_400_000 - now;

  return (
    <div className="war">
      <div className="war__head">
        <div>
          <b>{t('war.title')}</b>
          <small>{t('war.reset', { time: formatDuration(resetIn) })}</small>
        </div>
        <span className="war__atk">
          ⚔ {st.attacksLeft}/{WAR.attacksPerDay}
        </span>
      </div>
      <div className="war__map">
        <Suspense fallback={<p className="screen-sub">{t('war.loading')}</p>}>
          <WorldMap3D looks={looks} selected={sel} onSelect={setSel} />
        </Suspense>
        <small className="war__hint">{t('war.hint')}</small>
      </div>
      <div className="war__legend">
        <span>
          <i
            style={{ background: st.myClan ? (st.clans[st.myClan]?.color ?? 'var(--gold)') : 'var(--gold)' }}
          />
          {t('war.lgMine')}
        </span>
        <span>
          <i style={{ background: 'transparent', boxShadow: '0 0 0 2px #ffc850' }} />
          {t('war.lgAtk')}
        </span>
        <span>
          <i style={{ background: '#3a3046' }} />
          {t('war.lgFree')}
        </span>
      </div>

      {z ? (
        <section className="war__zone" style={{ ['--rc' as string]: regionDef(z.region).color }}>
          <div className="war__zhead">
            <b>{locale === 'en' ? z.name.en : z.name.ru}</b>
            <span>
              {locale === 'en' ? regionDef(z.region).name.en : regionDef(z.region).name.ru} ·{' '}
              {t('war.tier', { n: z.tier })}
            </span>
          </div>
          <p className="war__owner">
            {ownerInfo ? (
              <>
                {t('war.owner')}:{' '}
                <b style={{ color: ownerInfo.color }}>
                  [{ownerInfo.tag}] {ownerInfo.name}
                </b>
              </>
            ) : (
              t('war.free')
            )}
          </p>
          <div className="war__pts">
            <span>
              {t('war.garrison')}: <b>{formatNumber(WAR.garrison[z.tier])}</b>
            </span>
            {mine && (
              <span>
                {t(ownDef ? 'war.ourDef' : 'war.ourAtk')}: <b>{formatNumber(ownDef ? mine.def : mine.atk)}</b>
              </span>
            )}
            {rival && (
              <span>
                {t('war.rival', { tag: st.clans[rival.clan]?.tag ?? '?' })}:{' '}
                <b>{formatNumber(rival.atk + rival.def)}</b>
              </span>
            )}
          </div>
          <MechCard id={REGION_MECH[z.region]} compact />
          <div className="war__yield">
            <small>{t('war.yield')}:</small>
            <RewardChips r={warIncome([z])} />
          </div>
          <button
            type="button"
            className="btn btn--gold"
            disabled={!canHit || st.attacksLeft <= 0}
            onClick={() => void startWarBattle(z.id, reload)}
          >
            {!canHit
              ? t('war.unreachable')
              : st.attacksLeft <= 0
                ? t('war.noAttacks')
                : ownDef
                  ? t('war.defend')
                  : t('war.attack')}
          </button>
        </section>
      ) : (
        <p className="screen-sub">{t('war.pick')}</p>
      )}

      <section className="war__income">
        <div>
          <b>{t('war.ourLands', { n: myZones.length })}</b>
          {myZones.length > 0 && <RewardChips r={income} />}
        </div>
        <button
          type="button"
          className="btn"
          disabled={st.incomeClaimed || myZones.length === 0}
          onClick={() => void claimWarIncomeAction(reload)}
        >
          {st.incomeClaimed ? t('war.claimed') : t('war.claim')}
        </button>
      </section>
      <details className="war__rules">
        <summary>{t('war.rulesTitle')}</summary>
        <p>{t('war.rules', { n: WAR.attacksPerDay, max: WAR.maxIncomeZones })}</p>
      </details>
    </div>
  );
}
