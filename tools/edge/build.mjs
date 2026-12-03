// Сборка Edge Function verify-battle: движок боя + контент + проверка → один файл для Supabase.
// Запуск: node tools/edge/build.mjs   (после правок боя/контента — пересобрать и заново развернуть функцию)
import { build } from 'vite';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
import { fingerprint } from './fingerprint.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const outDir = path.join(root, 'supabase/functions/verify-battle');
// Отпечаток исходников, попавших в функцию: тест tests/edge.test.ts сверяет его с текущим кодом,
// чтобы нельзя было закоммитить устаревшую функцию (так однажды сломалась арена после смены версии сейва).
const inputs = new Set();
await build({
  configFile: false,
  plugins: [
    {
      name: 'collect-inputs',
      buildEnd() {
        for (const id of this.getModuleIds()) {
          const f = id.split('?')[0];
          if (f.startsWith(path.join(root, 'src') + path.sep) && fs.existsSync(f)) inputs.add('/' + path.relative(root, f).split(path.sep).join('/'));
        }
      },
    },
  ],
  logLevel: 'warn',
  resolve: { alias: { '@': path.join(root, 'src') } },
  build: {
    lib: { entry: path.join(root, 'tools/edge/verify-battle.ts'), formats: ['es'], fileName: () => 'index.js' },
    outDir,
    emptyOutDir: false,
    minify: true,
    target: 'es2022',
    copyPublicDir: false,
    rollupOptions: { external: [/^npm:/] },
  },
});
// Supabase ждёт index.ts; JS — допустимый TypeScript.
const js = fs.readFileSync(path.join(outDir, 'index.js'), 'utf8');
const list = [...inputs].sort();
fs.writeFileSync(path.join(root, 'tools/edge/inputs.json'), JSON.stringify(list, null, 1) + '\n');
const fp = fingerprint(list.map((p) => [p, fs.readFileSync(path.join(root, p), 'utf8')]));
fs.writeFileSync(
  path.join(outDir, 'index.ts'),
  '// @ts-nocheck\n// Сгенерировано tools/edge/build.mjs — не править вручную. Edge Function verify-battle (Каэлмор).\n' +
    `// fingerprint: ${fp} (${list.length} файлов исходников)\n` +
    js,
);
fs.rmSync(path.join(outDir, 'index.js'));
console.log('ok', Math.round(js.length / 1024), 'KB');
