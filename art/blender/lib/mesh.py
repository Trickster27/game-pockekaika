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

    def lathe(self, profile: Sequence[tuple[float, ...]], at: Vec = (0, 0, 0), *, segs=8, scale: Vec = (1, 1),
              slot='cloth1', bone='root', rot: Vec | None = None, glow=False, smooth=True, cap=True,
              bones_by_z: Sequence[tuple[float, str]] | None = None):
        """Тело вращения: profile = [(радиус, z), …] снизу вверх. Юбки, шлемы, мантии, бочки.

        bones_by_z — [(z, кость), …]: вершины ниже следующего порога достаются кости (длинная мантия
        может ехать за бёдрами снизу и за грудью сверху).
        """
        m = Matrix.Translation(at) @ _rot(rot)
        rings = []
        for prof in profile:
            # (радиус, z) или (радиус, z, сжатие по Y, сдвиг по Y)
            rad, z = prof[0], prof[1]
            sy = prof[2] if len(prof) > 2 else 1.0
            dy = prof[3] if len(prof) > 3 else 0.0
            ring = []
            for i in range(segs):
                ang = 2 * math.pi * i / segs + math.pi / segs
                co = Vector((math.cos(ang) * rad * scale[0], math.sin(ang) * rad * scale[1] * sy + dy, z))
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
            # плавная привязка по высоте: на высоте z_i вершина целиком у кости i, между — смешивание
            zs = sorted(bones_by_z)
            for vert in verts:
                lz = (m.inverted() @ vert.co).z
                dv = vert[self.deform]
                dv.clear()
                if lz <= zs[0][0]:
                    dv[self._group(zs[0][1])] = 1.0
                    continue
                if lz >= zs[-1][0]:
                    dv[self._group(zs[-1][1])] = 1.0
                    continue
                for (z0, b0), (z1, b1) in zip(zs, zs[1:]):
                    if z0 <= lz <= z1:
                        w1 = (lz - z0) / max(1e-6, z1 - z0)
                        w1 = w1 * w1 * (3 - 2 * w1)
                        if b0 == b1:
                            dv[self._group(b0)] = 1.0
                        else:
                            if w1 < 1:
                                dv[self._group(b0)] = 1 - w1
                            if w1 > 0:
                                dv[self._group(b1)] = w1
                        break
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

    def tube(self, pts: Sequence[Vec], radii: Sequence[float] | float, *, segs=6, slot='bone', bones=None,
             glow=False, smooth=True, cap=True, flat: float = 1.0, up: Vec = (0, 0, 1)):
        """Труба по ломаной (рога, хвосты, ремни, пряди, корни). bones — одна кость на всё или кость
        для каждой точки (вершины кольца привязываются к своей кости, между точками — плавно)."""
        P = [Vector(p) for p in pts]
        R = [radii] * len(P) if isinstance(radii, (int, float)) else list(radii)
        ref = Vector(up)
        rings = []
        for i, c in enumerate(P):
            t = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized()
            side = t.cross(ref)
            if side.length < 1e-4:
                side = t.cross(Vector((1, 0, 0)))
            side.normalize()
            nrm = side.cross(t).normalized()
            ref = nrm  # перенос рамки вдоль трубы без перекрута
            ring = []
            for k in range(segs):
                a = 2 * math.pi * k / segs
                off = side * math.cos(a) * R[i] * flat + nrm * math.sin(a) * R[i]
                ring.append(self.bm.verts.new(c + off))
            rings.append(ring)
        for r0, r1 in zip(rings, rings[1:]):
            for k in range(segs):
                q = (k + 1) % segs
                self.bm.faces.new((r0[k], r0[q], r1[q], r1[k]))
        if cap:
            if R[0] > 1e-4:
                self.bm.faces.new(list(reversed(rings[0])))
            if R[-1] > 1e-4:
                self.bm.faces.new(rings[-1])
        verts = [v for r in rings for v in r]
        single = bones if isinstance(bones, (str, dict)) or bones is None else None
        self._finish_part(verts, slot, single or 'root', glow, smooth)
        if single is None:
            for i, ring in enumerate(rings):
                for vert in ring:
                    dv = vert[self.deform]
                    dv.clear()
                    dv[self._group(bones[i])] = 1.0
        return verts

    def plate(self, points: Sequence[tuple[float, float]], depth: float, origin: Vec, U: Vec, V: Vec, *,
              slot='metal', bone='root', glow=False, smooth=False, bevel: float = 0.0, blend=None):
        """Плоская деталь в любой ориентации: контур (u, v) в плоскости векторов U, V, толщина вдоль U×V.
        bevel > 0 — фаска: края тоньше середины (клинок с ребром, выпуклый щит)."""
        o, u, v = Vector(origin), Vector(U).normalized(), Vector(V).normalized()
        w = u.cross(v).normalized()
        edge = depth / 2 * (1 - bevel) if bevel > 0 else depth / 2
        front = [self.bm.verts.new(o + u * a + v * b + w * edge) for (a, b) in points]
        back = [self.bm.verts.new(o + u * a + v * b - w * edge) for (a, b) in points]
        n = len(points)
        f_front = self.bm.faces.new(front)
        f_back = self.bm.faces.new(list(reversed(back)))
        for i in range(n):
            j = (i + 1) % n
            self.bm.faces.new((front[j], front[i], back[i], back[j]))
        verts = front + back
        if bevel > 0:
            # выпуклость: центр каждой стороны выдавлен до полной толщины (ребро клинка, выпуклый щит)
            for face, sgn in ((f_front, 1), (f_back, -1)):
                res = bmesh.ops.poke(self.bm, faces=[face])
                for c in res['verts']:
                    c.co += w * sgn * (depth / 2 - edge)
                    verts.append(c)
        return self._finish_part(verts, slot, bone, glow, smooth, blend)

    def sheet(self, rows: Sequence[Sequence[Vec]], thickness: float, *, slot='cloth3', bones: Sequence[str] = (),
              normal_hint: Vec = (0, 1, 0), smooth=True):
        """Ткань (плащ, накидка, юбка): ряды точек сверху вниз, толщина вдоль normal_hint.
        bones — кость для каждого ряда (плащ едет за цепочкой cape_1..n)."""
        nh = Vector(normal_hint).normalized()
        top, bot = [], []
        for row in rows:
            top.append([self.bm.verts.new(Vector(p) + nh * thickness / 2) for p in row])
            bot.append([self.bm.verts.new(Vector(p) - nh * thickness / 2) for p in row])
        R, C = len(rows), len(rows[0])
        for r in range(R - 1):
            for c in range(C - 1):
                self.bm.faces.new((top[r][c], top[r][c + 1], top[r + 1][c + 1], top[r + 1][c]))
                self.bm.faces.new((bot[r][c], bot[r + 1][c], bot[r + 1][c + 1], bot[r][c + 1]))
        for r in range(R - 1):  # боковые кромки
            for c in (0, C - 1):
                q = (top[r][c], top[r + 1][c], bot[r + 1][c], bot[r][c])
                self.bm.faces.new(q if c == 0 else tuple(reversed(q)))
        for c in range(C - 1):  # верхняя и нижняя кромки
            self.bm.faces.new((top[0][c + 1], top[0][c], bot[0][c], bot[0][c + 1]))
            self.bm.faces.new((top[-1][c], top[-1][c + 1], bot[-1][c + 1], bot[-1][c]))
        verts = [v for rr in top + bot for v in rr]
        self._finish_part(verts, slot, bones[0] if bones else 'root', False, smooth)
        if bones:
            for layer in (top, bot):
                for r, row in enumerate(layer):
                    # ряд r: смешивание между соседними костями цепочки по высоте
                    pos = r / max(1, R - 1) * (len(bones) - 1)
                    i0 = int(math.floor(pos))
                    i1 = min(len(bones) - 1, i0 + 1)
                    t = pos - i0
                    for vert in row:
                        dv = vert[self.deform]
                        dv.clear()
                        if i0 == i1 or t < 1e-3:
                            dv[self._group(bones[i0])] = 1.0
                        else:
                            dv[self._group(bones[i0])] = 1 - t
                            dv[self._group(bones[i1])] = t
        return verts

    def fist(self, hm, side: str, *, slot='skin', knuckle_slot=None, glove=False):
        """Сжатый кулак вокруг рукояти: рукоять проходит поперёк ладони (по оси «вперёд»).
        Ладонь, 4 пальца по две фаланги в обхват и большой палец поверх рукояти."""
        o, X, Y, Z = hm.hand_frame(side)
        H = hm.height
        g = hm.j[f'grip_{side}']
        bone = f'hand_{side}'
        k = H / 1.8
        loc = lambda x, y, z: o + X * x * k + Y * y * k + Z * z * k  # noqa: E731
        rot = Matrix((X, Y, Z)).transposed()
        e = rot.to_euler('XYZ')
        deg = tuple(math.degrees(a) for a in e)
        th = 1.12 if glove else 1.0
        # ладонь: от запястья до костяшек, тыльной стороной наружу
        self.box((0.034 * th * k, 0.082 * th * k, 0.064 * k), loc(0.012, 0.002, 0.036), slot=slot, bone=bone, rot=deg,
                 smooth=False)
        gx = (g - o).dot(X) / k
        gz = (g - o).dot(Z) / k
        r = 0.017  # радиус рукояти
        for i in range(4):
            y = 0.030 - i * 0.0205
            ln = 1.0 - abs(i - 1.2) * 0.08
            w = 0.018 * th
            # первая фаланга: от костяшки вниз и внутрь, под рукоять
            a = loc(0.016, y, 0.066)
            b = loc(gx - 0.004, y, gz + r + 0.012 * ln)
            self.limb(a, b, w / 2 * k, w / 2 * k * 0.95, segs=5, slot=knuckle_slot or slot, bone=bone, flat=1.0)
            # вторая фаланга: поднимается по внутренней стороне рукояти
            c = loc(gx - r - 0.010, y, gz + 0.004)
            self.limb(b, c, w / 2 * k * 0.95, w / 2 * k * 0.85, segs=5, slot=slot, bone=bone)
        # большой палец: с передней стороны запястья, ложится поверх рукояти
        t0 = loc(-0.006, -0.030, 0.020)
        t1 = loc(gx - 0.012, -0.040, gz - r - 0.004)
        t2 = loc(gx - 0.006, -0.030, gz - 0.002)
        self.limb(t0, t1, 0.011 * th * k, 0.010 * k, segs=5, slot=slot, bone=bone)
        self.limb(t1, t2, 0.010 * k, 0.009 * k, segs=5, slot=slot, bone=bone)

    def open_hand(self, hm, side: str, *, slot='skin', claw_slot=None, spread=12.0, curl=18.0, claw=0.0):
        """Раскрытая кисть (каст, когти): ладонь + 4 пальца из двух фаланг, большой палец в сторону;
        claw > 0 — когти этой длины (м)."""
        o, X, Y, Z = hm.hand_frame(side)
        H = hm.height
        k = H / 1.8
        bone = f'hand_{side}'
        loc = lambda x, y, z: o + X * x * k + Y * y * k + Z * z * k  # noqa: E731
        rot = Matrix((X, Y, Z)).transposed()
        deg = tuple(math.degrees(a) for a in rot.to_euler('XYZ'))
        self.box((0.030 * k, 0.080 * k, 0.070 * k), loc(0.010, 0.0, 0.040), slot=slot, bone=bone, rot=deg)
        for i in range(4):
            y = 0.030 - i * 0.020
            ang = math.radians((i - 1.5) * spread / 1.5)
            ln = (0.040, 0.044, 0.042, 0.034)[i]
            base = loc(0.008, y, 0.075)
            d1 = (Z * math.cos(ang) + Y * -math.sin(ang)).normalized()
            p1 = base + d1 * ln * k
            cu = math.radians(curl)
            d2 = (d1 * math.cos(cu) - X * math.sin(cu)).normalized()
            p2 = p1 + d2 * ln * 0.8 * k
            self.limb(base, p1, 0.0095 * k, 0.0088 * k, segs=5, slot=slot, bone=bone)
            self.limb(p1, p2, 0.0088 * k, 0.007 * k, segs=5, slot=slot, bone=bone)
            if claw > 0:
                self.limb(p2, p2 + d2 * claw * k, 0.0068 * k, 0.0006, segs=4, slot=claw_slot or 'bone', bone=bone,
                          smooth=False)
        t0 = loc(-0.004, -0.034, 0.018)
        t1 = loc(-0.020, -0.062, 0.050)
        t2 = loc(-0.030, -0.074, 0.078)
        self.limb(t0, t1, 0.011 * k, 0.0095 * k, segs=5, slot=slot, bone=bone)
        self.limb(t1, t2, 0.0095 * k, 0.008 * k, segs=5, slot=slot, bone=bone)
        if claw > 0:
            self.limb(t2, t2 + (t2 - t1).normalized() * claw * 0.8 * k, 0.0068 * k, 0.0006, segs=4,
                      slot=claw_slot or 'bone', bone=bone, smooth=False)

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
