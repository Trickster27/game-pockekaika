import { Texture } from 'pixi.js';
import { Rng } from '@/core/rng';

export type SceneKey =
  | 'mist'
  | 'cathedral'
  | 'forge'
  | 'dusk'
  | 'sky'
  | 'rift'
  | 'glass'
  | 'roots'
  | 'frost'
  | 'ruins'
  | 'swamp'
  | 'clock'
  | 'moon'
  | 'sea'
  | 'dragon'
  | 'dream'
  | 'court'
  | 'heart';
export const FIELD = { width: 360, height: 520 } as const;
const LEAD = '#0a0710';

const PALETTES: Record<
  SceneKey,
  { sky: string[]; mid: string[]; near: string[]; light: [number, number, number, string]; seed: number }
> = {
  mist: {
    sky: ['#1f2a55', '#2a1f4d', '#33285e', '#24346a'],
    mid: ['#2a2248', '#3a2d5c', '#30264f'],
    near: ['#2b3a2c', '#314330', '#2f402b', '#3a4a2e'],
    light: [300, 46, 160, '#f0c860'],
    seed: 7,
  },
  cathedral: {
    sky: ['#0f2a3a', '#13364a', '#1a4256', '#0e2433'],
    mid: ['#163a48', '#1d4a58', '#123240'],
    near: ['#123a44', '#0f4450', '#16505a', '#1a3f4a'],
    light: [180, 60, 220, '#bff7ff'],
    seed: 21,
  },
  forge: {
    sky: ['#3a0f12', '#4a1a14', '#2a0c10', '#5a2214'],
    mid: ['#3a1a16', '#4a2418', '#2e1410'],
    near: ['#2a1a16', '#3a2018', '#24140f', '#33201a'],
    light: [180, 520, 300, '#ff6a2a'],
    seed: 42,
  },
  dusk: {
    sky: ['#1a1036', '#24124a', '#2e1658', '#180c30'],
    mid: ['#2a1a4a', '#34205a', '#22143e'],
    near: ['#1e1630', '#261c3c', '#1a1228', '#2c2044'],
    light: [250, 70, 200, '#ffd9a0'],
    seed: 77,
  },
  sky: {
    sky: ['#2a5a9a', '#3a6aaa', '#4a7cba', '#2f5f9f'],
    mid: ['#5a86c0', '#6a94c8', '#4f7ab4'],
    near: ['#8aa4c8', '#9ab2d2', '#7e98bc', '#a6bcd8'],
    light: [90, 60, 220, '#fff4c8'],
    seed: 88,
  },
  rift: {
    sky: ['#0a0618', '#120a2a', '#1a0e38', '#080414'],
    mid: ['#1c1240', '#24164e', '#180e36'],
    near: ['#1a1430', '#221a3c', '#141026', '#2a1f48'],
    light: [180, 70, 240, '#c79cff'],
    seed: 99,
  },
  glass: {
    sky: ['#5a3a1a', '#7a4a1a', '#8a5a24', '#6a4218'],
    mid: ['#a8743a', '#b8844a', '#9a6a30'],
    near: ['#c8a060', '#d8b070', '#b89050', '#e0c080'],
    light: [270, 50, 230, '#ffd36b'],
    seed: 111,
  },
  roots: {
    sky: ['#0e1a10', '#142414', '#1a2e18', '#0c160e'],
    mid: ['#1e3a1e', '#244424', '#1a321a'],
    near: ['#2a2014', '#34281a', '#241c10', '#3a2e1e'],
    light: [180, 330, 240, '#9be07a'],
    seed: 123,
  },
  frost: {
    sky: ['#2a3a5a', '#34466a', '#3e527a', '#28385a'],
    mid: ['#5a7aa0', '#6a8ab0', '#4e6e94'],
    near: ['#c8dcef', '#d8e8f6', '#b8cce2', '#e6f0fa'],
    light: [270, 60, 230, '#d8f0ff'],
    seed: 131,
  },
  ruins: {
    sky: ['#2a2438', '#342c46', '#3e3452', '#262032'],
    mid: ['#4a4252', '#564c5e', '#423a4a'],
    near: ['#5a5044', '#665a4c', '#4e463c', '#6e6250'],
    light: [90, 50, 220, '#f0d890'],
    seed: 137,
  },
  swamp: {
    sky: ['#1e2a1a', '#24321e', '#2a3a22', '#1a2416'],
    mid: ['#2e3e24', '#36462a', '#2a381f'],
    near: ['#22301e', '#2a3a24', '#1e2a1a', '#334428'],
    light: [200, 300, 240, '#c8f070'],
    seed: 149,
  },
  clock: {
    sky: ['#3a2a1a', '#4a3420', '#56402a', '#342414'],
    mid: ['#5a4630', '#6a5238', '#4e3c28'],
    near: ['#3a2e22', '#46382a', '#33281e', '#52422e'],
    light: [180, 90, 230, '#ffcc70'],
    seed: 157,
  },
  moon: {
    sky: ['#141a3a', '#1a2248', '#202a56', '#121834'],
    mid: ['#2a3460', '#323e6e', '#26305a'],
    near: ['#3a4270', '#444c7e', '#343c66', '#4c5488'],
    light: [100, 60, 220, '#e8eeff'],
    seed: 163,
  },
  sea: {
    sky: ['#1a2e44', '#223a54', '#2a4662', '#18283c'],
    mid: ['#1e4a5e', '#24566c', '#1a4254'],
    near: ['#163e50', '#1c4a5e', '#12384a', '#225468'],
    light: [280, 50, 210, '#cfefff'],
    seed: 167,
  },
  dragon: {
    sky: ['#3a1a14', '#4a2218', '#5a2a1c', '#321612'],
    mid: ['#4a2a22', '#56322a', '#42241e'],
    near: ['#2a1c18', '#34221e', '#241814', '#3c2822'],
    light: [250, 120, 260, '#ffa050'],
    seed: 173,
  },
  dream: {
    sky: ['#2a1a44', '#341f54', '#3e2464', '#24163a'],
    mid: ['#4a2e66', '#563476', '#422a5c'],
    near: ['#3a2a5a', '#44306a', '#33264e', '#4c3674'],
    light: [180, 200, 260, '#ffc8f0'],
    seed: 179,
  },
  court: {
    sky: ['#0c0814', '#120c1e', '#180f28', '#0a0610'],
    mid: ['#1e1430', '#24183a', '#1a1028'],
    near: ['#20142e', '#281a38', '#1a1026', '#2e1e42'],
    light: [180, 120, 240, '#ff5d7a'],
    seed: 181,
  },
  heart: {
    sky: ['#14081e', '#1e0c2a', '#280f36', '#100618'],
    mid: ['#3a1440', '#46184c', '#321238'],
    near: ['#2a0e2e', '#34123a', '#240c28', '#3e1644'],
    light: [180, 300, 280, '#ffd36b'],
    seed: 191,
  },
};

function shade(hex: string, k: number) {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  const t = k < 0 ? 0 : 255;
  const p = Math.abs(k);
  return `rgb(${c.map((v) => Math.round((t - v) * p + v)).join(',')})`;
}
function rgba(hex: string, a: number) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}
function poly(x: CanvasRenderingContext2D, pts: number[][]) {
  x.beginPath();
  x.moveTo(pts[0]![0]!, pts[0]![1]!);
  for (let i = 1; i < pts.length; i++) x.lineTo(pts[i]![0]!, pts[i]![1]!);
  x.closePath();
}

/** Витражный фон главы, нарисованный один раз в текстуру (дешевле, чем сотни Graphics). */
export function sceneTexture(key: SceneKey, resolution = 2): Texture {
  const P = PALETTES[key];
  const c = document.createElement('canvas');
  c.width = FIELD.width * resolution;
  c.height = FIELD.height * resolution;
  const x = c.getContext('2d')!;
  x.scale(resolution, resolution);
  const R = new Rng(P.seed);
  const cols = 6,
    rows = 10;
  const pts: number[][][] = [];
  for (let r = 0; r <= rows; r++) {
    const row: number[][] = [];
    for (let q = 0; q <= cols; q++) {
      let px = (q * FIELD.width) / cols,
        py = (r * FIELD.height) / rows;
      if (q > 0 && q < cols) px += (R.next() - 0.5) * (FIELD.width / cols) * 0.6;
      if (r > 0 && r < rows) py += (R.next() - 0.5) * (FIELD.height / rows) * 0.6;
      row.push([px, py]);
    }
    pts.push(row);
  }
  x.lineJoin = 'round';
  const pane = (p: number[][], base: string) => {
    const xs = p.map((v) => v[0]!),
      ys = p.map((v) => v[1]!);
    const g = x.createLinearGradient(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys));
    g.addColorStop(0, shade(base, 0.1));
    g.addColorStop(1, shade(base, -0.18));
    poly(x, p);
    x.fillStyle = g;
    x.fill();
    x.strokeStyle = LEAD;
    x.lineWidth = 3;
    x.stroke();
  };
  for (let r = 0; r < rows; r++)
    for (let q = 0; q < cols; q++) {
      const a = pts[r]![q]!,
        b = pts[r]![q + 1]!,
        cc = pts[r + 1]![q + 1]!,
        d = pts[r + 1]![q]!;
      const cy = (a[1]! + cc[1]!) / 2;
      const pal = cy < 140 ? P.sky : cy < 300 ? P.mid : P.near;
      const base = pal[Math.floor(R.next() * pal.length)]!;
      if (R.next() < 0.45) {
        pane([a, b, cc], shade(base, (R.next() - 0.5) * 0.2));
        pane([a, cc, d], shade(base, (R.next() - 0.5) * 0.2));
      } else pane([a, b, cc, d], shade(base, (R.next() - 0.5) * 0.16));
    }
  x.strokeStyle = LEAD;
  x.lineWidth = 3;
  if (key === 'mist') {
    x.fillStyle = '#17112b';
    poly(x, [
      [0, 160],
      [0, 122],
      [26, 102],
      [48, 122],
      [78, 96],
      [104, 128],
      [130, 116],
      [150, 160],
    ]);
    x.fill();
    x.stroke();
    poly(x, [
      [200, 160],
      [226, 124],
      [246, 132],
      [268, 104],
      [296, 126],
      [322, 112],
      [360, 130],
      [360, 160],
    ]);
    x.fill();
    x.stroke();
    const sg = x.createLinearGradient(286, 18, 322, 64);
    sg.addColorStop(0, '#fff0b8');
    sg.addColorStop(1, '#d9902a');
    x.fillStyle = sg;
    poly(x, [
      [286, 30],
      [310, 16],
      [326, 42],
      [306, 66],
      [282, 52],
    ]);
    x.fill();
    x.stroke();
    x.globalCompositeOperation = 'lighter';
    for (const m of [
      [100, 175, 150, 22],
      [270, 222, 150, 24],
      [160, 268, 170, 18],
    ] as const) {
      x.fillStyle = 'rgba(163,124,255,.09)';
      x.beginPath();
      x.ellipse(m[0], m[1], m[2], m[3], 0, 0, Math.PI * 2);
      x.fill();
    }
    x.globalCompositeOperation = 'source-over';
  } else if (key === 'cathedral') {
    x.fillStyle = '#0a1c26';
    x.fillRect(0, 0, 28, 340);
    x.strokeRect(0, -2, 28, 342);
    x.fillRect(332, 0, 28, 340);
    x.strokeRect(332, -2, 30, 342);
    const wg = x.createLinearGradient(0, 0, 0, 150);
    wg.addColorStop(0, '#e6fdff');
    wg.addColorStop(1, '#3a8ea0');
    x.fillStyle = wg;
    x.beginPath();
    x.moveTo(126, 150);
    x.lineTo(126, 70);
    x.quadraticCurveTo(126, 12, 180, 4);
    x.quadraticCurveTo(234, 12, 234, 70);
    x.lineTo(234, 150);
    x.closePath();
    x.fill();
    x.stroke();
    x.beginPath();
    x.moveTo(162, 150);
    x.lineTo(162, 78);
    x.moveTo(198, 150);
    x.lineTo(198, 78);
    x.moveTo(126, 104);
    x.lineTo(234, 104);
    x.stroke();
    x.beginPath();
    x.arc(180, 50, 18, 0, Math.PI * 2);
    x.fillStyle = '#bff7ff';
    x.fill();
    x.stroke();
    x.globalCompositeOperation = 'lighter';
    for (const rr of [
      [140, 220, 40, 330, 0.07],
      [165, 195, 120, 260, 0.06],
      [200, 228, 250, 360, 0.07],
    ] as const) {
      x.fillStyle = `rgba(191,247,255,${rr[4]})`;
      poly(x, [
        [rr[0], 150],
        [rr[1], 150],
        [rr[3], FIELD.height],
        [rr[2], FIELD.height],
      ]);
      x.fill();
    }
    x.globalCompositeOperation = 'source-over';
  } else if (key === 'rift') {
    // Трещина в небе, мёртвые звёзды и висящие осколки.
    x.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 60; i++) {
      const sx = (i * 97) % 360,
        sy = (i * 53) % 170;
      x.fillStyle = `rgba(230,220,255,${0.25 + ((i * 7) % 10) / 20})`;
      x.fillRect(sx, sy, 1.6, 1.6);
    }
    const cg = x.createLinearGradient(170, 0, 200, 170);
    cg.addColorStop(0, 'rgba(199,156,255,0)');
    cg.addColorStop(0.5, 'rgba(199,156,255,.75)');
    cg.addColorStop(1, 'rgba(255,240,255,.2)');
    x.strokeStyle = cg;
    x.lineWidth = 6;
    x.beginPath();
    x.moveTo(150, 0);
    x.lineTo(176, 40);
    x.lineTo(160, 70);
    x.lineTo(196, 110);
    x.lineTo(184, 150);
    x.stroke();
    x.lineWidth = 2;
    x.strokeStyle = 'rgba(255,255,255,.8)';
    x.stroke();
    x.globalCompositeOperation = 'source-over';
    x.lineWidth = 2;
    for (const [cx, cy, s] of [
      [60, 110, 1],
      [300, 90, 0.8],
      [250, 150, 0.6],
    ] as const) {
      x.fillStyle = '#3a2a6a';
      x.beginPath();
      x.moveTo(cx, cy - 14 * s);
      x.lineTo(cx + 10 * s, cy);
      x.lineTo(cx, cy + 18 * s);
      x.lineTo(cx - 10 * s, cy);
      x.closePath();
      x.fill();
      x.stroke();
    }
  } else if (key === 'sky') {
    // Солнце, облака и парящие острова.
    x.globalCompositeOperation = 'lighter';
    const sg = x.createRadialGradient(90, 60, 6, 90, 60, 80);
    sg.addColorStop(0, 'rgba(255,250,220,.95)');
    sg.addColorStop(0.4, 'rgba(255,230,160,.35)');
    sg.addColorStop(1, 'rgba(255,230,160,0)');
    x.fillStyle = sg;
    x.fillRect(0, 0, 220, 160);
    x.globalCompositeOperation = 'source-over';
    x.fillStyle = '#fff6d8';
    x.beginPath();
    x.arc(90, 60, 18, 0, Math.PI * 2);
    x.fill();
    x.stroke();
    const cloud = (cx: number, cy: number, s: number) => {
      x.fillStyle = 'rgba(240,246,255,.92)';
      x.beginPath();
      x.arc(cx, cy, 14 * s, Math.PI, 0);
      x.arc(cx + 18 * s, cy - 6 * s, 16 * s, Math.PI, 0);
      x.arc(cx + 38 * s, cy, 13 * s, Math.PI, 0);
      x.closePath();
      x.fill();
      x.lineWidth = 1.5;
      x.stroke();
    };
    cloud(170, 110, 1.1);
    cloud(20, 150, 0.8);
    cloud(280, 70, 0.9);
    // Парящий остров с башенкой.
    x.lineWidth = 2;
    x.fillStyle = '#7a8a6a';
    poly(x, [
      [230, 150],
      [330, 150],
      [310, 172],
      [282, 196],
      [258, 172],
    ]);
    x.fill();
    x.stroke();
    x.fillStyle = '#5a7a4a';
    poly(x, [
      [230, 150],
      [330, 150],
      [324, 144],
      [236, 144],
    ]);
    x.fill();
    x.stroke();
    x.fillStyle = '#d8dce6';
    poly(x, [
      [268, 144],
      [268, 112],
      [276, 100],
      [284, 112],
      [284, 144],
    ]);
    x.fill();
    x.stroke();
  } else if (key === 'dusk') {
    // Затмение: тёмный диск с огненной короной.
    x.globalCompositeOperation = 'lighter';
    const cg = x.createRadialGradient(250, 70, 20, 250, 70, 90);
    cg.addColorStop(0, 'rgba(255,220,160,.9)');
    cg.addColorStop(0.35, 'rgba(255,140,90,.35)');
    cg.addColorStop(1, 'rgba(160,80,255,0)');
    x.fillStyle = cg;
    x.fillRect(150, 0, 210, 180);
    x.globalCompositeOperation = 'source-over';
    x.fillStyle = '#0c0718';
    x.beginPath();
    x.arc(250, 70, 26, 0, Math.PI * 2);
    x.fill();
    x.strokeStyle = 'rgba(255,230,180,.9)';
    x.lineWidth = 2;
    x.stroke();
    x.strokeStyle = LEAD;
    // Парящие осколки.
    const rr = new Rng(99);
    for (let i = 0; i < 9; i++) {
      const cx = rr.int(10, 350),
        cy = rr.int(110, 300),
        s = rr.int(6, 16);
      x.fillStyle = i % 3 === 0 ? '#b48cff' : i % 3 === 1 ? '#6a4ac6' : '#ffd9a0';
      poly(x, [
        [cx, cy - s],
        [cx + s * 0.55, cy],
        [cx, cy + s * 1.2],
        [cx - s * 0.55, cy],
      ]);
      x.fill();
      x.lineWidth = 1.5;
      x.stroke();
    }
    x.lineWidth = 2;
    // Арка-разлом на горизонте.
    x.fillStyle = '#140c26';
    poly(x, [
      [20, 170],
      [40, 110],
      [70, 96],
      [92, 120],
      [100, 170],
    ]);
    x.fill();
    x.stroke();
    x.globalCompositeOperation = 'lighter';
    x.fillStyle = 'rgba(180,140,255,.35)';
    poly(x, [
      [52, 168],
      [58, 124],
      [70, 116],
      [78, 132],
      [80, 168],
    ]);
    x.fill();
    x.globalCompositeOperation = 'source-over';
  } else if (key === 'glass') {
    // Стеклянные шпили над дюнами.
    for (const [bx, h, w] of [
      [30, 110, 18],
      [70, 70, 12],
      [250, 120, 20],
      [300, 80, 14],
      [190, 60, 10],
    ] as const) {
      poly(x, [
        [bx - w, 170],
        [bx, 170 - h],
        [bx + w, 170],
      ]);
      x.fillStyle = 'rgba(159,240,224,.55)';
      x.fill();
      x.stroke();
    }
    x.globalCompositeOperation = 'lighter';
    x.strokeStyle = 'rgba(255,230,160,.45)';
    x.lineWidth = 3;
    for (const d of ['M0 190 Q90 160 180 188 T360 176', 'M0 300 Q120 270 220 300 T360 290'])
      x.stroke(new Path2D(d));
    x.globalCompositeOperation = 'source-over';
  } else if (key === 'roots') {
    // Огромные корни и светящееся ядро в глубине.
    x.lineCap = 'round';
    for (const d of [
      'M-10 90 Q80 160 60 260',
      'M370 70 Q280 150 310 270',
      'M120 -10 Q150 80 100 160',
      'M240 -10 Q210 90 260 150',
    ]) {
      const p = new Path2D(d);
      x.strokeStyle = LEAD;
      x.lineWidth = 26;
      x.stroke(p);
      x.strokeStyle = '#4a3420';
      x.lineWidth = 20;
      x.stroke(p);
    }
    x.globalCompositeOperation = 'lighter';
    const g = x.createRadialGradient(180, 330, 0, 180, 330, 120);
    g.addColorStop(0, 'rgba(255,230,150,.45)');
    g.addColorStop(1, 'rgba(155,224,122,0)');
    x.fillStyle = g;
    x.fillRect(0, 200, 360, 260);
    x.globalCompositeOperation = 'source-over';
  } else if (key === 'frost') {
    // Заснеженные пики, луна-льдинка и метель.
    x.fillStyle = '#c8dcef';
    for (const pts of [
      [
        [0, 170],
        [40, 92],
        [70, 120],
        [104, 70],
        [150, 170],
      ],
      [
        [170, 170],
        [220, 100],
        [250, 126],
        [300, 76],
        [360, 140],
        [360, 170],
      ],
    ]) {
      poly(x, pts);
      x.fill();
      x.stroke();
    }
    x.fillStyle = '#ffffff';
    for (const pts of [
      [
        [93, 86],
        [104, 70],
        [116, 88],
        [104, 82],
      ],
      [
        [288, 92],
        [300, 76],
        [313, 94],
        [300, 88],
      ],
    ]) {
      poly(x, pts);
      x.fill();
    }
    x.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 70; i++) {
      x.fillStyle = 'rgba(230,245,255,.5)';
      x.fillRect((i * 83) % 360, (i * 131) % 500, 2, 2);
    }
    x.globalCompositeOperation = 'source-over';
  } else if (key === 'ruins') {
    // Обломки колонн и арка древнего города.
    x.fillStyle = '#2e2838';
    for (const [cx, h] of [
      [30, 120],
      [80, 70],
      [280, 110],
      [330, 90],
    ] as const) {
      x.fillRect(cx - 12, 170 - h, 24, h);
      x.strokeRect(cx - 12, 170 - h, 24, h);
    }
    x.beginPath();
    x.moveTo(140, 170);
    x.lineTo(140, 90);
    x.quadraticCurveTo(180, 40, 220, 90);
    x.lineTo(220, 170);
    x.lineTo(204, 170);
    x.lineTo(204, 96);
    x.quadraticCurveTo(180, 64, 156, 96);
    x.lineTo(156, 170);
    x.closePath();
    x.fill();
    x.stroke();
    x.globalCompositeOperation = 'lighter';
    const gg = x.createRadialGradient(180, 110, 0, 180, 110, 50);
    gg.addColorStop(0, 'rgba(240,216,144,.45)');
    gg.addColorStop(1, 'rgba(240,216,144,0)');
    x.fillStyle = gg;
    x.fillRect(120, 60, 120, 110);
    x.globalCompositeOperation = 'source-over';
  } else if (key === 'swamp') {
    // Кривые деревья, огоньки над топью.
    x.lineCap = 'round';
    for (const d of [
      'M40 175 Q30 120 60 80 M48 120 Q20 100 10 70',
      'M310 175 Q330 110 300 70 M318 120 Q350 96 356 66',
    ]) {
      const pp = new Path2D(d);
      x.strokeStyle = LEAD;
      x.lineWidth = 16;
      x.stroke(pp);
      x.strokeStyle = '#2a2418';
      x.lineWidth = 11;
      x.stroke(pp);
    }
    x.globalCompositeOperation = 'lighter';
    for (const [cx, cy] of [
      [120, 230],
      [220, 260],
      [170, 330],
      [270, 380],
      [80, 400],
    ] as const) {
      const g2 = x.createRadialGradient(cx, cy, 0, cx, cy, 22);
      g2.addColorStop(0, 'rgba(200,240,112,.6)');
      g2.addColorStop(1, 'rgba(200,240,112,0)');
      x.fillStyle = g2;
      x.fillRect(cx - 22, cy - 22, 44, 44);
    }
    x.globalCompositeOperation = 'source-over';
  } else if (key === 'clock') {
    // Огромные шестерни и циферблат.
    const gear = (cx: number, cy: number, r: number, n: number) => {
      x.beginPath();
      for (let i = 0; i < n * 2; i++) {
        const a = (i / (n * 2)) * Math.PI * 2;
        const rr = i % 2 ? r : r * 1.18;
        x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
      }
      x.closePath();
      x.fillStyle = '#6a5238';
      x.fill();
      x.stroke();
      x.beginPath();
      x.arc(cx, cy, r * 0.35, 0, Math.PI * 2);
      x.fillStyle = '#3a2e22';
      x.fill();
      x.stroke();
    };
    gear(40, 110, 46, 10);
    gear(320, 70, 40, 9);
    gear(300, 150, 22, 7);
    x.beginPath();
    x.arc(180, 80, 50, 0, Math.PI * 2);
    x.fillStyle = '#f0e0b0';
    x.fill();
    x.stroke();
    x.beginPath();
    x.moveTo(180, 80);
    x.lineTo(180, 44);
    x.moveTo(180, 80);
    x.lineTo(204, 92);
    x.stroke();
  } else if (key === 'moon') {
    // Огромная луна и колонны храма.
    x.globalCompositeOperation = 'lighter';
    const mg = x.createRadialGradient(180, 80, 30, 180, 80, 120);
    mg.addColorStop(0, 'rgba(232,238,255,.6)');
    mg.addColorStop(1, 'rgba(160,170,255,0)');
    x.fillStyle = mg;
    x.fillRect(40, 0, 280, 220);
    x.globalCompositeOperation = 'source-over';
    x.beginPath();
    x.arc(180, 80, 44, 0, Math.PI * 2);
    x.fillStyle = '#e8eeff';
    x.fill();
    x.stroke();
    x.fillStyle = 'rgba(160,170,210,.6)';
    for (const [cx, cy, r] of [
      [166, 70, 8],
      [196, 96, 6],
      [190, 62, 4],
    ] as const) {
      x.beginPath();
      x.arc(cx, cy, r, 0, Math.PI * 2);
      x.fill();
    }
    x.fillStyle = '#2a3460';
    for (const cx of [24, 70, 290, 336]) {
      x.fillRect(cx - 10, 60, 20, 120);
      x.strokeRect(cx - 10, 60, 20, 120);
    }
  } else if (key === 'sea') {
    // Волны, мачты затонувших кораблей и молнии.
    x.globalCompositeOperation = 'lighter';
    x.strokeStyle = 'rgba(207,239,255,.35)';
    x.lineWidth = 3;
    for (const d of [
      'M0 200 Q45 180 90 200 T180 200 T270 200 T360 200',
      'M0 320 Q60 296 120 320 T240 320 T360 320',
    ])
      x.stroke(new Path2D(d));
    x.strokeStyle = 'rgba(255,255,220,.8)';
    x.lineWidth = 2;
    x.stroke(new Path2D('M300 0 L284 40 L296 44 L276 96'));
    x.globalCompositeOperation = 'source-over';
    x.strokeStyle = LEAD;
    x.fillStyle = '#2a2018';
    poly(x, [
      [40, 190],
      [46, 80],
      [52, 190],
    ]);
    x.fill();
    x.stroke();
    poly(x, [
      [52, 100],
      [100, 130],
      [52, 140],
    ]);
    x.fillStyle = '#6a7a80';
    x.fill();
    x.stroke();
  } else if (key === 'dragon') {
    // Острые пики, драконий череп в скале, пепел.
    x.fillStyle = '#1e1210';
    for (const pts of [
      [
        [0, 170],
        [30, 60],
        [60, 110],
        [90, 40],
        [130, 170],
      ],
      [
        [230, 170],
        [270, 50],
        [300, 100],
        [330, 30],
        [360, 90],
        [360, 170],
      ],
    ]) {
      poly(x, pts);
      x.fill();
      x.stroke();
    }
    x.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 40; i++) {
      x.fillStyle = 'rgba(255,160,80,.55)';
      x.fillRect((i * 71) % 360, 150 + ((i * 43) % 340), 2, 2);
    }
    const dg = x.createRadialGradient(180, 140, 0, 180, 140, 90);
    dg.addColorStop(0, 'rgba(255,120,40,.35)');
    dg.addColorStop(1, 'rgba(255,120,40,0)');
    x.fillStyle = dg;
    x.fillRect(80, 50, 200, 180);
    x.globalCompositeOperation = 'source-over';
  } else if (key === 'dream') {
    // Перевёрнутые лестницы и плывущие двери.
    x.lineWidth = 2;
    for (const [cx, cy, a] of [
      [70, 90, -0.3],
      [290, 120, 0.4],
      [180, 40, 3.1],
    ] as const) {
      x.save();
      x.translate(cx, cy);
      x.rotate(a);
      x.fillStyle = '#5a3a7a';
      x.fillRect(-14, -24, 28, 48);
      x.strokeRect(-14, -24, 28, 48);
      x.fillStyle = '#ffc8f0';
      x.beginPath();
      x.arc(8, 2, 2.5, 0, Math.PI * 2);
      x.fill();
      x.restore();
    }
    x.strokeStyle = 'rgba(255,200,240,.4)';
    for (let i = 0; i < 6; i++) {
      x.beginPath();
      x.moveTo(120 + i * 14, 180 - i * 12);
      x.lineTo(134 + i * 14, 180 - i * 12);
      x.stroke();
    }
    x.strokeStyle = LEAD;
  } else if (key === 'court') {
    // Пустые рамы и красные глаза во тьме.
    x.lineWidth = 4;
    for (const [cx, cy, w, h] of [
      [50, 90, 50, 70],
      [180, 70, 64, 90],
      [310, 96, 46, 64],
    ] as const) {
      x.strokeStyle = '#6a4a2a';
      x.strokeRect(cx - w / 2, cy - h / 2, w, h);
    }
    x.strokeStyle = LEAD;
    x.globalCompositeOperation = 'lighter';
    for (const [cx, cy] of [
      [40, 220],
      [120, 260],
      [250, 230],
      [320, 280],
      [180, 300],
    ] as const) {
      x.fillStyle = 'rgba(255,93,122,.8)';
      x.fillRect(cx - 5, cy, 3, 2);
      x.fillRect(cx + 3, cy, 3, 2);
    }
    x.globalCompositeOperation = 'source-over';
  } else if (key === 'heart') {
    // Пульсирующие жилы и ядро проглоченных солнц.
    x.lineCap = 'round';
    for (const d of ['M-10 60 Q100 120 180 300', 'M370 50 Q260 140 180 300', 'M180 -10 Q160 150 180 300']) {
      const pp = new Path2D(d);
      x.strokeStyle = LEAD;
      x.lineWidth = 22;
      x.stroke(pp);
      x.strokeStyle = '#5a1a4a';
      x.lineWidth = 16;
      x.stroke(pp);
    }
    x.globalCompositeOperation = 'lighter';
    const hg = x.createRadialGradient(180, 300, 0, 180, 300, 110);
    hg.addColorStop(0, 'rgba(255,230,140,.55)');
    hg.addColorStop(0.5, 'rgba(255,110,90,.25)');
    hg.addColorStop(1, 'rgba(255,90,120,0)');
    x.fillStyle = hg;
    x.fillRect(0, 180, 360, 260);
    x.globalCompositeOperation = 'source-over';
  } else {
    x.fillStyle = '#1a090b';
    poly(x, [
      [0, 160],
      [0, 120],
      [40, 70],
      [62, 74],
      [110, 150],
      [130, 160],
    ]);
    x.fill();
    x.stroke();
    poly(x, [
      [200, 160],
      [262, 64],
      [286, 68],
      [360, 134],
      [360, 160],
    ]);
    x.fill();
    x.stroke();
    x.globalCompositeOperation = 'lighter';
    for (const d of ['M0 330 Q80 306 140 338 T260 326 T360 350', 'M20 512 Q120 468 190 500 T360 470']) {
      const p = new Path2D(d);
      x.strokeStyle = 'rgba(255,90,30,.55)';
      x.lineWidth = 12;
      x.stroke(p);
      x.strokeStyle = 'rgba(255,170,70,.8)';
      x.lineWidth = 5;
      x.stroke(p);
      x.strokeStyle = 'rgba(255,240,190,.8)';
      x.lineWidth = 1.6;
      x.stroke(p);
    }
    x.globalCompositeOperation = 'source-over';
  }
  const [lx, ly, lr, lc] = P.light;
  x.globalCompositeOperation = 'lighter';
  const lg = x.createRadialGradient(lx, ly, 0, lx, ly, lr);
  lg.addColorStop(0, rgba(lc, 0.18));
  lg.addColorStop(1, rgba(lc, 0));
  x.fillStyle = lg;
  x.fillRect(0, 0, FIELD.width, FIELD.height);
  x.globalCompositeOperation = 'source-over';
  const vg = x.createRadialGradient(
    FIELD.width / 2,
    FIELD.height / 2,
    FIELD.height * 0.3,
    FIELD.width / 2,
    FIELD.height / 2,
    FIELD.height * 0.75,
  );
  vg.addColorStop(0, 'rgba(5,3,10,0)');
  vg.addColorStop(1, 'rgba(5,3,10,.55)');
  x.fillStyle = vg;
  x.fillRect(0, 0, FIELD.width, FIELD.height);
  return Texture.from(c);
}

export const SCENE_TINT: Record<SceneKey, string> = {
  mist: '#a37cff',
  cathedral: '#4fd6e0',
  forge: '#ff7a2a',
  dusk: '#c79cff',
  sky: '#bfe0ff',
  rift: '#c79cff',
  glass: '#ffd36b',
  roots: '#9be07a',
  frost: '#d8f0ff',
  ruins: '#f0d890',
  swamp: '#c8f070',
  clock: '#ffcc70',
  moon: '#e8eeff',
  sea: '#7fd8ff',
  dragon: '#ffa050',
  dream: '#ffc8f0',
  court: '#ff5d7a',
  heart: '#ffd36b',
};
