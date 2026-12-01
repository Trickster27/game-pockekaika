import * as THREE from 'three';
import { ZONES, hexXY, type RegionId, type ZoneDef } from '@/content/territory';

/**
 * Рельеф острова Каэлмор для карты войны. Всё детерминировано (одинаково у всех игроков).
 *
 * - Остров: неровная береговая линия, вокруг море; мелководье просвечивает сквозь воду.
 * - Семь областей со своим рельефом и цветом: пустоши, озёрный край собора, вулканическое Горнило,
 *   ступенчатые плато Сумрака, барханы Стеклянной пустыни, снежные пики Цитадели, лесистые Корни.
 *   Между областями — плавный переход.
 * - Зоны войны — «ячейки» вокруг центров (Вороной с искажением, чтобы границы были неровными).
 *   У каждой вершины: номер зоны (aZone), близость к границе (aEdge), свечение (aGlow — лава, мох, стекло).
 * - Тропы соединяют соседние зоны: по ним видно, куда можно двигаться.
 */

/** Масштаб: центр зоны на карте = hexXY × SCALE. */
export const SCALE = 1.15;
export const SEA = 0;
/** Индекс «не зоны» (море) в массивах шейдера. */
export const NO_ZONE = ZONES.length;

const SIZE = 18;
const SEG = 150;

// ———————— шум ————————
function hash(x: number, y: number): number {
  const h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return h - Math.floor(h);
}
function vnoise(x: number, y: number): number {
  const xi = Math.floor(x),
    yi = Math.floor(y);
  const fx = x - xi,
    fy = y - yi;
  const sx = fx * fx * (3 - 2 * fx),
    sy = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi),
    b = hash(xi + 1, yi),
    c = hash(xi, yi + 1),
    d = hash(xi + 1, yi + 1);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}
export function fbm(x: number, y: number, oct = 4): number {
  let a = 0.5,
    f = 1,
    s = 0;
  for (let i = 0; i < oct; i++) {
    s += a * vnoise(x * f, y * f);
    f *= 2.03;
    a *= 0.5;
  }
  return s / (1 - Math.pow(0.5, oct));
}
function ridged(x: number, y: number): number {
  let a = 0.5,
    f = 1,
    s = 0;
  for (let i = 0; i < 4; i++) {
    s += a * (1 - Math.abs(2 * vnoise(x * f + 17, y * f - 9) - 1));
    f *= 2.1;
    a *= 0.5;
  }
  return s / 0.9375;
}
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// ———————— зоны и области ————————
const OUTER: RegionId[] = ['mist', 'lake', 'forge', 'dusk', 'glass', 'sky'];
export const BIOMES: RegionId[] = [...OUTER, 'roots'];

export function zoneCenter(z: ZoneDef): { x: number; z: number } {
  const p = hexXY(z.q, z.r);
  return { x: p.x * SCALE, z: p.y * SCALE };
}
const CENTERS = ZONES.map(zoneCenter);
const zoneAt = (id: string) => CENTERS[ZONES.findIndex((z) => z.id === id)]!;

/** Особые места рельефа: озёра, вулкан, оазис. */
const LAKES = ['lake-1', 'lake-3'].map(zoneAt);
const VOLCANO = zoneAt('forge-5');
const OASIS = zoneAt('glass-3');
const SAP = zoneAt('roots-4');
/** Зоны, у которых место под постройку не выравнивается (вода, вулкан). */
export const NO_FLATTEN = new Set(['lake-1', 'lake-3', 'forge-5']);

/** Область каждой зоны (индекс в BIOMES). */
const ZONE_BIOME = ZONES.map((z) => BIOMES.indexOf(z.region));

/**
 * Веса областей в точке (сумма 1): по ближайшим зонам — так каждая зона целиком лежит в своей области,
 * а на стыках областей рельеф и цвет плавно перетекают друг в друга.
 */
export function biomeWeights(x: number, z: number): number[] {
  const wx = x + (fbm(x * 0.8 + 11, z * 0.8) - 0.5) * 0.9;
  const wz = z + (fbm(x * 0.8, z * 0.8 - 13) - 0.5) * 0.9;
  const w = new Array<number>(BIOMES.length).fill(0);
  for (let i = 0; i < CENTERS.length; i++) {
    const c = CENTERS[i]!;
    const d2 = (wx - c.x) ** 2 + (wz - c.z) ** 2;
    if (d2 < 9) w[ZONE_BIOME[i]!] = (w[ZONE_BIOME[i]!] ?? 0) + Math.exp(-d2 / 0.55);
  }
  const s = w.reduce((a, v) => a + v, 0);
  if (s < 1e-6) {
    // Далеко в море: по углу.
    const k = Math.round(Math.atan2(z, x) / (Math.PI / 3));
    w[((k % 6) + 6) % 6] = 1;
    return w;
  }
  return w.map((v) => v / s);
}

function biomeHeight(b: number, x: number, z: number): number {
  const n = fbm(x * 0.35, z * 0.35);
  switch (BIOMES[b]) {
    case 'mist':
      return 0.38 + fbm(x * 0.6 + 4, z * 0.6) * 0.5;
    case 'lake':
      return 0.26 + n * 0.32;
    case 'forge': {
      const d2 = (x - VOLCANO.x) ** 2 + (z - VOLCANO.z) ** 2;
      return 0.42 + ridged(x * 0.5, z * 0.5) * 0.5 + 2.4 * Math.exp(-d2 / 1.1) - 1.0 * Math.exp(-d2 / 0.05);
    }
    case 'dusk': {
      const v = 0.5 + fbm(x * 0.45 - 2, z * 0.45 + 6) * 1.3;
      const st = 0.32;
      const k = Math.floor(v / st);
      return k * st + smooth(0.78, 1, v / st - k) * st;
    }
    case 'glass':
      return 0.3 + 0.1 * Math.sin(x * 2.4 + z * 1.2 + n * 4) + n * 0.22;
    case 'sky': {
      const r = ridged(x * 0.42, z * 0.42);
      return 0.75 + r * r * 2.3;
    }
    default: {
      const rr2 = x * x + z * z;
      return 0.45 + n * 0.45 + 0.45 * Math.exp(-rr2 / 1.4);
    }
  }
}

/** Высота острова без выравнивания под постройки. */
function rawHeight(x: number, z: number, w = biomeWeights(x, z)): number {
  let h = 0;
  for (let b = 0; b < w.length; b++) if (w[b]! > 0.001) h += w[b]! * biomeHeight(b, x, z);
  // Озёра и оазис.
  for (const L of LAKES) h = h + (-0.28 - h) * Math.exp(-((x - L.x) ** 2 + (z - L.z) ** 2) / 0.4);
  h = h + (-0.08 - h) * Math.exp(-((x - OASIS.x) ** 2 + (z - OASIS.z) ** 2) / 0.07);
  h = h + (0.5 - h) * Math.exp(-((x - SAP.x) ** 2 + (z - SAP.z) ** 2) / 0.2);
  // Берег.
  const rr = Math.hypot(x, z);
  const a = Math.atan2(z, x);
  const coast = 7.25 + (fbm(Math.cos(a) * 1.6 + 5, Math.sin(a) * 1.6 + 5) - 0.5) * 2.0;
  const m = 1 - smooth(coast - 1.3, coast, rr);
  return -0.7 + (h + 0.7) * m;
}

/** Высота центров зон (под постройки) — считается один раз. */
const CENTER_H = CENTERS.map((c) => rawHeight(c.x, c.z));

/** Итоговая высота рельефа: площадки под постройки в центрах зон выровнены. */
export function heightAt(x: number, z: number): number {
  let h = rawHeight(x, z);
  for (let i = 0; i < CENTERS.length; i++) {
    if (NO_FLATTEN.has(ZONES[i]!.id)) continue;
    const c = CENTERS[i]!;
    const d2 = (x - c.x) ** 2 + (z - c.z) ** 2;
    if (d2 < 0.8) h = h + (Math.max(CENTER_H[i]!, 0.2) - h) * Math.exp(-d2 / 0.12);
  }
  return h;
}

/** Высота площадки в центре зоны. */
export function zoneGround(i: number): number {
  const z = ZONES[i]!;
  const c = CENTERS[i]!;
  if (z.id === 'forge-5') return heightAt(c.x, c.z);
  if (NO_FLATTEN.has(z.id)) return SEA + 0.02;
  return Math.max(CENTER_H[i]!, 0.2);
}

/** Зона в точке (искажённый Вороной). */
export function zoneIndexAt(x: number, z: number): number {
  const wx = x + (fbm(x * 0.8 + 11, z * 0.8) - 0.5) * 0.9;
  const wz = z + (fbm(x * 0.8, z * 0.8 - 13) - 0.5) * 0.9;
  let best = 0,
    bd = Infinity;
  for (let i = 0; i < CENTERS.length; i++) {
    const c = CENTERS[i]!;
    const d = (wx - c.x) ** 2 + (wz - c.z) ** 2;
    if (d < bd) {
      bd = d;
      best = i;
    }
  }
  return best;
}

// ———————— цвета ————————
const C = (hex: string) => new THREE.Color(hex);
const PAL: Record<RegionId, { lo: THREE.Color; hi: THREE.Color; rock: THREE.Color }> = {
  mist: { lo: C('#5e5a7e'), hi: C('#8b7fae'), rock: C('#4a4560') },
  lake: { lo: C('#3f7f6c'), hi: C('#6aa58a'), rock: C('#4e6670') },
  forge: { lo: C('#3a2826'), hi: C('#5c3e34'), rock: C('#2a1e1e') },
  dusk: { lo: C('#4a3f66'), hi: C('#6a5a8a'), rock: C('#2e2742') },
  glass: { lo: C('#d0a462'), hi: C('#e6c483'), rock: C('#b0885a') },
  sky: { lo: C('#6f9a6e'), hi: C('#9aa6bb'), rock: C('#7a8296') },
  roots: { lo: C('#3e8a43'), hi: C('#6cb05a'), rock: C('#4d6a3a') },
};
const SAND = C('#dccb96');
const SHALLOW = C('#2fa3a8');
const DEEP = C('#1b4f6e');
const SNOW = C('#f3f6ff');
const LAVA = C('#ff6a1f');
const PATH = C('#b99a6a');
const MOSS = C('#7ff0d0');
const GLASS = C('#9fe8e0');

export interface TerrainData {
  geometry: THREE.BufferGeometry;
  /** Зона каждой вершины (для выбора касанием). */
  zoneOf: Float32Array;
}

/** Отрезки троп между соседними зонами (каждая пара — один раз). */
function pathSegments(): [number, number, number, number][] {
  const out: [number, number, number, number][] = [];
  ZONES.forEach((z, i) => {
    for (const n of z.near) {
      const j = ZONES.findIndex((o) => o.id === n);
      if (j > i) {
        const a = CENTERS[i]!,
          b = CENTERS[j]!;
        out.push([a.x, a.z, b.x, b.z]);
      }
    }
  });
  return out;
}

function segDist(px: number, pz: number, s: [number, number, number, number]): number {
  const [ax, az, bx, bz] = s;
  const dx = bx - ax,
    dz = bz - az;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(px - ax - dx * t, pz - az - dz * t);
}

export function buildTerrain(): TerrainData {
  const n = SEG + 1;
  const pos = new Float32Array(n * n * 3);
  const col = new Float32Array(n * n * 3);
  const zone = new Float32Array(n * n);
  const edge = new Float32Array(n * n);
  const glow = new Float32Array(n * n);
  const H = new Float32Array(n * n);
  const segs = pathSegments();
  const step = SIZE / SEG;

  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const k = j * n + i;
      const x = -SIZE / 2 + i * step;
      const z = -SIZE / 2 + j * step;
      const h = heightAt(x, z);
      H[k] = h;
      pos[k * 3] = x;
      pos[k * 3 + 1] = h;
      pos[k * 3 + 2] = z;
      zone[k] = h > SEA - 0.05 ? zoneIndexAt(x, z) : NO_ZONE;
    }

  const c = new THREE.Color();
  const t = new THREE.Color();
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const k = j * n + i;
      const x = pos[k * 3]!,
        z = pos[k * 3 + 2]!,
        h = H[k]!;
      const hx = H[j * n + Math.min(n - 1, i + 1)]! - H[j * n + Math.max(0, i - 1)]!;
      const hz = H[Math.min(n - 1, j + 1) * n + i]! - H[Math.max(0, j - 1) * n + i]!;
      const slope = Math.hypot(hx, hz) / (2 * step);
      const w = biomeWeights(x, z);
      const nn = fbm(x * 1.3 + 7, z * 1.3);
      c.setRGB(0, 0, 0);
      let g = 0;
      for (let b = 0; b < BIOMES.length; b++) {
        const wb = w[b]!;
        if (wb < 0.001) continue;
        const reg = BIOMES[b]!;
        const p = PAL[reg];
        t.copy(p.lo).lerp(p.hi, nn);
        if (slope > 0.9) t.lerp(p.rock, Math.min(1, (slope - 0.9) * 0.8));
        if (reg === 'sky' && h > 1.55) t.lerp(SNOW, smooth(1.55, 1.9, h));
        if (reg === 'sky' && h > 0.95 && h <= 1.55) t.lerp(p.rock, 0.6);
        if (reg === 'forge') {
          const vd = Math.hypot(x - VOLCANO.x, z - VOLCANO.z);
          // Склоны вулкана светлее, по ним стекают лавовые потоки.
          if (vd < 1.6) t.lerp(C('#7a5446'), (1 - vd / 1.6) * 0.8);
          const va = Math.atan2(z - VOLCANO.z, x - VOLCANO.x);
          const stream = vd < 1.5 ? smooth(0.82, 0.97, Math.cos(va * 4 + vd * 1.5)) * (1 - vd / 1.5) : 0;
          const lava = smooth(0.9, 0.95, ridged(x * 0.9 + 40, z * 0.9 - 20)) * (h < 1.0 ? 1 : 0);
          const crater = Math.exp(-(vd * vd) / 0.05);
          const lv = Math.max(lava, stream, crater * 1.2);
          if (lv > 0) {
            t.lerp(LAVA, Math.min(1, lv));
            g += wb * Math.min(1, lv) * 1.3;
          }
        }
        if (reg === 'glass') {
          const gl = smooth(0.7, 0.8, fbm(x * 1.1 - 30, z * 1.1 + 8));
          if (gl > 0) {
            t.lerp(GLASS, gl * 0.8);
            g += wb * gl * 0.15;
          }
        }
        if (reg === 'roots') {
          const moss = smooth(0.74, 0.82, fbm(x * 2.2 + 50, z * 2.2));
          if (moss > 0) {
            t.lerp(MOSS, moss * 0.5);
            g += wb * moss * 0.35;
          }
          const sap = Math.exp(-((x - SAP.x) ** 2 + (z - SAP.z) ** 2) / 0.05);
          if (sap > 0.05) {
            t.lerp(C('#ffb43a'), sap);
            g += wb * sap;
          }
        }
        if (reg === 'mist' && nn > 0.62) t.lerp(C('#a493c8'), (nn - 0.62) * 1.5);
        c.r += t.r * wb;
        c.g += t.g * wb;
        c.b += t.b * wb;
      }
      // Тропы между соседними зонами.
      if (h > 0.05 && zone[k] !== NO_ZONE) {
        let pd = 9;
        for (const s of segs) pd = Math.min(pd, segDist(x, z, s));
        const pw = 1 - smooth(0.025, 0.055, pd);
        if (pw > 0) c.lerp(PATH, pw * 0.5);
      }
      // Берег и вода.
      if (h < 0.14) c.lerp(SAND, smooth(0.14, 0.04, h));
      if (h < SEA) c.copy(SHALLOW).lerp(DEEP, smooth(SEA, -0.6, h));
      // Склоны темнее.
      c.multiplyScalar(1 - Math.min(0.3, slope * 0.12));
      col[k * 3] = c.r;
      col[k * 3 + 1] = c.g;
      col[k * 3 + 2] = c.b;
      glow[k] = Math.min(1.4, g);
    }

  // Границы зон: вершины, у которых соседи из другой зоны.
  for (let j = 1; j < n - 1; j++)
    for (let i = 1; i < n - 1; i++) {
      const k = j * n + i;
      const zk = zone[k];
      if (zk === NO_ZONE) continue;
      let e = 0;
      for (const [di, dj, v] of [
        [1, 0, 1],
        [-1, 0, 1],
        [0, 1, 1],
        [0, -1, 1],
        [2, 0, 0.45],
        [-2, 0, 0.45],
        [0, 2, 0.45],
        [0, -2, 0.45],
      ] as const) {
        const o = zone[(j + dj) * n + i + di];
        if (o !== zk && o !== NO_ZONE) e = Math.max(e, v);
      }
      edge[k] = e;
    }

  const idx: number[] = [];
  for (let j = 0; j < SEG; j++)
    for (let i = 0; i < SEG; i++) {
      const a = j * n + i,
        b = a + 1,
        c2 = a + n,
        d = c2 + 1;
      idx.push(a, c2, b, b, c2, d);
    }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('aZone', new THREE.BufferAttribute(zone, 1));
  geo.setAttribute('aEdge', new THREE.BufferAttribute(edge, 1));
  geo.setAttribute('aGlow', new THREE.BufferAttribute(glow, 1));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return { geometry: geo, zoneOf: zone };
}

/** Случайные точки суши для декора (деревья, камни) в области; не у центров зон и не на тропах. */
export function scatter(
  region: RegionId,
  count: number,
  seed: number,
): { x: number; z: number; h: number }[] {
  const out: { x: number; z: number; h: number }[] = [];
  const segs = pathSegments();
  const bi = BIOMES.indexOf(region);
  let s = seed;
  const rnd = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
  for (let tries = 0; tries < count * 30 && out.length < count; tries++) {
    const x = (rnd() - 0.5) * 15;
    const z = (rnd() - 0.5) * 15;
    const w = biomeWeights(x, z);
    if (w[bi]! < 0.7) continue;
    const h = heightAt(x, z);
    if (h < 0.15) continue;
    if (CENTERS.some((c) => (c.x - x) ** 2 + (c.z - z) ** 2 < 0.45)) continue;
    if (segs.some((sg) => segDist(x, z, sg) < 0.14)) continue;
    out.push({ x, z, h });
  }
  return out;
}
