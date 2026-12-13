import * as THREE from 'three';
import type { ModelMeta } from './catalog';
import { CharacterView, loadModel, trimModelCache, type ClipName } from './CharacterView';

/**
 * 3D-слой боя. Экран — стопка из трёх холстов: фон главы (2D) → three.js (бойцы) → Pixi (полоски,
 * цифры, эффекты, бойцы без 3D-модели). Координаты — те же, что у Pixi-поля (FIELD 360×520 px):
 * камера ортографическая, наклонена на TILT, так что точка земли (x, y) поля ложится ровно туда,
 * где раньше стояли ноги спрайта — раскладка отрядов не сдвигается.
 */

/** Наклон камеры вниз (рад): 3/4-вид сверху, как у прежних спрайтов. */
export const TILT = (32 * Math.PI) / 180;
const SIN = Math.sin(TILT),
  COS = Math.cos(TILT);

export interface Unit3D {
  cv: CharacterView;
  side: 'ally' | 'enemy';
  /** Масштаб модели: метры → пиксели поля. */
  px: number;
  shadow: THREE.Mesh;
  /** Поворот «в покое»: лицом к камере, чуть к центру поля. */
  baseYaw: number;
  /** Сколько игрового времени (мс) ещё держать поворот к цели. */
  faceFor: number;
}

export interface UnitState {
  x: number;
  y: number;
  pulse: number;
  alpha: number;
  flash: number;
  stunned: boolean;
}

export class BattleStage3D {
  readonly canvas: HTMLCanvasElement;
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 4000);
  private units = new Map<string, Unit3D>();
  private shadowGeo = new THREE.CircleGeometry(1, 24);
  private shadowMat = new THREE.MeshBasicMaterial({
    color: 0x05030a,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  private tmp = new THREE.Vector3();
  private size = { w: 0, h: 0, dpr: 0 };
  /** Время кадра (мс) — для оценки FPS на странице /viewer и в отчёте. */
  lastFrameMs = 0;

  constructor(dpr: number) {
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'battle-3d';
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      alpha: true,
      antialias: dpr < 2,
      powerPreference: 'high-performance',
    });
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.camera.position.set(0, 2000 * SIN, 2000 * COS);
    this.camera.lookAt(0, 0, 0);
    // свет: тёплый сверху-слева спереди + холодная заливка снизу (палитра «Тёмного витража»)
    const key = new THREE.DirectionalLight(0xfff1dc, 2.0);
    key.position.set(-0.6, 1.0, 0.8);
    this.scene.add(key, new THREE.HemisphereLight(0xcdc4ff, 0x2a2040, 0.95));
  }

  /** Ширина/высота экрана (CSS px), масштаб поля k и его сдвиг (wx, wy) — как у Pixi-мира. */
  layout(w: number, h: number, dpr: number, k: number, wx: number, wy: number) {
    if (w !== this.size.w || h !== this.size.h || dpr !== this.size.dpr) {
      this.size = { w, h, dpr };
      this.renderer.setPixelRatio(dpr);
      this.renderer.setSize(w, h, false);
    }
    const c = this.camera;
    c.left = -wx / k;
    c.right = (w - wx) / k;
    c.top = wy / k;
    c.bottom = -(h - wy) / k;
    c.updateProjectionMatrix();
  }

  /** Точка поля (x, y — ноги) → позиция в мире three. */
  static ground(x: number, y: number, out = new THREE.Vector3()) {
    return out.set(x, 0, y / SIN);
  }

  /** Точка мира → координаты поля (для вспышек у руки, вылета снарядов). */
  toField(p: THREE.Vector3) {
    return { x: p.x, y: p.z * SIN - p.y * COS };
  }

  async preload(entries: [string, ModelMeta][]) {
    await Promise.all(entries.map(([k, m]) => loadModel(k, m).catch(() => null)));
  }

  /**
   * Добавить бойца. heightPx — высота прежнего спрайта (meta.top × масштаб): модель подгоняется под неё,
   * чтобы бойцы не стали крупнее или мельче. Модель должна быть заранее загружена (preload).
   */
  async add(
    uid: string,
    key: string,
    meta: ModelMeta,
    side: 'ally' | 'enemy',
    x: number,
    heightPx: number,
    skin?: number[],
  ): Promise<Unit3D | null> {
    let gltf;
    try {
      gltf = await loadModel(key, meta);
    } catch {
      return null;
    }
    const cv = new CharacterView(key, gltf, meta, skin);
    const px = heightPx / (meta.height * COS);
    cv.root.scale.setScalar(px);
    const shadow = new THREE.Mesh(this.shadowGeo, this.shadowMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.scale.set(0.42 * px, 0.42 * px, 1);
    shadow.renderOrder = -1;
    this.scene.add(cv.root, shadow);
    // лицом к камере и чуть к центру поля
    const baseYaw = Math.max(-0.45, Math.min(0.45, (180 - x) / 260));
    cv.face(baseYaw, true);
    const u: Unit3D = { cv, side, px, shadow, baseYaw, faceFor: 0 };
    this.units.set(uid, u);
    return u;
  }

  get(uid: string) {
    return this.units.get(uid);
  }

  remove(uid: string) {
    const u = this.units.get(uid);
    if (!u) return;
    u.cv.dispose();
    u.shadow.removeFromParent();
    this.units.delete(uid);
  }

  /** Сыграть клип; target — точка поля, к которой повернуться на время действия. */
  act(uid: string, clip: ClipName, from?: { x: number; y: number }, target?: { x: number; y: number }) {
    const u = this.units.get(uid);
    if (!u) return false;
    const ok = u.cv.play(clip);
    if (ok && from && target) {
      const dx = target.x - from.x,
        dz = (target.y - from.y) / SIN;
      let yaw = Math.atan2(dx, dz);
      // свой отряд не поворачивается к камере спиной целиком — видно лицо в профиль
      if (u.side === 'ally') yaw = Math.sign(yaw || 1) * Math.min(Math.abs(yaw), 2.3);
      u.cv.face(yaw);
      u.faceFor = (u.cv.clip(clip)?.dur ?? 0.6) * 1000;
    }
    return ok;
  }

  /** Кадр: dt — игровое время (мс, уже с учётом скорости боя), states — где сейчас бойцы на поле. */
  frame(dt: number, states: Map<string, UnitState>) {
    const t0 = performance.now();
    for (const [uid, u] of this.units) {
      const s = states.get(uid);
      if (!s) continue;
      BattleStage3D.ground(s.x, s.y, this.tmp);
      u.cv.root.position.copy(this.tmp);
      u.cv.root.scale.setScalar(u.px * s.pulse);
      u.shadow.position.set(this.tmp.x, 0.5, this.tmp.z);
      u.shadow.visible = s.alpha > 0.05;
      u.cv.setAlpha(s.alpha);
      u.cv.setFlash(s.flash);
      u.cv.setStunned(s.stunned);
      if (u.faceFor > 0) {
        u.faceFor -= dt;
        if (u.faceFor <= 0) u.cv.face(u.baseYaw);
      }
      u.cv.update(dt / 1000);
    }
    this.renderer.render(this.scene, this.camera);
    this.lastFrameMs = performance.now() - t0;
  }

  /** Рука/оружие бойца в координатах поля. */
  hand(uid: string) {
    const u = this.units.get(uid);
    if (!u) return null;
    u.cv.root.updateMatrixWorld(true);
    return this.toField(u.cv.handWorld(this.tmp));
  }

  triangles() {
    return this.renderer.info.render.triangles;
  }

  dispose() {
    for (const uid of [...this.units.keys()]) this.remove(uid);
    trimModelCache([]);
    this.shadowGeo.dispose();
    this.shadowMat.dispose();
    this.renderer.dispose();
    this.canvas.remove();
  }
}
