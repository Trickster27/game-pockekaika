"""Сборка всех 3D-моделей Каэлмора.

Запуск (из корня репозитория):
    blender -b -P art/blender/build_all.py -- [параметры]      # установленный Blender
    python art/blender/build_all.py [параметры]                 # Blender как модуль: pip install bpy

Параметры:
    --only a,b      собрать только эти ключи (остальные записи каталога сохраняются)
    --draco         сжать геометрию Draco прямо в Blender (по умолчанию — meshopt на шаге оптимизации)
    --no-optimize   не запускать tools/models/optimize.mjs (meshopt + квантование)
    --save-blend    сохранить исходник .blend в art/source/
    --dev           включить служебные модели (dev: True в MODELS)

Итог: public/assets/models/<ключ>.glb и public/assets/models/catalog.json, отчёт бюджета в консоли.
"""
from __future__ import annotations

import importlib
import json
import os
import pkgutil
import shutil
import subprocess
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
OUT = os.path.join(ROOT, 'public', 'assets', 'models')
SRC = os.path.join(ROOT, 'art', 'source')
CATALOG = os.path.join(OUT, 'catalog.json')
sys.path.insert(0, HERE)

import bpy  # noqa: E402

from lib import budget, export, timing  # noqa: E402


def parse_args(argv: list[str]) -> dict:
    if '--' in argv:
        argv = argv[argv.index('--') + 1:]  # blender -b -P build_all.py -- …
    elif argv and os.path.basename(argv[0]) == 'build_all.py':
        argv = argv[1:]  # python build_all.py …
    else:
        argv = []  # blender без «--»: все аргументы принадлежат самому Blender
    opts = {'only': None, 'draco': False, 'optimize': True, 'save_blend': False, 'dev': False}
    i = 0
    while i < len(argv):
        a = argv[i]
        if a == '--only':
            opts['only'] = set(argv[i + 1].split(','))
            i += 1
        elif a == '--draco':
            opts['draco'] = True
        elif a == '--no-optimize':
            opts['optimize'] = False
        elif a == '--save-blend':
            opts['save_blend'] = True
        elif a == '--dev':
            opts['dev'] = True
        i += 1
    return opts


def discover() -> dict[str, dict]:
    import models
    found: dict[str, dict] = {}
    for m in pkgutil.iter_modules(models.__path__):
        mod = importlib.import_module(f'models.{m.name}')
        for key, spec in getattr(mod, 'MODELS', {}).items():
            if key in found:
                raise ValueError(f'Модель {key} объявлена дважды')
            found[key] = spec
    return found


def main():
    opts = parse_args(sys.argv)
    os.makedirs(OUT, exist_ok=True)
    specs = discover()
    keys = sorted(k for k, s in specs.items()
                  if (opts['only'] is None or k in opts['only']) and (opts['dev'] or opts['only'] or not s.get('dev')))
    catalog = {'version': 1, 'fps': timing.FPS, 'models': {}}
    if os.path.exists(CATALOG):
        with open(CATALOG, encoding='utf-8') as f:
            catalog = json.load(f)
    failed: list[str] = []
    built: list[str] = []
    for key in keys:
        spec = specs[key]
        t0 = time.time()
        export.reset_scene()
        res = spec['build']()
        objs = res['objects']
        tris = budget.count_tris(objs)
        status, msg = budget.check(key, spec['kind'], tris)
        missing = [c for c in timing.REQUIRED if c not in res.get('clips', {})] if spec['kind'] != 'location' else []
        if spec['kind'] == 'boss':
            missing += [c for c in timing.BOSS_EXTRA if c not in res.get('clips', {})]
        if missing:
            status, msg = 'fail', f'{key}: нет клипов {missing}'
        print(f'[{status}] {msg}  ({time.time() - t0:.1f} с)')
        if status == 'fail':
            failed.append(key)
            continue
        path = os.path.join(OUT, f'{key}.glb')
        export.export_glb(path, objs, draco=opts['draco'])
        if opts['save_blend']:
            os.makedirs(SRC, exist_ok=True)
            bpy.ops.wm.save_as_mainfile(filepath=os.path.join(SRC, f'{key}.blend'), compress=True)
        entry = {
            'file': f'{key}.glb',
            'kind': spec['kind'],
            'tris': tris,
            'height': round(res.get('height', 1.8), 3),
            'clips': res.get('clips', {}),
        }
        for k in ('dev', 'style', 'stance'):
            if spec.get(k) is not None:
                entry[k] = spec[k]
        catalog['models'][key] = entry
        built.append(key)

    if built and opts['optimize'] and not opts['draco']:
        node = shutil.which('node')
        script = os.path.join(ROOT, 'tools', 'models', 'optimize.mjs')
        if node:
            subprocess.run([node, script, *[os.path.join(OUT, f'{k}.glb') for k in built]], check=True, cwd=ROOT)
        else:
            print('[warn] node не найден — GLB оставлены без сжатия meshopt')
    for key in built:
        catalog['models'][key]['bytes'] = os.path.getsize(os.path.join(OUT, f'{key}.glb'))
    # записи моделей, которых больше нет в исходниках (или их GLB удалён), из каталога убираются
    catalog['models'] = {k: v for k, v in sorted(catalog['models'].items())
                         if k in specs and os.path.exists(os.path.join(OUT, v['file']))}
    with open(CATALOG, 'w', encoding='utf-8') as f:
        json.dump(catalog, f, ensure_ascii=False, indent=1)
        f.write('\n')
    print(f'Готово: {len(built)} собрано, {len(failed)} с ошибкой. Каталог: {os.path.relpath(CATALOG, ROOT)}')
    if failed:
        sys.exit(1)


if __name__ == '__main__':
    main()
