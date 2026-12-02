import { useState } from 'react';
import {
  DUNGEONS,
  DUNGEON_LEVELS,
  DUNGEON_TIERS,
  SETS,
  dungeonMilestone,
  dungeonTier,
  dungeonEnemyLevel,
  dungeonEnergy,
  enemyDef,
  type DungeonId,
  type DungeonTier,
} from '@/content';
import {
  TRIAL_ATTEMPTS,
  isDungeonLevelUnlocked,
  teamPower,
  trialAttemptsLeft,
  trialReward,
  trialToday,
} from '@/game';
import { RewardChips } from '../components/RewardChips';
import { formatNumber, useT } from '@/i18n';
import { useGame } from '@/state/store';
import { canSweepDungeon, startDungeon, sweepDungeon } from '@/state/actions';
import { SweepButtons } from '../components/SummaryModal';
import { platform } from '@/state/services';
import { unitStillUrl } from '@/assets/art';
import { IconEnergy } from '../components/icons';
import { MaterialIcon } from '../components/MaterialIcon';
import type { MaterialId } from '@/save/schema';
import { useNow } from '../hooks';
import './screens.css';
import './heroes.css';
import './campaign.css';
import './trial.css';
import { HelperButton } from '../components/HelperButton';

const COLORS: Record<DungeonId, string> = {
  crypt: '#4fd6e0',
  starcave: '#a37cff',
  forgevault: '#ff7a2a',
  skyspire: '#7fb8ff',
};

export default function DungeonsScreen() {
  const t = useT();
  const save = useGame((s) => s.save)!;
  const go = useGame((s) => s.go);
  const now = useNow(30_000);
  const [id, setId] = useState<DungeonId>('crypt');
  const d = DUNGEONS.find((x) => x.id === id)!;
  const maxDone = save.dungeons[id] ?? 0;
  const [level, setLevel] = useState(Math.min(DUNGEON_LEVELS, maxDone + 1));
  const pick = (nid: DungeonId) => {
    setId(nid);
    const nl = Math.min(DUNGEON_LEVELS, (save.dungeons[nid] ?? 0) + 1);
    setLevel(nl);
    setView(dungeonTier(nl));
  };
  const unlocked = isDungeonLevelUnlocked(save, id, level);
  const tier = dungeonTier(level);
  const tierDef = DUNGEON_TIERS.find((x) => x.id === tier)!;
  const mech = d.mechanics[tier];
  const [view, setView] = useState<DungeonTier>(tier);
  return (
    <>
      <h2 className="screen-title">{t('dungeons.title')}</h2>
      <p className="screen-sub">{t('dungeons.subtitle')}</p>
      <button type="button" className="trial-entry" onClick={() => go('trial')}>
        <RewardChips r={trialReward(trialToday(now)[0]!, 1)} />
        <span>
          <b>{t('trial.title')}</b>
          <small>
            {trialToday(now).length > 1 ? t('trial.allToday') : t(`trial.kind.${trialToday(now)[0]}`)} ·{' '}
            {t('trial.attempts', { n: trialAttemptsLeft(save, now), max: TRIAL_ATTEMPTS })}
          </small>
        </span>
        <span className="go-card__arrow">›</span>
        {trialAttemptsLeft(save, now) > 0 && <i className="dot" />}
      </button>
      <div className="dg-cards">
        {DUNGEONS.map((x) => (
          <button
            key={x.id}
            type="button"
            className="dg"
            aria-pressed={x.id === id}
            style={{ ['--c' as string]: COLORS[x.id] }}
            onClick={() => pick(x.id)}
          >
            <b>{x.name}</b>
            <span>{x.desc}</span>
            <span>
              {t('dungeons.cleared')}: {save.dungeons[x.id] ?? 0}/{DUNGEON_LEVELS}
            </span>
          </button>
        ))}
      </div>
      <section className="stage-panel" style={{ position: 'static', marginTop: 12 }}>
        <small>{d.name}</small>
        <div className="dtiers" role="tablist">
          {DUNGEON_TIERS.map((x) => (
            <button
              key={x.id}
              type="button"
              role="tab"
              aria-pressed={view === x.id}
              className={`dtier dtier--${x.id}`}
              onClick={() => setView(x.id)}
            >
              <b>{t(`dungeons.tier.${x.id}`)}</b>
              <small>
                {save.player.level < x.playerLevel
                  ? t('dungeons.tierLocked', { n: x.playerLevel })
                  : `${Math.max(0, Math.min(10, maxDone - x.from + 1))}/10`}
              </small>
            </button>
          ))}
        </div>
        <div className="dlevels">
          {(() => {
            const tv = DUNGEON_TIERS.find((x) => x.id === view)!;
            return Array.from({ length: tv.to - tv.from + 1 }, (_, i) => tv.from + i).map((n) => (
              <button
                key={n}
                type="button"
                aria-pressed={n === level}
                className={`${n <= maxDone ? 'done' : ''}${dungeonMilestone(n) ? ' ms' : ''}`}
                disabled={!isDungeonLevelUnlocked(save, id, n)}
                onClick={() => setLevel(n)}
              >
                {n}
              </button>
            ));
          })()}
        </div>
        {save.player.level < tierDef.playerLevel && (
          <p className="tr-note">{t('dungeons.needLevel', { n: tierDef.playerLevel })}</p>
        )}
        {(mech.ccImmune || mech.enrage || mech.thorns) && (
          <div className="dmech">
            <b>{t('dungeons.bossMech')}</b>
            {mech.ccImmune && <span>{t('dungeons.mech.cc')}</span>}
            {mech.enrage && <span>{t('dungeons.mech.enrage', { p: Math.round(mech.enrage * 100) })}</span>}
            {mech.thorns && <span>{t('dungeons.mech.thorns', { p: Math.round(mech.thorns * 100) })}</span>}
          </div>
        )}
        {dungeonMilestone(level) && level > maxDone && (
          <div className="dms">
            🎁 {t('dungeons.milestone', { n: level })}
            <RewardChips r={dungeonMilestone(level)!} />
          </div>
        )}
        <div className="foes">
          {[...d.minions, d.boss].map((e) => (
            <span key={e} className={`foe${e === d.boss ? ' foe--boss' : ''}`} title={enemyDef(e).name}>
              <img src={unitStillUrl(enemyDef(e).art)} alt="" />
              {t('ui.lvl', { n: dungeonEnemyLevel(level) })}
            </span>
          ))}
        </div>
        <div className="pw">
          {t('dungeons.drops')}:{' '}
          {d.gearSets
            ? t('dungeons.gearDrop', {
                sets: SETS.filter((s) => d.gearSets!.includes(s.id))
                  .map((s) => s.name)
                  .join(', '),
              })
            : Object.keys(d.materials ?? {})
                .map((m) => t(`labels.material.${m}`))
                .join(', ')}
        </div>
        {(d.materials || (tier !== 'normal' && d.hardMaterials)) && (
          <div className="rw-inline">
            {Object.keys({
              ...(d.materials ?? {}),
              ...(tier !== 'normal' ? (d.hardMaterials ?? {}) : {}),
            }).map((m) => (
              <span key={m}>
                <MaterialIcon id={m as MaterialId} />
                {t(`labels.material.${m}`)}
              </span>
            ))}
          </div>
        )}
        <div className="pw">
          {t('campaign.power')} <b>{formatNumber(teamPower(save))}</b>
        </div>
        <button
          type="button"
          className="btn btn--gold"
          disabled={!unlocked}
          onClick={() => {
            platform().haptics.impact('medium');
            startDungeon(id, level);
          }}
        >
          {t('dungeons.fight')} · <IconEnergy /> {dungeonEnergy(level)}
        </button>
        <HelperButton disabled={!unlocked} onStart={(hp) => startDungeon(id, level, hp)} />
        {canSweepDungeon(id, level) && (
          <SweepButtons
            hint={t('sweep.dhint')}
            cost={dungeonEnergy(level)}
            onSweep={(n) => sweepDungeon(id, level, n)}
          />
        )}
      </section>
    </>
  );
}
