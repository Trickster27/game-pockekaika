/**
 * Облики героев: перекраска «живой» модели. Открываются звёздами героя и подходят любому герою.
 * В интерфейсе облик — CSS-фильтр картинки, в бою — цветовая матрица Pixi, посчитанная по тем же формулам.
 */
/** Один шаг цветового фильтра — как функция CSS filter. */
export type SkinOp =
  | { op: 'sepia'; v: number }
  | { op: 'hue'; v: number }
  | { op: 'saturate'; v: number }
  | { op: 'brightness'; v: number };

export interface SkinDef {
  id: 'dusk' | 'gilded' | 'astral' | 'ember' | 'thunder' | 'infernal' | 'pearl' | 'rosequartz';
  /** Нужно звёзд у героя, чтобы открыть облик (у обликов-наград — 0). */
  stars: number;
  /**
   * Облик-награда: открывается сразу для всех героев — премиум-линия пропуска сезона
   * или рубеж трофеев достижений. В сейве — запись «*:id».
   */
  reward?: 'pass' | 'trophy' | 'tale';
  /** Цепочка фильтров: из неё строится и CSS-фильтр интерфейса, и матрица Pixi в бою — выглядят одинаково. */
  ops: SkinOp[];
}

export const SKINS: SkinDef[] = [
  {
    id: 'dusk',
    stars: 4,
    ops: [
      { op: 'sepia', v: 0.55 },
      { op: 'hue', v: 215 },
      { op: 'saturate', v: 1.5 },
      { op: 'brightness', v: 0.96 },
    ],
  },
  {
    id: 'gilded',
    stars: 6,
    ops: [
      { op: 'sepia', v: 0.55 },
      { op: 'saturate', v: 1.7 },
      { op: 'hue', v: -8 },
      { op: 'brightness', v: 1.06 },
    ],
  },
  {
    // Звёздная ночь: глубокий фиолетово-синий с холодным свечением.
    id: 'astral',
    stars: 0,
    reward: 'pass',
    ops: [
      { op: 'sepia', v: 0.4 },
      { op: 'hue', v: 245 },
      { op: 'saturate', v: 2.1 },
      { op: 'brightness', v: 1.04 },
    ],
  },
  {
    // Угли: тёмно-алый, как раскалённый металл.
    id: 'ember',
    stars: 0,
    reward: 'trophy',
    ops: [
      { op: 'sepia', v: 0.7 },
      { op: 'hue', v: -28 },
      { op: 'saturate', v: 2.4 },
      { op: 'brightness', v: 0.92 },
    ],
  },
  // Облики Сказаний недели (лавка сказания).
  {
    id: 'thunder',
    stars: 0,
    reward: 'tale',
    ops: [
      { op: 'sepia', v: 0.45 },
      { op: 'hue', v: 175 },
      { op: 'saturate', v: 1.9 },
      { op: 'brightness', v: 1.08 },
    ],
  },
  {
    id: 'infernal',
    stars: 0,
    reward: 'tale',
    ops: [
      { op: 'sepia', v: 0.8 },
      { op: 'hue', v: -40 },
      { op: 'saturate', v: 3 },
      { op: 'brightness', v: 0.85 },
    ],
  },
  {
    id: 'pearl',
    stars: 0,
    reward: 'tale',
    ops: [
      { op: 'sepia', v: 0.3 },
      { op: 'hue', v: 150 },
      { op: 'saturate', v: 0.8 },
      { op: 'brightness', v: 1.18 },
    ],
  },
  {
    id: 'rosequartz',
    stars: 0,
    reward: 'tale',
    ops: [
      { op: 'sepia', v: 0.5 },
      { op: 'hue', v: 290 },
      { op: 'saturate', v: 1.6 },
      { op: 'brightness', v: 1.1 },
    ],
  },
];

function opCss(o: SkinOp): string {
  return o.op === 'hue' ? `hue-rotate(${o.v}deg)` : `${o.op}(${o.v})`;
}

/** Матрица 3×3 функции CSS filter по спецификации Filter Effects (W3C). */
function opMatrix(o: SkinOp): number[] {
  if (o.op === 'brightness') return [o.v, 0, 0, 0, o.v, 0, 0, 0, o.v];
  if (o.op === 'sepia') {
    const a = 1 - Math.min(1, Math.max(0, o.v));
    return [
      0.393 + 0.607 * a,
      0.769 - 0.769 * a,
      0.189 - 0.189 * a,
      0.349 - 0.349 * a,
      0.686 + 0.314 * a,
      0.168 - 0.168 * a,
      0.272 - 0.272 * a,
      0.534 - 0.534 * a,
      0.131 + 0.869 * a,
    ];
  }
  if (o.op === 'saturate') {
    const v = o.v;
    return [
      0.213 + 0.787 * v,
      0.715 - 0.715 * v,
      0.072 - 0.072 * v,
      0.213 - 0.213 * v,
      0.715 + 0.285 * v,
      0.072 - 0.072 * v,
      0.213 - 0.213 * v,
      0.715 - 0.715 * v,
      0.072 + 0.928 * v,
    ];
  }
  const r = (o.v * Math.PI) / 180,
    c = Math.cos(r),
    n = Math.sin(r);
  return [
    0.213 + c * 0.787 - n * 0.213,
    0.715 - c * 0.715 - n * 0.715,
    0.072 - c * 0.072 + n * 0.928,
    0.213 - c * 0.213 + n * 0.143,
    0.715 + c * 0.285 + n * 0.14,
    0.072 - c * 0.072 - n * 0.283,
    0.213 - c * 0.213 - n * 0.787,
    0.715 - c * 0.715 + n * 0.715,
    0.072 + c * 0.928 + n * 0.072,
  ];
}

function mul3(a: number[], b: number[]): number[] {
  const out: number[] = [];
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++)
      out.push(a[i * 3]! * b[j]! + a[i * 3 + 1]! * b[3 + j]! + a[i * 3 + 2]! * b[6 + j]!);
  return out;
}

/** Итоговая матрица облика 3×3 (фильтры применяются по порядку, как в CSS). */
export function skinMatrix3(id?: string): number[] | undefined {
  const d = skinDef(id);
  if (!d) return undefined;
  let m = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  for (const o of d.ops) m = mul3(opMatrix(o), m);
  return m;
}

/** Матрица для Pixi ColorMatrixFilter (4×5, альфа без изменений). */
export function skinPixiMatrix(id?: string): number[] | undefined {
  const m = skinMatrix3(id);
  if (!m) return undefined;
  return [m[0]!, m[1]!, m[2]!, 0, 0, m[3]!, m[4]!, m[5]!, 0, 0, m[6]!, m[7]!, m[8]!, 0, 0, 0, 0, 0, 1, 0];
}

export function skinDef(id?: string): SkinDef | undefined {
  return SKINS.find((s) => s.id === id);
}

/** CSS-фильтр облика (пустая строка — облик по умолчанию). */
export function skinCss(id?: string): string | undefined {
  return skinDef(id)?.ops.map(opCss).join(' ');
}
