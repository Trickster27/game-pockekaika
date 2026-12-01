import { mechDef, type MechId } from '@/content/mechanics';
import { useI18n, useT } from '@/i18n';
import './mech.css';

/** «Закон» главы или области: что делают враги, вторая фаза босса и как справиться. */
export function MechCard({ id, compact = false }: { id?: MechId; compact?: boolean }) {
  const t = useT();
  const locale = useI18n((s) => s.locale);
  const m = mechDef(id);
  if (!m) return null;
  const L = (x: { ru: string; en: string }) => (locale === 'en' ? x.en : x.ru);
  return (
    <details className={`mech${compact ? ' mech--compact' : ''}`} open={!compact}>
      <summary>
        <i>{m.icon}</i>
        <span>
          <small>{t('mech.law')}</small>
          <b>{L(m.name)}</b>
        </span>
      </summary>
      <p>{L(m.desc)}</p>
      <p>
        <em>{t('mech.boss')}</em> {L(m.phase)}
      </p>
      <p className="mech__tip">
        <em>{t('mech.tip')}</em> {L(m.tip)}
      </p>
    </details>
  );
}
