import { useState } from 'react';
import { useT } from '@/i18n';
import { errorText, resetPassword, signIn, signUp } from '@/state/online';

/** Вход и регистрация: экран входа перед игрой и экран аккаунта. */
export function AuthForm({ initial = 'up' }: { initial?: 'in' | 'up' }) {
  const t = useT();
  const [mode, setMode] = useState<'in' | 'up'>(initial);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nick, setNick] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setErr(null);
    setNote(null);
    try {
      await fn();
    } catch (e) {
      setErr(errorText(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="form">
      <div className="chips">
        <button type="button" aria-pressed={mode === 'up'} onClick={() => setMode('up')}>
          {t('online.signUp')}
        </button>
        <button type="button" aria-pressed={mode === 'in'} onClick={() => setMode('in')}>
          {t('online.signIn')}
        </button>
      </div>
      <form
        className="form"
        onSubmit={(e) => {
          e.preventDefault();
          void run(() => (mode === 'up' ? signUp(email, password, nick) : signIn(email, password)));
        }}
      >
        <label className="field" htmlFor="acc-email">
          {t('online.email')}
          <input
            id="acc-email"
            type="email"
            autoComplete="email"
            inputMode="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>
        <label className="field" htmlFor="acc-pass">
          {t('online.password')}
          <input
            id="acc-pass"
            type="password"
            autoComplete={mode === 'up' ? 'new-password' : 'current-password'}
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>
        {mode === 'up' && (
          <label className="field" htmlFor="acc-nick">
            {t('online.nickname')}
            <input
              id="acc-nick"
              type="text"
              autoComplete="nickname"
              maxLength={20}
              value={nick}
              onChange={(e) => setNick(e.target.value)}
              required
            />
          </label>
        )}
        {err && <p className="err">{err}</p>}
        {note && <p className="ok">{note}</p>}
        <button type="submit" className="btn btn--gold" disabled={busy}>
          {mode === 'up' ? t('online.doSignUp') : t('online.doSignIn')}
        </button>
        {mode === 'in' && (
          <button
            type="button"
            className="linkbtn"
            disabled={busy || !email.trim()}
            onClick={() =>
              void run(async () => {
                await resetPassword(email);
                setNote(t('online.resetSent'));
              })
            }
          >
            {t('online.forgot')}
          </button>
        )}
      </form>
    </div>
  );
}
