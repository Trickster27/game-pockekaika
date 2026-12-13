import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { SKINS, skinMatrix3 } from '@/content/skins';
import { loadCatalog, type Catalog } from '@/render/three/catalog';
import { CharacterView, loadModel, type ClipName } from '@/render/three/CharacterView';

/**
 * Служебная страница /viewer (или ?viewer): покрутить модель, прогнать все клипы, сменить облик,
 * посмотреть треугольники, вес GLB и FPS. В игру не встроена, грузится отдельно.
 */

const CLIP_RU: Record<string, string> = {
  idle: 'стойка',
  attack: 'удар',
  attack_ranged: 'дальний',
  skill: 'навык',
  ult: 'ульта',
  hit: 'попадание',
  hit_crit: 'крит',
  stunned: 'оглушение',
  death: 'смерть',
  revive: 'воскрешение',
  spawn: 'появление',
  victory: 'победа',
  roar: 'рык',
};

const box: React.CSSProperties = {
  background: 'rgba(21,18,42,.86)',
  border: '1px solid #3b2d55',
  borderRadius: 10,
  padding: 10,
  color: '#e6dcf5',
  font: '13px Golos Text, sans-serif',
};
const btn = (on: boolean): React.CSSProperties => ({
  padding: '6px 10px',
  margin: 3,
  borderRadius: 8,
  border: `1px solid ${on ? '#f0c860' : '#4a3d68'}`,
  background: on ? '#3a2f12' : '#241d38',
  color: on ? '#ffe08a' : '#e6dcf5',
  cursor: 'pointer',
});

export default function ModelViewer() {
  const host = useRef<HTMLDivElement>(null);
  const [cat, setCat] = useState<Catalog | null>(null);
  const [key, setKey] = useState<string>('');
  const [clip, setClip] = useState<ClipName>('idle');
  const [speed, setSpeed] = useState(1);
  const [skin, setSkin] = useState('');
  const [loop, setLoop] = useState(true);
  const [stats, setStats] = useState({ fps: 0, tris: 0, calls: 0 });
  const api = useRef<{
    setModel: (k: string, skin: string) => Promise<void>;
    play: (c: ClipName) => void;
  } | null>(null);
  const speedRef = useRef(speed);
  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  useEffect(() => {
    void loadCatalog().then((c) => {
      setCat(c);
      const first = Object.keys(c?.models ?? {})[0] ?? '';
      const want = new URLSearchParams(location.search).get('model');
      setKey(want && c?.models[want] ? want : first);
    });
  }, []);

  // сцена three: один раз
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x15122a);
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 50);
    camera.position.set(2.2, 1.6, 4.6);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.95, 0);
    controls.enableDamping = true;
    const keyL = new THREE.DirectionalLight(0xfff1dc, 2.3);
    keyL.position.set(-2.5, 4, 3);
    scene.add(keyL, new THREE.HemisphereLight(0xcdc4ff, 0x2a2040, 1.15));
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(1.2, 48),
      new THREE.MeshBasicMaterial({ color: 0x221c3c }),
    );
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);
    let cv: CharacterView | null = null;
    let current: ClipName = 'idle';
    const resize = () => {
      const w = el.clientWidth,
        h = el.clientHeight;
      renderer.setSize(w, h);
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener('resize', resize);
    api.current = {
      async setModel(k, sk) {
        const c = await loadCatalog();
        const meta = c?.models[k];
        if (!meta) return;
        const gltf = await loadModel(k, meta);
        cv?.dispose();
        cv = new CharacterView(k, gltf, meta, skinMatrix3(sk || undefined));
        scene.add(cv.root);
        controls.target.set(0, meta.height * 0.55, 0);
        if (current !== 'idle') cv.play(current);
      },
      play(c) {
        current = c;
        if (!cv) return;
        if (c === 'idle') cv.setStunned(false);
        if (c === 'stunned') cv.setStunned(true);
        else if (c !== 'idle') {
          cv.setStunned(false);
          cv.play(c);
        }
      },
    };
    let last = performance.now(),
      acc = 0,
      frames = 0,
      raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const now = performance.now();
      const ms = now - last;
      last = now;
      controls.update();
      cv?.update(Math.min(0.05, ms / 1000) * speedRef.current);
      renderer.render(scene, camera);
      acc += ms;
      if (++frames >= 30) {
        setStats({
          fps: Math.round((frames * 1000) / Math.max(1, acc)),
          tris: renderer.info.render.triangles,
          calls: renderer.info.render.calls,
        });
        acc = 0;
        frames = 0;
      }
    };
    tick();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      cv?.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      api.current = null;
    };
  }, []);

  useEffect(() => {
    if (key) void api.current?.setModel(key, skin);
  }, [key, skin]);

  // повтор разового клипа по кругу (галочка «повторять»)
  useEffect(() => {
    api.current?.play(clip);
    if (!loop || clip === 'idle' || clip === 'stunned') return;
    const dur = cat?.models[key]?.clips[clip]?.dur ?? 1;
    const id = window.setInterval(() => api.current?.play(clip), ((dur + 0.6) * 1000) / speed);
    return () => window.clearInterval(id);
  }, [clip, loop, speed, key, cat]);

  const meta = cat?.models[key];
  const cm = meta?.clips[clip];
  return (
    <div style={{ position: 'fixed', inset: 0, background: '#15122a' }}>
      <div ref={host} style={{ position: 'absolute', inset: 0 }} />
      <div style={{ ...box, position: 'absolute', left: 10, top: 10, maxWidth: 'calc(100% - 20px)' }}>
        <b style={{ fontFamily: 'Philosopher, serif', fontSize: 16 }}>Просмотр 3D-моделей</b>
        <div>
          {Object.keys(cat?.models ?? {}).map((k) => (
            <button key={k} style={btn(k === key)} onClick={() => setKey(k)}>
              {k}
            </button>
          ))}
        </div>
        {meta && (
          <div style={{ opacity: 0.85, marginTop: 4 }}>
            {meta.tris} тр. · {((meta.bytes ?? 0) / 1024).toFixed(0)} КБ · рост {meta.height} м · {stats.fps}{' '}
            FPS · кадр {stats.tris} тр., {stats.calls} вызовов
          </div>
        )}
      </div>
      <div style={{ ...box, position: 'absolute', left: 10, right: 10, bottom: 10 }}>
        <div>
          {Object.keys(meta?.clips ?? {}).map((c) => (
            <button key={c} style={btn(c === clip)} onClick={() => setClip(c as ClipName)}>
              {CLIP_RU[c] ?? c}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', marginTop: 6 }}>
          <label>
            скорость {speed}×{' '}
            <input
              type="range"
              min={0.1}
              max={3}
              step={0.1}
              value={speed}
              onChange={(e) => setSpeed(+e.target.value)}
            />
          </label>
          <label>
            <input type="checkbox" checked={loop} onChange={(e) => setLoop(e.target.checked)} /> повторять
          </label>
          <label>
            облик{' '}
            <select value={skin} onChange={(e) => setSkin(e.target.value)}>
              <option value="">обычный</option>
              {SKINS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.id}
                </option>
              ))}
            </select>
          </label>
          {cm && (
            <span style={{ opacity: 0.8 }}>
              {cm.dur.toFixed(2)} с{cm.impact != null ? ` · удар ${cm.impact.toFixed(2)} с` : ''}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
