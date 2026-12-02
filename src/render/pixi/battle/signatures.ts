import type { Container, Graphics } from 'pixi.js';

/**
 * Фирменные анимации навыков: у каждого легендарного и мифического героя — своя ульта,
 * у эпиков — свои эффекты. Рисуются из тех же приёмов, что и остальная сцена (частицы, кольца,
 * снаряды, вспышки), которые BattleView отдаёт через Kit.
 */

export interface SigUnit {
  uid: string;
  x: number;
  y: number;
  top: number;
  scale: number;
  side: 'ally' | 'enemy';
}

export interface Kit {
  fx(dur: number, draw: (g: Graphics, k: number) => void, under?: boolean): void;
  ring(x: number, y: number, color: string, r: number, w: number, dur: number): void;
  burst(
    x: number,
    y: number,
    n: number,
    colors: string[],
    o: {
      sp: [number, number];
      life: [number, number];
      size: [number, number];
      g?: number;
      glow?: boolean;
      alpha?: number;
    },
  ): void;
  glow(
    x: number,
    y: number,
    color: string,
    size: number,
    life: number,
    vx?: number,
    vy?: number,
    o?: { grow?: number; g?: number; alpha?: number },
  ): void;
  particle(
    d: Container,
    x: number,
    y: number,
    vx: number,
    vy: number,
    life: number,
    o?: { add?: boolean; g?: number; spin?: number },
  ): void;
  star(r: number, color: string): Graphics;
  shape(draw: (g: Graphics) => void): Graphics;
  projectile(
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    dur: number,
    arc: number,
    kind: 'arrow' | 'orb' | 'meteor',
    color: string,
  ): Promise<void>;
  charge(actor: SigUnit, colors: string[]): Promise<void>;
  cast(actor: SigUnit, color: string, hold?: number): void;
  echo(actor: SigUnit, dx: number, dy: number, color: string, life: number): void;
  flash(color: string, a: number): void;
  shake(n: number): void;
  wait(ms: number): Promise<void>;
  later(ms: number, fn: () => void): void;
  /** Применить к бойцу его события этого хода (урон, статусы, лечение…). */
  hit(u: SigUnit): Promise<void>;
}

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T>(a: T[]): T => a[Math.floor(Math.random() * a.length)]!;
const easeOut = (k: number) => 1 - Math.pow(1 - k, 3);
const easeIn = (k: number) => k * k * k;
const head = (u: SigUnit) => u.y - u.top * 0.55;
const centroid = (list: SigUnit[]) => ({
  x: list.reduce((a, u) => a + u.x, 0) / Math.max(1, list.length),
  y: list.reduce((a, u) => a + u.y, 0) / Math.max(1, list.length),
});

type Play = (k: Kit, actor: SigUnit, foes: SigUnit[], friends: SigUnit[]) => Promise<void>;

/** Удары по списку целей с шагом. */
async function hitAll(k: Kit, list: SigUnit[], step: number, before?: (u: SigUnit, n: number) => void) {
  await Promise.all(
    list.map(async (u, n) => {
      await k.wait(n * step);
      before?.(u, n);
      await k.hit(u);
    }),
  );
}

const PLAYS: Record<string, Play> = {
  /** Цепи из глубины поднимаются и обвивают цель. */
  async chains(k, a, foes, fr) {
    await k.charge(a, ['#4fd6e0', '#1f6a78']);
    for (const f of foes) {
      for (let c = 0; c < 3; c++) {
        const ox = (c - 1) * 18 * f.scale;
        k.fx(1000, (g, t) => {
          const grow = Math.min(1, t / 0.45);
          const fade = t > 0.75 ? 1 - (t - 0.75) / 0.25 : 1;
          const x0 = f.x + ox * 1.6,
            y0 = f.y + 12,
            x1 = f.x + ox * 0.3,
            y1 = head(f) + c * 10;
          const links = 9;
          for (let i = 0; i < links * grow; i++) {
            const s = i / links;
            const x = x0 + (x1 - x0) * s + Math.sin(s * 6 + c) * 6;
            const y = y0 + (y1 - y0) * s;
            g.ellipse(x, y, i % 2 ? 3 : 5, i % 2 ? 6 : 3).stroke({
              width: 2.4,
              color: '#9ff0ff',
              alpha: 0.9 * fade,
            });
          }
        });
      }
    }
    k.shake(5);
    await k.wait(420);
    await hitAll(k, foes, 80, (u) =>
      k.burst(u.x, head(u), 14, ['#9ff0ff', '#1f6a78'], {
        sp: [40, 140],
        life: [300, 600],
        size: [3, 6],
        glow: true,
      }),
    );
    for (const f of fr) await k.hit(f);
  },

  /** Призрачный хор: звуковые волны и духи, летящие к врагам. */
  async requiem(k, a, foes, fr) {
    await k.charge(a, ['#c8f0ff', '#6fb3ff']);
    const cx = a.x,
      cy = head(a);
    k.fx(1100, (g, t) => {
      for (let i = 0; i < 4; i++) {
        const p = (t * 1.4 - i * 0.18 + 1) % 1;
        const r = 40 + p * 320;
        g.arc(cx, cy, r, -Math.PI * 0.85, -Math.PI * 0.15).stroke({
          width: 5 * (1 - p) + 1,
          color: '#bfe8ff',
          alpha: (1 - p) * 0.7,
        });
      }
    });
    for (const [n, f] of foes.entries())
      for (let i = 0; i < 4; i++)
        k.later(n * 90 + i * 60, () =>
          k.glow(
            cx,
            cy,
            pick(['#e8f8ff', '#9fd8ff', '#c8b8ff']),
            rand(10, 16),
            700,
            (f.x - cx) / 0.7 + rand(-30, 30),
            (head(f) - cy) / 0.7 + rand(-30, 30),
            { alpha: 0.8 },
          ),
        );
    await k.wait(520);
    k.flash('#c8f0ff', 0.18);
    await hitAll(k, foes, 70, (u) => k.ring(u.x, u.y, '#bfe8ff', 50, 5, 500));
    for (const f of fr) await k.hit(f);
  },

  /** Под врагами раскрываются врата Бездны: багровое пламя и чёрные языки. */
  async abyssgate(k, a, foes, fr) {
    await k.charge(a, ['#c03a5a', '#4a0f2a']);
    const c = centroid(foes);
    const cy = c.y + 6;
    k.flash('#4a0f2a', 0.3);
    k.fx(
      1300,
      (g, t) => {
        const open = t < 0.3 ? easeOut(t / 0.3) : t > 0.8 ? 1 - (t - 0.8) / 0.2 : 1;
        const rx = 170 * open,
          ry = 46 * open;
        if (rx < 1) return;
        g.ellipse(c.x, cy, rx, ry).fill({ color: '#14040c', alpha: 0.85 });
        g.ellipse(c.x, cy, rx, ry).stroke({ width: 5, color: '#ff4a6a', alpha: 0.9 });
        g.ellipse(c.x, cy, rx * 0.8, ry * 0.8).stroke({ width: 2, color: '#ff9a4a', alpha: 0.7 });
        for (let i = 0; i < 16; i++) {
          const ang = (i / 16) * Math.PI * 2 + t * 3;
          g.moveTo(c.x + Math.cos(ang) * rx, cy + Math.sin(ang) * ry)
            .lineTo(c.x + Math.cos(ang) * rx * 1.08, cy + Math.sin(ang) * ry * 1.08)
            .stroke({ width: 3, color: '#ffb36b', alpha: 0.9 });
        }
      },
      true,
    );
    await k.wait(380);
    k.shake(9);
    await hitAll(k, foes, 70, (u) => {
      for (let i = 0; i < 18; i++)
        k.later(i * 22, () =>
          k.glow(
            u.x + rand(-18, 18) * u.scale,
            u.y + 4,
            pick(['#ff4a6a', '#a01a3a', '#ff9a4a', '#2a0614']),
            rand(10, 18),
            rand(400, 650),
            rand(-12, 12),
            rand(-300, -180),
            { grow: -14 },
          ),
        );
    });
    for (const f of fr) await k.hit(f);
  },

  /** Руны горна загораются под союзниками. */
  async runes(k, a, foes, fr) {
    k.cast(a, '#ffb347', 500);
    await k.wait(200);
    for (const [n, f] of fr.entries()) {
      k.later(n * 90, () => {
        k.fx(
          1000,
          (g, t) => {
            const s = easeOut(Math.min(1, t / 0.3));
            const al = t > 0.7 ? 1 - (t - 0.7) / 0.3 : 1;
            const r = 46 * s * f.scale;
            g.ellipse(f.x, f.y, r, r * 0.36).stroke({ width: 3, color: '#ffb347', alpha: al });
            g.ellipse(f.x, f.y, r * 0.7, r * 0.25).stroke({ width: 1.5, color: '#fff0b8', alpha: al });
            for (let i = 0; i < 6; i++) {
              const ang = (i / 6) * Math.PI * 2 + t * 2;
              const x = f.x + Math.cos(ang) * r * 0.85,
                y = f.y + Math.sin(ang) * r * 0.3;
              g.moveTo(x - 3, y - 4)
                .lineTo(x + 3, y + 2)
                .moveTo(x + 3, y - 4)
                .lineTo(x - 1, y + 4)
                .stroke({ width: 2, color: '#fff0b8', alpha: al });
            }
          },
          true,
        );
        for (let i = 0; i < 8; i++)
          k.particle(
            k.shape((g) => g.rect(-2, -4, 4, 8).fill('#ffd36b')),
            f.x + rand(-20, 20),
            f.y - rand(0, 20),
            0,
            rand(-90, -50),
            800,
            { add: true },
          );
      });
    }
    await k.wait(400);
    for (const f of fr) await k.hit(f);
    if (foes.length) await hitAll(k, foes, 60);
  },

  /** Огромный молот рушится на каждого врага. */
  async forgehammer(k, a, foes, fr) {
    await k.charge(a, ['#ffb347', '#8a5a2a']);
    await hitAll(k, foes, 140, (u) => {
      const tx = u.x,
        ty = head(u) - 10;
      k.fx(520, (g, t) => {
        const p = easeIn(Math.min(1, t / 0.55));
        const y = -80 + (ty + 20) * p;
        const al = t > 0.7 ? 1 - (t - 0.7) / 0.3 : 1;
        g.rect(tx - 4, y - 70, 8, 64).fill({ color: '#8a5a2a', alpha: al });
        g.roundRect(tx - 30, y - 8, 60, 30, 6).fill({ color: '#c9c2d6', alpha: al });
        g.roundRect(tx - 30, y - 8, 60, 30, 6).stroke({ width: 3, color: '#ffb347', alpha: al });
      });
      k.later(290, () => {
        k.shake(10);
        k.burst(tx, ty + 10, 26, ['#ffb347', '#ffd36b', '#ffffff'], {
          sp: [140, 340],
          life: [250, 550],
          size: [3, 6],
          glow: true,
          g: 500,
        });
        k.ring(u.x, u.y, '#ffb347', 64, 8, 450);
      });
    });
    for (const f of fr) await k.hit(f);
  },

  /** Рёв зверя: волны звука и листья к врагам. */
  async roar(k, a, foes, fr) {
    k.cast(a, '#8be37a', 400);
    k.shake(6);
    const cx = a.x,
      cy = head(a);
    k.fx(900, (g, t) => {
      for (let i = 0; i < 5; i++) {
        const p = Math.min(1, Math.max(0, t * 1.6 - i * 0.12));
        if (p <= 0 || p >= 1) continue;
        const r = 30 + p * 360;
        g.arc(cx, cy, r, -Math.PI * 0.8, -Math.PI * 0.2).stroke({
          width: 10 * (1 - p) + 1,
          color: i % 2 ? '#c8f0a0' : '#5fb070',
          alpha: (1 - p) * 0.8,
        });
      }
    });
    for (let i = 0; i < 24; i++)
      k.later(i * 20, () =>
        k.particle(
          k.shape((g) => g.ellipse(0, 0, 5, 2.5).fill(pick(['#5fb070', '#8be37a', '#c8f0a0']))),
          cx + rand(-20, 20),
          cy,
          rand(-160, 160),
          rand(-360, -200),
          900,
          { spin: rand(-8, 8) },
        ),
      );
    await k.wait(300);
    await hitAll(k, foes, 60);
    for (const f of fr) await k.hit(f);
  },

  /** Огненная птица проносится над врагами. */
  async phoenix(k, a, foes, fr) {
    await k.charge(a, ['#ff7a2a', '#ffd36b']);
    const order = [...foes].sort((p, q) => p.x - q.x);
    const y0 = Math.min(...foes.map(head)) + 10;
    const dur = 1000;
    k.fx(dur + 200, (g, t) => {
      const p = Math.min(1, t * 1.2);
      const x = -40 + p * 440,
        y = y0 + Math.sin(p * Math.PI * 2) * 22;
      const flap = Math.sin(t * 40) * 14;
      const al = p >= 1 ? 1 - (t - 0.83) / 0.17 : 1;
      g.poly([x + 26, y, x - 10, y - 30 - flap, x - 4, y, x - 10, y + 30 + flap]).fill({
        color: '#ffb347',
        alpha: 0.9 * al,
      });
      g.poly([x + 30, y, x + 12, y - 6, x + 12, y + 6]).fill({ color: '#ffffff', alpha: al });
      g.circle(x, y, 16).fill({ color: '#ff7a2a', alpha: 0.35 * al });
    });
    for (let i = 0; i < 40; i++)
      k.later((i * dur) / 40, () => {
        const p = i / 40;
        k.glow(
          -40 + p * 440,
          y0 + Math.sin(p * Math.PI * 2) * 22,
          pick(['#ff7a2a', '#ffb347', '#ffd36b']),
          rand(10, 16),
          600,
          rand(-40, 0),
          rand(10, 60),
          { grow: -12 },
        );
      });
    k.flash('#ff7a2a', 0.15);
    await Promise.all(
      order.map(async (u) => {
        await k.wait(((u.x + 40) / 440) * dur * 0.85);
        k.burst(u.x, head(u), 20, ['#ff7a2a', '#ffd36b', '#ff4a2a'], {
          sp: [80, 220],
          life: [300, 600],
          size: [3, 7],
          glow: true,
          g: 120,
        });
        await k.hit(u);
      }),
    );
    for (const f of fr) await k.hit(f);
  },

  /** Сумеречный водоворот затягивает свет. */
  async vortex(k, a, foes, fr) {
    await k.charge(a, ['#7a5acf', '#2a1a4a']);
    const c = centroid(foes);
    const cy = c.y - 40;
    k.fx(1200, (g, t) => {
      const al = t < 0.2 ? t / 0.2 : t > 0.8 ? 1 - (t - 0.8) / 0.2 : 1;
      for (let arm = 0; arm < 4; arm++) {
        let first = true;
        for (let s = 0; s <= 30; s++) {
          const r = 6 + s * 4.5 * (t > 0.8 ? 1 - (t - 0.8) * 4 : 1);
          const ang = s * 0.32 + arm * (Math.PI / 2) + t * 9;
          const x = c.x + Math.cos(ang) * r,
            y = cy + Math.sin(ang) * r * 0.55;
          if (first) g.moveTo(x, y);
          else g.lineTo(x, y);
          first = false;
        }
        g.stroke({ width: 4, color: arm % 2 ? '#b07cff' : '#4fd6e0', alpha: 0.75 * al });
      }
      g.circle(c.x, cy, 14 + Math.sin(t * 20) * 3).fill({ color: '#0a0710', alpha: 0.9 * al });
    });
    for (let i = 0; i < 30; i++)
      k.later(i * 25, () => {
        const ang = rand(0, Math.PI * 2),
          r = rand(120, 190);
        k.glow(
          c.x + Math.cos(ang) * r,
          cy + Math.sin(ang) * r * 0.55,
          pick(['#b07cff', '#4fd6e0', '#ffffff']),
          rand(6, 10),
          600,
          -Math.cos(ang) * r * 1.5,
          -Math.sin(ang) * r * 0.8,
        );
      });
    await k.wait(900);
    k.flash('#b07cff', 0.25);
    k.shake(7);
    await hitAll(k, foes, 40);
    for (const f of fr) await k.hit(f);
  },

  /** Двойники шута разлетаются к союзникам, вокруг — карточные ромбы. */
  async mirror(k, a, foes, fr) {
    k.cast(a, '#c79cff', 500);
    const list = fr.length ? fr : [a];
    for (const [n, f] of list.entries()) {
      k.later(n * 80, () => {
        const steps = 6;
        for (let s = 1; s <= steps; s++)
          k.later(s * 40, () =>
            k.echo(
              a,
              ((f.x - a.x) * s) / steps,
              ((f.y - a.y) * s) / steps,
              pick(['#c79cff', '#ff9ad6', '#7fe7ff']),
              420,
            ),
          );
        k.later(280, () => {
          for (let i = 0; i < 10; i++)
            k.particle(
              k.shape((g) =>
                g.poly([0, -6, 4, 0, 0, 6, -4, 0]).fill(pick(['#ff5d7a', '#f0c860', '#c79cff', '#ffffff'])),
              ),
              f.x + rand(-14, 14),
              head(f),
              rand(-120, 120),
              rand(-200, -60),
              800,
              { g: 260, spin: rand(-10, 10) },
            );
        });
      });
    }
    await k.wait(450);
    for (const f of list) await k.hit(f);
    if (foes.length) await hitAll(k, foes, 60);
  },

  /** Солнце не гаснет: перья, лучи и подъём павших. */
  async rebirth(k, a, foes, fr) {
    k.cast(a, '#fff0b8', 700);
    k.flash('#fff3c4', 0.35);
    const list = fr.length ? fr : [a];
    const c = centroid(list);
    k.fx(1200, (g, t) => {
      const al = t < 0.25 ? t / 0.25 : 1 - (t - 0.25) / 0.75;
      for (let i = 0; i < 10; i++) {
        const ang = (i / 10) * Math.PI - Math.PI + t * 0.6;
        g.moveTo(c.x, -20)
          .lineTo(c.x + Math.cos(ang) * 420, -20 - Math.sin(ang) * 420 * -1)
          .stroke({ width: 12, color: '#fff0b8', alpha: 0.12 * al });
      }
      g.ellipse(c.x, c.y, 160 * easeOut(Math.min(1, t * 2)), 40).stroke({
        width: 4,
        color: '#f0c860',
        alpha: al,
      });
    });
    for (let i = 0; i < 26; i++)
      k.later(i * 30, () =>
        k.particle(
          k.shape((g) => g.ellipse(0, 0, 3, 9).fill(pick(['#ffffff', '#fff0b8', '#ffe08a']))),
          c.x + rand(-150, 150),
          rand(-20, 80),
          rand(-20, 20),
          rand(60, 120),
          1400,
          { g: 20, spin: rand(-3, 3) },
        ),
      );
    await k.wait(500);
    for (const f of list) await k.hit(f);
    if (foes.length) await hitAll(k, foes, 60);
  },

  /** Пепельная комета: длинный хвост, мощный удар, пепел. */
  async comet(k, a, foes, fr) {
    await k.charge(a, ['#ff7a2a', '#5a4a50']);
    const tgt = foes[0];
    if (tgt) {
      const x1 = tgt.x,
        y1 = head(tgt);
      const x0 = x1 - 260,
        y0 = -120;
      k.fx(650, (g, t) => {
        const p = easeIn(Math.min(1, t / 0.9));
        const x = x0 + (x1 - x0) * p,
          y = y0 + (y1 - y0) * p;
        for (let i = 0; i < 12; i++) {
          const q = Math.max(0, p - i * 0.03);
          g.circle(x0 + (x1 - x0) * q, y0 + (y1 - y0) * q, 26 - i * 1.8).fill({
            color: i < 3 ? '#ffd36b' : i < 7 ? '#ff7a2a' : '#5a4a50',
            alpha: 0.55 - i * 0.04,
          });
        }
        g.circle(x, y, 18).fill({ color: '#ffffff', alpha: 0.9 });
      });
      await k.wait(590);
      k.flash('#ffb347', 0.45);
      k.shake(14);
      k.ring(tgt.x, tgt.y, '#ff7a2a', 140, 12, 700);
      k.ring(tgt.x, tgt.y, '#ffd36b', 80, 6, 500);
      k.burst(tgt.x, y1, 40, ['#ff7a2a', '#ffd36b', '#5a4a50', '#2a2228'], {
        sp: [150, 420],
        life: [400, 900],
        size: [4, 10],
        g: 400,
      });
    }
    await hitAll(k, foes, 60);
    for (const f of fr) await k.hit(f);
  },

  /** Поцелуй: сердца к цели, алая нить жизни обратно. */
  async kiss(k, a, foes, fr) {
    k.cast(a, '#ff6ad0', 400);
    const heart = (c: string) =>
      k.shape((g) =>
        g.moveTo(0, 4).bezierCurveTo(-8, -2, -4, -8, 0, -4).bezierCurveTo(4, -8, 8, -2, 0, 4).fill(c),
      );
    for (const f of foes) {
      for (let i = 0; i < 6; i++)
        k.later(i * 50, () => {
          const d = heart(pick(['#ff6ad0', '#ff9ad6', '#ffffff']));
          d.scale.set(rand(1.2, 2));
          k.particle(
            d,
            a.x,
            head(a),
            (f.x - a.x) * 1.6 + rand(-30, 30),
            (head(f) - head(a)) * 1.6 + rand(-30, 30),
            620,
            { add: true },
          );
        });
    }
    await k.wait(420);
    await hitAll(k, foes, 60, (u) => {
      k.burst(u.x, head(u), 16, ['#ff6ad0', '#ff9ad6'], {
        sp: [60, 180],
        life: [300, 600],
        size: [3, 6],
        glow: true,
      });
      for (let i = 0; i < 10; i++)
        k.later(150 + i * 30, () =>
          k.glow(u.x, head(u), '#ff3a6a', rand(8, 12), 500, (a.x - u.x) * 2, (head(a) - head(u)) * 2),
        );
    });
    for (const f of fr) await k.hit(f);
  },

  /** Кровавая луна: алый диск, дождь и нити жизни к Лилит. */
  async bloodmoon(k, a, foes, fr) {
    await k.charge(a, ['#ff3a4a', '#4a0a1a']);
    k.flash('#4a0a1a', 0.35);
    const c = centroid(foes);
    k.fx(1500, (g, t) => {
      const al = t < 0.25 ? t / 0.25 : t > 0.8 ? 1 - (t - 0.8) / 0.2 : 1;
      g.circle(c.x, 50, 70).fill({ color: '#8a0a1a', alpha: 0.35 * al });
      g.circle(c.x, 50, 52).fill({ color: '#ff3a4a', alpha: 0.75 * al });
      g.circle(c.x - 14, 40, 10).fill({ color: '#a01020', alpha: 0.6 * al });
      g.circle(c.x + 18, 60, 7).fill({ color: '#a01020', alpha: 0.6 * al });
      for (let i = 0; i < 26; i++) {
        const x = ((i * 53 + t * 900) % 400) - 20,
          y = ((i * 97 + t * 1400) % 320) + 60;
        g.moveTo(x, y)
          .lineTo(x - 6, y + 18)
          .stroke({ width: 2, color: '#ff4a5a', alpha: 0.5 * al });
      }
    });
    await k.wait(600);
    await hitAll(k, foes, 70, (u) => {
      for (let i = 0; i < 8; i++)
        k.later(120 + i * 35, () =>
          k.glow(u.x, head(u), '#ff3a4a', rand(8, 12), 550, (a.x - u.x) * 1.8, (head(a) - head(u)) * 1.8),
        );
    });
    for (const f of fr) await k.hit(f);
  },

  /** Солнечная корона над полем, лучи к каждому врагу. */
  async sunburst(k, a, foes, fr) {
    await k.charge(a, ['#ffd36b', '#ff9a2a']);
    const c = centroid(foes);
    const sy = 40;
    k.fx(1300, (g, t) => {
      const al = t < 0.2 ? t / 0.2 : t > 0.8 ? 1 - (t - 0.8) / 0.2 : 1;
      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2 + t * 1.5;
        const r0 = 50,
          r1 = 90 + (i % 2) * 30;
        g.moveTo(c.x + Math.cos(ang) * r0, sy + Math.sin(ang) * r0)
          .lineTo(c.x + Math.cos(ang) * r1, sy + Math.sin(ang) * r1)
          .stroke({ width: 6, color: '#ffd36b', alpha: 0.8 * al });
      }
      g.circle(c.x, sy, 46).fill({ color: '#ffb347', alpha: 0.85 * al });
      g.circle(c.x, sy, 30).fill({ color: '#fff6d8', alpha: al });
    });
    await k.wait(500);
    k.flash('#fff3c4', 0.3);
    await hitAll(k, foes, 80, (u) => {
      const tx = u.x,
        ty = head(u);
      k.fx(400, (g, t) =>
        g
          .moveTo(c.x, sy)
          .lineTo(tx, ty)
          .stroke({ width: 12 * (1 - t) + 2, color: '#ffd36b', alpha: 1 - t }),
      );
      k.burst(tx, ty, 18, ['#ffd36b', '#ff7a2a', '#ffffff'], {
        sp: [80, 220],
        life: [300, 600],
        size: [3, 6],
        glow: true,
        g: 80,
      });
    });
    for (const f of fr) await k.hit(f);
  },

  /** Меч света падает с неба на цель. */
  async judgement(k, a, foes, fr) {
    await k.charge(a, ['#fff0b8', '#f0c860']);
    const tgt = foes[0];
    if (tgt) {
      const tx = tgt.x,
        ty = tgt.y;
      k.fx(1100, (g, t) => {
        const p = easeIn(Math.min(1, t / 0.5));
        const tip = -160 + (ty + 10 + 160) * p;
        const al = t > 0.75 ? 1 - (t - 0.75) / 0.25 : 1;
        g.poly([tx, tip, tx - 16, tip - 40, tx - 16, tip - 210, tx + 16, tip - 210, tx + 16, tip - 40]).fill({
          color: '#fff6d8',
          alpha: 0.95 * al,
        });
        g.poly([
          tx,
          tip,
          tx - 16,
          tip - 40,
          tx - 16,
          tip - 210,
          tx + 16,
          tip - 210,
          tx + 16,
          tip - 40,
        ]).stroke({ width: 3, color: '#f0c860', alpha: al });
        g.rect(tx - 44, tip - 222, 88, 12).fill({ color: '#f0c860', alpha: al });
        g.rect(tx - 6, tip - 270, 12, 50).fill({ color: '#c9a04a', alpha: al });
        g.circle(tx, tip - 276, 10).fill({ color: '#fff0b8', alpha: al });
      });
      await k.wait(560);
      k.flash('#ffffff', 0.6);
      k.shake(16);
      k.fx(600, (g, t) => {
        g.rect(tx - 200 * (1 - t), ty - 6, 400 * (1 - t), 12).fill({ color: '#fff6d8', alpha: 1 - t });
        g.rect(tx - 6, ty - 300 * (1 - t), 12, 320 * (1 - t)).fill({ color: '#fff6d8', alpha: 1 - t });
      });
      k.ring(tx, ty, '#f0c860', 160, 12, 700);
      k.burst(tx, ty - 20, 34, ['#fff0b8', '#f0c860', '#ffffff'], {
        sp: [150, 400],
        life: [400, 800],
        size: [3, 7],
        glow: true,
        g: 200,
      });
    }
    await hitAll(k, foes, 60);
    for (const f of fr) await k.hit(f);
  },

  /** Волна-цунами прокатывается по врагам. */
  async tsunami(k, a, foes, fr) {
    await k.charge(a, ['#4fd6e0', '#1f4a8a']);
    const top = Math.min(...foes.map((u) => u.y - u.top)) - 30;
    const bottom = Math.max(...foes.map((u) => u.y)) + 30;
    const dur = 1100;
    k.fx(dur + 300, (g, t) => {
      const p = Math.min(1, t * 1.25);
      const x = -120 + p * 600;
      const al = t > 0.8 ? 1 - (t - 0.8) / 0.2 : 1;
      const pts: number[] = [x - 260, bottom];
      for (let i = 0; i <= 12; i++) {
        const yy = top + ((bottom - top) * i) / 12;
        pts.push(x + Math.sin(i * 0.9 + t * 12) * 14 - (i < 3 ? (3 - i) * 18 : 0), yy);
      }
      pts.push(x - 260, top + 40);
      g.poly(pts).fill({ color: '#1f6aa8', alpha: 0.55 * al });
      for (let i = 0; i < 12; i++) {
        const yy = top + ((bottom - top) * i) / 12;
        g.circle(x + Math.sin(i * 0.9 + t * 12) * 14, yy, 6).fill({ color: '#e8fdff', alpha: 0.8 * al });
      }
    });
    for (const f of [...foes].sort((p, q) => p.x - q.x))
      k.later(((f.x + 120) / 600) * dur * 0.8, () =>
        k.burst(f.x, head(f), 18, ['#e8fdff', '#4fd6e0'], {
          sp: [80, 240],
          life: [300, 600],
          size: [3, 7],
          g: 300,
        }),
      );
    k.shake(8);
    await Promise.all(
      foes.map(async (u) => {
        await k.wait(((u.x + 120) / 600) * dur * 0.8);
        await k.hit(u);
      }),
    );
    for (const f of fr) await k.hit(f);
  },

  /** Каменный купол над отрядом. */
  async aegis(k, a, foes, fr) {
    k.cast(a, '#c9a46a', 600);
    const list = fr.length ? fr : [a];
    const c = centroid(list);
    k.fx(1300, (g, t) => {
      const s = easeOut(Math.min(1, t / 0.35));
      const al = t > 0.75 ? 1 - (t - 0.75) / 0.25 : 1;
      const rx = 190 * s,
        ry = 150 * s;
      if (rx < 1) return;
      g.arc(c.x, c.y + 20, rx, Math.PI, 0).stroke({ width: 6, color: '#f0c860', alpha: 0.9 * al });
      for (let i = 1; i < 6; i++) {
        const ang = Math.PI + (i / 6) * Math.PI;
        g.moveTo(c.x, c.y + 20)
          .lineTo(c.x + Math.cos(ang) * rx, c.y + 20 + Math.sin(ang) * ry)
          .stroke({ width: 2, color: '#c9a46a', alpha: 0.5 * al });
      }
      for (let r = 0.33; r < 1; r += 0.33)
        g.arc(c.x, c.y + 20, rx * r, Math.PI, 0).stroke({ width: 2, color: '#c9a46a', alpha: 0.45 * al });
    });
    await k.wait(450);
    k.shake(5);
    for (const f of list) await k.hit(f);
    if (foes.length) await hitAll(k, foes, 60);
  },

  /** Земля раскалывается от героя к врагам, летят камни. */
  async earthsplit(k, a, foes, fr) {
    await k.charge(a, ['#c9a46a', '#5a4030']);
    const pts: [number, number][] = [[a.x, a.y]];
    const c = centroid(foes);
    for (let i = 1; i <= 10; i++)
      pts.push([a.x + ((c.x - a.x) * i) / 10 + rand(-22, 22), a.y + ((c.y - a.y) * i) / 10]);
    k.fx(
      1200,
      (g, t) => {
        const n = Math.min(pts.length, Math.floor(t * 3 * pts.length) + 1);
        const al = t > 0.7 ? 1 - (t - 0.7) / 0.3 : 1;
        g.moveTo(pts[0]![0], pts[0]![1]);
        for (let i = 1; i < n; i++) g.lineTo(pts[i]![0], pts[i]![1]);
        g.stroke({ width: 8, color: '#1a1008', alpha: al });
        g.moveTo(pts[0]![0], pts[0]![1]);
        for (let i = 1; i < n; i++) g.lineTo(pts[i]![0], pts[i]![1]);
        g.stroke({ width: 3, color: '#ffb347', alpha: 0.8 * al });
      },
      true,
    );
    for (let i = 0; i < pts.length; i++)
      k.later(i * 35, () => {
        for (let j = 0; j < 3; j++)
          k.particle(
            k.shape((g) =>
              g
                .poly([0, -6, 6, -2, 4, 5, -5, 4, -6, -2])
                .fill(pick(['#8a6a4a', '#5a4030', '#c9a46a']))
                .stroke({ width: 1.5, color: '#0a0710' }),
            ),
            pts[i]![0],
            pts[i]![1],
            rand(-80, 80),
            rand(-320, -160),
            900,
            { g: 700, spin: rand(-8, 8) },
          );
      });
    await k.wait(380);
    k.shake(13);
    await hitAll(k, foes, 50, (u) => k.ring(u.x, u.y, '#c9a46a', 70, 8, 500));
    for (const f of fr) await k.hit(f);
  },

  /** Вихрь лепестков вокруг союзников. */
  async petals(k, a, foes, fr) {
    k.cast(a, '#ff9ad6', 600);
    const list = fr.length ? fr : [a];
    for (const f of list)
      for (let i = 0; i < 12; i++) {
        const ph = (i / 12) * Math.PI * 2;
        const col = pick(['#ff9ad6', '#ffc8e8', '#8be37a', '#ffffff']);
        k.fx(1100, (g, t) => {
          const ang = ph + t * 8;
          const r = 30 * f.scale * (1 - t * 0.3);
          const x = f.x + Math.cos(ang) * r,
            y = f.y - 10 - t * f.top * 0.9 + Math.sin(ang) * r * 0.35;
          g.ellipse(x, y, 5, 2.5).fill({ color: col, alpha: 1 - t });
        });
      }
    await k.wait(500);
    for (const f of list) await k.hit(f);
    if (foes.length) await hitAll(k, foes, 60);
  },

  /** Терновые плети вырываются из земли у каждого врага. */
  async thorns(k, a, foes, fr) {
    await k.charge(a, ['#5fb070', '#4a2a5a']);
    await hitAll(k, foes, 90, (u) => {
      for (let v = 0; v < 3; v++) {
        const side = v - 1;
        k.fx(800, (g, t) => {
          const grow = Math.min(1, t / 0.35);
          const al = t > 0.7 ? 1 - (t - 0.7) / 0.3 : 1;
          const x0 = u.x + side * 26,
            y0 = u.y + 8;
          const cx = u.x + side * 50,
            cy = u.y - u.top * 0.4;
          const x1 = u.x - side * 8,
            y1 = head(u);
          let px = x0,
            py = y0;
          g.moveTo(x0, y0);
          const segs = Math.floor(14 * grow);
          for (let i = 1; i <= segs; i++) {
            const s = i / 14;
            const x = (1 - s) * (1 - s) * x0 + 2 * (1 - s) * s * cx + s * s * x1;
            const y = (1 - s) * (1 - s) * y0 + 2 * (1 - s) * s * cy + s * s * y1;
            g.lineTo(x, y);
            if (i % 3 === 0)
              g.moveTo(x, y)
                .lineTo(x + (y - py) * 0.4, y - (x - px) * 0.4)
                .moveTo(x, y);
            px = x;
            py = y;
          }
          g.stroke({ width: 4, color: '#3f7a4a', alpha: al });
        });
      }
      k.burst(u.x, head(u), 12, ['#8be37a', '#4a2a5a'], { sp: [60, 160], life: [300, 600], size: [3, 6] });
    });
    for (const f of fr) await k.hit(f);
  },

  /** Цепная молния: с неба в первого, дальше — по цепочке. */
  async lightning(k, a, foes, fr) {
    await k.charge(a, ['#e6f0a0', '#7fe7ff']);
    const bolt = (x0: number, y0: number, x1: number, y1: number) => {
      const pts: number[] = [x0, y0];
      for (let i = 1; i < 8; i++)
        pts.push(x0 + ((x1 - x0) * i) / 8 + rand(-14, 14), y0 + ((y1 - y0) * i) / 8 + rand(-8, 8));
      pts.push(x1, y1);
      k.fx(360, (g, t) => {
        g.moveTo(pts[0]!, pts[1]!);
        for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i]!, pts[i + 1]!);
        g.stroke({ width: 7 * (1 - t) + 1, color: '#7fe7ff', alpha: 1 - t });
        g.moveTo(pts[0]!, pts[1]!);
        for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i]!, pts[i + 1]!);
        g.stroke({ width: 2, color: '#ffffff', alpha: 1 - t });
      });
    };
    const chain = [...foes].sort((p, q) => p.x - q.x);
    let px = chain[0] ? chain[0].x : a.x,
      py = -20;
    for (const u of chain) {
      bolt(px, py, u.x, head(u));
      k.flash('#e6f8ff', 0.2);
      k.shake(5);
      k.burst(u.x, head(u), 14, ['#ffffff', '#7fe7ff'], {
        sp: [80, 220],
        life: [200, 400],
        size: [2, 4],
        glow: true,
      });
      void k.hit(u);
      px = u.x;
      py = head(u);
      await k.wait(140);
    }
    await k.wait(250);
    for (const f of fr) await k.hit(f);
  },

  /** Зелёные души поднимаются и кружат. */
  async souls(k, a, foes, fr) {
    k.cast(a, '#8bff9a', 700);
    const list = fr.length ? fr : [a];
    for (const f of list)
      for (let i = 0; i < 6; i++)
        k.later(i * 70, () => {
          const ph = rand(0, 6);
          k.fx(1000, (g, t) => {
            const x = f.x + Math.sin(ph + t * 8) * 22 * f.scale,
              y = f.y - t * f.top * 1.1;
            g.circle(x, y, 7 * (1 - t * 0.5)).fill({ color: '#8bff9a', alpha: 0.55 * (1 - t) });
            g.circle(x, y + 8, 4 * (1 - t)).fill({ color: '#3fbf6a', alpha: 0.4 * (1 - t) });
          });
        });
    await k.wait(600);
    for (const f of list) await k.hit(f);
    if (foes.length) await hitAll(k, foes, 60);
  },

  /** Теневые когти хватают цель из-под земли. */
  async shadow(k, a, foes, fr) {
    await k.charge(a, ['#4a2a6a', '#120818']);
    await hitAll(k, foes, 90, (u) => {
      k.fx(
        900,
        (g, t) => {
          const grow = easeOut(Math.min(1, t / 0.35));
          const al = t > 0.7 ? 1 - (t - 0.7) / 0.3 : 1;
          for (let i = -2; i <= 2; i++) {
            const bx = u.x + i * 12 * u.scale;
            const h = (50 + Math.abs(i) * -8) * grow * u.scale;
            g.poly([bx - 6, u.y + 6, bx + 6, u.y + 6, bx + i * 6, u.y - h]).fill({
              color: '#1a0a24',
              alpha: 0.9 * al,
            });
            g.poly([bx - 6, u.y + 6, bx + 6, u.y + 6, bx + i * 6, u.y - h]).stroke({
              width: 2,
              color: '#a37cff',
              alpha: 0.8 * al,
            });
          }
        },
        false,
      );
      k.burst(u.x, head(u), 14, ['#a37cff', '#1a0a24'], { sp: [60, 180], life: [300, 600], size: [4, 8] });
    });
    for (const f of fr) await k.hit(f);
  },

  /** Светлые клинки встают дугой над целью и бьют по очереди. */
  async blades(k, a, foes, fr) {
    k.cast(a, '#fff0b8', 600);
    const tgt = foes[0];
    if (tgt) {
      const n = 6;
      for (let i = 0; i < n; i++) {
        const ang = -Math.PI * 0.85 + (i / (n - 1)) * Math.PI * 0.7;
        const sx = tgt.x + Math.cos(ang) * 90,
          sy = head(tgt) + Math.sin(ang) * 90;
        k.fx(1100, (g, t) => {
          const fire = 0.35 + i * 0.07;
          const p = t < fire ? 0 : Math.min(1, (t - fire) / 0.12);
          const x = sx + (tgt.x - sx) * p,
            y = sy + (head(tgt) - sy) * p;
          const dx = tgt.x - sx,
            dy = head(tgt) - sy,
            d = Math.hypot(dx, dy) || 1;
          const ux = dx / d,
            uy = dy / d;
          const al = p >= 1 ? 0 : Math.min(1, t / 0.2);
          g.poly([
            x + ux * 22,
            y + uy * 22,
            x - uy * 4,
            y + ux * 4,
            x - ux * 18,
            y - uy * 18,
            x + uy * 4,
            y - ux * 4,
          ]).fill({ color: '#fff6d8', alpha: al });
        });
      }
      await k.wait(520);
      k.shake(6);
      k.burst(tgt.x, head(tgt), 24, ['#fff0b8', '#ffffff'], {
        sp: [100, 260],
        life: [250, 500],
        size: [2, 5],
        glow: true,
      });
    }
    await hitAll(k, foes, 60);
    for (const f of fr) await k.hit(f);
  },

  /** Коса кружит вокруг героя, режущее кольцо уходит к врагам. */
  async whirl(k, a, foes, fr) {
    k.cast(a, '#ff5d7a', 400);
    const cx = a.x,
      cy = head(a);
    k.fx(900, (g, t) => {
      const r = 30 + easeOut(t) * 360;
      for (let i = 0; i < 3; i++) {
        const a0 = t * 14 + (i * Math.PI * 2) / 3;
        g.arc(cx, cy, r, a0, a0 + 1.4).stroke({
          width: 8 * (1 - t) + 1,
          color: i ? '#ff5d7a' : '#ffffff',
          alpha: 1 - t,
        });
      }
    });
    await k.wait(250);
    await hitAll(k, foes, 50, (u) =>
      k.burst(u.x, head(u), 10, ['#ff3a4a', '#ff9a9a'], { sp: [80, 200], life: [200, 450], size: [3, 5] }),
    );
    for (const f of fr) await k.hit(f);
  },

  /** Копья света падают дождём на врагов. */
  async starfall(k, a, foes, fr) {
    k.cast(a, '#bfe0ff', 600);
    for (let i = 0; i < 22; i++)
      k.later(i * 40, () => {
        const u = pick(foes.length ? foes : [a]);
        const x1 = u.x + rand(-24, 24),
          y1 = u.y - rand(0, 20);
        void k.projectile(x1 - 60, -30, x1, y1, 330, 0, 'arrow', '#bfe0ff');
        k.later(330, () => k.glow(x1, y1, '#ffffff', 14, 260));
      });
    await k.wait(500);
    k.shake(5);
    await hitAll(k, foes, 60);
    for (const f of fr) await k.hit(f);
  },

  /** Чёрное солнце с короной и тёмный луч. */
  async eclipse(k, a, foes, fr) {
    await k.charge(a, ['#0a0710', '#f0c860']);
    const tgt = foes[0];
    if (tgt) {
      const sx = tgt.x,
        sy = 40;
      k.flash('#0a0710', 0.4);
      k.fx(1100, (g, t) => {
        const al = t < 0.2 ? t / 0.2 : t > 0.8 ? 1 - (t - 0.8) / 0.2 : 1;
        g.circle(sx, sy, 48 + Math.sin(t * 30) * 2).fill({ color: '#f0c860', alpha: 0.5 * al });
        g.circle(sx, sy, 40).fill({ color: '#0a0710', alpha: al });
        if (t > 0.45) {
          const w = (1 - (t - 0.45) / 0.55) * 24;
          g.rect(sx - w, sy, w * 2, tgt.y - sy).fill({ color: '#2a1440', alpha: 0.8 * al });
          g.rect(sx - w * 0.3, sy, w * 0.6, tgt.y - sy).fill({ color: '#f0c860', alpha: 0.6 * al });
        }
      });
      await k.wait(520);
      k.shake(10);
      k.burst(tgt.x, head(tgt), 26, ['#f0c860', '#2a1440', '#ffffff'], {
        sp: [100, 280],
        life: [300, 650],
        size: [3, 7],
        glow: true,
      });
    }
    await hitAll(k, foes, 60);
    for (const f of fr) await k.hit(f);
  },

  /** Стая летучих мышей. */
  async bats(k, a, foes, fr) {
    k.cast(a, '#a01a3a', 400);
    const bat = (g: Graphics, x: number, y: number, flap: number, al: number) => {
      g.poly([
        x,
        y,
        x - 10,
        y - 6 - flap,
        x - 6,
        y + 2,
        x - 14,
        y + 4 - flap * 0.5,
        x,
        y + 4,
        x + 14,
        y + 4 - flap * 0.5,
        x + 6,
        y + 2,
        x + 10,
        y - 6 - flap,
      ]).fill({ color: '#2a0a18', alpha: al });
      g.circle(x - 2, y, 1.2).fill({ color: '#ff3a4a', alpha: al });
      g.circle(x + 2, y, 1.2).fill({ color: '#ff3a4a', alpha: al });
    };
    const targets = foes.length ? foes : [a];
    for (let i = 0; i < 12; i++) {
      const u = targets[i % targets.length]!;
      const ox = rand(-60, 60),
        oy = rand(-80, -20);
      const delay = i * 30;
      k.later(delay, () =>
        k.fx(700, (g, t) => {
          const p = easeOut(t);
          const cx = a.x + ox,
            cy = head(a) + oy;
          const x = (1 - p) * (1 - p) * a.x + 2 * (1 - p) * p * cx + p * p * u.x;
          const y = (1 - p) * (1 - p) * head(a) + 2 * (1 - p) * p * cy + p * p * head(u);
          bat(g, x, y, Math.sin(t * 50 + i) * 6, t > 0.85 ? (1 - t) / 0.15 : 1);
        }),
      );
    }
    await k.wait(650);
    await hitAll(k, foes, 60, (u) =>
      k.burst(u.x, head(u), 10, ['#ff3a4a', '#a01a3a'], { sp: [60, 160], life: [250, 500], size: [3, 5] }),
    );
    for (const f of fr) await k.hit(f);
  },

  /** Ирма: фонарь вспыхивает под водой — пузыри, зелёный свет, подъём павших. */
  async lantern(k, a, foes, fr) {
    k.cast(a, '#9ff0e0', 800);
    const list = fr.length ? fr : [a];
    const c = centroid(list);
    k.flash('#1f5a6a', 0.3);
    k.fx(1300, (g, t) => {
      const al = t < 0.25 ? t / 0.25 : 1 - (t - 0.25) / 0.75;
      g.rect(0, 0, 400, 560).fill({ color: '#0f3a44', alpha: 0.25 * al });
      const lx = a.x,
        ly = head(a) - 20 - t * 30;
      g.circle(lx, ly, 26 + Math.sin(t * 20) * 3).fill({ color: '#9ff0e0', alpha: 0.35 * al });
      g.roundRect(lx - 7, ly - 10, 14, 20, 4).fill({ color: '#fff6c8', alpha: al });
      g.roundRect(lx - 7, ly - 10, 14, 20, 4).stroke({ width: 2, color: '#d9a94a', alpha: al });
      g.ellipse(c.x, c.y, 170 * Math.min(1, t * 2), 40).stroke({
        width: 3,
        color: '#9ff0e0',
        alpha: 0.7 * al,
      });
    });
    for (let i = 0; i < 30; i++)
      k.later(i * 30, () => {
        const u = pick(list);
        k.particle(
          k.shape((g) => g.circle(0, 0, rand(2, 5)).stroke({ width: 1.4, color: '#c8fff4' })),
          u.x + rand(-26, 26),
          u.y - rand(0, 20),
          rand(-10, 10),
          rand(-120, -60),
          1000,
          { add: true },
        );
      });
    await k.wait(550);
    for (const f of list) await k.hit(f);
    if (foes.length) await hitAll(k, foes, 60);
  },

  /** Ашкар: с неба рушатся раскалённые слитки, лава растекается под врагами. */
  async magma(k, a, foes, fr) {
    await k.charge(a, ['#ff7a2a', '#8a2a14']);
    await hitAll(k, foes, 110, (u) => {
      const tx = u.x + rand(-6, 6);
      k.fx(560, (g, t) => {
        const p = easeIn(Math.min(1, t / 0.6));
        const y = -40 + (head(u) + 30) * p;
        g.roundRect(tx - 14, y - 9, 28, 18, 3).fill({
          color: '#ff9a3a',
          alpha: 1 - Math.max(0, t - 0.8) * 5,
        });
        g.roundRect(tx - 14, y - 9, 28, 18, 3).stroke({ width: 2, color: '#ffe08a' });
        for (let i = 1; i < 5; i++)
          g.circle(tx, y - i * 10, 9 - i * 1.5).fill({ color: '#ff7a2a', alpha: 0.35 - i * 0.06 });
      });
      k.later(330, () => {
        k.shake(9);
        k.fx(
          900,
          (g, t) =>
            g
              .ellipse(u.x, u.y + 2, 50 * easeOut(Math.min(1, t * 2)), 14)
              .fill({ color: '#ff5a1a', alpha: 0.6 * (1 - t) }),
          true,
        );
        k.burst(tx, head(u) + 20, 22, ['#ff7a2a', '#ffd36b', '#8a2a14'], {
          sp: [120, 300],
          life: [300, 650],
          size: [3, 7],
          glow: true,
          g: 500,
        });
      });
    });
    for (const f of fr) await k.hit(f);
  },

  /** Никсара: тень расползается от неё к врагам и срывает с них свет. */
  async umbra(k, a, foes, fr) {
    k.cast(a, '#2a1440', 600);
    for (const [n, u] of foes.entries())
      k.later(n * 60, () =>
        k.fx(900, (g, t) => {
          const p = easeOut(Math.min(1, t / 0.5));
          const al = t > 0.7 ? 1 - (t - 0.7) / 0.3 : 1;
          const x = a.x + (u.x - a.x) * p,
            y = a.y + (u.y - a.y) * p;
          g.moveTo(a.x, a.y)
            .quadraticCurveTo((a.x + u.x) / 2 + (n % 2 ? 40 : -40), (a.y + u.y) / 2, x, y)
            .stroke({ width: 10 * (1 - t * 0.5), color: '#140820', alpha: 0.85 * al });
          g.circle(x, y, 8).fill({ color: '#c79cff', alpha: 0.6 * al });
        }),
      );
    await k.wait(480);
    await hitAll(k, foes, 50, (u) => {
      for (let i = 0; i < 8; i++)
        k.glow(
          u.x + rand(-14, 14),
          head(u),
          '#fff0b8',
          rand(6, 10),
          500,
          (a.x - u.x) * 1.5,
          (a.y - head(u)) * 1.5,
        );
    });
    for (const f of fr) await k.hit(f);
  },

  /** Никсара: над полем встаёт чёрное солнце, его корона жжёт врагов. */
  async blacksun(k, a, foes, fr) {
    await k.charge(a, ['#0a0710', '#ffb347']);
    const c = centroid(foes);
    k.flash('#0a0710', 0.5);
    k.fx(1500, (g, t) => {
      const al = t < 0.2 ? t / 0.2 : t > 0.85 ? 1 - (t - 0.85) / 0.15 : 1;
      const r = 56 * easeOut(Math.min(1, t * 2));
      for (let i = 0; i < 24; i++) {
        const ang = (i / 24) * Math.PI * 2 - t * 2;
        const len = r + 14 + Math.sin(i * 2.3 + t * 18) * 10;
        g.moveTo(c.x + Math.cos(ang) * r, 70 + Math.sin(ang) * r)
          .lineTo(c.x + Math.cos(ang) * len, 70 + Math.sin(ang) * len)
          .stroke({ width: 4, color: '#ffb347', alpha: 0.85 * al });
      }
      g.circle(c.x, 70, r + 6).fill({ color: '#ff7a2a', alpha: 0.35 * al });
      g.circle(c.x, 70, r).fill({ color: '#050208', alpha: al });
      if (t > 0.45)
        for (const u of foes)
          g.moveTo(c.x, 70)
            .lineTo(u.x, head(u))
            .stroke({ width: 3, color: '#ffb347', alpha: (1 - t) * 0.8 });
    });
    await k.wait(800);
    k.shake(10);
    await hitAll(k, foes, 50, (u) =>
      k.burst(u.x, head(u), 16, ['#ffb347', '#2a1440', '#ffffff'], {
        sp: [80, 220],
        life: [300, 600],
        size: [3, 6],
        glow: true,
      }),
    );
    for (const f of fr) await k.hit(f);
  },

  /** Варкан: король обрушивает небо — гроза и столбы молний по всем врагам. */
  async thunderthrone(k, a, foes, fr) {
    await k.charge(a, ['#7fb8ff', '#ffffff']);
    k.fx(1300, (g, t) => {
      const al = t < 0.2 ? t / 0.2 : t > 0.8 ? 1 - (t - 0.8) / 0.2 : 1;
      for (let i = 0; i < 9; i++)
        g.ellipse(20 + i * 42, 20 + Math.sin(i + t * 4) * 6, 46, 22).fill({
          color: '#2a3450',
          alpha: 0.75 * al,
        });
    });
    await k.wait(400);
    const order = [...foes].sort((p, q) => p.x - q.x);
    for (const u of order) {
      const pts: number[] = [u.x + rand(-30, 30), 20];
      for (let i = 1; i < 7; i++) pts.push(u.x + rand(-18, 18), 20 + ((head(u) - 20) * i) / 7);
      pts.push(u.x, head(u));
      k.fx(380, (g, t) => {
        g.moveTo(pts[0]!, pts[1]!);
        for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i]!, pts[i + 1]!);
        g.stroke({ width: 9 * (1 - t) + 2, color: '#7fb8ff', alpha: 1 - t });
        g.moveTo(pts[0]!, pts[1]!);
        for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i]!, pts[i + 1]!);
        g.stroke({ width: 2.5, color: '#ffffff', alpha: 1 - t });
      });
      k.flash('#e6f8ff', 0.25);
      k.shake(7);
      k.ring(u.x, u.y, '#7fb8ff', 60, 6, 400);
      void k.hit(u);
      await k.wait(120);
    }
    await k.wait(300);
    for (const f of fr) await k.hit(f);
  },

  /** Сахра: стена раскалённого песка катится по врагам. */
  async sandstorm(k, a, foes, fr) {
    await k.charge(a, ['#ffd36b', '#c8904a']);
    k.flash('#c8904a', 0.25);
    const dur = 1100;
    k.fx(dur + 300, (g, t) => {
      const p = Math.min(1, t * 1.2);
      const x = -80 + p * 520;
      const al = t > 0.8 ? 1 - (t - 0.8) / 0.2 : 1;
      for (let i = 0; i < 14; i++) {
        const y = 60 + i * 22;
        g.ellipse(x - 30 + Math.sin(i * 1.7 + t * 14) * 18, y, 60, 14).fill({
          color: i % 2 ? '#e8c070' : '#c8904a',
          alpha: 0.35 * al,
        });
      }
    });
    for (let i = 0; i < 50; i++)
      k.later((i * dur) / 50, () =>
        k.glow(
          rand(-20, 60) + (i / 50) * 420,
          rand(60, 360),
          pick(['#ffd36b', '#e8c070', '#ff9a3a']),
          rand(4, 8),
          500,
          rand(80, 200),
          rand(-20, 20),
        ),
      );
    k.shake(6);
    await Promise.all(
      foes.map(async (u) => {
        await k.wait(((u.x + 80) / 520) * dur * 0.85);
        k.burst(u.x, head(u), 12, ['#ffd36b', '#ff7a2a'], {
          sp: [60, 180],
          life: [250, 500],
          size: [2, 5],
          glow: true,
        });
        await k.hit(u);
      }),
    );
    for (const f of fr) await k.hit(f);
  },

  /** Кайлен: луч звезды с неба пронзает цель насквозь. */
  async starlance(k, a, foes, fr) {
    k.cast(a, '#bfe0ff', 500);
    const tgt = foes[0];
    if (tgt) {
      const tx = tgt.x,
        ty = head(tgt);
      k.fx(800, (g, t) => {
        const w = (t < 0.3 ? easeOut(t / 0.3) : 1 - (t - 0.3) / 0.7) * 14;
        if (w <= 0) return;
        g.moveTo(a.x, head(a))
          .lineTo(tx, ty)
          .stroke({ width: w * 2, color: '#7fb8ff', alpha: 0.5 });
        g.moveTo(a.x, head(a))
          .lineTo(tx, ty)
          .stroke({ width: w * 0.6, color: '#ffffff', alpha: 0.95 });
      });
      for (let i = 0; i < 6; i++)
        k.later(i * 40, () =>
          k.particle(
            k.star(rand(3, 6), '#fff4c8'),
            tx + rand(-20, 20),
            ty + rand(-20, 20),
            rand(-80, 80),
            rand(-120, 0),
            700,
            { add: true },
          ),
        );
      await k.wait(260);
      k.flash('#e6f0ff', 0.3);
      k.shake(8);
      k.ring(tgt.x, tgt.y, '#bfe0ff', 70, 7, 500);
    }
    await hitAll(k, foes, 60);
    for (const f of fr) await k.hit(f);
  },

  // ═════════ Книги III–IV ═════════
  /** Фрея: над врагами раскручиваются латунные шестерни и бьют вниз. */
  async clockwork(k, a, foes, fr) {
    await k.charge(a, ['#d8a040', '#ffcc70']);
    for (const f of foes) {
      const cx = f.x,
        cy = head(f) - 40;
      k.fx(900, (g, t) => {
        const r = 16 * f.scale + 6;
        const al = t > 0.8 ? 1 - (t - 0.8) / 0.2 : 1;
        const rot = t * 9;
        for (let i = 0; i < 10; i++) {
          const an = rot + (i / 10) * Math.PI * 2;
          g.circle(cx + Math.cos(an) * r, cy + Math.sin(an) * r, 3.5).fill({ color: '#ffcc70', alpha: al });
        }
        g.circle(cx, cy, r * 0.8).stroke({ width: 4, color: '#d8a040', alpha: al });
        g.circle(cx, cy, r * 0.3).fill({ color: '#8a6a30', alpha: al });
      });
    }
    await k.wait(450);
    k.shake(5);
    await hitAll(k, foes, 70, (u) =>
      k.burst(u.x, head(u), 10, ['#ffcc70', '#e8e0d0'], { sp: [80, 200], life: [250, 450], size: [2, 5] }),
    );
    for (const f of fr) {
      k.ring(f.x, f.y, '#ffcc70', 40 * f.scale, 3, 400);
      await k.hit(f);
    }
  },
  /** Дрейк: призрачный борт корабля и залп ядер слева направо. */
  async broadside(k, a, foes, fr) {
    k.cast(a, '#4fd6e0', 400);
    k.fx(
      1300,
      (g, t) => {
        const al = t < 0.2 ? t / 0.2 : t > 0.8 ? 1 - (t - 0.8) / 0.2 : 1;
        const y = 470;
        g.moveTo(-20, y)
          .lineTo(380, y)
          .lineTo(360, y + 40)
          .lineTo(0, y + 40)
          .closePath()
          .fill({ color: '#3a2a1a', alpha: 0.55 * al });
        for (let i = 0; i < 6; i++)
          g.circle(30 + i * 60, y + 18, 6).fill({ color: '#0a0710', alpha: 0.8 * al });
      },
      true,
    );
    for (const [n, f] of foes.entries()) {
      k.later(n * 120, () => {
        k.glow(30 + n * 60, 470, '#ffb347', 10, 260);
        void k.projectile(30 + n * 60, 470, f.x, head(f), 420, 60, 'meteor', '#2a2a32');
      });
    }
    await k.wait(520);
    k.shake(9);
    k.flash('#ffd9a0', 0.2);
    await hitAll(k, foes, 120, (u) =>
      k.burst(u.x, head(u), 16, ['#ffb347', '#e8e0d0', '#6a6a7a'], {
        sp: [80, 260],
        life: [300, 600],
        size: [3, 7],
        g: 300,
      }),
    );
    for (const f of fr) await k.hit(f);
  },
  /** Сомния: из сна поднимается лунная дорожка, павший встаёт, всех окутывает мягкий свет. */
  async dreamwake(k, a, foes, fr) {
    await k.charge(a, ['#d8b8ff', '#ffc8f0']);
    k.flash('#2a1e4a', 0.35);
    k.fx(1400, (g, t) => {
      const al = t < 0.25 ? t / 0.25 : t > 0.75 ? 1 - (t - 0.75) / 0.25 : 1;
      for (let i = 0; i < 26; i++) {
        const x = (i * 53) % 360,
          y = 40 + ((i * 97) % 440) - t * 60;
        g.circle(x, y, 1.6 + (i % 3)).fill({ color: '#fff4ff', alpha: 0.7 * al });
      }
    });
    for (const f of fr) {
      k.fx(
        900,
        (g, t) => {
          const h = Math.min(1, t / 0.5) * (f.top * 1.2);
          g.rect(f.x - 14 * f.scale, f.y - h, 28 * f.scale, h).fill({
            color: '#d8b8ff',
            alpha: 0.22 * (1 - t),
          });
        },
        true,
      );
      k.burst(f.x, head(f), 10, ['#ffc8f0', '#ffffff'], {
        sp: [30, 90],
        life: [500, 900],
        size: [2, 4],
        g: -60,
        glow: true,
      });
    }
    await k.wait(500);
    await hitAll(k, fr, 90);
    for (const f of foes) await k.hit(f);
  },
  /** Астрея: рождение звезды — вспышка в центре неба, лучи к союзникам и звёздный дождь на врагов. */
  async newdawn(k, a, foes, fr) {
    await k.charge(a, ['#fff4c8', '#ffd36b']);
    const cx = 180,
      cy = 120;
    k.fx(1500, (g, t) => {
      const r = easeOut(Math.min(1, t / 0.4)) * 60;
      const al = t > 0.7 ? 1 - (t - 0.7) / 0.3 : 1;
      g.circle(cx, cy, r * 1.6).fill({ color: '#fff4c8', alpha: 0.15 * al });
      g.circle(cx, cy, r).fill({ color: '#ffffff', alpha: 0.7 * al });
      for (let i = 0; i < 12; i++) {
        const an = (i / 12) * Math.PI * 2 + t;
        g.moveTo(cx, cy)
          .lineTo(cx + Math.cos(an) * r * 3, cy + Math.sin(an) * r * 3)
          .stroke({ width: 3, color: '#ffd36b', alpha: 0.6 * al });
      }
    });
    k.flash('#fff8e0', 0.45);
    await k.wait(450);
    for (const f of fr)
      k.fx(600, (g, t) => {
        g.moveTo(cx, cy)
          .lineTo(f.x, head(f))
          .stroke({ width: 6 * (1 - t), color: '#fff4c8', alpha: 0.8 });
      });
    await hitAll(k, fr, 60);
    for (const f of foes) void k.projectile(cx + rand(-40, 40), cy, f.x, head(f), 380, -30, 'orb', '#fff4c8');
    await k.wait(380);
    k.shake(6);
    await hitAll(k, foes, 50, (u) =>
      k.burst(u.x, head(u), 14, ['#fff4c8', '#ffd36b'], {
        sp: [80, 220],
        life: [300, 600],
        size: [2, 5],
        glow: true,
      }),
    );
  },
  /** Морана: тихая метель затягивает поле, враги покрываются инеем. */
  async winterhush(k, a, foes, fr) {
    k.cast(a, '#bfe8ff', 500);
    k.flash('#d8f0ff', 0.3);
    const dur = 1200;
    for (let i = 0; i < 70; i++)
      k.later((i * dur) / 70, () =>
        k.glow(
          rand(-20, 380),
          rand(-20, 120),
          pick(['#ffffff', '#bfe8ff', '#e8f8ff']),
          rand(2, 5),
          900,
          rand(-60, -20),
          rand(160, 320),
        ),
      );
    for (const f of foes)
      k.fx(1100, (g, t) => {
        const al = Math.min(1, t / 0.4) * (t > 0.8 ? 1 - (t - 0.8) / 0.2 : 1);
        for (let i = 0; i < 6; i++) {
          const an = (i / 6) * Math.PI * 2;
          const r = 22 * f.scale;
          g.moveTo(f.x, head(f))
            .lineTo(f.x + Math.cos(an) * r, head(f) + Math.sin(an) * r)
            .stroke({ width: 2.4, color: '#e8f8ff', alpha: al });
        }
      });
    await k.wait(600);
    await hitAll(k, foes, 80);
    for (const f of fr) await k.hit(f);
  },
  /** Орвин: в руке вспыхивает осколок Солнца и раскалывает цель лучом. */
  async dawnshard(k, a, foes, fr) {
    await k.charge(a, ['#ffd36b', '#fff4c8']);
    const tgt = foes[0];
    if (tgt) {
      k.fx(700, (g, t) => {
        const s = 18 + t * 10;
        g.moveTo(a.x, head(a) - 50 - s)
          .lineTo(a.x + s * 0.6, head(a) - 50)
          .lineTo(a.x, head(a) - 50 + s * 1.2)
          .lineTo(a.x - s * 0.6, head(a) - 50)
          .closePath()
          .fill({ color: '#fff4c8', alpha: 1 - t * 0.5 });
      });
      await k.wait(380);
      k.fx(700, (g, t) => {
        const w = (1 - t) * 18;
        g.moveTo(a.x, head(a) - 50)
          .lineTo(tgt.x, head(tgt))
          .stroke({ width: w, color: '#ffd36b', alpha: 0.7 });
        g.moveTo(a.x, head(a) - 50)
          .lineTo(tgt.x, head(tgt))
          .stroke({ width: w * 0.35, color: '#ffffff', alpha: 1 });
      });
      k.flash('#fff4c8', 0.4);
      k.shake(10);
      k.burst(tgt.x, head(tgt), 24, ['#ffd36b', '#ffffff', '#ff8a3a'], {
        sp: [120, 320],
        life: [300, 650],
        size: [3, 7],
        glow: true,
      });
    }
    await hitAll(k, foes, 60);
    for (const f of fr) await k.hit(f);
  },
  /** Ирэль: серебряные цепи падают с неба на каждого врага. */
  async moonchains(k, a, foes, fr) {
    k.cast(a, '#e8eeff', 500);
    k.fx(1300, (g, t) => {
      const al = t < 0.2 ? t / 0.2 : t > 0.8 ? 1 - (t - 0.8) / 0.2 : 1;
      g.circle(180, 60, 34).fill({ color: '#e8eeff', alpha: 0.5 * al });
    });
    for (const f of foes)
      k.fx(1100, (g, t) => {
        const p = Math.min(1, t / 0.45);
        const al = t > 0.8 ? 1 - (t - 0.8) / 0.2 : 1;
        const x0 = 180,
          y0 = 60;
        const x1 = x0 + (f.x - x0) * p,
          y1 = y0 + (head(f) - y0) * p;
        const n = 10;
        for (let i = 0; i < n; i++) {
          const s = i / n;
          g.ellipse(x0 + (x1 - x0) * s, y0 + (y1 - y0) * s, i % 2 ? 2.5 : 4.5, i % 2 ? 4.5 : 2.5).stroke({
            width: 2,
            color: '#c8d0ff',
            alpha: al,
          });
        }
      });
    await k.wait(520);
    k.shake(6);
    await hitAll(k, foes, 70, (u) => k.ring(u.x, u.y, '#c8d0ff', 36 * u.scale, 4, 450));
    for (const f of fr) await k.hit(f);
  },
  /** Игнар: волна драконьего пламени катится по рядам врагов. */
  async dragonflame(k, a, foes, fr) {
    await k.charge(a, ['#ff8a3a', '#ffd36b']);
    const dir = a.side === 'ally' ? -1 : 1;
    k.fx(1100, (g, t) => {
      const y = head(a) + dir * 300 * Math.min(1, t * 1.3);
      const al = t > 0.8 ? 1 - (t - 0.8) / 0.2 : 1;
      for (let i = 0; i < 9; i++)
        g.ellipse(40 + i * 35 + Math.sin(t * 20 + i) * 8, y + Math.cos(i) * 10, 34, 18).fill({
          color: i % 2 ? '#ff8a3a' : '#ffd36b',
          alpha: 0.4 * al,
        });
    });
    k.flash('#ff8a3a', 0.25);
    await k.wait(450);
    k.shake(9);
    await hitAll(k, foes, 60, (u) =>
      k.burst(u.x, head(u), 14, ['#ff8a3a', '#ffd36b', '#ff4a2a'], {
        sp: [60, 200],
        life: [300, 600],
        size: [3, 6],
        g: -120,
        glow: true,
      }),
    );
    for (const f of fr) await k.hit(f);
  },
};

export const SIGNATURE_FX = new Set(Object.keys(PLAYS));

/** Сыграть фирменную анимацию. foes/friends — цели навыка по сторонам. */
export async function playSignature(k: Kit, fx: string, actor: SigUnit, foes: SigUnit[], friends: SigUnit[]) {
  const play = PLAYS[fx];
  if (play) await play(k, actor, foes, friends);
}
