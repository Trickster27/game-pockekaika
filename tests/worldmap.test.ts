import { describe, expect, it } from 'vitest';
import { ZONES } from '@/content/territory';
import {
  BIOMES,
  biomeWeights,
  heightAt,
  zoneCenter,
  zoneGround,
  zoneIndexAt,
} from '@/ui/components/worldmap/terrain';
import { LANDMARKS, landmarkFor } from '@/ui/components/worldmap/landmarks';

describe('3D-карта мира', () => {
  it('центр каждой зоны лежит в своей зоне и в своей области, на суше', () => {
    ZONES.forEach((z, i) => {
      const c = zoneCenter(z);
      expect(zoneIndexAt(c.x, c.z), z.id).toBe(i);
      const w = biomeWeights(c.x, c.z);
      const top = w.indexOf(Math.max(...w));
      expect(BIOMES[top], z.id).toBe(z.region);
      if (!['lake-1', 'lake-3'].includes(z.id)) expect(zoneGround(i), z.id).toBeGreaterThan(0.1);
    });
  });

  it('вокруг острова море, у вулкана Горнила — гора', () => {
    expect(heightAt(8.6, 0)).toBeLessThan(0);
    expect(heightAt(0, -8.6)).toBeLessThan(0);
    const v = zoneCenter(ZONES.find((z) => z.id === 'forge-5')!);
    expect(heightAt(v.x + 0.6, v.z)).toBeGreaterThan(1.2);
  });

  it('у каждой зоны своя постройка', () => {
    const keys = new Set(Object.values(LANDMARKS).flat());
    expect(keys.size).toBe(Object.values(LANDMARKS).flat().length);
    for (const z of ZONES) {
      const lm = landmarkFor(z.id);
      expect(lm.group.children.length, z.id).toBeGreaterThan(0);
      expect(lm.top).toBeGreaterThan(0);
    }
  });
});
