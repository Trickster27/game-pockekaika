import { useEffect, useState } from 'react';
import { HELPERS_PER_DAY, helperSpec } from '@/game';
import type { UnitSpec } from '@/core/battle';
import type { HelperState } from '@/online/socialTypes';
import { heroDef } from '@/content';
import { useT } from '@/i18n';
import { errorText, onlineBackend, useOnline } from '@/state/online';
import { useGame } from '@/state/store';
import { unitStillUrl } from '@/assets/art';
import { SheetBg } from './SheetBg';
import './helper.css';

/**
 * «С другом»: позвать сильнейшего героя друга в этот бой (3 раза в день, по разу от друга).
 * Друг получает очки дружбы. Сам бой запускает onStart с героем друга.
 */
export function HelperButton({
  onStart,
  disabled,
}: {
  onStart: (helper: UnitSpec) => void;
  disabled?: boolean;
}) {
  const t = useT();
  const friends = useOnline((s) => s.friends).filter((f) => f.status === 'accepted');
  const [open, setOpen] = useState(false);
  const [st, setSt] = useState<HelperState | null>(null);
  const [busy, setBusy] = useState(false);
  const showToast = useGame((s) => s.showToast);
  const be = onlineBackend();
  useEffect(() => {
    if (!open || !be) return;
    void be
      .helperState()
      .then(setSt)
      .catch(() => setSt({ used: [], left: HELPERS_PER_DAY, points: 0 }));
  }, [open, be]);
  if (!be || !friends.length) return null;
  const pick = async (id: string) => {
    if (busy) return;
    setBusy(true);
    try {
      const u = await be.useHelper(id);
      setOpen(false);
      showToast(t('helper.joined', { name: heroDef(u.defId).name }));
      onStart(helperSpec(u));
    } catch (e) {
      showToast(errorText(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <button type="button" className="btn helper-btn" disabled={disabled} onClick={() => setOpen(true)}>
        🤝 {t('helper.button')}
      </button>
      {open && (
        <SheetBg onClick={() => setOpen(false)}>
          <div className="sheet2 helper" onClick={(e) => e.stopPropagation()}>
            <h3>{t('helper.title')}</h3>
            <p className="screen-sub" style={{ margin: 0 }}>
              {t('helper.hint', { n: st?.left ?? '…', max: HELPERS_PER_DAY })}
            </p>
            <div className="helper__list">
              {friends.map((f) => {
                const used = st?.used.includes(f.profile.id) ?? false;
                return (
                  <button
                    key={f.profile.id}
                    type="button"
                    className="helper__row"
                    disabled={busy || used || (st?.left ?? 1) <= 0}
                    onClick={() => void pick(f.profile.id)}
                  >
                    <img src={unitStillUrl(f.profile.avatar)} alt="" />
                    <span>
                      <b>{f.profile.nickname}</b>
                      <small>{t('helper.meta', { lvl: f.profile.level, power: f.profile.power })}</small>
                    </span>
                    <em>{used ? t('helper.used') : t('helper.call')}</em>
                  </button>
                );
              })}
            </div>
          </div>
        </SheetBg>
      )}
    </>
  );
}
