/**
 * Каталог 3D-моделей (public/assets/models/catalog.json, его пишет art/blender/build_all.py).
 * Модуль лёгкий (без three.js): по нему бой решает, рисовать бойца в 3D или старым 2D-ригом.
 */

export interface ClipMeta {
  dur: number;
  /** Момент удара/выпуска/пика в секундах от начала клипа (совпадает с таймингом боя). */
  impact: number | null;
  loop: boolean;
}

export interface ModelMeta {
  file: string;
  kind: 'hero' | 'enemy' | 'boss' | 'prop' | 'location';
  tris: number;
  /** Рост модели в метрах (эталон — Ардан 1,8 м). */
  height: number;
  clips: Record<string, ClipMeta>;
  bytes?: number;
  style?: string;
  stance?: string;
}

export interface Catalog {
  version: number;
  fps: number;
  models: Record<string, ModelMeta>;
}

export const MODELS_BASE = `${import.meta.env.BASE_URL}assets/models/`;

let pending: Promise<Catalog | null> | null = null;

/** Каталог загружается один раз; без сети или файла — null (бой остаётся в 2D). */
export function loadCatalog(): Promise<Catalog | null> {
  pending ??= fetch(`${MODELS_BASE}catalog.json`)
    .then((r) => (r.ok ? (r.json() as Promise<Catalog>) : null))
    .catch(() => null);
  return pending;
}

/** 3D можно выключить: ?no3d в адресе или localStorage kaelmor.no3d = 1 (проверка старого вида, слабые устройства). */
export function threeDisabled(): boolean {
  try {
    if (new URLSearchParams(location.search).has('no3d')) return true;
    return localStorage.getItem('kaelmor.no3d') === '1';
  } catch {
    return false;
  }
}
