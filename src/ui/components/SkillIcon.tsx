import type { ReactNode } from 'react';
import type { SkillDef } from '@/core/content';

/** Иконки фирменных навыков: у каждой — свой символ и золотая кромка. */
const SIGNATURE: Record<string, (c: string) => ReactNode> = {
  chains: () => (
    <g fill="none" stroke="#9ff0ff" strokeWidth="2.2">
      <ellipse cx="7" cy="7" rx="3.5" ry="2.2" transform="rotate(45 7 7)" />
      <ellipse cx="12" cy="12" rx="3.5" ry="2.2" transform="rotate(-45 12 12)" />
      <ellipse cx="17" cy="17" rx="3.5" ry="2.2" transform="rotate(45 17 17)" />
    </g>
  ),
  requiem: () => (
    <path
      d="M6 20 L6 10 Q6 4 12 4 Q18 4 18 10 L18 20 L15.5 18 L13.5 20 L11.5 18 L9 20 Z M9.5 10 h1.5 M13 10 h1.5"
      fill="#d8f0ff"
      stroke="#0f0a14"
      strokeWidth="1.2"
    />
  ),
  abyssgate: () => (
    <g>
      <ellipse cx="12" cy="15" rx="10" ry="5" fill="#14040c" stroke="#ff4a6a" strokeWidth="1.8" />
      <path d="M8 14 Q9 6 12 3 Q15 6 16 14" fill="#ff7a2a" opacity=".85" />
    </g>
  ),
  runes: () => (
    <g fill="none" stroke="#ffb347" strokeWidth="1.8">
      <circle cx="12" cy="12" r="9" />
      <path d="M9 7 L15 17 M15 7 L10 13 M7 12 h3 M14 12 h3" />
    </g>
  ),
  forgehammer: () => (
    <g stroke="#0f0a14" strokeWidth="1.2">
      <rect x="4" y="4" width="16" height="7" rx="1.5" fill="#c9c2d6" />
      <rect x="10.5" y="11" width="3" height="10" fill="#8a5a2a" />
    </g>
  ),
  roar: (c) => (
    <g fill="none" stroke={c} strokeWidth="2.2">
      <path d="M8 8 Q11 12 8 16 M12 5 Q17 12 12 19 M16 3 Q23 12 16 21" />
    </g>
  ),
  phoenix: () => (
    <path
      d="M3 13 Q8 4 12 10 Q16 4 21 13 Q16 11 13 15 L12 21 L11 15 Q8 11 3 13 Z"
      fill="#ff7a2a"
      stroke="#0f0a14"
      strokeWidth="1.2"
    />
  ),
  vortex: () => (
    <path
      d="M12 12 m0 -2 a2 2 0 1 1 -2 2 a4 4 0 1 1 4 4 a6 6 0 1 1 -6 -6 a8 8 0 1 1 8 8"
      fill="none"
      stroke="#b07cff"
      strokeWidth="2"
    />
  ),
  mirror: () => (
    <g stroke="#0f0a14" strokeWidth="1.2">
      <path d="M8 4 L12 9 L8 14 L4 9 Z" fill="#c79cff" />
      <path d="M16 10 L20 15 L16 20 L12 15 Z" fill="#ff9ad6" />
    </g>
  ),
  rebirth: () => (
    <g>
      <circle cx="12" cy="10" r="5" fill="#fff0b8" stroke="#f0c860" strokeWidth="1.5" />
      <path d="M12 15 Q8 20 4 21 M12 15 Q16 20 20 21" stroke="#f0c860" strokeWidth="2" fill="none" />
    </g>
  ),
  comet: () => (
    <g>
      <path d="M3 3 L15 13" stroke="#ff7a2a" strokeWidth="4" opacity=".7" />
      <circle cx="16" cy="15" r="5" fill="#ffd36b" stroke="#0f0a14" strokeWidth="1.2" />
    </g>
  ),
  kiss: () => (
    <path
      d="M12 20 C4 14 4 7 8.5 6 C10.5 5.6 12 7 12 8.5 C12 7 13.5 5.6 15.5 6 C20 7 20 14 12 20 Z"
      fill="#ff6ad0"
      stroke="#0f0a14"
      strokeWidth="1.2"
    />
  ),
  bloodmoon: () => (
    <g>
      <circle cx="12" cy="11" r="8" fill="#ff3a4a" stroke="#0f0a14" strokeWidth="1.2" />
      <circle cx="9" cy="9" r="1.8" fill="#a01020" />
      <path d="M8 20 l-1 3 M13 20 l-1 3 M17 19 l-1 3" stroke="#ff3a4a" strokeWidth="1.6" />
    </g>
  ),
  sunburst: () => (
    <g>
      <circle cx="12" cy="12" r="5" fill="#ffb347" stroke="#0f0a14" strokeWidth="1.2" />
      <path
        d="M12 1 v4 M12 19 v4 M1 12 h4 M19 12 h4 M4 4 l3 3 M17 17 l3 3 M4 20 l3 -3 M17 7 l3 -3"
        stroke="#ffd36b"
        strokeWidth="2"
      />
    </g>
  ),
  judgement: () => (
    <g stroke="#0f0a14" strokeWidth="1.1">
      <path d="M12 22 L9.5 17 L9.5 4 L14.5 4 L14.5 17 Z" fill="#fff6d8" />
      <rect x="6" y="3" width="12" height="2.5" fill="#f0c860" />
    </g>
  ),
  tsunami: () => (
    <path
      d="M2 20 Q4 8 14 6 Q20 5 22 9 Q17 8 16 12 Q15 16 22 18 L22 21 L2 21 Z"
      fill="#4fd6e0"
      stroke="#0f0a14"
      strokeWidth="1.2"
    />
  ),
  aegis: () => (
    <g fill="none" stroke="#f0c860" strokeWidth="1.8">
      <path d="M2 19 A10 10 0 0 1 22 19 Z" fill="#c9a46a" fillOpacity=".35" />
      <path d="M12 9 V19 M6 11.5 L9 19 M18 11.5 L15 19" />
    </g>
  ),
  earthsplit: () => (
    <g>
      <path d="M2 18 L22 18" stroke="#8a6a4a" strokeWidth="4" />
      <path d="M4 18 L8 15 L10 19 L14 14 L16 18 L20 15" stroke="#ffb347" strokeWidth="1.8" fill="none" />
      <path
        d="M6 9 l3 -3 2 3 -2 2 Z M15 7 l3 -2 2 3 -3 2 Z"
        fill="#c9a46a"
        stroke="#0f0a14"
        strokeWidth="1"
      />
    </g>
  ),
  petals: () => (
    <g stroke="#0f0a14" strokeWidth="1">
      {[0, 72, 144, 216, 288].map((r) => (
        <ellipse key={r} cx="12" cy="6.5" rx="3" ry="5" fill="#ff9ad6" transform={`rotate(${r} 12 12)`} />
      ))}
      <circle cx="12" cy="12" r="2.5" fill="#ffe08a" />
    </g>
  ),
  thorns: () => (
    <path
      d="M4 21 Q6 10 14 6 Q18 4 20 3 M8 14 l-3 -1 M11 10 l-1 -3 M15 6 l2 2"
      fill="none"
      stroke="#3f7a4a"
      strokeWidth="2.4"
    />
  ),
  lightning: () => (
    <path d="M13 2 L5 13 L11 13 L9 22 L19 9 L13 9 Z" fill="#e6f0a0" stroke="#0f0a14" strokeWidth="1.2" />
  ),
  souls: () => (
    <path
      d="M8 20 Q4 16 7 11 Q9 6 13 5 Q11 9 14 11 Q18 13 16 18 Q14 21 8 20 Z"
      fill="#8bff9a"
      stroke="#0f0a14"
      strokeWidth="1.2"
    />
  ),
  shadow: () => (
    <path
      d="M5 21 L7 9 L9 21 M10 21 L12 5 L14 21 M15 21 L17 9 L19 21"
      fill="#4a2a6a"
      stroke="#a37cff"
      strokeWidth="1.4"
    />
  ),
  blades: () => (
    <g stroke="#0f0a14" strokeWidth="1">
      <path d="M5 3 L7 15 L5 17 L3 15 Z" fill="#fff6d8" />
      <path d="M12 2 L14 16 L12 18 L10 16 Z" fill="#fff6d8" />
      <path d="M19 3 L21 15 L19 17 L17 15 Z" fill="#fff6d8" />
    </g>
  ),
  whirl: () => (
    <path
      d="M12 3 A9 9 0 1 1 3 12 L7 12 A5 5 0 1 0 12 7 Z"
      fill="#ff5d7a"
      stroke="#0f0a14"
      strokeWidth="1.2"
    />
  ),
  starfall: () => (
    <g stroke="#bfe0ff" strokeWidth="2">
      <path d="M4 3 L9 13 M11 2 L16 12 M17 6 L21 14" />
      <circle cx="9" cy="14" r="2" fill="#ffffff" />
      <circle cx="16" cy="13" r="2" fill="#ffffff" />
    </g>
  ),
  eclipse: () => (
    <g>
      <circle cx="12" cy="12" r="9" fill="#f0c860" />
      <circle cx="12" cy="12" r="7" fill="#0a0710" />
    </g>
  ),
  lantern: () => (
    <g stroke="#0f0a14" strokeWidth="1.2">
      <path d="M9 4 h6 l1 3 h-8 Z" fill="#d9a94a" />
      <rect x="7" y="7" width="10" height="12" rx="2" fill="#fff6c8" />
      <circle cx="12" cy="13" r="3" fill="#9ff0e0" />
    </g>
  ),
  magma: () => (
    <g stroke="#0f0a14" strokeWidth="1.1">
      <rect x="6" y="3" width="12" height="7" rx="1.5" fill="#ff9a3a" />
      <ellipse cx="12" cy="19" rx="9" ry="3" fill="#ff5a1a" />
      <path d="M12 10 v6" stroke="#ffd36b" strokeWidth="2" />
    </g>
  ),
  umbra: () => (
    <path
      d="M3 20 Q8 8 12 12 Q16 16 21 4 M3 20 Q10 14 14 18"
      fill="none"
      stroke="#c79cff"
      strokeWidth="2.4"
    />
  ),
  blacksun: () => (
    <g>
      <circle cx="12" cy="12" r="10" fill="#ffb347" />
      <circle cx="12" cy="12" r="7.5" fill="#050208" />
      <path d="M12 0.5 v3 M12 20.5 v3 M0.5 12 h3 M20.5 12 h3" stroke="#ffb347" strokeWidth="1.6" />
    </g>
  ),
  thunderthrone: () => (
    <g stroke="#0f0a14" strokeWidth="1">
      <ellipse cx="12" cy="5" rx="10" ry="4" fill="#2a3450" />
      <path d="M12 7 L8 14 L11 14 L9 22 L16 12 L13 12 L15 7 Z" fill="#7fb8ff" />
    </g>
  ),
  sandstorm: () => (
    <path
      d="M2 8 Q8 4 14 8 T22 8 M2 13 Q8 9 14 13 T22 13 M4 18 Q10 14 16 18 T22 18"
      fill="none"
      stroke="#e8c070"
      strokeWidth="2.4"
    />
  ),
  starlance: () => (
    <g>
      <path d="M3 21 L19 5" stroke="#7fb8ff" strokeWidth="4" />
      <path d="M3 21 L19 5" stroke="#ffffff" strokeWidth="1.4" />
      <path d="M19 1 L20.5 4 L23 5 L20.5 6 L19 9 L17.5 6 L15 5 L17.5 4 Z" fill="#fff4c8" />
    </g>
  ),
  clockwork: () => (
    <g stroke="#0f0a14" strokeWidth="1">
      <circle cx="10" cy="12" r="7" fill="#d8a040" strokeDasharray="3 2" />
      <circle cx="10" cy="12" r="2.5" fill="#5a4630" />
      <circle cx="18" cy="6" r="4" fill="#ffcc70" />
    </g>
  ),
  broadside: () => (
    <g stroke="#0f0a14" strokeWidth="1">
      <path d="M2 16 H22 L20 21 H4 Z" fill="#5a3a1a" />
      <circle cx="7" cy="12" r="2.6" fill="#2a2a32" />
      <circle cx="13" cy="9" r="2.6" fill="#2a2a32" />
      <circle cx="19" cy="6" r="2.6" fill="#ffb347" />
    </g>
  ),
  dreamwake: () => (
    <g>
      <path d="M15 3 A9 9 0 1 0 21 15 A7 7 0 1 1 15 3 Z" fill="#d8b8ff" stroke="#0f0a14" strokeWidth="1" />
      <path d="M8 21 V13 M5 16 L8 13 L11 16" stroke="#ffc8f0" strokeWidth="2" fill="none" />
    </g>
  ),
  newdawn: () => (
    <g>
      <circle cx="12" cy="12" r="5" fill="#ffffff" stroke="#ffd36b" strokeWidth="1.5" />
      <path
        d="M12 1 V5 M12 19 V23 M1 12 H5 M19 12 H23 M4 4 L7 7 M17 17 L20 20 M4 20 L7 17 M17 7 L20 4"
        stroke="#ffd36b"
        strokeWidth="2"
      />
    </g>
  ),
  winterhush: () => (
    <path
      d="M12 2 V22 M3 7 L21 17 M3 17 L21 7 M9 4 L12 7 L15 4 M9 20 L12 17 L15 20"
      stroke="#bfe8ff"
      strokeWidth="2"
      fill="none"
    />
  ),
  dawnshard: () => (
    <g>
      <path d="M12 1 L17 10 L12 23 L7 10 Z" fill="#fff4c8" stroke="#ffd36b" strokeWidth="1.5" />
      <path d="M12 5 L12 19" stroke="#ffffff" strokeWidth="1.2" />
    </g>
  ),
  moonchains: () => (
    <g fill="none" stroke="#c8d0ff" strokeWidth="2">
      <path d="M16 2 A8 8 0 1 0 22 12 A6 6 0 1 1 16 2 Z" fill="#e8eeff" stroke="#0f0a14" strokeWidth="1" />
      <ellipse cx="7" cy="15" rx="2.5" ry="4" />
      <ellipse cx="7" cy="21" rx="4" ry="2.5" />
    </g>
  ),
  dragonflame: () => (
    <g stroke="#0f0a14" strokeWidth="1">
      <path d="M3 20 Q6 10 12 12 Q10 6 15 2 Q16 8 20 10 Q23 16 18 21 Z" fill="#ff8a3a" />
      <path d="M9 20 Q10 15 13 16 Q13 13 15 11 Q17 16 15 20 Z" fill="#ffd36b" />
    </g>
  ),
  bats: () => (
    <path
      d="M12 10 L7 6 L8 10 L3 9 L6 14 L12 12 L18 14 L21 9 L16 10 L17 6 Z"
      fill="#2a0a18"
      stroke="#ff3a4a"
      strokeWidth="1.2"
    />
  ),
};

/** Иконка навыка по его визуальному типу и цвету стихии. */
export function SkillIcon({ skill, color }: { skill: SkillDef; color: string }) {
  const fx = skill.fx ?? 'slash';
  const s = { stroke: '#0f0a14', strokeWidth: 1.4 };
  const sig = SIGNATURE[fx];
  if (sig)
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="skill-sig">
        {sig(color)}
      </svg>
    );
  switch (fx) {
    case 'arrow':
    case 'volley':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 21 L18 6" stroke="#b07d3e" strokeWidth="2.5" />
          <path d="M21 3 L13 6 L18 11 Z" fill={color} {...s} />
        </svg>
      );
    case 'ray':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="6" fill={color} {...s} />
          <circle cx="12" cy="12" r="10" fill="none" stroke={color} strokeWidth="1.4" opacity=".6" />
        </svg>
      );
    case 'heal':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="10" fill="none" stroke="#8bff9a" strokeWidth="1.5" opacity=".6" />
          <path d="M12 5 L12 19 M5 12 L19 12" stroke="#8bff9a" strokeWidth="4" />
        </svg>
      );
    case 'shield':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 4 L20 4 L20 11 Q12 24 4 11 Z" fill="#7fe7ff" {...s} />
        </svg>
      );
    case 'buff':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 3 L20 13 L15 13 L15 21 L9 21 L9 13 L4 13 Z" fill={color} {...s} />
        </svg>
      );
    case 'debuff':
    case 'poison':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M12 3 Q19 12 17 16 A5.5 5.5 0 0 1 7 16 Q5 12 12 3 Z"
            fill={fx === 'poison' ? '#8be37a' : '#a37cff'}
            {...s}
          />
        </svg>
      );
    case 'fire':
    case 'meteor':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M12 2 Q20 10 17 17 Q15 22 12 22 Q7 22 6 16 Q5 11 10 7 Q10 12 13 13 Q14 8 12 2 Z"
            fill="#ff7a2a"
            {...s}
          />
        </svg>
      );
    case 'pillars':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="5" fill="#fff0b8" {...s} />
          <path
            d="M12 1 L12 5 M12 19 L12 23 M1 12 L5 12 M19 12 L23 12 M4 4 L7 7 M17 17 L20 20 M4 20 L7 17 M17 7 L20 4"
            stroke="#f0c860"
            strokeWidth="2"
          />
        </svg>
      );
    case 'roots':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M12 22 Q10 14 4 10 M12 22 Q14 12 20 8 M12 22 L12 4"
            stroke={color}
            strokeWidth="2.4"
            fill="none"
          />
        </svg>
      );
    case 'wave':
    case 'shockwave':
    case 'tide':
    case 'quake':
    case 'storm':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M2 14 Q6 8 10 14 T18 14 T24 14" stroke={color} strokeWidth="2.6" fill="none" />
          <path d="M2 19 Q6 13 10 19 T18 19" stroke={color} strokeWidth="1.6" fill="none" opacity=".6" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 19 L17 7 L19 3 L15 5 L3 17 Z" fill="#e6ebf3" {...s} />
          <path d="M3 15 L9 21" stroke={color} strokeWidth="2.5" />
        </svg>
      );
  }
}
