"""Бюджет треугольников по типам моделей (docs/3d-migration/01-standards.md)."""
from __future__ import annotations

import bpy

#: Предел треугольников в GLB по типу модели. Контур (inverted hull) в игре удваивает
#: число треугольников персонажа — это учтено в бюджете кадра (≤150k), а не здесь.
LIMITS = {'hero': 8000, 'boss': 15000, 'enemy': 5000, 'prop': 1000, 'location': 40000}
#: Целевые значения (к ним стремимся; превышение цели — предупреждение, превышение предела — ошибка).
TARGETS = {'hero': 5000, 'boss': 10000, 'enemy': 3500, 'prop': 600, 'location': 25000}


def count_tris(objects) -> int:
    dg = bpy.context.evaluated_depsgraph_get()
    n = 0
    for o in objects:
        if o.type != 'MESH':
            continue
        ev = o.evaluated_get(dg)
        me = ev.to_mesh()
        me.calc_loop_triangles()
        n += len(me.loop_triangles)
        ev.to_mesh_clear()
    return n


def check(key: str, kind: str, tris: int) -> tuple[str, str]:
    """('ok'|'warn'|'fail', сообщение)."""
    lim, tgt = LIMITS[kind], TARGETS[kind]
    if tris > lim:
        return 'fail', f'{key}: {tris} треугольников > предела {lim} для «{kind}»'
    if tris > tgt:
        return 'warn', f'{key}: {tris} треугольников > цели {tgt} для «{kind}» (предел {lim})'
    return 'ok', f'{key}: {tris} треугольников'
