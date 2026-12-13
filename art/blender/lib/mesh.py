"""Сборка low-poly модели из примитивов в один меш.

Каждый примитив сразу получает:
  • слот палитры (UV в центр клетки) — см. palette.py;
  • материал: 0 — toon (обычный), 1 — glow (свечение стихии);
  • вес кости (жёсткая привязка к одной кости или плавный переход между двумя).

Итог — один объект-меш (один draw call на персонажа + контур), готовый к привязке к скелету.
"""
from __future__ import annotations

import math
from typing import Iterable, Sequence

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector

from . import palette as pal

Vec = Sequence[float]


def _rot(rot: Vec | None) -> Matrix:
    if not rot:
        return Matrix.Identity(4)
    return Euler([math.radians(a) for a in rot], 'XYZ').to_matrix().to_4x4()


def _aim(direction: Vector) -> Matrix:
    """Поворот, переводящий ось +Z в направление direction."""
    d = direction.normalized()
    return d.to_track_quat('Z', 'Y').to_matrix().to_4x4()


class Builder:
    """Копит примитивы в одном bmesh. Координаты — метры, Z вверх, персонаж смотрит в −Y."""

    def __init__(self, name: str):
        self.name = name
        self.bm = bmesh.new()
        self.uv = self.bm.loops.layers.uv.new('UVMap')
        self.deform = self.bm.verts.layers.deform.verify()
        self.groups: list[str] = []

    # ——— служебное ———

    def _group(self, bone: str) -> int:
        if bone not in self.groups:
            self.groups.append(bone)
        return self.groups.index(bone)

    def _finish_part(self, verts: Iterable, slot: str, bone, glow: bool, smooth: bool, blend=None):
        verts = list(verts)
        faces = {f for v in verts for f in v.link_faces}
        u, v = pal.slot_uv(slot)
        for f in faces:
            f.material_index = 1 if glow else 0
            f.smooth = smooth
            for loop in f.loops:
                loop[self.uv].uv = (u, v)
        for vert in verts:
            dv = vert[self.deform]
            dv.clear()
            if blend:
                (b0, b1, p0, p1) = blend
                a, b = Vector(p0), Vector(p1)
                ab = b - a
                t = max(0.0, min(1.0, (vert.co - a).dot(ab) / max(1e-9, ab.length_squared)))
                # плавный переход только в середине отрезка — суставы гнутся мягко
                w1 = max(0.0, min(1.0, (t - 0.35) / 0.3))
                if w1 < 1:
                    dv[self._group(b0)] = 1 - w1
                if w1 > 0:
                    dv[self._group(b1)] = w1
            elif isinstance(bone, dict):
                for name, w in bone.items():
                    dv[self._group(name)] = w
            else:
                dv[self._group(bone)] = 1.0
        return verts

    # ——— примитивы ———

    def box(self, size: Vec, at: Vec = (0, 0, 0), *, slot='cloth1', bone='root', rot: Vec | None = None,
            taper: float = 1.0, glow=False, smooth=False):
        """Параллелепипед size=(x, y, z); taper < 1 сужает верх (по Z)."""
        m = Matrix.Translation(at) @ _rot(rot) @ Matrix.Diagonal((*size, 1)).to_4x4()
        r = bmesh.ops.create_cube(self.bm, size=1.0, matrix=m)
        verts = r['verts']
        if taper != 1.0:
            c = Matrix.Translation(at) @ _rot(rot)
            ci = c.inverted()
            for vert in verts:
                local = ci @ vert.co
                if local.z > 0:
                    local.x *= taper
                    local.y *= taper
                    vert.co = c @ local
        return self._finish_part(verts, slot, bone, glow, smooth)

    def sphere(self, r: float, at: Vec = (0, 0, 0), *, scale: Vec = (1, 1, 1), segs=8, rings=6, slot='skin',
               bone='root', rot: Vec | None = None, glow=False, smooth=True):
        m = Matrix.Translation(at) @ _rot(rot) @ Matrix.Diagonal((*(s * r for s in scale), 1)).to_4x4()
        res = bmesh.ops.create_uvsphere(self.bm, u_segments=segs, v_segments=rings, radius=1.0, matrix=m)
        return self._finish_part(res['verts'], slot, bone, glow, smooth)

    def limb(self, p0: Vec, p1: Vec, r0: float, r1: float, *, segs=6, slot='skin', bone='root', blend=None,
             cap=True, glow=False, smooth=True, flat: float = 1.0):
        """Усечённый конус от p0 к p1 (руки, ноги, рога, древки). flat < 1 сплющивает сечение по X."""
        a, b = Vector(p0), Vector(p1)
        d = b - a
        m = Matrix.Translation((a + b) / 2) @ _aim(d) @ Matrix.Diagonal((flat, 1, 1, 1))
        res = bmesh.ops.create_cone(self.bm, cap_ends=cap, cap_tris=False, segments=segs, radius1=r0,
                                    radius2=r1, depth=d.length, matrix=m)
        return self._finish_part(res['verts'], slot, bone, glow, smooth, blend)

    def lathe(self, profile: Sequence[tuple[float, float]], at: Vec = (0, 0, 0), *, segs=8, scale: Vec = (1, 1),
              slot='cloth1', bone='root', rot: Vec | None = None, glow=False, smooth=True, cap=True,
              bones_by_z: Sequence[tuple[float, str]] | None = None):
        """Тело вращения: profile = [(радиус, z), …] снизу вверх. Юбки, шлемы, мантии, бочки.

        bones_by_z — [(z, кость), …]: вершины ниже следующего порога достаются кости (длинная мантия
        может ехать за бёдрами снизу и за грудью сверху).
        """
        m = Matrix.Translation(at) @ _rot(rot)
        rings = []
        for (rad, z) in profile:
            ring = []
            for i in range(segs):
                ang = 2 * math.pi * i / segs
                co = Vector((math.cos(ang) * rad * scale[0], math.sin(ang) * rad * scale[1], z))
                ring.append(self.bm.verts.new(m @ co))
            rings.append(ring)
        for r0, r1 in zip(rings, rings[1:]):
            for i in range(segs):
                j = (i + 1) % segs
                self.bm.faces.new((r0[i], r0[j], r1[j], r1[i]))
        if cap:
            if profile[0][0] > 1e-4:
                self.bm.faces.new(list(reversed(rings[0])))
            if profile[-1][0] > 1e-4:
                self.bm.faces.new(rings[-1])
        verts = [v for r in rings for v in r]
        self._finish_part(verts, slot, bone, glow, smooth)
        if bones_by_z:
            for vert in verts:
                local_z = (m.inverted() @ vert.co).z
                name = bones_by_z[0][1]
                for z, b in bones_by_z:
                    if local_z >= z:
                        name = b
                dv = vert[self.deform]
                dv.clear()
                dv[self._group(name)] = 1.0
        return verts

    def prism(self, points: Sequence[tuple[float, float]], depth: float, at: Vec = (0, 0, 0), *, slot='metal',
              bone='root', rot: Vec | None = None, glow=False, smooth=False, bevel_scale: float = 1.0):
        """Плоская фигура из контура (x, z) с толщиной depth по Y: клинки, щиты, крылья, перья.

        bevel_scale < 1 делает заднюю грань меньше передней — получается «гранёный» клинок.
        """
        m = Matrix.Translation(at) @ _rot(rot)
        front = [self.bm.verts.new(m @ Vector((x, -depth / 2, z))) for x, z in points]
        back = [self.bm.verts.new(m @ Vector((x * bevel_scale, depth / 2, z * bevel_scale)))
                for x, z in points]
        n = len(points)
        self.bm.faces.new(front)
        self.bm.faces.new(list(reversed(back)))
        for i in range(n):
            j = (i + 1) % n
            self.bm.faces.new((front[j], front[i], back[i], back[j]))
        verts = front + back
        return self._finish_part(verts, slot, bone, glow, smooth)

    # ——— итог ———

    def tris(self) -> int:
        return sum(len(f.verts) - 2 for f in self.bm.faces)

    def build(self, materials: Sequence[bpy.types.Material]) -> bpy.types.Object:
        bmesh.ops.recalc_face_normals(self.bm, faces=self.bm.faces[:])
        me = bpy.data.meshes.new(self.name)
        self.bm.to_mesh(me)
        self.bm.free()
        for m in materials:
            me.materials.append(m)
        obj = bpy.data.objects.new(self.name, me)
        bpy.context.scene.collection.objects.link(obj)
        for g in self.groups:
            obj.vertex_groups.new(name=g)
        return obj


def mirror_x(p: Vec) -> tuple[float, float, float]:
    """Отражение точки на другую сторону тела (левая сторона персонажа — +X)."""
    return (-p[0], p[1], p[2])
