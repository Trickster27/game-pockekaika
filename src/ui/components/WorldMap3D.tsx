import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { REGIONS, ZONES, type RegionId } from '@/content/territory';
import { useI18n } from '@/i18n';
import { BIOMES, NO_ZONE, SEA, buildTerrain, scatter, zoneCenter, zoneGround } from './worldmap/terrain';
import { decorKind, disposeMaterials, landmarkFor, mat, type Anim } from './worldmap/landmarks';

/**
 * 3D-карта мира Каэлмора для войны кланов (three.js, грузится лениво вместе с вкладкой «Война»).
 *
 * Остров с морем вокруг; семь областей со своим рельефом (пустоши, озёра собора, вулкан Горнила,
 * плато Сумрака, барханы, снежные пики, лес Корней с Древом мира в центре). В каждой зоне — своя постройка,
 * между соседними зонами — тропы. Земля зоны окрашивается в цвет клана-владельца, граница светится;
 * над зоной — флажок с тегом клана. Зоны, которые можно атаковать, пульсируют.
 *
 * Управление: тянуть — двигать карту, щипок/колесо — приблизить, тап — выбрать зону.
 */
export interface MapZoneLook {
  owner: string | null;
  color: string | null;
  /** Тег клана-владельца (на флажке). */
  tag?: string;
  mine: boolean;
  attackable: boolean;
}

const ROMAN = ['', 'I', 'II', 'III', '♛'];
/** Где писать названия областей. */
function regionLabelAt(id: RegionId): { x: number; z: number } {
  if (id === 'roots') return { x: 0, z: 1.55 };
  const k = ['mist', 'lake', 'forge', 'dusk', 'glass', 'sky'].indexOf(id);
  const a = (k * Math.PI) / 3;
  // У берега, чуть в море: не закрывают флажки зон.
  return { x: Math.cos(a) * 7.4, z: Math.sin(a) * 6.9 };
}

/** Подмешать в стандартный материал: окраску зон, границы, выбор, пульс атаки и свечение лавы. */
function zoneShader(m: THREE.MeshStandardMaterial, u: Record<string, THREE.IUniform>) {
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
attribute float aZone; attribute float aEdge; attribute float aGlow;
flat varying float vZone; varying float vEdge; varying float vGlow;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
vZone = aZone; vEdge = aEdge; vGlow = aGlow;`,
      );
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
uniform float uSel; uniform float uTime; uniform vec4 uTint[${NO_ZONE + 1}]; uniform float uAtk[${NO_ZONE + 1}];
flat varying float vZone; varying float vEdge; varying float vGlow;`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
int zi = int(vZone + 0.5);
vec4 zt = uTint[zi];
diffuseColor.rgb = mix(diffuseColor.rgb, zt.rgb, zt.a * 0.38);
vec3 edgeCol = zt.a > 0.5 ? zt.rgb * 1.25 : vec3(0.1, 0.07, 0.12);
diffuseColor.rgb = mix(diffuseColor.rgb, edgeCol, vEdge * (zt.a > 0.5 ? 0.95 : 0.5));`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
float isSel = 1.0 - step(0.5, abs(vZone - uSel));
totalEmissiveRadiance += diffuseColor.rgb * vGlow * (0.85 + 0.25 * sin(uTime * 2.0 + vZone));
totalEmissiveRadiance += vec3(1.0, 0.92, 0.65) * isSel * (0.08 + vEdge * 1.1);
totalEmissiveRadiance += vec3(1.0, 0.78, 0.3) * uAtk[zi] * vEdge * (0.3 + 0.3 * sin(uTime * 3.0));
totalEmissiveRadiance += zt.rgb * zt.a * vEdge * 0.35;`,
      );
  };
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
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog('#0d1b2c', 26, 52);
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 120);
    scene.add(new THREE.HemisphereLight('#efe6ff', '#26324a', 1.25));
    const sun = new THREE.DirectionalLight('#fff0d4', 1.9);
    sun.position.set(-6, 12, 7);
    scene.add(sun);
    const anims: Anim[] = [];
    const disposables: { dispose: () => void }[] = [];

    // ——— рельеф ———
    const uniforms: Record<string, THREE.IUniform> = {
      uSel: { value: -1 },
      uTime: { value: 0 },
      uTint: { value: Array.from({ length: NO_ZONE + 1 }, () => new THREE.Vector4(0, 0, 0, 0)) },
      uAtk: { value: new Array(NO_ZONE + 1).fill(0) },
    };
    const { geometry, zoneOf } = buildTerrain();
    const landMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.92,
      flatShading: true,
    });
    zoneShader(landMat, uniforms);
    const land = new THREE.Mesh(geometry, landMat);
    scene.add(land);
    disposables.push(geometry, landMat);

    // ——— море: мягкие волны ———
    const seaGeo = new THREE.PlaneGeometry(90, 90, 90, 90).rotateX(-Math.PI / 2);
    const seaMat = new THREE.MeshStandardMaterial({
      color: '#2a7fa8',
      transparent: true,
      opacity: 0.78,
      roughness: 0.25,
      metalness: 0.1,
      flatShading: true,
    });
    const seaU = { uTime: { value: 0 } };
    seaMat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, seaU);
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uTime;')
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
transformed.y += sin(position.x * 1.3 + uTime * 1.1) * 0.03 + cos(position.z * 1.1 + uTime * 0.9) * 0.03;`,
        );
    };
    const sea = new THREE.Mesh(seaGeo, seaMat);
    sea.position.y = SEA;
    scene.add(sea);
    disposables.push(seaGeo, seaMat);

    // ——— постройки зон ———
    const pinAt: THREE.Vector3[] = [];
    ZONES.forEach((z, i) => {
      const c = zoneCenter(z);
      const lm = landmarkFor(z.id);
      const ground = zoneGround(i);
      lm.group.position.set(c.x, ground, c.z);
      lm.group.rotation.y = ((i * 2.399) % (Math.PI * 2)) * 0.25;
      lm.group.scale.setScalar(z.tier === 4 ? 1.35 : 1.25);
      scene.add(lm.group);
      if (lm.anim) anims.push(lm.anim);
      pinAt.push(new THREE.Vector3(c.x, ground + lm.top * lm.group.scale.x + 0.12, c.z));
    });

    // ——— декор областей: деревья, камни, кристаллы ———
    const dummy = new THREE.Object3D();
    BIOMES.forEach((r, bi) => {
      const pts = scatter(
        r,
        r === 'roots' ? 90 : r === 'glass' ? 40 : r === 'forge' ? 28 : 60,
        1000 + bi * 77,
      );
      const kind = decorKind(r);
      for (const part of kind.parts) {
        const im = new THREE.InstancedMesh(part.geo, part.mat, pts.length);
        pts.forEach((p, k) => {
          const s = 0.75 + ((k * 37) % 10) / 20;
          dummy.position.set(p.x, p.h + part.y * s, p.z);
          dummy.rotation.set(0, k * 1.7, 0);
          const [sx, sy, sz] = part.s ?? [1, 1, 1];
          dummy.scale.set(s * sx, s * sy, s * sz);
          dummy.updateMatrix();
          im.setMatrixAt(k, dummy.matrix);
        });
        scene.add(im);
        disposables.push(part.geo);
      }
    });

    // ——— облака ———
    const clouds: { g: THREE.Group; speed: number; r: number; a: number; y: number }[] = [];
    const cloudMat = mat('#ffffff', 0, { opacity: 0.75 });
    for (let i = 0; i < 7; i++) {
      const g = new THREE.Group();
      for (let k = 0; k < 4; k++) {
        const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.28 + (k % 2) * 0.12, 1), cloudMat);
        b.position.set(k * 0.28 - 0.4, (k % 2) * 0.08, (k % 3) * 0.1);
        b.scale.y = 0.6;
        g.add(b);
      }
      g.scale.setScalar(0.8);
      scene.add(g);
      // Облака — только над морем вокруг острова, чтобы не закрывать зоны.
      clouds.push({
        g,
        speed: 0.015 + (i % 3) * 0.008,
        r: 9.4 + (i % 3) * 0.7,
        a: i * 0.9,
        y: 1.3 + (i % 2) * 0.5,
      });
    }

    // ——— флажки зон и названия областей (HTML поверх сцены: чёткий текст на любом экране) ———
    const overlay = document.createElement('div');
    overlay.className = 'wmap__ov';
    el.appendChild(overlay);
    const pins = ZONES.map((z) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `wpin t${z.tier}`;
      b.dataset.zone = z.id;
      b.innerHTML = '<i class="wpin__flag"><b></b></i><span class="wpin__name"></span>';
      overlay.appendChild(b);
      return b;
    });
    const regionLabels = REGIONS.map((r) => {
      const d = document.createElement('div');
      d.className = 'wreg';
      d.style.setProperty('--rc', r.color);
      overlay.appendChild(d);
      return { el: d, at: regionLabelAt(r.id), r };
    });
    const setNames = (loc: string) => {
      ZONES.forEach((z, i) => {
        pins[i]!.querySelector('.wpin__name')!.textContent = loc === 'en' ? z.name.en : z.name.ru;
      });
      for (const l of regionLabels) l.el.textContent = loc === 'en' ? l.r.name.en : l.r.name.ru;
    };
    setNames(useI18n.getState().locale);
    const unsubLocale = useI18n.subscribe((s) => setNames(s.locale));

    // ——— камера: вид сверху под углом; тянуть — двигать, щипок — приблизить ———
    const target = new THREE.Vector3(0, 0, 0.4);
    const goal = target.clone();
    let dist = 20;
    let fitDist = 20;
    const MIN_D = 6;
    const zoomK = () => Math.min(1, Math.max(0, (dist - MIN_D) / Math.max(0.01, fitDist - MIN_D)));
    const place = () => {
      const pitch = 0.82 + zoomK() * 0.28; // ближе — более «сбоку», дальше — почти сверху
      camera.position.set(target.x, target.y + Math.sin(pitch) * dist, target.z + Math.cos(pitch) * dist);
      camera.lookAt(target);
    };
    const resize = () => {
      const w = el.clientWidth,
        h = el.clientHeight;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = `${w}px`;
      renderer.domElement.style.height = `${h}px`;
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
      // Весь остров в кадре (по ширине и высоте).
      const vf = (camera.fov * Math.PI) / 180;
      const hf = 2 * Math.atan(Math.tan(vf / 2) * camera.aspect);
      const prev = fitDist;
      fitDist = Math.min(30, Math.max(7.6 / Math.tan(hf / 2), 7.2 / Math.tan(vf / 2)));
      if (dist >= prev - 0.01) dist = fitDist;
      place();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    const clampGoal = () => {
      const lim = 6.2 * (1 - zoomK() * 0.85);
      const r = Math.hypot(goal.x, goal.z);
      if (r > lim) goal.multiplyScalar(lim / r);
    };

    const pointers = new Map<number, { x: number; y: number }>();
    let moved = 0,
      pinch = 0;
    let downPin: string | null = null;
    const ray = new THREE.Raycaster();
    const pick = (cx: number, cy: number) => {
      const r = renderer.domElement.getBoundingClientRect();
      ray.setFromCamera(
        new THREE.Vector2(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1),
        camera,
      );
      const hit = ray.intersectObject(land)[0];
      if (!hit?.face) return;
      const zi = zoneOf[hit.face.a]!;
      if (zi < NO_ZONE) onSelect.current(ZONES[zi]!.id);
    };
    const down = (e: PointerEvent) => {
      el.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      moved = 0;
      downPin = (e.target as HTMLElement).closest<HTMLElement>('.wpin')?.dataset.zone ?? null;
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
        const wpp = (2 * dist * Math.tan((camera.fov * Math.PI) / 360)) / Math.max(1, el.clientHeight);
        goal.x -= dx * wpp;
        goal.z -= dy * wpp * 1.25;
        clampGoal();
      } else if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        const d = Math.hypot(a!.x - b!.x, a!.y - b!.y);
        dist = Math.max(MIN_D, Math.min(fitDist, dist * (pinch / Math.max(1, d))));
        pinch = d;
        moved = 99;
        clampGoal();
      }
    };
    const up = (e: PointerEvent) => {
      if (pointers.size === 1 && moved < 8) {
        if (downPin) onSelect.current(downPin);
        else pick(e.clientX, e.clientY);
      }
      pointers.delete(e.pointerId);
    };
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      dist = Math.max(MIN_D, Math.min(fitDist, dist * (e.deltaY > 0 ? 1.1 : 0.9)));
      clampGoal();
    };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', wheel, { passive: false });

    let sel: string | null = null;
    api.current = {
      update(looks, selected) {
        const changed = selected !== sel;
        sel = selected;
        uniforms.uSel!.value = selected ? ZONES.findIndex((z) => z.id === selected) : -1;
        ZONES.forEach((z, i) => {
          const l = looks[z.id];
          const tint = (uniforms.uTint!.value as THREE.Vector4[])[i]!;
          if (l?.color) {
            const c = new THREE.Color(l.color);
            tint.set(c.r, c.g, c.b, 1);
          } else tint.set(0, 0, 0, 0);
          (uniforms.uAtk!.value as number[])[i] = l?.attackable ? 1 : 0;
          const pin = pins[i]!;
          pin.classList.toggle('is-own', !!l?.owner);
          pin.classList.toggle('is-mine', !!l?.mine);
          pin.classList.toggle('is-atk', !!l?.attackable);
          pin.classList.toggle('is-sel', z.id === selected);
          pin.style.setProperty('--pc', l?.color ?? '#8a8296');
          pin.querySelector('.wpin__flag b')!.textContent = l?.owner ? (l.tag ?? '?') : ROMAN[z.tier]!;
        });
        // Выбранную зону — в центр кадра, если карта приближена.
        if (changed && selected && zoomK() < 0.85) {
          const c = zoneCenter(ZONES.find((z) => z.id === selected)!);
          goal.set(c.x, 0, c.z + 0.3);
          clampGoal();
        }
      },
    };

    let raf = 0;
    const clock = new THREE.Clock();
    const v = new THREE.Vector3();
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (document.hidden) return;
      const t = clock.getElapsedTime();
      uniforms.uTime!.value = t;
      seaU.uTime.value = t;
      target.lerp(goal, 0.18);
      place();
      for (const a of anims) a(t);
      for (const c of clouds) {
        const a = c.a + t * c.speed;
        c.g.position.set(Math.cos(a) * c.r, c.y + Math.sin(t * 0.5 + c.a) * 0.08, Math.sin(a) * c.r);
      }
      renderer.render(scene, camera);
      // Флажки и подписи.
      const w = el.clientWidth,
        h = el.clientHeight;
      const zoom = zoomK();
      const showNames = zoom < 0.22;
      pins.forEach((p, i) => {
        v.copy(pinAt[i]!).project(camera);
        const off = v.z > 1 || v.x < -1.2 || v.x > 1.2 || v.y < -1.2 || v.y > 1.2;
        p.style.display = off ? 'none' : '';
        if (off) return;
        p.style.transform = `translate(${((v.x + 1) / 2) * w}px, ${((1 - v.y) / 2) * h}px)`;
        p.classList.toggle('show-name', showNames);
      });
      for (const l of regionLabels) {
        v.set(l.at.x, 1.2, l.at.z).project(camera);
        // Не выходить за края карты.
        const half = l.el.offsetWidth / 2 + 6;
        const lx = Math.min(w - half, Math.max(half, ((v.x + 1) / 2) * w));
        l.el.style.transform = `translate(${lx}px, ${((1 - v.y) / 2) * h}px)`;
        l.el.style.opacity = String(Math.min(1, Math.max(0, (zoom - 0.4) * 2.2)));
      }
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      unsubLocale();
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
      el.removeEventListener('wheel', wheel);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.isMesh) m.geometry?.dispose();
      });
      for (const d of disposables) d.dispose();
      disposeMaterials();
      renderer.dispose();
      el.removeChild(renderer.domElement);
      el.removeChild(overlay);
      api.current = null;
    };
  }, []);

  useEffect(() => {
    api.current?.update(props.looks, props.selected);
  }, [props.looks, props.selected]);

  return <div className="wmap" ref={host} />;
}
