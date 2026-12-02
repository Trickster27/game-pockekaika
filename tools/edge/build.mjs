// Сборка Edge Function verify-battle: движок боя + контент + проверка → один файл для Supabase.
// Запуск: node tools/edge/build.mjs   (после правок боя/контента — пересобрать и заново развернуть функцию)
import { build } from 'vite';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const outDir = path.join(root, 'supabase/functions/verify-battle');
await build({
  configFile: false,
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
fs.writeFileSync(
  path.join(outDir, 'index.ts'),
  '// @ts-nocheck\n// Сгенерировано tools/edge/build.mjs — не править вручную. Edge Function verify-battle (Каэлмор).\n' + js,
);
fs.rmSync(path.join(outDir, 'index.js'));
console.log('ok', Math.round(js.length / 1024), 'KB');
