import { useState } from 'react';
import { useT } from '@/i18n';
import { changePassword, dismissRecovery, errorText, useOnline } from '@/state/online';
import { useGame } from '@/state/store';
import { SheetBg } from './SheetBg';

/** Новый пароль дважды: для экрана аккаунта и окна после ссылки из письма. */
export function PasswordForm({ onDone }: { onDone?: () => void }) {
  const t = useT();
  const [p1, setP1] = useState('');
  const [p2, setP2] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  return (
    <form
      className="form"
      onSubmit={(e) => {
        e.preventDefault();
        if (p1 !== p2) return setErr(t('online.passMismatch'));
        setBusy(true);
        setErr(null);
        changePassword(p1)
          .then(() => {
            setP1('');
            setP2('');
            useGame.getState().showToast(t('online.passChanged'));
            onDone?.();
          })
          .catch((x) => setErr(errorText(x)))
          .finally(() => setBusy(false));
      }}
    >
      <label className="field" htmlFor="pass-new">
        {t('online.newPass')}
        <input
          id="pass-new"
          type="password"
          autoComplete="new-password"
          minLength={6}
          value={p1}
          onChange={(e) => setP1(e.target.value)}
          required
        />
      </label>
      <label className="field" htmlFor="pass-new2">
        {t('online.newPass2')}
        <input
          id="pass-new2"
          type="password"
          autoComplete="new-password"
          minLength={6}
          value={p2}
          onChange={(e) => setP2(e.target.value)}
          required
        />
      </label>
      {err && <p className="err">{err}</p>}
      <button type="submit" className="btn btn--gold" disabled={busy || !p1 || !p2}>
        {t('online.passSave')}
      </button>
    </form>
  );
}

/** Окно после перехода по ссылке «сменить пароль» из письма. */
export function RecoveryModal() {
  const t = useT();
  const on = useOnline((s) => s.recovery && !!s.userId);
  if (!on) return null;
  return (
    <SheetBg onClick={() => {}}>
      <div className="sheet2" onClick={(e) => e.stopPropagation()}>
        <h3>{t('online.recoveryTitle')}</h3>
        <p className="screen-sub">{t('online.recoveryText')}</p>
        <PasswordForm />
        <button type="button" className="btn" onClick={dismissRecovery}>
          {t('online.later')}
        </button>
      </div>
    </SheetBg>
  );
}
