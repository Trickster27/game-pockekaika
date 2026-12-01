import { DUO_MAX_RANK, duoComboMult, duoStatMult, duosOf, heroDef, type DuoDef } from '@/content';
import { duoOwned, duoProgress } from '@/game';
import { useI18n, useT } from '@/i18n';
import { unitStillUrl } from '@/assets/art';
import { useGame } from '@/state/store';
import type { SaveData } from '@/save/schema';
import './duos.css';

/** Подпись бонуса связки на её близости. */
function duoBonusText(t: ReturnType<typeof useT>, d: DuoDef, rank: number): string {
  const v = d.value * duoStatMult(rank);
  const val = d.stat === 'spd' ? `+${Math.round(v)}` : `+${Math.round(v * 100)}%`;
  return `${t(`labels.stat.${d.stat}`)} ${val}`;
}

function DuoCard({ d, save, self }: { d: DuoDef; save: SaveData; self?: string }) {
  const t = useT();
  const locale = useI18n((s) => s.locale);
  const L = (x: { ru: string; en: string }) => (locale === 'en' ? x.en : x.ru);
  const own = duoOwned(save, d);
  const p = duoProgress(save, d.id);
  const order = self && d.heroes[1] === self ? [d.heroes[1], d.heroes[0]] : d.heroes;
  return (
    <div className={`duo${own[0] && own[1] ? '' : ' is-locked'}`}>
      <div className="duo__pair">
        {order.map((id) => {
          const has = own[d.heroes.indexOf(id)];
          return (
            <span key={id} className={`duo__ava${has ? '' : ' no'}`} title={heroDef(id).name}>
              <img src={unitStillUrl(heroDef(id).art)} alt="" />
              <small>{heroDef(id).name}</small>
            </span>
          );
        })}
        <i className="duo__link">⚭</i>
      </div>
      <div className="duo__body">
        <b>{L(d.name)}</b>
        <p className="duo__lore">{L(d.lore)}</p>
        <p className="duo__line">
          <em>{t('duo.bonus')}</em> {duoBonusText(t, d, p.rank)}
        </p>
        <p className="duo__line">
          <em>{t('duo.combo')}</em> {L(d.combo)}
          {p.rank > 1 && <span className="duo__boost"> ×{duoComboMult(p.rank).toFixed(2)}</span>}
        </p>
        <div className="duo__rank">
          <span>
            {Array.from({ length: DUO_MAX_RANK }, (_, i) => (
              <i key={i} className={i < p.rank ? 'on' : ''} />
            ))}
          </span>
          <small>{p.next == null ? t('duo.max') : t('duo.progress', { n: p.wins, need: p.next })}</small>
        </div>
        {!(own[0] && own[1]) && <small className="duo__need">{t('duo.need')}</small>}
      </div>
    </div>
  );
}

/** Связки героя (в карточке героя). */
export function HeroDuos({ heroId }: { heroId: string }) {
  const t = useT();
  const save = useGame((s) => s.save)!;
  const list = duosOf(heroId);
  if (!list.length) return null;
  return (
    <section className="card duos">
      <h3 style={{ fontSize: 16, marginBottom: 4 }}>{t('duo.title')}</h3>
      <p className="screen-sub" style={{ margin: '0 0 6px' }}>
        {t('duo.hint')}
      </p>
      {list.map((d) => (
        <DuoCard key={d.id} d={d} save={save} self={heroId} />
      ))}
    </section>
  );
}

/** Активные связки отряда (экран «Команда»). */
export function TeamDuos({ duos }: { duos: DuoDef[] }) {
  const t = useT();
  const locale = useI18n((s) => s.locale);
  const save = useGame((s) => s.save)!;
  if (!duos.length) return null;
  return (
    <section className="card bonus duos-team" style={{ marginTop: 10 }}>
      <b>⚭ {t('duo.active')}</b>
      {duos.map((d) => {
        const p = duoProgress(save, d.id);
        return (
          <span key={d.id}>
            <b>{locale === 'en' ? d.name.en : d.name.ru}</b> · {duoBonusText(t, d, p.rank)} ·{' '}
            {t('duo.rankN', { n: p.rank })}
          </span>
        );
      })}
    </section>
  );
}
