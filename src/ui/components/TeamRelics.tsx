import { RELIC_SLOTS } from '@/content/relics';
import { relicLevel, relicSlotsOpen, relicsReady } from '@/game';
import { useT } from '@/i18n';
import { useGame } from '@/state/store';
import { RelicIcon } from './RelicIcon';

/** Осколки Зари отряда на экране «Команда» — вход в реликварий. */
export function TeamRelics() {
  const t = useT();
  const save = useGame((s) => s.save)!;
  const go = useGame((s) => s.go);
  const open = relicSlotsOpen(save);
  if (open === 0) return null;
  const ids = save.relics.slots.slice(0, RELIC_SLOTS);
  const any = ids.some(Boolean);
  return (
    <section className="card team-relics" style={{ marginTop: 10 }}>
      <div className="team-relics__row">
        {ids.slice(0, open).map((id, i) =>
          id ? (
            <RelicIcon key={i} id={id} size={34} level={relicLevel(save, id)} />
          ) : (
            <span key={i} style={{ width: 34, opacity: 0.4 }}>
              ◇
            </span>
          ),
        )}
      </div>
      <div>
        <b>✦ {t('relic.team')}</b>
        {!any && <small style={{ display: 'block' }}>{t('relic.teamNone')}</small>}
      </div>
      <button
        type="button"
        className={`btn${relicsReady(save) ? ' btn--gold' : ''}`}
        onClick={() => go('relics')}
      >
        {t('relic.teamOpen')}
      </button>
    </section>
  );
}
