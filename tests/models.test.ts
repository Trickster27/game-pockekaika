import { existsSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/** Каталог 3D-моделей (собирается art/blender/build_all.py): файлы на месте, клипы и бюджет в порядке. */
const DIR = 'public/assets/models';
const catalog = JSON.parse(readFileSync(`${DIR}/catalog.json`, 'utf8')) as {
  models: Record<
    string,
    { file: string; kind: string; tris: number; bytes: number; clips: Record<string, unknown> }
  >;
};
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
      const path = `${DIR}/${m.file}`;
      expect(existsSync(path)).toBe(true);
      expect(statSync(path).size).toBe(m.bytes);
      expect(m.tris).toBeLessThanOrEqual(LIMITS[m.kind]!);
      if (m.kind !== 'location' && m.kind !== 'prop') expect(REQUIRED.filter((c) => !m.clips[c])).toEqual([]);
      if (m.kind === 'boss') expect(m.clips.roar).toBeTruthy();
    });
  }
});
