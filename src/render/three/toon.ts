import * as THREE from 'three';

/**
 * Стиль «Тёмный витраж» в 3D: свет в три ступени (MeshToonMaterial), тёмный контур (оболочка
 * по сглаженным нормалям, видна только изнанка) и светящиеся детали (материал glow из Blender).
 * Цвет берётся из палитры 64×64 — облик героя = другая палитра, геометрия та же.
 */

export const OUTLINE_COLOR = 0x0d0912;
/** Толщина контура в метрах модели (у героя 1,8 м — около 1 см). */
const OUTLINE_WIDTH = 0.011;

let gradient: THREE.DataTexture | null = null;
function toonGradient() {
  if (gradient) return gradient;
  const d = new Uint8Array([86, 86, 86, 255, 170, 170, 170, 255, 255, 255, 255, 255]);
  gradient = new THREE.DataTexture(d, 3, 1);
  gradient.minFilter = gradient.magFilter = THREE.NearestFilter;
  gradient.needsUpdate = true;
  return gradient;
}

/** Сглаженные нормали для контура: у вершин в одной точке — общая нормаль (иначе контур рвётся на углах). */
const smoothCache = new WeakMap<THREE.BufferGeometry, THREE.BufferAttribute>();
function smoothNormals(geo: THREE.BufferGeometry): THREE.BufferAttribute {
  const hit = smoothCache.get(geo);
  if (hit) return hit;
  const pos = geo.attributes.position!,
    nor = geo.attributes.normal!;
  const acc = new Map<string, [number, number, number]>();
  const key = (i: number) =>
    `${Math.round(pos.getX(i) * 1e4)},${Math.round(pos.getY(i) * 1e4)},${Math.round(pos.getZ(i) * 1e4)}`;
  for (let i = 0; i < pos.count; i++) {
    const k = key(i);
    const a = acc.get(k) ?? [0, 0, 0];
    a[0] += nor.getX(i);
    a[1] += nor.getY(i);
    a[2] += nor.getZ(i);
    acc.set(k, a);
  }
  const out = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const a = acc.get(key(i))!;
    const l = Math.hypot(a[0], a[1], a[2]) || 1;
    out[i * 3] = a[0] / l;
    out[i * 3 + 1] = a[1] / l;
    out[i * 3 + 2] = a[2] / l;
  }
  const attr = new THREE.BufferAttribute(out, 3);
  smoothCache.set(geo, attr);
  return attr;
}

export interface ToonMaterials {
  toon: THREE.MeshToonMaterial;
  glow: THREE.MeshBasicMaterial;
  outline: THREE.MeshBasicMaterial;
  /** Все материалы — для прозрачности, вспышки и освобождения памяти. */
  all: THREE.Material[];
}

function outlineMaterial(): THREE.MeshBasicMaterial {
  const m = new THREE.MeshBasicMaterial({ color: OUTLINE_COLOR, side: THREE.BackSide });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 outlineNormal;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>\ntransformed += normalize(outlineNormal) * ${OUTLINE_WIDTH.toFixed(4)};`,
      );
  };
  m.customProgramCacheKey = () => 'kaelmor-outline';
  return m;
}

/** Палитра персонажа с перекраской облика (матрица 3×3, та же, что у CSS/Pixi-фильтра облика). */
export function recolorPalette(src: THREE.Texture, m3: number[] | undefined): THREE.Texture {
  if (!m3) return src;
  const img = src.image as CanvasImageSource & { width: number; height: number };
  const c = document.createElement('canvas');
  c.width = img.width;
  c.height = img.height;
  const ctx = c.getContext('2d');
  if (!ctx) return src;
  ctx.drawImage(img, 0, 0);
  const d = ctx.getImageData(0, 0, c.width, c.height);
  const p = d.data;
  for (let i = 0; i < p.length; i += 4) {
    const r = p[i]!,
      g = p[i + 1]!,
      b = p[i + 2]!;
    p[i] = m3[0]! * r + m3[1]! * g + m3[2]! * b;
    p[i + 1] = m3[3]! * r + m3[4]! * g + m3[5]! * b;
    p[i + 2] = m3[6]! * r + m3[7]! * g + m3[8]! * b;
  }
  ctx.putImageData(d, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.flipY = src.flipY;
  return t;
}

/**
 * Заменяет материалы клона модели на toon + glow и добавляет контур к каждой коже (SkinnedMesh).
 * Материалы свои у каждого бойца: у него своя прозрачность и вспышка удара.
 */
export function stylize(root: THREE.Object3D, skin?: number[]): ToonMaterials {
  let map: THREE.Texture | null = null;
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!map && mesh.isMesh) map = (mesh.material as THREE.MeshStandardMaterial).map ?? null;
  });
  let pal: THREE.Texture | null = map;
  if (pal) {
    pal = recolorPalette(pal, skin);
    pal.magFilter = pal.minFilter = THREE.NearestFilter;
    pal.generateMipmaps = false;
    pal.needsUpdate = true;
  }
  const toon = new THREE.MeshToonMaterial({ map: pal, gradientMap: toonGradient() });
  const glow = new THREE.MeshBasicMaterial({ map: pal });
  const outline = outlineMaterial();
  const hulls: [THREE.SkinnedMesh, THREE.SkinnedMesh][] = [];
  root.traverse((o) => {
    const mesh = o as THREE.SkinnedMesh;
    if (!mesh.isMesh) return;
    const old = mesh.material as THREE.Material;
    const isGlow = old.name.startsWith('glow');
    mesh.material = isGlow ? glow : toon;
    old.dispose();
    if (mesh.isSkinnedMesh && !isGlow) {
      mesh.geometry.setAttribute('outlineNormal', smoothNormals(mesh.geometry));
      const hull = new THREE.SkinnedMesh(mesh.geometry, outline);
      hull.bind(mesh.skeleton, mesh.bindMatrix);
      hull.frustumCulled = false;
      hulls.push([mesh, hull]);
    }
    mesh.frustumCulled = false;
  });
  for (const [mesh, hull] of hulls) mesh.parent?.add(hull);
  return { toon, glow, outline, all: [toon, glow, outline] };
}
