import * as THREE from 'three';
import type { RegionId } from '@/content/territory';

/**
 * Постройки и приметы зон карты войны — у каждой зоны своя, по её названию из сюжета.
 * Собраны из простых фигур с плоской заливкой (в стиле «настольной» карты), размер — около одной зоны.
 * Некоторые оживают: дым, мерцание порталов, молнии, вращение кристаллов.
 */
export type Anim = (t: number) => void;
export interface Landmark {
  group: THREE.Group;
  /** Высота верхушки (над ней — флажок зоны). */
  top: number;
  anim?: Anim;
}

const cache = new Map<string, THREE.MeshStandardMaterial>();
const unique: THREE.Material[] = [];
export function mat(
  color: string,
  glow = 0,
  opts: { opacity?: number; metal?: number; unique?: boolean } = {},
) {
  const key = `${color}|${glow}|${opts.opacity ?? 1}|${opts.metal ?? 0}`;
  let m = opts.unique ? undefined : cache.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({
      color,
      emissive: glow ? color : '#000000',
      emissiveIntensity: glow,
      roughness: 0.75,
      metalness: opts.metal ?? 0,
      flatShading: true,
      transparent: (opts.opacity ?? 1) < 1,
      opacity: opts.opacity ?? 1,
      depthWrite: (opts.opacity ?? 1) >= 1,
    });
    if (opts.unique) unique.push(m);
    else cache.set(key, m);
  }
  return m;
}
export function disposeMaterials() {
  for (const m of cache.values()) m.dispose();
  cache.clear();
  for (const m of unique.splice(0)) m.dispose();
}

type V3 = [number, number, number];
function put<T extends THREE.Object3D>(g: THREE.Group, o: T, p: V3 = [0, 0, 0], ry = 0, s = 1): T {
  o.position.set(...p);
  o.rotation.y = ry;
  o.scale.setScalar(s);
  g.add(o);
  return o;
}
const mesh = (geo: THREE.BufferGeometry, m: THREE.Material) => new THREE.Mesh(geo, m);
const box = (w: number, h: number, d: number, m: THREE.Material) => {
  const o = mesh(new THREE.BoxGeometry(w, h, d), m);
  o.geometry.translate(0, h / 2, 0);
  return o;
};
const cyl = (rt: number, rb: number, h: number, seg: number, m: THREE.Material) => {
  const o = mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m);
  o.geometry.translate(0, h / 2, 0);
  return o;
};
const cone = (r: number, h: number, seg: number, m: THREE.Material) => {
  const o = mesh(new THREE.ConeGeometry(r, h, seg), m);
  o.geometry.translate(0, h / 2, 0);
  return o;
};
const ball = (r: number, m: THREE.Material, detail = 0) => mesh(new THREE.IcosahedronGeometry(r, detail), m);

const STONE = '#8a8296';
const WOOD = '#7a5434';
const GOLD = '#f0c860';

// ———————— общие детали ————————
function house(g: THREE.Group, p: V3, ry: number, wall: string, roof: string, s = 1) {
  const h = new THREE.Group();
  put(h, box(0.26, 0.18, 0.2, mat(wall)));
  const r = mesh(new THREE.ConeGeometry(0.2, 0.14, 4), mat(roof));
  r.position.y = 0.25;
  r.rotation.y = Math.PI / 4;
  r.scale.set(1, 1, 0.8);
  h.add(r);
  put(g, h, p, ry, s);
  return h;
}
function tower(g: THREE.Group, p: V3, h: number, wall: string, roof: string, r = 0.09) {
  put(g, cyl(r, r * 1.1, h, 8, mat(wall)), p);
  put(g, cone(r * 1.35, r * 2.6, 8, mat(roof)), [p[0], p[1] + h, p[2]]);
}
function pine(g: THREE.Group, p: V3, s: number, c = '#2f6a3a') {
  put(g, cyl(0.025, 0.03, 0.12, 5, mat(WOOD)), p, 0, s);
  for (let i = 0; i < 3; i++)
    put(g, cone(0.16 - i * 0.035, 0.18, 7, mat(c)), [p[0], p[1] + (0.08 + i * 0.1) * s, p[2]], 0, s);
}
function deadTree(g: THREE.Group, p: V3, s: number, ry: number, c = '#4a3c46') {
  const t = new THREE.Group();
  put(t, cyl(0.02, 0.04, 0.4, 5, mat(c)));
  for (const [y, a, l] of [
    [0.22, 0.7, 0.18],
    [0.3, -0.8, 0.14],
    [0.36, 0.3, 0.12],
  ] as const) {
    const b = cyl(0.008, 0.016, l, 4, mat(c));
    b.position.y = y;
    b.rotation.z = a;
    t.add(b);
  }
  put(g, t, p, ry, s);
}
function smoke(g: THREE.Group, p: V3, color = '#9a909f', n = 4): Anim {
  const puffs = Array.from({ length: n }, (_, i) =>
    put(g, ball(0.06 + i * 0.012, mat(color, 0, { opacity: 0.55, unique: true }), 1), [...p]),
  );
  return (t) =>
    puffs.forEach((m, i) => {
      const k = (t * 0.25 + i / n) % 1;
      m.position.set(p[0] + Math.sin(k * 6 + i) * 0.05, p[1] + k * 0.6, p[2] + k * 0.08);
      m.scale.setScalar(0.5 + k * 0.9);
      (m.material as THREE.MeshStandardMaterial).opacity = 0.5 * (1 - k);
    });
}
function rocks(g: THREE.Group, n: number, seed: number, c = STONE, rad = 0.4) {
  for (let i = 0; i < n; i++) {
    const a = seed + i * 2.4;
    const r = rad * (0.6 + ((i * 37) % 10) / 25);
    const s = 0.05 + ((i * 13) % 7) / 90;
    put(g, ball(s, mat(c)), [Math.cos(a) * r, s * 0.4, Math.sin(a) * r], a);
  }
}

// ———————— постройки по зонам ————————
type Builder = () => Landmark;
const B: Record<string, Builder> = {
  // Мглистые пустоши
  gate() {
    const g = new THREE.Group();
    put(g, box(0.1, 0.5, 0.1, mat(STONE)), [-0.18, 0, 0]);
    put(g, box(0.1, 0.5, 0.1, mat(STONE)), [0.18, 0, 0]);
    put(g, box(0.5, 0.08, 0.12, mat(STONE)), [0, 0.5, 0]);
    const portal = put(
      g,
      mesh(new THREE.PlaneGeometry(0.26, 0.46), mat('#b48cff', 1.2, { opacity: 0.7, unique: true })),
      [0, 0.25, 0],
    );
    (portal.material as THREE.Material).side = THREE.DoubleSide;
    rocks(g, 5, 1, '#6e6688', 0.38);
    return {
      group: g,
      top: 0.62,
      anim: (t) =>
        ((portal.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.9 + 0.5 * Math.sin(t * 2)),
    };
  },
  stones() {
    const g = new THREE.Group();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const s = put(
        g,
        box(0.08, 0.3 + (i % 2) * 0.1, 0.06, mat('#7a7290')),
        [Math.cos(a) * 0.28, 0, Math.sin(a) * 0.28],
        -a,
      );
      s.rotation.z = (i % 3) * 0.08 - 0.08;
    }
    put(g, cyl(0.12, 0.14, 0.04, 8, mat('#8fd0ff', 0.6)), [0, 0, 0]);
    return { group: g, top: 0.45 };
  },
  hamlet() {
    const g = new THREE.Group();
    house(g, [-0.18, 0, 0.05], 0.4, '#5a4a48', '#2e2224');
    house(g, [0.16, 0, -0.1], -0.3, '#5a4a48', '#3a2a28', 0.9);
    put(g, box(0.22, 0.1, 0.16, mat('#3a2e30')), [0.05, 0, 0.22], 0.2);
    return { group: g, top: 0.42, anim: smoke(g, [0.16, 0.26, -0.1], '#6a6470') };
  },
  trail() {
    const g = new THREE.Group();
    deadTree(g, [-0.2, 0, -0.1], 1, 0.3);
    deadTree(g, [0.2, 0, 0.1], 0.8, 2);
    deadTree(g, [0.02, 0, -0.28], 0.7, 4);
    rocks(g, 4, 3, '#6a6278', 0.3);
    // Глаза гончей в темноте.
    put(g, ball(0.018, mat('#ff5a3a', 2)), [-0.05, 0.08, 0.2]);
    put(g, ball(0.018, mat('#ff5a3a', 2)), [0.0, 0.08, 0.2]);
    return { group: g, top: 0.45 };
  },
  well() {
    const g = new THREE.Group();
    put(g, cyl(0.15, 0.16, 0.12, 10, mat(STONE)));
    put(g, cyl(0.11, 0.11, 0.01, 10, mat('#7fd8ff', 1.1)), [0, 0.12, 0]);
    put(g, box(0.03, 0.3, 0.03, mat(WOOD)), [-0.14, 0, 0]);
    put(g, box(0.03, 0.3, 0.03, mat(WOOD)), [0.14, 0, 0]);
    const r = mesh(new THREE.ConeGeometry(0.22, 0.12, 4), mat('#4a3a5a'));
    r.position.y = 0.36;
    r.rotation.y = Math.PI / 4;
    g.add(r);
    rocks(g, 6, 2, '#6e6688', 0.34);
    return { group: g, top: 0.45 };
  },

  // Затонувший собор
  lake() {
    const g = new THREE.Group();
    for (let i = 0; i < 4; i++) {
      const a = i * 1.7;
      put(g, mesh(new THREE.CylinderGeometry(0.06 + (i % 2) * 0.03, 0.08, 0.02, 6), mat('#e8f4ff')), [
        Math.cos(a) * 0.25,
        0.01,
        Math.sin(a) * 0.25,
      ]);
    }
    put(g, box(0.3, 0.02, 0.06, mat(WOOD)), [0.3, 0.02, 0.05], 0.5);
    return { group: g, top: 0.2 };
  },
  rosewin() {
    const g = new THREE.Group();
    put(g, box(0.34, 0.42, 0.18, mat('#b8b4c8')));
    const gab = mesh(new THREE.ConeGeometry(0.25, 0.18, 4), mat('#6a7aa0'));
    gab.position.y = 0.5;
    gab.rotation.y = Math.PI / 4;
    gab.scale.set(1, 1, 0.55);
    g.add(gab);
    const win = put(
      g,
      mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.02, 12), mat('#ff7ad0', 1.3)),
      [0, 0.3, 0.1],
    );
    win.rotation.x = Math.PI / 2;
    tower(g, [-0.22, 0, 0], 0.5, '#a8a4b8', '#4a5a80', 0.06);
    tower(g, [0.22, 0, 0], 0.5, '#a8a4b8', '#4a5a80', 0.06);
    return { group: g, top: 0.7 };
  },
  nave() {
    const g = new THREE.Group();
    for (let i = 0; i < 6; i++) {
      const c = put(g, cyl(0.035, 0.04, 0.32 - (i % 3) * 0.08, 6, mat('#c8c4d8')), [
        (i % 2 ? 0.14 : -0.14) + 0,
        -0.05,
        -0.25 + Math.floor(i / 2) * 0.22,
      ]);
      c.rotation.z = (i % 3) * 0.15 - 0.1;
    }
    put(g, box(0.36, 0.04, 0.08, mat('#c8c4d8')), [0, 0.22, -0.25]);
    // Угорь.
    const eel = put(
      g,
      mesh(new THREE.TorusGeometry(0.1, 0.02, 5, 10, Math.PI), mat('#3ad0a0', 0.4)),
      [0.05, 0, 0.1],
    );
    return { group: g, top: 0.35, anim: (t) => (eel.rotation.y = t * 0.8) };
  },
  choir() {
    const g = new THREE.Group();
    for (let i = 0; i < 5; i++) {
      const a = Math.PI * (0.15 + i * 0.175);
      const p: V3 = [Math.cos(a) * 0.26, 0, -Math.sin(a) * 0.2 + 0.08];
      put(g, cone(0.07, 0.3, 6, mat('#9aa0b8')), p);
      put(g, ball(0.045, mat('#9aa0b8')), [p[0], 0.3, p[2]]);
    }
    put(g, box(0.36, 0.04, 0.2, mat('#7a8098')), [0, 0, 0.05]);
    return { group: g, top: 0.45 };
  },
  vault() {
    const g = new THREE.Group();
    put(g, box(0.34, 0.2, 0.3, mat('#8a92a8')));
    const d = put(
      g,
      mesh(new THREE.SphereGeometry(0.16, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat('#4f8ab0')),
      [0, 0.2, 0],
    );
    d.scale.y = 0.9;
    put(g, box(0.08, 0.12, 0.02, mat('#1a2230')), [0, 0, 0.16]);
    put(g, box(0.1, 0.06, 0.07, mat(GOLD, 0.4, { metal: 0.6 })), [0.22, 0, 0.16]);
    return { group: g, top: 0.45 };
  },

  // Горнило Бездны
  lavariver() {
    const g = new THREE.Group();
    rocks(g, 7, 5, '#2a1e1e', 0.32);
    for (let i = 0; i < 3; i++)
      put(g, cyl(0.06, 0.08, 0.02, 7, mat('#ff6a1f', 1.6)), [(i - 1) * 0.16, 0.01, (i % 2) * 0.1]);
    return { group: g, top: 0.3, anim: smoke(g, [0, 0.05, 0], '#5a4a4a', 3) };
  },
  smithy() {
    const g = new THREE.Group();
    house(g, [0, 0, 0], 0.2, '#4a3a36', '#2a1e1e', 1.3);
    put(g, box(0.07, 0.42, 0.07, mat('#3a2a28')), [0.12, 0, -0.08]);
    put(g, box(0.1, 0.08, 0.02, mat('#ff7a2a', 1.8)), [0, 0.02, 0.135], 0.2);
    return { group: g, top: 0.5, anim: smoke(g, [0.12, 0.42, -0.08], '#4a4048') };
  },
  anvil() {
    const g = new THREE.Group();
    put(g, cyl(0.1, 0.12, 0.12, 8, mat(WOOD)));
    put(g, box(0.12, 0.08, 0.1, mat('#3c3a44', 0, { metal: 0.7 })), [0, 0.12, 0]);
    put(g, box(0.28, 0.06, 0.12, mat('#4a4856', 0, { metal: 0.7 })), [0, 0.2, 0]);
    const horn = put(g, cone(0.05, 0.12, 6, mat('#4a4856', 0, { metal: 0.7 })), [0.19, 0.23, 0]);
    horn.rotation.z = -Math.PI / 2;
    const hammer = new THREE.Group();
    put(hammer, box(0.02, 0.22, 0.02, mat(WOOD)));
    put(hammer, box(0.1, 0.05, 0.05, mat('#5a5866', 0, { metal: 0.7 })), [0, 0.2, 0]);
    put(g, hammer, [-0.08, 0.26, 0.04]).rotation.z = 0.5;
    put(g, ball(0.03, mat('#ffb04a', 2)), [0.02, 0.28, 0.02]);
    return { group: g, top: 0.42 };
  },
  chains() {
    const g = new THREE.Group();
    const posts: V3[] = [
      [-0.25, 0, -0.15],
      [0.25, 0, -0.15],
      [-0.25, 0, 0.18],
      [0.25, 0, 0.18],
    ];
    for (const p of posts) put(g, box(0.05, 0.34, 0.05, mat('#3a3038')), p);
    for (let i = 0; i < 7; i++) {
      const l = put(g, mesh(new THREE.TorusGeometry(0.03, 0.009, 4, 8), mat('#8a8494', 0, { metal: 0.8 })), [
        -0.21 + i * 0.07,
        0.28 - Math.sin((i / 6) * Math.PI) * 0.06,
        -0.15,
      ]);
      l.rotation.y = i % 2 ? Math.PI / 2 : 0;
    }
    put(g, ball(0.06, mat('#ff6a1f', 1.4)), [0, 0.04, 0.02]);
    return { group: g, top: 0.42 };
  },
  greatforge() {
    // Сама вулканическая гора — рельеф; у подножия — крепость с горящими вратами.
    const g = new THREE.Group();
    put(g, box(0.42, 0.14, 0.06, mat('#3a2a28')), [0, -0.9, 0.5]);
    tower(g, [-0.24, -0.9, 0.5], 0.3, '#3a2a28', '#1a1010', 0.07);
    tower(g, [0.24, -0.9, 0.5], 0.3, '#3a2a28', '#1a1010', 0.07);
    put(g, box(0.1, 0.1, 0.02, mat('#ff6a1f', 1.6)), [0, -0.9, 0.535]);
    return { group: g, top: 0.15, anim: smoke(g, [0, 0, 0], '#8a7e86', 5) };
  },

  // Сумрачный предел
  gorge() {
    const g = new THREE.Group();
    for (let i = 0; i < 5; i++)
      put(g, cone(0.07 + (i % 2) * 0.03, 0.35 + (i % 3) * 0.12, 5, mat('#2e2742')), [
        (i - 2) * 0.12,
        0,
        i % 2 ? 0.12 : -0.12,
      ]);
    put(g, ball(0.015, mat('#ffd060', 2)), [-0.05, 0.1, 0.02]);
    put(g, ball(0.015, mat('#ffd060', 2)), [-0.02, 0.1, 0.02]);
    return { group: g, top: 0.55 };
  },
  lamp() {
    const g = new THREE.Group();
    put(g, cyl(0.12, 0.15, 0.08, 8, mat('#3e3654')));
    put(g, cyl(0.04, 0.05, 0.5, 8, mat('#5a4e78')), [0, 0.08, 0]);
    const orb = put(g, ball(0.08, mat('#ffe7a0', 2.2), 1), [0, 0.64, 0]);
    put(
      g,
      mesh(new THREE.TorusGeometry(0.1, 0.012, 4, 14), mat(GOLD, 0.3, { metal: 0.6 })),
      [0, 0.64, 0],
    ).rotation.x = Math.PI / 2;
    return { group: g, top: 0.75, anim: (t) => orb.scale.setScalar(1 + 0.12 * Math.sin(t * 2.5)) };
  },
  shadowtemple() {
    const g = new THREE.Group();
    for (let i = 0; i < 3; i++)
      put(g, box(0.44 - i * 0.12, 0.1, 0.44 - i * 0.12, mat('#3a3050')), [0, i * 0.1, 0]);
    put(g, box(0.1, 0.16, 0.1, mat('#2a2238')), [0, 0.3, 0]);
    put(g, box(0.06, 0.08, 0.02, mat('#b06aff', 1.6)), [0, 0.32, 0.051]);
    return { group: g, top: 0.5 };
  },
  eclipse() {
    const g = new THREE.Group();
    put(g, box(0.22, 0.08, 0.18, mat('#3a3050')));
    put(g, box(0.22, 0.28, 0.05, mat('#4a3e66')), [0, 0.08, -0.07]);
    put(g, box(0.04, 0.14, 0.14, mat('#4a3e66')), [-0.1, 0.08, 0]);
    put(g, box(0.04, 0.14, 0.14, mat('#4a3e66')), [0.1, 0.08, 0]);
    const ring = put(
      g,
      mesh(new THREE.TorusGeometry(0.16, 0.025, 6, 24), mat('#ffb347', 1.5, { unique: true })),
      [0, 0.62, -0.05],
    );
    put(g, mesh(new THREE.CircleGeometry(0.14, 20), mat('#0a0710')), [0, 0.62, -0.06]);
    return {
      group: g,
      top: 0.82,
      anim: (t) =>
        ((ring.material as THREE.MeshStandardMaterial).emissiveIntensity = 1.2 + 0.5 * Math.sin(t * 1.5)),
    };
  },
  greydawn() {
    const g = new THREE.Group();
    put(g, cyl(0.05, 0.09, 0.55, 4, mat('#8a84a0')), [0, 0, 0], Math.PI / 4);
    put(g, cone(0.065, 0.1, 4, mat('#c8c4dc')), [0, 0.55, 0], Math.PI / 4);
    const sun = put(
      g,
      mesh(new THREE.CircleGeometry(0.2, 20, 0, Math.PI), mat('#ffd9a0', 0.9)),
      [0, 0.02, -0.25],
    );
    sun.material = mat('#ffd9a0', 0.9);
    rocks(g, 4, 9, '#5a5070', 0.3);
    return { group: g, top: 0.7 };
  },

  // Стеклянная пустыня
  glassrim() {
    const g = new THREE.Group();
    for (let i = 0; i < 6; i++) {
      const c = put(
        g,
        mesh(new THREE.OctahedronGeometry(0.08 + (i % 3) * 0.03), mat('#9ff0e0', 0.35, { opacity: 0.85 })),
        [Math.cos(i * 1.1) * 0.24, 0.1, Math.sin(i * 1.1) * 0.24],
      );
      c.scale.y = 2.4;
      c.rotation.z = (i % 3) * 0.2 - 0.2;
    }
    return { group: g, top: 0.4 };
  },
  dunes() {
    // Скелет древнего зверя в песке — «поющие» рёбра.
    const g = new THREE.Group();
    for (let i = 0; i < 5; i++) {
      const rib = put(
        g,
        mesh(new THREE.TorusGeometry(0.16 - Math.abs(i - 2) * 0.02, 0.016, 4, 10, Math.PI), mat('#efe4cc')),
        [-0.24 + i * 0.12, 0, 0],
      );
      rib.rotation.y = Math.PI / 2;
    }
    put(g, box(0.56, 0.03, 0.03, mat('#efe4cc')), [0, 0.02, 0]);
    put(g, ball(0.08, mat('#efe4cc')), [0.34, 0.05, 0]);
    return { group: g, top: 0.3 };
  },
  oasis() {
    const g = new THREE.Group();
    put(g, cyl(0.2, 0.2, 0.02, 12, mat('#3fc8d8', 0.25)), [0, 0.02, 0]);
    for (const [x, z, s] of [
      [0.24, 0.05, 1],
      [-0.2, 0.16, 0.8],
      [0.05, -0.24, 0.9],
    ] as const) {
      const tr = put(g, cyl(0.015, 0.025, 0.36, 5, mat('#8a6a3a')), [x, 0, z], 0, s);
      tr.rotation.z = 0.15;
      for (let k = 0; k < 5; k++) {
        const leaf = put(
          g,
          box(0.2, 0.01, 0.05, mat('#3a9a4a')),
          [x + 0.05 * s, 0.36 * s, z],
          (k / 5) * Math.PI * 2,
          s,
        );
        leaf.rotation.z = -0.4;
      }
    }
    return { group: g, top: 0.45 };
  },
  dunetemple() {
    const g = new THREE.Group();
    const p = put(g, cone(0.3, 0.42, 4, mat('#d9b870')), [0, 0, 0], Math.PI / 4);
    p.scale.set(1, 1, 1);
    put(g, box(0.1, 0.12, 0.02, mat('#2a1e10')), [0, 0, 0.2]);
    put(g, cyl(0.025, 0.035, 0.32, 4, mat('#c8a860')), [-0.32, 0, 0.12]);
    put(g, cyl(0.025, 0.035, 0.32, 4, mat('#c8a860')), [0.32, 0, 0.12]);
    put(g, ball(0.04, mat('#ffd36b', 1.6)), [0, 0.45, 0]);
    return { group: g, top: 0.55 };
  },
  glassforest() {
    const g = new THREE.Group();
    const crowns: THREE.Mesh[] = [];
    for (let i = 0; i < 5; i++) {
      const a = i * 1.3;
      const p: V3 = [Math.cos(a) * 0.24 * (i ? 1 : 0), 0, Math.sin(a) * 0.24 * (i ? 1 : 0)];
      put(g, cyl(0.012, 0.02, 0.22, 4, mat('#c8f0ff', 0.2, { opacity: 0.9 })), p);
      crowns.push(
        put(
          g,
          mesh(
            new THREE.OctahedronGeometry(0.08),
            mat(i % 2 ? '#9ff0e0' : '#c8b0ff', 0.6, { opacity: 0.85 }),
          ),
          [p[0], 0.3, p[2]],
        ),
      );
    }
    return { group: g, top: 0.45, anim: (t) => crowns.forEach((c, i) => (c.rotation.y = t * 0.6 + i)) };
  },

  // Небесная цитадель
  cloudbridge() {
    const g = new THREE.Group();
    put(g, cone(0.12, 0.4, 6, mat('#8a93a8')), [-0.24, 0, 0]);
    put(g, cone(0.12, 0.4, 6, mat('#8a93a8')), [0.24, 0, 0]);
    const arc = put(
      g,
      mesh(new THREE.TorusGeometry(0.24, 0.02, 4, 16, Math.PI), mat('#e8e0c8')),
      [0, 0.26, 0],
    );
    arc.scale.y = 0.4;
    for (let i = 0; i < 3; i++)
      put(g, ball(0.08, mat('#ffffff', 0, { opacity: 0.8 }), 1), [(i - 1) * 0.12, 0.16, 0.06]);
    return { group: g, top: 0.55 };
  },
  oathspire() {
    const g = new THREE.Group();
    put(g, cyl(0.12, 0.16, 0.12, 8, mat('#d8d4e8')));
    put(g, cyl(0.05, 0.09, 0.62, 8, mat('#eceaf4')), [0, 0.12, 0]);
    put(g, cone(0.07, 0.24, 8, mat(GOLD, 0.4, { metal: 0.6 })), [0, 0.74, 0]);
    const flag = put(g, mesh(new THREE.PlaneGeometry(0.14, 0.08), mat('#4a7ad8')), [0.08, 0.6, 0]);
    (flag.material as THREE.Material).side = THREE.DoubleSide;
    return { group: g, top: 0.98, anim: (t) => (flag.rotation.y = Math.sin(t * 2) * 0.4) };
  },
  lightning() {
    const g = new THREE.Group();
    put(g, box(0.6, 0.03, 0.1, mat('#b8b4c8')), [0, 0.22, 0]);
    put(g, box(0.06, 0.22, 0.08, mat('#8a93a8')), [-0.26, 0, 0]);
    put(g, box(0.06, 0.22, 0.08, mat('#8a93a8')), [0.26, 0, 0]);
    const bolt = new THREE.Group();
    const pts = [
      [0, 1.0],
      [0.05, 0.75],
      [-0.03, 0.72],
      [0.04, 0.45],
      [-0.02, 0.43],
      [0.02, 0.25],
    ];
    for (let i = 0; i < pts.length - 1; i++) {
      const [x1, y1] = pts[i]!,
        [x2, y2] = pts[i + 1]!;
      const l = Math.hypot(x2! - x1!, y2! - y1!);
      const seg = mesh(new THREE.BoxGeometry(0.02, l, 0.02), mat('#cfe6ff', 2.5));
      seg.position.set((x1! + x2!) / 2, (y1! + y2!) / 2, 0);
      seg.rotation.z = Math.atan2(x1! - x2!, y1! - y2!);
      bolt.add(seg);
    }
    put(g, bolt);
    return {
      group: g,
      top: 1.05,
      anim: (t) => (bolt.visible = Math.sin(t * 7) > 0.6 || Math.sin(t * 2.3) > 0.95),
    };
  },
  stormvault() {
    const g = new THREE.Group();
    const isle = new THREE.Group();
    put(isle, cone(0.2, 0.3, 7, mat('#7a7064')), [0, 0, 0]).rotation.x = Math.PI;
    put(isle, cyl(0.2, 0.2, 0.04, 7, mat('#7fa070')));
    put(isle, box(0.14, 0.12, 0.12, mat('#c8c4d8')), [0, 0.04, 0]);
    put(isle, cone(0.11, 0.1, 4, mat('#4a5a80')), [0, 0.16, 0], Math.PI / 4);
    put(g, isle, [0, 0.55, 0]);
    const ring = put(
      g,
      mesh(new THREE.TorusGeometry(0.3, 0.04, 5, 20), mat('#ffffff', 0, { opacity: 0.55 })),
      [0, 0.45, 0],
    );
    ring.rotation.x = Math.PI / 2;
    return {
      group: g,
      top: 0.85,
      anim: (t) => {
        isle.position.y = 0.55 + Math.sin(t * 1.2) * 0.04;
        ring.rotation.z = t * 0.5;
      },
    };
  },
  brokenthrone() {
    const g = new THREE.Group();
    put(g, box(0.24, 0.1, 0.2, mat('#d8d4e8')));
    put(g, box(0.24, 0.34, 0.05, mat(GOLD, 0.2, { metal: 0.6 })), [0, 0.1, -0.08]);
    const c1 = put(g, cyl(0.04, 0.045, 0.3, 7, mat('#d8d4e8')), [-0.26, 0, 0.05]);
    c1.rotation.z = 0.05;
    put(g, cyl(0.04, 0.045, 0.14, 7, mat('#d8d4e8')), [0.26, 0, 0.05]);
    const broken = put(g, cyl(0.04, 0.04, 0.16, 7, mat('#d8d4e8')), [0.3, 0.03, 0.2]);
    broken.rotation.x = Math.PI / 2;
    put(
      g,
      mesh(new THREE.TorusGeometry(0.05, 0.015, 4, 10), mat(GOLD, 0.6, { metal: 0.7 })),
      [0.02, 0.12, 0.1],
    ).rotation.x = 1.2;
    return { group: g, top: 0.5 };
  },

  // Корни мира
  moss() {
    const g = new THREE.Group();
    const caps: THREE.Mesh[] = [];
    for (let i = 0; i < 6; i++) {
      const a = i * 1.05;
      const r = 0.12 + (i % 3) * 0.08;
      const s = 0.7 + (i % 3) * 0.3;
      put(g, cyl(0.015, 0.02, 0.1, 5, mat('#e8e0c8')), [Math.cos(a) * r, 0, Math.sin(a) * r], 0, s);
      caps.push(
        put(
          g,
          mesh(
            new THREE.SphereGeometry(0.05, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2),
            mat('#5ff0d0', 1.1, { unique: true }),
          ),
          [Math.cos(a) * r, 0.1 * s, Math.sin(a) * r],
          0,
          s,
        ),
      );
    }
    return {
      group: g,
      top: 0.3,
      anim: (t) =>
        caps.forEach(
          (c, i) =>
            ((c.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.8 + 0.4 * Math.sin(t * 2 + i)),
        ),
    };
  },
  rootknot() {
    const g = new THREE.Group();
    for (let i = 0; i < 4; i++) {
      const r = put(
        g,
        mesh(new THREE.TorusGeometry(0.2 - i * 0.02, 0.035, 5, 12, Math.PI), mat('#6a4a2a')),
        [0, 0, 0],
        (i / 4) * Math.PI,
      );
      r.rotation.x = 0;
    }
    pine(g, [0.2, 0, 0.18], 0.8);
    return { group: g, top: 0.35 };
  },
  seedcradle() {
    const g = new THREE.Group();
    for (let i = 0; i < 5; i++) {
      const r = put(
        g,
        mesh(new THREE.TorusGeometry(0.14, 0.025, 4, 10, Math.PI * 0.9), mat('#5a3e22')),
        [0, 0.02, 0],
        (i / 5) * Math.PI * 2,
      );
      r.rotation.x = -0.4;
    }
    const seed = put(g, ball(0.1, mat('#9aff7a', 0.9), 1), [0, 0.14, 0]);
    seed.scale.set(0.8, 1.2, 0.8);
    return { group: g, top: 0.38, anim: (t) => seed.scale.set(0.8, 1.2 + 0.06 * Math.sin(t * 2), 0.8) };
  },
  worldsap() {
    const g = new THREE.Group();
    for (let i = 0; i < 4; i++) {
      const r = put(
        g,
        mesh(new THREE.TorusGeometry(0.3, 0.04, 5, 10, Math.PI * 0.6), mat('#6a4a2a')),
        [0, 0, 0],
        i * 1.6,
      );
      r.rotation.x = -Math.PI / 2 + 0.3;
    }
    put(g, ball(0.035, mat('#ffb43a', 1.6)), [0.1, 0.2, 0.05]);
    return { group: g, top: 0.3 };
  },
  rotten() {
    const g = new THREE.Group();
    deadTree(g, [-0.18, 0, 0], 1.1, 0.5, '#3a2e3e');
    deadTree(g, [0.18, 0, -0.1], 0.9, 2, '#3a2e3e');
    deadTree(g, [0.05, 0, 0.22], 0.8, 4, '#3a2e3e');
    for (let i = 0; i < 4; i++)
      put(g, ball(0.05, mat('#7a3aa0', 0.5)), [Math.cos(i * 1.7) * 0.2, 0.03, Math.sin(i * 1.7) * 0.2]);
    return { group: g, top: 0.5 };
  },
  wardens() {
    const g = new THREE.Group();
    for (const x of [-0.2, 0.2]) {
      put(g, box(0.12, 0.08, 0.12, mat('#6a7a6a')), [x, 0, 0]);
      put(g, cyl(0.06, 0.08, 0.3, 6, mat('#8aa08a')), [x, 0.08, 0]);
      put(g, ball(0.055, mat('#8aa08a')), [x, 0.43, 0]);
      put(g, cyl(0.01, 0.01, 0.55, 4, mat(WOOD)), [x + 0.08 * Math.sign(x), 0.04, 0.03]);
      put(g, cone(0.025, 0.08, 4, mat('#c8d0c8', 0, { metal: 0.5 })), [x + 0.08 * Math.sign(x), 0.59, 0.03]);
      put(g, ball(0.015, mat('#9aff7a', 2)), [x, 0.44, 0.05]);
    }
    return { group: g, top: 0.7 };
  },
  heart() {
    // Древо мира: могучий ствол, крона в несколько ярусов и светящееся Сердце у корней.
    const g = new THREE.Group();
    put(g, cyl(0.12, 0.22, 0.9, 8, mat('#6a4a2a')));
    for (let i = 0; i < 5; i++) {
      const r = put(
        g,
        mesh(new THREE.TorusGeometry(0.28, 0.05, 5, 8, Math.PI), mat('#5a3e22')),
        [0, 0, 0],
        (i / 5) * Math.PI * 2,
      );
      r.rotation.x = -0.2;
    }
    const leaves: [number, number, number, number][] = [
      [0, 1.05, 0, 0.42],
      [0.3, 0.9, 0.1, 0.3],
      [-0.28, 0.92, -0.05, 0.3],
      [0.05, 0.92, 0.3, 0.28],
      [-0.05, 0.95, -0.3, 0.28],
      [0, 1.35, 0, 0.26],
    ];
    for (const [x, y, z, r] of leaves) put(g, ball(r, mat('#3f9a4a'), 1), [x, y, z]);
    for (let i = 0; i < 8; i++)
      put(g, ball(0.035, mat('#ffe08a', 1.6)), [
        Math.cos(i) * 0.38,
        0.9 + (i % 3) * 0.15,
        Math.sin(i) * 0.38,
      ]);
    const heart = put(g, mesh(new THREE.OctahedronGeometry(0.1), mat('#ffe08a', 2.2)), [0, 0.18, 0.24]);
    return {
      group: g,
      top: 1.62,
      anim: (t) => {
        heart.rotation.y = t;
        heart.scale.setScalar(1 + 0.15 * Math.sin(t * 3));
      },
    };
  },
};

/** Какая постройка у какой зоны (по порядку зон области, как названия в content/territory.ts). */
export const LANDMARKS: Record<RegionId, string[]> = {
  mist: ['gate', 'stones', 'hamlet', 'trail', 'well'],
  lake: ['lake', 'rosewin', 'nave', 'choir', 'vault'],
  forge: ['lavariver', 'smithy', 'anvil', 'chains', 'greatforge'],
  dusk: ['gorge', 'lamp', 'shadowtemple', 'eclipse', 'greydawn'],
  glass: ['glassrim', 'dunes', 'oasis', 'dunetemple', 'glassforest'],
  sky: ['cloudbridge', 'oathspire', 'lightning', 'stormvault', 'brokenthrone'],
  roots: ['moss', 'rootknot', 'seedcradle', 'worldsap', 'rotten', 'wardens'],
};

export function landmarkFor(zoneId: string): Landmark {
  if (zoneId === 'heart') return B.heart!();
  const [region, n] = zoneId.split('-') as [RegionId, string];
  const key = LANDMARKS[region]?.[Number(n) - 1];
  return (key && B[key] ? B[key] : B.stones!)();
}

/** Ключи всех построек (для теста: у каждой зоны своя). */
export const LANDMARK_KEYS = Object.keys(B);

// ———————— декор областей (много одинаковых объектов — InstancedMesh) ————————
export interface DecorKind {
  parts: { geo: THREE.BufferGeometry; mat: THREE.Material; y: number; s?: [number, number, number] }[];
}
export function decorKind(region: RegionId): DecorKind {
  const geoCone = (r: number, h: number, seg = 7) => new THREE.ConeGeometry(r, h, seg).translate(0, h / 2, 0);
  const trunk = {
    geo: new THREE.CylinderGeometry(0.02, 0.03, 0.12, 5).translate(0, 0.06, 0),
    mat: mat(WOOD),
    y: 0,
  };
  switch (region) {
    case 'roots':
      return {
        parts: [
          trunk,
          { geo: geoCone(0.13, 0.2), mat: mat('#2f7a3a'), y: 0.08 },
          { geo: geoCone(0.1, 0.17), mat: mat('#3f9a4a'), y: 0.18 },
        ],
      };
    case 'mist':
      return {
        parts: [
          {
            geo: new THREE.CylinderGeometry(0.012, 0.025, 0.3, 4).translate(0, 0.15, 0),
            mat: mat('#4a3c46'),
            y: 0,
          },
          { geo: new THREE.IcosahedronGeometry(0.06, 0), mat: mat('#8a7aa8'), y: 0.02, s: [1.4, 0.6, 1.4] },
        ],
      };
    case 'lake':
      return {
        parts: [
          trunk,
          { geo: new THREE.IcosahedronGeometry(0.11, 0), mat: mat('#4f8a6a'), y: 0.16, s: [1, 1.2, 1] },
        ],
      };
    case 'forge':
      return { parts: [{ geo: geoCone(0.06, 0.18, 5), mat: mat('#4a3430'), y: 0 }] };
    case 'dusk':
      return {
        parts: [
          {
            geo: new THREE.CylinderGeometry(0.015, 0.025, 0.22, 4).translate(0, 0.11, 0),
            mat: mat('#3a2e48'),
            y: 0,
          },
          { geo: new THREE.IcosahedronGeometry(0.08, 0), mat: mat('#5a3a78'), y: 0.22 },
        ],
      };
    case 'glass':
      return {
        parts: [
          {
            geo: new THREE.OctahedronGeometry(0.05),
            mat: mat('#9ff0e0', 0.3, { opacity: 0.85 }),
            y: 0.06,
            s: [1, 2.2, 1],
          },
        ],
      };
    case 'sky':
      return {
        parts: [
          trunk,
          { geo: geoCone(0.1, 0.24), mat: mat('#3a6a5a'), y: 0.08 },
          { geo: geoCone(0.05, 0.1), mat: mat('#f3f6ff'), y: 0.24 },
        ],
      };
  }
}
