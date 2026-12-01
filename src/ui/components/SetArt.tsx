import type { ReactNode } from 'react';

/**
 * Облик сета снаряжения. Редкость — это металл и рамка, а сет узнаётся по узору на самом предмете
 * и по эмблеме в углу: пламя у «Ярости», заклёпки и бляха у «Оплота», листья у «Жизни», крылья у
 * «Быстроты», прицел у «Точности», руны у «Оберега», шипы у «Жестокости», бронзовые обручи у
 * «Титана», молнии у «Бури». Узор ставится в опорные точки силуэта слота.
 */

const L = '#0d0912';
type P = [number, number];
/** Опорные точки силуэта: остриё/верх, середина, левый и правый край, низ. */
const ANCHOR: Record<string, { tip: P; mid: P; left: P; right: P; low: P }> = {
  weapon: { tip: [39, 6], mid: [27, 19], left: [17, 33], right: [35, 13], low: [11, 38] },
  helmet: { tip: [24, 7], mid: [24, 17], left: [9, 27], right: [39, 27], low: [24, 39] },
  armor: { tip: [24, 11], mid: [24, 31], left: [8, 16], right: [40, 16], low: [24, 41] },
  gloves: { tip: [24, 7], mid: [24, 24], left: [13, 18], right: [38, 25], low: [23, 41] },
  boots: { tip: [22, 5], mid: [21, 20], left: [11, 30], right: [42, 37], low: [28, 42] },
  amulet: { tip: [24, 19], mid: [24, 31], left: [13, 30], right: [35, 30], low: [24, 44] },
};

const flame = ([x, y]: P, s = 1, c = '#ff7a2a') => (
  <path
    d={`M${x} ${y - 8 * s} Q${x + 5 * s} ${y - 2 * s} ${x + 3 * s} ${y + 3 * s} Q${x} ${y + 5 * s} ${x - 3 * s} ${y + 3 * s} Q${x - 5 * s} ${y - 1 * s} ${x - 1 * s} ${y - 3 * s} Q${x} ${y - 5 * s} ${x} ${y - 8 * s} Z`}
    fill={c}
    stroke={L}
    strokeWidth="1"
  />
);
const leaf = ([x, y]: P, rot: number) => (
  <g transform={`rotate(${rot} ${x} ${y})`}>
    <path
      d={`M${x} ${y} Q${x + 4} ${y - 6} ${x} ${y - 12} Q${x - 4} ${y - 6} ${x} ${y} Z`}
      fill="#5fcf6f"
      stroke={L}
      strokeWidth="1"
    />
    <path d={`M${x} ${y} L${x} ${y - 10}`} stroke="#1e5a2a" strokeWidth=".8" />
  </g>
);
const wing = ([x, y]: P, dir: 1 | -1) => (
  <g>
    {[0, 1, 2].map((i) => (
      <path
        key={i}
        d={`M${x} ${y} Q${x + dir * (7 + i * 2)} ${y - 9 + i * 4} ${x + dir * (12 + i * 1.5)} ${y - 8 + i * 5} Q${x + dir * 6} ${y - 1 + i * 2} ${x} ${y + 2}`}
        fill={i === 0 ? '#e8fdff' : '#7fe7ff'}
        stroke={L}
        strokeWidth=".9"
      />
    ))}
  </g>
);
const spike = ([x, y]: P, rot: number, s = 1) => (
  <path
    d={`M${x - 3 * s} ${y} L${x} ${y - 8 * s} L${x + 3 * s} ${y} Z`}
    transform={`rotate(${rot} ${x} ${y})`}
    fill="#e0503a"
    stroke={L}
    strokeWidth="1"
  />
);
const rivet = ([x, y]: P) => <circle cx={x} cy={y} r="1.9" fill="#e6ecf6" stroke={L} strokeWidth=".9" />;
const rune = ([x, y]: P, k: number) => (
  <path
    d={
      [
        `M${x - 2} ${y - 3} L${x + 2} ${y + 3} M${x + 2} ${y - 3} L${x} ${y}`,
        `M${x} ${y - 3.5} L${x} ${y + 3.5} M${x - 2.5} ${y - 1} L${x + 2.5} ${y + 1}`,
        `M${x - 2.5} ${y + 3} L${x} ${y - 3} L${x + 2.5} ${y + 3}`,
      ][k % 3]!
    }
    stroke="#e0c8ff"
    strokeWidth="1.5"
    fill="none"
    style={{ filter: 'drop-shadow(0 0 1.5px #b07cff)' }}
  />
);
const bolt = ([x, y]: P, s = 1) => (
  <path
    d={`M${x + 1 * s} ${y - 7 * s} L${x - 3 * s} ${y + 1 * s} L${x} ${y + 1 * s} L${x - 1 * s} ${y + 7 * s} L${x + 3.5 * s} ${y - 1 * s} L${x + 0.5 * s} ${y - 1 * s} Z`}
    fill="#bfe0ff"
    stroke={L}
    strokeWidth=".9"
  />
);

/** Узор сета поверх силуэта предмета. */
export function SetMotif({ set, slot }: { set: string; slot: string }) {
  const a = ANCHOR[slot] ?? ANCHOR.amulet!;
  const parts: Record<string, ReactNode> = {
    fury: (
      <>
        {flame(a.tip, 1.1, '#ff7a2a')}
        {flame([a.tip[0] - 4, a.tip[1] + 3], 0.7, '#ffd36b')}
        {flame(a.right, 0.8, '#ff4a2a')}
      </>
    ),
    bulwark: (
      <>
        <path
          d={`M${a.mid[0] - 6} ${a.mid[1] - 4} L${a.mid[0] + 6} ${a.mid[1] - 4} L${a.mid[0] + 6} ${a.mid[1] + 1} Q${a.mid[0]} ${a.mid[1] + 7} ${a.mid[0] - 6} ${a.mid[1] + 1} Z`}
          fill="#9cc8ff"
          stroke={L}
          strokeWidth="1.2"
        />
        {rivet(a.left)}
        {rivet(a.right)}
        {rivet(a.low)}
      </>
    ),
    life: (
      <>
        {leaf(a.left, -40)}
        {leaf(a.low, 20)}
        {leaf(a.right, 50)}
      </>
    ),
    swift: (
      <>
        {wing(a.left, -1)}
        {wing(a.right, 1)}
      </>
    ),
    precision: (
      <g stroke="#f0c860" strokeWidth="1.4" fill="none">
        <circle cx={a.mid[0]} cy={a.mid[1]} r="5.5" />
        <path
          d={`M${a.mid[0]} ${a.mid[1] - 8} v4 M${a.mid[0]} ${a.mid[1] + 4} v4 M${a.mid[0] - 8} ${a.mid[1]} h4 M${a.mid[0] + 4} ${a.mid[1]} h4`}
        />
        <circle cx={a.mid[0]} cy={a.mid[1]} r="1.6" fill="#f0c860" />
      </g>
    ),
    warding: (
      <>
        <circle
          cx={a.mid[0]}
          cy={a.mid[1]}
          r="7"
          fill="none"
          stroke="#b07cff"
          strokeWidth="1.2"
          strokeDasharray="2 2"
        />
        {rune(a.left, 0)}
        {rune(a.right, 1)}
        {rune(a.tip, 2)}
      </>
    ),
    cruelty: (
      <>
        {spike(a.tip, 20, 1.1)}
        {spike(a.right, 70)}
        {spike(a.left, -70)}
        <path
          d={`M${a.low[0]} ${a.low[1] - 4} Q${a.low[0] + 2.5} ${a.low[1]} ${a.low[0]} ${a.low[1] + 2} Q${a.low[0] - 2.5} ${a.low[1]} ${a.low[0]} ${a.low[1] - 4} Z`}
          fill="#c0102a"
          stroke={L}
          strokeWidth=".8"
        />
      </>
    ),
    titan: (
      <g>
        <path
          d={`M${a.left[0]} ${a.left[1]} L${a.right[0]} ${a.right[1]}`}
          stroke={L}
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d={`M${a.left[0]} ${a.left[1]} L${a.right[0]} ${a.right[1]}`}
          stroke="#c9a46a"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d={`M${a.left[0]} ${a.left[1] - 1} L${a.right[0]} ${a.right[1] - 1}`}
          stroke="#fff0c8"
          strokeWidth=".8"
          strokeLinecap="round"
        />
        <path
          d={`M${a.mid[0] - 4} ${a.mid[1] + 2} l4 -5 4 5 -4 4 Z`}
          fill="#8a6a4a"
          stroke={L}
          strokeWidth="1"
        />
      </g>
    ),
    tempest: (
      <>
        {bolt(a.right, 1.1)}
        {bolt(a.left, 0.8)}
        <path
          d={`M${a.tip[0] - 6} ${a.tip[1] + 1} q2 -4 6 -2 q4 -2 6 2 z`}
          fill="#7fb8ff"
          stroke={L}
          strokeWidth=".9"
        />
      </>
    ),
  };
  return <g className="set-motif">{parts[set] ?? null}</g>;
}

/** Эмблема сета (для угла иконки, фильтров и карточки предмета). viewBox 0 0 16 16. */
export function SetGlyph({ set }: { set: string }): ReactNode {
  switch (set) {
    case 'fury':
      return (
        <path d="M8 1 Q13 6 12 10 Q11 14 8 14 Q4 14 4 10 Q4 7 7 5 Q7 8 9 8 Q10 5 8 1 Z" fill="#ff7a2a" />
      );
    case 'bulwark':
      return <path d="M2 2 L14 2 L14 8 Q8 15 2 8 Z" fill="#9cc8ff" />;
    case 'life':
      return (
        <path d="M3 13 Q2 4 13 3 Q14 12 3 13 Z M3 13 L10 6" fill="#5fcf6f" stroke="#1e5a2a" strokeWidth="1" />
      );
    case 'swift':
      return <path d="M2 12 Q6 2 15 2 Q11 5 12 7 Q9 7 9 10 Q6 10 2 12 Z" fill="#7fe7ff" />;
    case 'precision':
      return (
        <g fill="none" stroke="#f0c860" strokeWidth="1.6">
          <circle cx="8" cy="8" r="4.5" />
          <path d="M8 1 v4 M8 11 v4 M1 8 h4 M11 8 h4" />
        </g>
      );
    case 'warding':
      return (
        <g fill="none" stroke="#b07cff" strokeWidth="1.6">
          <circle cx="8" cy="8" r="6" />
          <path d="M6 4.5 L10 11.5 M10 4.5 L7.5 8.5" />
        </g>
      );
    case 'cruelty':
      return <path d="M2 14 L5 2 L8 10 L11 2 L14 14 Z" fill="#e0503a" />;
    case 'titan':
      return <path d="M1 14 L6 4 L9 9 L11 6 L15 14 Z" fill="#c9a46a" />;
    case 'tempest':
      return <path d="M9 1 L3 9 L7 9 L6 15 L13 6 L9 6 Z" fill="#7fb8ff" />;
    default:
      return <circle cx="8" cy="8" r="4" fill="#9a90b0" />;
  }
}

export function SetEmblem({ set, size = 14 }: { set: string; size?: number }) {
  return (
    <svg viewBox="0 0 16 16" width={size} height={size} className="set-emblem" aria-hidden="true">
      <SetGlyph set={set} />
    </svg>
  );
}
