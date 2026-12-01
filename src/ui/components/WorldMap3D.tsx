import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { ZONES, hexXY, regionDef, type RegionId, type ZoneDef } from '@/content/territory';

/**
 * 3D-карта мира Каэлмора для войны кланов (three.js, грузится лениво вместе с экраном войны).
 * Каждая зона — шестигранная плита: высота по ярусу, цвет верха — клан-владелец (или регион, если ничья),
 * рядом — декор региона: туман пустошей, вода собора, вулканы Горнила, затмение Сумрака,
 * стеклянные кристаллы пустыни, парящие острова цитадели, корни и светящееся Сердце мира.
 * Палец/мышь: тянуть — вращать, щипок/колесо — приблизить, тап — выбрать зону.
 */
export interface MapZoneLook {
  owner: string | null;
  color: string | null;
  mine: boolean;
  attackable: boolean;
}

const HEIGHT: Record<ZoneDef['tier'], number> = { 1: 0.35, 2: 0.6, 3: 0.9, 4: 1.4 };
const SCALE = 1.0;

function decorate(scene: THREE.Group, z: ZoneDef, top: number) {
  const { x, y } = hexXY(z.q, z.r);
  const at = (o: THREE.Object3D, dx = 0, dy = 0, h = 0) => {
    o.position.set(x * SCALE + dx, top + h, y * SCALE + dy);
    scene.add(o);
    return o;
  };
  const mat = (c: string, e = 0) =>
    new THREE.MeshStandardMaterial({
      color: c,
      emissive: e ? c : '#000000',
      emissiveIntensity: e,
      roughness: 0.8,
      flatShading: true,
    });
  const r = (n: number) => (((Math.sin(z.q * 12.9898 + z.r * 78.233 + n) * 43758.5453) % 1) + 1) % 1;
  switch (z.region as RegionId) {
    case 'mist':
      for (let i = 0; i < 3; i++) {
        const m = new THREE.Mesh(
          new THREE.SphereGeometry(0.18 + r(i) * 0.1, 8, 6),
          new THREE.MeshStandardMaterial({ color: '#b8a0ff', transparent: true, opacity: 0.45 }),
        );
        at(m, (r(i + 3) - 0.5) * 0.9, (r(i + 6) - 0.5) * 0.9, 0.25);
      }
      break;
    case 'lake': {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.04, 6), mat('#3fb6d0', 0.25));
      at(w, 0, 0, 0.02);
      if (r(1) > 0.5)
        at(new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.6, 4), mat('#c8d8e0')), 0.2, -0.1, 0.3);
      break;
    }
    case 'forge': {
      const v = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.55, 6), mat('#4a2018'));
      at(v, (r(2) - 0.5) * 0.4, (r(3) - 0.5) * 0.4, 0.27);
      at(
        new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), mat('#ff7a2a', 1.2)),
        v.position.x - x * SCALE,
        v.position.z - y * SCALE,
        0.55,
      );
      break;
    }
    case 'dusk': {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.04, 6, 18), mat('#ffb347', 0.9));
      ring.rotation.x = Math.PI / 2.4;
      at(ring, 0, 0, 0.7);
      at(new THREE.Mesh(new THREE.CircleGeometry(0.22, 18), mat('#0a0710')), 0, 0, 0.7).rotation.x =
        Math.PI / 2.4 - Math.PI;
      break;
    }
    case 'glass':
      for (let i = 0; i < 3; i++) {
        const c = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.12 + r(i) * 0.1),
          mat(i % 2 ? '#9ff0e0' : '#ffd36b', 0.4),
        );
        c.scale.y = 2;
        at(c, (r(i + 1) - 0.5) * 0.8, (r(i + 2) - 0.5) * 0.8, 0.2);
      }
      break;
    case 'sky': {
      const isle = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.05, 0.3, 6), mat('#a8c0e0'));
      at(isle, (r(1) - 0.5) * 0.3, (r(2) - 0.5) * 0.3, 0.9);
      at(
        new THREE.Mesh(
          new THREE.SphereGeometry(0.16, 8, 6),
          new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.7 }),
        ),
        0.25,
        0.2,
        0.55,
      );
      break;
    }
    case 'roots':
      if (z.tier === 4) {
        at(new THREE.Mesh(new THREE.IcosahedronGeometry(0.35, 1), mat('#ffe08a', 1.4)), 0, 0, 0.55);
      } else {
        const t = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.07, 6, 12, Math.PI), mat('#6a4a2a'));
        t.rotation.y = r(4) * Math.PI;
        at(t, 0, 0, 0);
        at(
          new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.4, 5), mat('#5fb070')),
          (r(5) - 0.5) * 0.5,
          (r(6) - 0.5) * 0.5,
          0.2,
        );
      }
      break;
  }
}

export default function WorldMap3D(props: {
  looks: Record<string, MapZoneLook>;
  selected: string | null;
  onSelect: (zone: string) => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const api = useRef<{
    update: (looks: Record<string, MapZoneLook>, selected: string | null) => void;
  } | null>(null);
  const onSelect = useRef(props.onSelect);
  useEffect(() => {
    onSelect.current = props.onSelect;
  }, [props.onSelect]);

  useEffect(() => {
    const el = host.current!;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog('#0b0812', 14, 30);
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    scene.add(new THREE.HemisphereLight('#d8d0ff', '#1a1028', 1.1));
    const sun = new THREE.DirectionalLight('#fff0d0', 1.4);
    sun.position.set(6, 12, 4);
    scene.add(sun);

    const board = new THREE.Group();
    scene.add(board);
    // Основание мира.
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(7.4, 7.9, 0.5, 6),
      new THREE.MeshStandardMaterial({ color: '#1a1424', flatShading: true }),
    );
    base.position.y = -0.25;
    base.rotation.y = Math.PI / 6;
    board.add(base);

    const tiles = new Map<
      string,
      { top: THREE.Mesh; side: THREE.Mesh; ring: THREE.Mesh; flag: THREE.Group; z: ZoneDef }
    >();
    for (const z of ZONES) {
      const h = HEIGHT[z.tier];
      const { x, y } = hexXY(z.q, z.r);
      const sideMat = new THREE.MeshStandardMaterial({ color: '#2a2234', flatShading: true });
      const topMat = new THREE.MeshStandardMaterial({
        color: regionDef(z.region).color,
        flatShading: true,
        roughness: 0.7,
      });
      const side = new THREE.Mesh(new THREE.CylinderGeometry(0.97, 0.97, h, 6), sideMat);
      side.position.set(x * SCALE, h / 2, y * SCALE);
      side.rotation.y = Math.PI / 6;
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.93, 0.93, 0.06, 6), topMat);
      top.position.set(x * SCALE, h + 0.03, y * SCALE);
      top.rotation.y = Math.PI / 6;
      top.userData.zone = z.id;
      side.userData.zone = z.id;
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.88, 0.05, 6, 6),
        new THREE.MeshBasicMaterial({ color: '#ffe08a', transparent: true, opacity: 0 }),
      );
      ring.rotation.x = Math.PI / 2;
      ring.rotation.z = Math.PI / 6;
      ring.position.set(x * SCALE, h + 0.08, y * SCALE);
      const flag = new THREE.Group();
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.02, 0.02, 0.6, 5),
        new THREE.MeshStandardMaterial({ color: '#d8c8a0' }),
      );
      pole.position.y = 0.3;
      const cloth = new THREE.Mesh(
        new THREE.PlaneGeometry(0.32, 0.2),
        new THREE.MeshStandardMaterial({ color: '#ffffff', side: THREE.DoubleSide }),
      );
      cloth.position.set(0.17, 0.48, 0);
      flag.add(pole, cloth);
      flag.position.set(x * SCALE - 0.45, h, y * SCALE - 0.3);
      flag.visible = false;
      board.add(side, top, ring, flag);
      decorate(board, z, h);
      tiles.set(z.id, { top, side, ring, flag, z });
    }

    // Камера: орбита вокруг центра.
    let yaw = 0.4,
      pitch = 0.95,
      dist = 19;
    const place = () => {
      camera.position.set(
        Math.sin(yaw) * Math.cos(pitch) * dist,
        Math.sin(pitch) * dist,
        Math.cos(yaw) * Math.cos(pitch) * dist,
      );
      camera.lookAt(0, 0.4, 0);
    };
    place();

    const resize = () => {
      const w = el.clientWidth,
        h = el.clientHeight;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = `${w}px`;
      renderer.domElement.style.height = `${h}px`;
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    // Ввод: вращение, приближение, выбор.
    const pointers = new Map<number, { x: number; y: number }>();
    let moved = 0,
      pinch = 0;
    const ray = new THREE.Raycaster();
    const pick = (cx: number, cy: number) => {
      const r = renderer.domElement.getBoundingClientRect();
      ray.setFromCamera(
        new THREE.Vector2(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1),
        camera,
      );
      const hit = ray.intersectObjects([...tiles.values()].flatMap((t) => [t.top, t.side]))[0];
      if (hit) onSelect.current(hit.object.userData.zone as string);
    };
    const down = (e: PointerEvent) => {
      el.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      moved = 0;
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        pinch = Math.hypot(a!.x - b!.x, a!.y - b!.y);
      }
    };
    const move = (e: PointerEvent) => {
      const p = pointers.get(e.pointerId);
      if (!p) return;
      const dx = e.clientX - p.x,
        dy = e.clientY - p.y;
      p.x = e.clientX;
      p.y = e.clientY;
      if (pointers.size === 1) {
        moved += Math.abs(dx) + Math.abs(dy);
        yaw -= dx * 0.008;
        pitch = Math.max(0.45, Math.min(1.35, pitch + dy * 0.006));
      } else if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        const d = Math.hypot(a!.x - b!.x, a!.y - b!.y);
        dist = Math.max(8, Math.min(22, dist * (pinch / Math.max(1, d))));
        pinch = d;
        moved = 99;
      }
      place();
    };
    const up = (e: PointerEvent) => {
      if (pointers.size === 1 && moved < 8) pick(e.clientX, e.clientY);
      pointers.delete(e.pointerId);
    };
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      dist = Math.max(8, Math.min(22, dist * (e.deltaY > 0 ? 1.08 : 0.93)));
      place();
    };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', wheel, { passive: false });

    let sel: string | null = null;
    api.current = {
      update(looks, selected) {
        sel = selected;
        for (const [id, t] of tiles) {
          const l = looks[id];
          const base = regionDef(t.z.region).color;
          const c = new THREE.Color(l?.color ?? base);
          if (!l?.color) c.lerp(new THREE.Color('#3a3046'), 0.45);
          (t.top.material as THREE.MeshStandardMaterial).color = c;
          (t.top.material as THREE.MeshStandardMaterial).emissive = new THREE.Color(
            l?.mine ? (l.color ?? '#000') : '#000',
          );
          (t.top.material as THREE.MeshStandardMaterial).emissiveIntensity = l?.mine ? 0.35 : 0;
          t.flag.visible = !!l?.owner;
          if (l?.color)
            ((t.flag.children[1] as THREE.Mesh).material as THREE.MeshStandardMaterial).color =
              new THREE.Color(l.color);
          t.ring.userData.attackable = !!l?.attackable;
        }
      },
    };

    let raf = 0;
    const clock = new THREE.Clock();
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (document.hidden) return;
      const time = clock.getElapsedTime();
      for (const [id, t] of tiles) {
        const m = t.ring.material as THREE.MeshBasicMaterial;
        const isSel = id === sel;
        m.opacity = isSel ? 0.95 : t.ring.userData.attackable ? 0.25 + 0.2 * Math.sin(time * 3) : 0;
        m.color.set(isSel ? '#ffffff' : '#ffe08a');
        const lift = isSel ? 0.18 : 0;
        t.top.position.y += (HEIGHT[t.z.tier] + 0.03 + lift - t.top.position.y) * 0.2;
        t.ring.position.y = t.top.position.y + 0.05;
        t.flag.children[1]!.rotation.y = Math.sin(time * 2 + t.z.q) * 0.3;
      }
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
      el.removeEventListener('wheel', wheel);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        const mt = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mt)) mt.forEach((x) => x.dispose());
        else mt?.dispose();
      });
      renderer.dispose();
      el.removeChild(renderer.domElement);
      api.current = null;
    };
  }, []);

  useEffect(() => {
    api.current?.update(props.looks, props.selected);
  }, [props.looks, props.selected]);

  return <div className="wmap" ref={host} />;
}
