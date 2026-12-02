import { markFeatureSeen, newFeature } from '@/game';
import { useT } from '@/i18n';
import { useGame, type ScreenId } from '@/state/store';
import { platform } from '@/state/services';
import { unitArtUrl } from '@/assets/art';
import { SheetBg } from './SheetBg';
import './feature.css';

/** «Открыто новое»: карточка нового раздела в лагере — по одной, после обучения. */
export function FeatureUnlock() {
  const t = useT();
  const save = useGame((s) => s.save);
  const screen = useGame((s) => s.screen);
  const updateSave = useGame((s) => s.updateSave);
  const go = useGame((s) => s.go);
  if (!save || screen !== 'camp' || !save.tutorial.done) return null;
  const f = newFeature(save);
  if (!f) return null;
  const close = (open: boolean) => {
    updateSave((s) => markFeatureSeen(s, f.id));
    if (open) {
      platform().audio.play('reward');
      go(f.screen as ScreenId);
    }
  };
  return (
    <SheetBg onClick={() => close(false)}>
      <div className="sheet2 feat" onClick={(e) => e.stopPropagation()}>
        <img className="feat__mentor" src={unitArtUrl('selesta')} alt="" />
        <small>{t('feature.new')}</small>
        <div className="feat__icon">{f.icon}</div>
        <h3>{t(`feature.${f.id}.name`)}</h3>
        <p>{t(`feature.${f.id}.desc`)}</p>
        <div className="feat__acts">
          <button type="button" className="btn" onClick={() => close(false)}>
            {t('feature.later')}
          </button>
          <button type="button" className="btn btn--gold" onClick={() => close(true)}>
            {t('feature.go')}
          </button>
        </div>
      </div>
    </SheetBg>
  );
}
