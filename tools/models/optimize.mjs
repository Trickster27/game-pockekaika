// Оптимизация GLB после Blender: дубли → чистка → ресемплинг анимаций → квантование + сжатие meshopt.
// Запускается из art/blender/build_all.py; вручную: node tools/models/optimize.mjs public/assets/models/*.glb
import { stat } from 'node:fs/promises';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, meshopt, prune, resample } from '@gltf-transform/functions';

/**
 * Убирает каналы анимации, которые весь клип стоят в позе покоя (Blender пишет каналы всех костей,
 * включая масштаб): в three.js кость без канала и так остаётся в покое. Экономит в основном JSON GLB.
 */
function dropRestChannels(eps = 1e-4) {
  return (doc) => {
    let removed = 0;
    for (const anim of doc.getRoot().listAnimations()) {
      for (const ch of anim.listChannels()) {
        const node = ch.getTargetNode();
        const path = ch.getTargetPath();
        const out = ch.getSampler()?.getOutput();
        if (!node || !out) continue;
        const rest =
          path === 'rotation'
            ? node.getRotation()
            : path === 'translation'
              ? node.getTranslation()
              : node.getScale();
        const n = out.getElementSize();
        const arr = out.getArray();
        let same = true;
        for (let i = 0; i < out.getCount() && same; i++)
          for (let k = 0; k < n; k++) {
            const v = arr[i * n + k];
            // кватернион q и −q — один поворот
            const r = path === 'rotation' && arr[i * n + 3] * rest[3] < 0 ? -rest[k] : rest[k];
            if (Math.abs(v - r) > eps) same = false;
          }
        if (same) {
          const sampler = ch.getSampler();
          ch.dispose();
          if (sampler && !anim.listChannels().some((c) => c.getSampler() === sampler)) sampler.dispose();
          removed++;
        }
      }
    }
    if (removed) console.log(`  удалено каналов в покое: ${removed}`);
  };
}
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';

await MeshoptDecoder.ready;
await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'meshopt.decoder': MeshoptDecoder,
  'meshopt.encoder': MeshoptEncoder,
});

for (const file of process.argv.slice(2)) {
  const before = (await stat(file)).size;
  const doc = await io.read(file);
  await doc.transform(
    resample(),
    dropRestChannels(),
    dedup(),
    prune(),
    meshopt({ encoder: MeshoptEncoder, level: 'high' }),
  );
  await io.write(file, doc);
  const after = (await stat(file)).size;
  console.log(`  ${file.split('/').pop()}: ${(before / 1024).toFixed(1)} → ${(after / 1024).toFixed(1)} КБ`);
}
