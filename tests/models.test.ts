import { describe, expect, it } from 'vitest';
import catalogJson from '../public/assets/models/catalog.json';

/** Каталог 3D-моделей (собирается art/blender/build_all.py): файлы на месте, клипы и бюджет в порядке. */
const catalog = catalogJson as {
  models: Record<
    string,
    { file: string; kind: string; tris: number; bytes: number; clips: Record<string, unknown> }
  >;
};
const files = new Set(
  Object.keys(import.meta.glob('/public/assets/models/*.glb', { query: '?url', import: 'default' })).map(
    (p) => p.replace(/^.*\//, ''),
  ),
);
const REQUIRED = [
  'idle',
  'attack',
  'attack_ranged',
  'skill',
  'ult',
  'hit',
  'hit_crit',
  'stunned',
  'death',
  'revive',
  'spawn',
  'victory',
];
const LIMITS: Record<string, number> = { hero: 8000, boss: 15000, enemy: 5000, prop: 1000, location: 40000 };

describe('каталог 3D-моделей', () => {
  for (const [key, m] of Object.entries(catalog.models)) {
    it(key, () => {
      expect(files.has(m.file)).toBe(true);
      expect(m.bytes).toBeGreaterThan(0);
      expect(m.tris).toBeLessThanOrEqual(LIMITS[m.kind]!);
      if (m.kind !== 'location' && m.kind !== 'prop') expect(REQUIRED.filter((c) => !m.clips[c])).toEqual([]);
      if (m.kind === 'boss') expect(m.clips.roar).toBeTruthy();
    });
  }
  it('в каталоге нет лишних файлов', () => {
    const listed = new Set(Object.values(catalog.models).map((m) => m.file));
    expect([...files].filter((f) => !listed.has(f))).toEqual([]);
  });
});
