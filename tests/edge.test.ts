import { describe, expect, it } from 'vitest';
import inputs from '../tools/edge/inputs.json';
// @ts-expect-error — .mjs без типов: та же функция отпечатка, что и в сборке функции.
import { fingerprint } from '../tools/edge/fingerprint.mjs';
import { SAVE_VERSION } from '@/save/schema';

const sources = import.meta.glob('/src/**/*.{ts,tsx,json}', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;
const bundle = Object.values(
  import.meta.glob('/supabase/functions/verify-battle/index.ts', {
    query: '?raw',
    import: 'default',
    eager: true,
  }),
)[0] as string;

describe('функция проверки боёв verify-battle', () => {
  it('собрана из текущего кода (иначе: node tools/edge/build.mjs и заново развернуть функцию)', () => {
    const list = inputs as string[];
    expect(list.length).toBeGreaterThan(20);
    for (const p of list) expect(sources[p], `нет файла ${p}`).toBeTypeOf('string');
    const fp = fingerprint(list.map((p) => [p, sources[p]!]));
    const header = /fingerprint: ([0-9a-f]{8})/.exec(bundle)?.[1];
    expect(header, 'функция устарела: пересоберите и разверните её').toBe(fp);
  });

  it('знает текущую версию сейва', () => {
    expect(inputs as string[]).toContain('/src/save/schema.ts');
    expect(bundle).toContain(`${SAVE_VERSION}`);
  });
});
