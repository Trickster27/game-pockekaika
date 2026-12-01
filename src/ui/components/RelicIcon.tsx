import { CONSTELLATIONS, relicDef } from '@/content/relics';

/** Кристалл-осколок Зари: огранка, сияние по ступени, знак созвездия. */
export function RelicIcon({
  id,
  size = 56,
  level = 1,
  dim = false,
}: {
  id: string;
  size?: number;
  level?: number;
  dim?: boolean;
}) {
  const d = relicDef(id);
  if (!d) return null;
  const c = d.color;
  const glow = 0.25 + level * 0.12;
  const gid = `rg-${id}`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      aria-hidden="true"
      style={{ filter: dim ? 'grayscale(1) brightness(0.45)' : undefined, overflow: 'visible' }}
    >
      <defs>
        <radialGradient id={`${gid}-g`} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor={c} stopOpacity={glow} />
          <stop offset="1" stopColor={c} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${gid}-f`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.9" />
          <stop offset="0.45" stopColor={c} />
          <stop offset="1" stopColor="#1a1024" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="31" fill={`url(#${gid}-g)`} />
      {/* Огранка: вытянутый кристалл с гранями. */}
      <path
        d="M32 4 L46 22 L40 58 L24 58 L18 22 Z"
        fill={`url(#${gid}-f)`}
        stroke="#0a0710"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M32 4 L32 58 M18 22 L46 22 M32 4 L24 58 M32 4 L40 58"
        stroke="#ffffff"
        strokeOpacity="0.35"
        strokeWidth="1.2"
        fill="none"
      />
      <path d="M32 4 L18 22 L24 58 L32 58 Z" fill="#ffffff" fillOpacity="0.18" />
      {/* Знак созвездия. */}
      <circle cx="50" cy="50" r="10" fill="#17121f" stroke={c} strokeWidth="2" />
      <text x="50" y="54.5" textAnchor="middle" fontSize="12" fill="#fff">
        {CONSTELLATIONS[d.constellation].icon}
      </text>
    </svg>
  );
}
