/**
 * Карта мира для войны кланов: шестиугольная карта радиуса 3 (37 зон).
 * Шесть внешних регионов — земли из сюжета (по главам), в центре — Корни мира и Сердце мира.
 * Кольцо 3 — края карты (ярус 1, отсюда начинают все кланы), кольцо 2 — ярус 2,
 * кольцо 1 — Корни мира (ярус 3), центр — Сердце мира (ярус 4).
 */
export type RegionId = 'mist' | 'lake' | 'forge' | 'dusk' | 'glass' | 'sky' | 'roots';

export interface RegionDef {
  id: RegionId;
  name: { ru: string; en: string };
  color: string;
}

export const REGIONS: RegionDef[] = [
  { id: 'mist', name: { ru: 'Мглистые пустоши', en: 'Misty Wastes' }, color: '#7a5ab8' },
  { id: 'lake', name: { ru: 'Затонувший собор', en: 'Sunken Cathedral' }, color: '#2f8aa6' },
  { id: 'forge', name: { ru: 'Горнило Бездны', en: 'Abyssal Forge' }, color: '#c8402a' },
  { id: 'dusk', name: { ru: 'Сумрачный предел', en: 'Dusk Reach' }, color: '#4a3a7a' },
  { id: 'glass', name: { ru: 'Стеклянная пустыня', en: 'Glass Desert' }, color: '#c8904a' },
  { id: 'sky', name: { ru: 'Небесная цитадель', en: 'Sky Citadel' }, color: '#7fb8ff' },
  { id: 'roots', name: { ru: 'Корни мира', en: 'Roots of the World' }, color: '#5fb070' },
];

export interface ZoneDef {
  id: string;
  region: RegionId;
  /** Осевые координаты шестиугольника. */
  q: number;
  r: number;
  /** 1 — край карты, 4 — Сердце мира. */
  tier: 1 | 2 | 3 | 4;
  /** Соседние зоны. */
  near: string[];
  name: { ru: string; en: string };
}

const RING_SECTORS: RegionId[] = ['mist', 'lake', 'forge', 'dusk', 'glass', 'sky'];
const NAMES: Record<RegionId, [string, string][]> = {
  mist: [
    ['Врата Мглы', 'Mist Gates'],
    ['Плачущие камни', 'Weeping Stones'],
    ['Сгоревший хутор', 'Burned Hamlet'],
    ['Тропа гончих', 'Hound Trail'],
    ['Колодец имён', 'Well of Names'],
  ],
  lake: [
    ['Холодное озеро', 'Cold Lake'],
    ['Окно-роза', 'Rose Window'],
    ['Неф угрей', 'Eel Nave'],
    ['Хор без голоса', 'Voiceless Choir'],
    ['Глубинная казна', 'Deep Vault'],
  ],
  forge: [
    ['Лавовые реки', 'Lava Rivers'],
    ['Кузня Пепла', 'Ash Smithy'],
    ['Наковальня', 'The Anvil'],
    ['Цепной двор', 'Chain Yard'],
    ['Главная кузня', 'Great Forge'],
  ],
  dusk: [
    ['Ущелье волков', 'Wolf Gorge'],
    ['Лампа полудня', 'Noon Lamp'],
    ['Храм тени', 'Shadow Temple'],
    ['Трон затмения', 'Eclipse Throne'],
    ['Серый рассвет', 'Grey Dawn'],
  ],
  glass: [
    ['Кромка стекла', 'Glass Rim'],
    ['Поющие барханы', 'Singing Dunes'],
    ['Оазис миражей', 'Mirage Oasis'],
    ['Храм дюн', 'Dune Temple'],
    ['Стеклянный лес', 'Glass Forest'],
  ],
  sky: [
    ['Облачный мост', 'Cloud Bridge'],
    ['Шпиль клятв', 'Oath Spire'],
    ['Мост молний', 'Lightning Bridge'],
    ['Казна бурь', 'Storm Vault'],
    ['Сломанный трон', 'Broken Throne'],
  ],
  roots: [
    ['Светящийся мох', 'Glowing Moss'],
    ['Узел корней', 'Root Knot'],
    ['Колыбель семян', 'Seed Cradle'],
    ['Сок мира', 'World Sap'],
    ['Гнилая чаща', 'Rotten Thicket'],
    ['Стражи сердца', 'Heart Wardens'],
  ],
};

const dist = (q: number, r: number) => (Math.abs(q) + Math.abs(r) + Math.abs(q + r)) / 2;
const DIRS = [
  [1, 0],
  [1, -1],
  [0, -1],
  [-1, 0],
  [-1, 1],
  [0, 1],
];

/** Позиция центра шестиугольника на плоскости (для 3D-карты и сектора региона). */
export function hexXY(q: number, r: number): { x: number; y: number } {
  return { x: Math.sqrt(3) * (q + r / 2), y: 1.5 * r };
}

function build(): ZoneDef[] {
  const cells: { q: number; r: number }[] = [];
  for (let q = -3; q <= 3; q++) for (let r = -3; r <= 3; r++) if (dist(q, r) <= 3) cells.push({ q, r });
  const used: Partial<Record<RegionId, number>> = {};
  const out: ZoneDef[] = cells
    .map(({ q, r }) => {
      const d = dist(q, r);
      const { x, y } = hexXY(q, r);
      let region: RegionId = 'roots';
      if (d >= 2) {
        const ang = (Math.atan2(y, x) + Math.PI * 2 + Math.PI / 6 + 0.01) % (Math.PI * 2);
        region = RING_SECTORS[Math.floor(ang / (Math.PI / 3)) % 6]!;
      }
      const tier = (d === 0 ? 4 : d === 1 ? 3 : d === 2 ? 2 : 1) as ZoneDef['tier'];
      return { q, r, region, tier, ang: Math.atan2(y, x) };
    })
    .sort((a, b) => a.tier - b.tier || a.ang - b.ang)
    .map((c) => {
      const n = (used[c.region] = (used[c.region] ?? 0) + 1);
      const nm =
        c.tier === 4
          ? (['Сердце мира', 'Heart of the World'] as [string, string])
          : (NAMES[c.region][(n - 1) % NAMES[c.region].length] ?? ['', '']);
      return {
        id: c.tier === 4 ? 'heart' : `${c.region}-${n}`,
        region: c.region,
        q: c.q,
        r: c.r,
        tier: c.tier,
        near: [],
        name: { ru: nm[0], en: nm[1] },
      };
    });
  for (const z of out)
    z.near = DIRS.map(([dq, dr]) => out.find((o) => o.q === z.q + dq! && o.r === z.r + dr!)?.id).filter(
      (x): x is string => !!x,
    );
  return out;
}

export const ZONES: ZoneDef[] = build();

export function zoneDef(id: string): ZoneDef | undefined {
  return ZONES.find((z) => z.id === id);
}

export function regionDef(id: RegionId): RegionDef {
  return REGIONS.find((r) => r.id === id)!;
}
