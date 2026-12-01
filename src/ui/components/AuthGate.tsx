import { useT } from '@/i18n';
import { useOnline } from '@/state/online';
import { AuthForm } from './AuthForm';
import '../screens/online.css';
import './gate.css';

/**
 * Без аккаунта в игру не пускаем: весь прогресс хранится на сервере (защита от подделки сейвов,
 * игра с любого устройства). Пока онлайн подключается — заставка; без сети — подсказка и «Повторить».
 */
export function AuthGate() {
  const t = useT();
  const ready = useOnline((s) => s.ready);
  const kind = useOnline((s) => s.kind);
  const error = useOnline((s) => s.error);
  return (
    <div className="app gate">
      <svg className="gate__gem" viewBox="0 0 120 180" aria-hidden="true">
        <path
          d="M60 6 L10 80 L60 174 L110 80 Z"
          fill="#f0c860"
          stroke="#0a0710"
          strokeWidth="5"
          strokeLinejoin="round"
        />
        <path d="M60 6 L10 80 L60 80 Z" fill="#fff4c8" opacity=".7" />
      </svg>
      <h1 className="gate__title">{t('online.gateTitle')}</h1>
      {!ready ? (
        <p className="gate__sub">{t('online.gateLoading')}</p>
      ) : !kind ? (
        <section className="card form gate__card">
          <p className="err">{t('online.needNet')}</p>
          {error && <small className="cx-muted">{error}</small>}
          <button type="button" className="btn btn--gold" onClick={() => location.reload()}>
            {t('battle.retry')}
          </button>
        </section>
      ) : (
        <section className="card gate__card">
          <p className="gate__sub">{t('online.gateSub')}</p>
          {kind === 'demo' && <p className="demo-note">{t('online.demo')}</p>}
          <AuthForm />
        </section>
      )}
    </div>
  );
}
