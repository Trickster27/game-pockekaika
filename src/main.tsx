import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/philosopher/cyrillic-700.css';
import '@fontsource/philosopher/latin-700.css';
import '@fontsource/golos-text/cyrillic-400.css';
import '@fontsource/golos-text/cyrillic-500.css';
import '@fontsource/golos-text/cyrillic-600.css';
import '@fontsource/golos-text/latin-400.css';
import '@fontsource/golos-text/latin-600.css';
import './styles/global.css';
import { App } from './ui/App';
import { boot } from './state/boot';
import { registerPwa } from './pwa';

void boot();

// Демо-сборка: доступ к состоянию для автопроверок экранов (Playwright). В настоящей сборке нет.
if (import.meta.env.MODE === 'demo') {
  void import('./state/store').then((m) => {
    (window as unknown as { __game?: unknown }).__game = m.useGame;
  });
}
registerPwa();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
