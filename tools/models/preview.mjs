// Лист кадров модели: клипы в заданные моменты, с разных ракурсов — для проверки поз и галереи.
//   node tools/models/preview.mjs knight "idle:0.5,attack:0.12,attack:0.29" out.png [--views front,q,side] [--cell 240x320]
// Рендер — three.js в Chromium (Playwright), стиль «витраж»: toon-свет в 3 ступени + контур (inverted hull).
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

// Playwright стоит глобально (в контейнере) или в проекте — берём через require.
const { chromium } = createRequire(import.meta.url)('playwright');
const ROOT = resolve(new URL('../..', import.meta.url).pathname);
const [model, posesArg, outFile, ...rest] = process.argv.slice(2);
if (!model || !posesArg || !outFile) {
  console.error('node tools/models/preview.mjs <ключ> "клип:время,…" <out.png> [--views front,q,side,back] [--cell WxH]');
  process.exit(1);
}
const opt = (name, def) => {
  const i = rest.indexOf(name);
  return i >= 0 ? rest[i + 1] : def;
};
const views = opt('--views', 'q').split(',');
const [cw, ch] = opt('--cell', '220x300').split('x').map(Number);
const look = Number(opt('--look', '0.88')), dist = Number(opt('--dist', '5.6'));
const poses = posesArg.split(',').map((p) => {
  const [clip, t, label] = p.split(':');
  return { clip, t: Number(t ?? 0), label: label ?? `${clip} ${t ?? 0}` };
});

const html = `<!doctype html><html><head><meta charset="utf-8"></head>
<body style="margin:0;background:#15122a;font:13px sans-serif;color:#d8ccf0">
<div id="lab" style="position:absolute;inset:0;display:grid;grid-template-columns:repeat(${poses.length},${cw}px)"></div>
<script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}}</script>
<script type="module">
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
const poses = ${JSON.stringify(poses)}, views = ${JSON.stringify(views)}, CW = ${cw}, CH = ${ch};
const W = CW * poses.length, H = CH * views.length;
const r = new THREE.WebGLRenderer({ antialias: true }); r.setPixelRatio(1); r.setSize(W, H);
r.setClearColor(0x15122a); r.autoClear = false; r.clear(); r.setScissorTest(true);
document.body.prepend(r.domElement);
const g = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('/public/assets/models/${model}.glb');
const grad = new THREE.DataTexture(new Uint8Array([90, 90, 90, 255, 175, 175, 175, 255, 255, 255, 255, 255]), 3, 1);
grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;
function stylize(root) {
  const hulls = [];
  root.traverse((o) => {
    if (!o.isMesh) return;
    const m = o.material; const map = m.map; if (map) { map.magFilter = map.minFilter = THREE.NearestFilter; map.generateMipmaps = false; }
    o.material = m.name === 'glow' ? new THREE.MeshBasicMaterial({ map, color: 0xffffff })
      : new THREE.MeshToonMaterial({ map, gradientMap: grad });
    // контур: копия меша с выдавленными по сглаженной нормали гранями, видна только изнанка
    const geo = o.geometry.clone();
    const pos = geo.attributes.position, nor = geo.attributes.normal, key = (i) => [pos.getX(i), pos.getY(i), pos.getZ(i)].map((v) => v.toFixed(4)).join();
    const acc = new Map();
    for (let i = 0; i < pos.count; i++) { const k = key(i); const a = acc.get(k) || [0, 0, 0]; a[0] += nor.getX(i); a[1] += nor.getY(i); a[2] += nor.getZ(i); acc.set(k, a); }
    const sm = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) { const a = acc.get(key(i)); const l = Math.hypot(...a) || 1; sm.set([a[0] / l, a[1] / l, a[2] / l], i * 3); }
    geo.setAttribute('normal', new THREE.BufferAttribute(sm, 3));
    const om = new THREE.MeshBasicMaterial({ color: 0x0d0912, side: THREE.BackSide });
    om.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\\n transformed += normalize(objectNormal) * 0.011;'); };
    const hull = new THREE.SkinnedMesh(geo, om); hull.bind(o.skeleton, o.bindMatrix); hull.frustumCulled = false;
    hulls.push([o, hull]);
  });
  for (const [o, h] of hulls) o.parent.add(h);
}
const camFor = (v) => {
  const c = new THREE.PerspectiveCamera(26, CW / CH, 0.1, 50);
  const d = ${dist}, a = { front: 0, q: -0.55, side: -Math.PI / 2, back: Math.PI, qb: 2.4, ql: 0.6 }[v] ?? 0;
  c.position.set(Math.sin(a) * d, ${look} + 0.47 * d / 5.6, Math.cos(a) * d); c.lookAt(0, ${look}, 0); return c;
};
poses.forEach((p, i) => {
  const el = document.createElement('div'); el.textContent = p.label; el.style.cssText = 'padding:4px;text-align:center'; document.getElementById('lab').append(el);
  views.forEach((v, j) => {
    const sc = new THREE.Scene();
    sc.add(new THREE.HemisphereLight(0xc8c0ff, 0x2a2040, 1.1));
    const d = new THREE.DirectionalLight(0xfff4e0, 2.4); d.position.set(-2.5, 4, 3); sc.add(d);
    const gr = new THREE.Mesh(new THREE.CircleGeometry(0.75, 40), new THREE.MeshBasicMaterial({ color: 0x221c3c })); gr.rotation.x = -Math.PI / 2; sc.add(gr);
    const o = SkeletonUtils.clone(g.scene); stylize(o); sc.add(o);
    const clip = g.animations.find((a) => a.name === p.clip);
    if (clip) { const m = new THREE.AnimationMixer(o); const act = m.clipAction(clip); act.play(); m.setTime(Math.min(p.t, clip.duration - 1e-3)); }
    const x = i * CW, y = H - (j + 1) * CH; r.setViewport(x, y, CW, CH); r.setScissor(x, y, CW, CH); r.render(sc, camFor(v));
  });
});
document.title = 'done';
</script></body></html>`;

const b = await chromium.launch();
const page = await b.newPage({ viewport: { width: cw * poses.length, height: ch * views.length } });
page.on('pageerror', (e) => console.error('ошибка страницы:', e.message));
await page.route('http://preview.local/**', async (r) => {
  const u = new URL(r.request().url());
  if (u.pathname === '/') return r.fulfill({ body: html, contentType: 'text/html' });
  try {
    const body = readFileSync(join(ROOT, decodeURIComponent(u.pathname)));
    await r.fulfill({ body, contentType: u.pathname.endsWith('.js') ? 'text/javascript' : 'application/octet-stream' });
  } catch {
    await r.fulfill({ status: 404 });
  }
});
await page.goto('http://preview.local/');
await page.waitForFunction(() => document.title === 'done', null, { timeout: 60000 });
await page.screenshot({ path: outFile });
await b.close();
console.log(`лист: ${outFile}`);
