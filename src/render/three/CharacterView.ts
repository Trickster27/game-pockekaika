import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { MODELS_BASE, type ModelMeta } from './catalog';
import { stylize, type ToonMaterials } from './toon';

/** Клипы, которые знает бой (имена — как в art/blender/lib/timing.py). */
export type ClipName =
  | 'idle'
  | 'attack'
  | 'attack_ranged'
  | 'skill'
  | 'ult'
  | 'hit'
  | 'hit_crit'
  | 'stunned'
  | 'death'
  | 'revive'
  | 'spawn'
  | 'victory'
  | 'roar';

// ———————————————————— загрузка с кэшем ————————————————————

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const cache = new Map<string, Promise<GLTF>>();
const users = new Map<string, number>();

/** GLB грузится один раз на ключ; повторные бойцы того же героя — клоны (общая геометрия и клипы). */
export function loadModel(key: string, meta: ModelMeta): Promise<GLTF> {
  let p = cache.get(key);
  if (!p) {
    p = loader.loadAsync(MODELS_BASE + meta.file);
    p.catch(() => cache.delete(key));
    cache.set(key, p);
  }
  return p;
}

/** Освободить модели, которыми давно никто не пользуется (лимит памяти на телефонах). */
export function trimModelCache(keep: Iterable<string>, max = 12) {
  const k = new Set(keep);
  const idle = [...cache.keys()].filter((key) => !k.has(key) && !(users.get(key) ?? 0));
  for (const key of idle.slice(0, Math.max(0, cache.size - max))) {
    void cache.get(key)?.then((g) =>
      g.scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.isMesh) m.geometry.dispose();
      }),
    );
    cache.delete(key);
  }
}

export function modelCacheSize() {
  return cache.size;
}

// ———————————————————— боец ————————————————————

const FADE_IN = 0.08;
const BACK_TO_IDLE = 0.16;

/**
 * Один 3D-боец: клон модели со своим скелетом, микшер анимаций, свои материалы (прозрачность,
 * вспышка удара, облик). Время — игровое (с учётом скорости боя ×1/×2/×3).
 */
export class CharacterView {
  readonly root = new THREE.Group();
  readonly model: THREE.Object3D;
  readonly mixer: THREE.AnimationMixer;
  readonly mats: ToonMaterials;
  private actions = new Map<string, THREE.AnimationAction>();
  private current: THREE.AnimationAction | null = null;
  private base: 'idle' | 'stunned' = 'idle';
  private dead = false;
  private hand: THREE.Object3D | null = null;
  private yaw = 0;
  private yawTarget = 0;
  private flashColor = new THREE.Color(1, 1, 1);
  /** Рост модели (м) — для масштаба под высоту старого спрайта. */
  readonly height: number;

  constructor(
    readonly key: string,
    gltf: GLTF,
    readonly meta: ModelMeta,
    skin?: number[],
  ) {
    this.model = cloneSkinned(gltf.scene);
    this.mats = stylize(this.model, skin);
    this.root.add(this.model);
    this.height = meta.height;
    this.mixer = new THREE.AnimationMixer(this.model);
    for (const clip of gltf.animations) this.actions.set(clip.name, this.mixer.clipAction(clip));
    this.model.traverse((o) => {
      if (!this.hand && (o.name === 'prop_R' || o.name === 'hand_R')) this.hand = o;
    });
    this.mixer.addEventListener('finished', (e) => this.onFinished(e.action));
    users.set(key, (users.get(key) ?? 0) + 1);
    this.startBase(0);
  }

  has(name: ClipName) {
    return this.actions.has(name);
  }

  /** Длительность клипа и момент удара (с) — для подгонки событий боя. */
  clip(name: ClipName) {
    return this.meta.clips[name];
  }

  private startBase(fade: number) {
    const a = this.actions.get(this.base) ?? this.actions.get('idle');
    if (!a) return;
    a.reset();
    a.setLoop(THREE.LoopRepeat, Infinity);
    a.clampWhenFinished = false;
    // разная фаза дыхания у одинаковых бойцов
    a.time = Math.random() * a.getClip().duration;
    a.play();
    if (this.current && this.current !== a) this.current.crossFadeTo(a, fade, false);
    else a.fadeIn(fade);
    this.current = a;
  }

  /** Разовый клип поверх стойки; после него — обратно в стойку (кроме смерти). */
  play(name: ClipName, opts: { fade?: number } = {}) {
    const a = this.actions.get(name);
    if (!a) return false;
    if (this.dead && name !== 'revive') return false;
    if (name === 'death') this.dead = true;
    if (name === 'revive' || name === 'spawn') this.dead = false;
    a.reset();
    a.setLoop(THREE.LoopOnce, 1);
    a.clampWhenFinished = true;
    a.play();
    const fade = opts.fade ?? FADE_IN;
    if (this.current && this.current !== a) this.current.crossFadeTo(a, fade, false);
    else a.fadeIn(fade);
    this.current = a;
    return true;
  }

  private onFinished(action: THREE.AnimationAction) {
    if (action !== this.current) return;
    if (this.dead) return; // лежит в последнем кадре смерти
    const name = action.getClip().name;
    if (name === 'victory') return; // победная поза держится до конца экрана
    this.startBase(BACK_TO_IDLE);
  }

  /** Оглушение — своя «стойка» (цикл), пока статус висит. */
  setStunned(on: boolean) {
    const want = on && this.actions.has('stunned') ? 'stunned' : 'idle';
    if (want === this.base) return;
    this.base = want;
    const cur = this.current?.getClip().name;
    if (!this.dead && (cur === 'idle' || cur === 'stunned')) this.startBase(0.2);
  }

  /** Повернуться: yaw — угол вокруг вертикали (0 — лицом к камере). */
  face(yaw: number, instant = false) {
    this.yawTarget = yaw;
    if (instant) this.yaw = yaw;
  }

  setAlpha(a: number) {
    const transparent = a < 0.999;
    for (const m of this.mats.all) {
      if (m.transparent !== transparent) {
        m.transparent = transparent;
        m.needsUpdate = true;
      }
      m.opacity = a;
      m.depthWrite = !transparent;
    }
    this.root.visible = a > 0.01;
  }

  /** Вспышка удара: модель на миг светлеет (0…1), цвет — у ульты стихии. */
  setFlash(k: number, color?: THREE.ColorRepresentation) {
    if (color !== undefined) this.flashColor.set(color);
    this.mats.toon.emissive.copy(this.flashColor).multiplyScalar(k * 0.85);
  }

  /** Точка руки/оружия в мире (для вылета снарядов и вспышек каста). */
  handWorld(out: THREE.Vector3) {
    if (!this.hand) return out.set(0, this.height * 0.6, 0).applyMatrix4(this.root.matrixWorld);
    return this.hand.getWorldPosition(out);
  }

  update(dtSec: number) {
    this.mixer.update(dtSec);
    // плавный поворот к цели (кратчайшим путём)
    let d = this.yawTarget - this.yaw;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    this.yaw += d * Math.min(1, dtSec * 12);
    this.model.rotation.y = this.yaw;
  }

  dispose() {
    this.mixer.stopAllAction();
    this.mixer.uncacheRoot(this.model);
    // палитра 64×64 общая у клонов без облика — её не трогаем (крошечная, живёт в кэше модели)
    for (const m of this.mats.all) m.dispose();
    this.root.removeFromParent();
    users.set(this.key, Math.max(0, (users.get(this.key) ?? 1) - 1));
  }
}
