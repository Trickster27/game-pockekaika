import { FRIEND_SHOP, buyFriendOffer, friendShopBought } from '@/game';
import { useT } from '@/i18n';
import { errorText, onlineBackend } from '@/state/online';
import { useGame } from '@/state/store';
import { platform } from '@/state/services';
import { RewardChips } from './RewardChips';
import { useNow } from '../hooks';
import './helper.css';

/** Очки дружбы: забрать то, что принесли друзья, и потратить в лавке дружбы. */
export function FriendPoints() {
  const t = useT();
  const save = useGame((s) => s.save)!;
  const updateSave = useGame((s) => s.updateSave);
  const showToast = useGame((s) => s.showToast);
  const now = useNow(60_000);
  const be = onlineBackend();
  const claim = async () => {
    if (!be) return;
    try {
      const n = await be.claimFriendPoints();
      if (n > 0) {
        updateSave((s) => {
          s.friendPoints += n;
        });
        platform().audio.play('reward');
        showToast(t('helper.claimed', { n }));
      } else showToast(t('helper.none'));
    } catch (e) {
      showToast(errorText(e));
    }
  };
  return (
    <section className="card fpts">
      <div className="fpts__head">
        <b>🤝 {t('helper.points', { n: save.friendPoints })}</b>
        <button type="button" className="btn" onClick={() => void claim()}>
          {t('helper.claim')}
        </button>
      </div>
      <small className="cx-muted">{t('helper.shopHint')}</small>
      <b className="fpts__shop">{t('helper.shop')}</b>
      {FRIEND_SHOP.map((o) => {
        const n = friendShopBought(save, o.id, now);
        return (
          <div key={o.id} className="fpts__item">
            <RewardChips r={o.reward} />
            <small>{t('helper.limit', { n, max: o.limit })}</small>
            <button
              type="button"
              className="btn btn--gold"
              disabled={n >= o.limit}
              onClick={() => {
                let r: ReturnType<typeof buyFriendOffer> = 'none';
                updateSave((s) => {
                  r = buyFriendOffer(s, o.id, Date.now());
                });
                const res = r as ReturnType<typeof buyFriendOffer>;
                if (res === true) platform().audio.play('reward');
                else showToast(t(`helper.err.${res}`));
              }}
            >
              🤝 {o.price}
            </button>
          </div>
        );
      })}
    </section>
  );
}
