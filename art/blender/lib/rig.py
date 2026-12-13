"""Скелеты с едиными именами костей.

Имена без точек и двоеточий: three.js (PropertyBinding) вырезает «.» из имён узлов, поэтому
`upper_arm.L` в игре превратился бы в `upper_armL`. Сторона — суффикс `_L`/`_R`;
левая сторона персонажа — +X (персонаж смотрит в −Y, как в виде «спереди» в Blender).

Гуманоид (HUMANOID): root → hips → spine → chest → neck → head; clavicle/upper_arm/forearm/hand;
thigh/shin/foot; prop_R/prop_L — оружие и вторая рука (щит, книга, фонарь), дочерние к кистям.
Дополнительные цепочки (по необходимости): cape_1..n, hair_1..n, tail_1..n, wing_L_1..n, wing_R_1..n,
fx_1..n (парящие предметы, нимб) — функция add_chain.
"""
from __future__ import annotations

from dataclasses import dataclass, field
from typing import Sequence

import bpy
from mathutils import Vector

Vec = Sequence[float]

HUMANOID_BONES = [
    'root', 'hips', 'spine', 'chest', 'neck', 'head',
    'clavicle_L', 'upper_arm_L', 'forearm_L', 'hand_L', 'prop_L',
    'clavicle_R', 'upper_arm_R', 'forearm_R', 'hand_R', 'prop_R',
    'thigh_L', 'shin_L', 'foot_L',
    'thigh_R', 'shin_R', 'foot_R',
]

#: Пропорции тел. Все величины — доли роста.
BUILDS = {
    #            плечи  бёдра  длина ног  голова  толщина
    'normal': dict(sh=0.13, hip=0.06, leg=1.00, head=1.00, girth=1.00),
    'slim': dict(sh=0.115, hip=0.055, leg=1.04, head=0.98, girth=0.88),
    'heavy': dict(sh=0.165, hip=0.075, leg=0.94, head=0.95, girth=1.30),
    'dwarf': dict(sh=0.20, hip=0.095, leg=0.58, head=1.2, girth=1.6),  # коренастый: плечи как дверь
    'small': dict(sh=0.12, hip=0.06, leg=0.80, head=1.30, girth=1.00),  # бесёнок, гоблин, ребёнок
}


@dataclass
class Humanoid:
    """Точки суставов гуманоида (метры) — их же используют генераторы тела, чтобы части совпадали со скелетом."""
    height: float = 1.8
    build: str = 'normal'
    j: dict[str, Vector] = field(default_factory=dict)

    def __post_init__(self):
        b = BUILDS[self.build]
        H = self.height
        leg = 0.47 * b['leg']  # высота таза над землёй (доля роста до коррекции)
        # Нормируем: ноги + торс + голова = рост.
        torso = 0.36
        headh = 0.15 * b['head']
        total = leg + torso + headh
        s = H / total
        hz = leg * s  # таз
        cz = hz + torso * s  # основание шеи
        sh, hip = b['sh'] * H, b['hip'] * H
        P = lambda x, y, z: Vector((x, y, z))
        j = self.j
        j['root'] = P(0, 0, 0)
        j['hips'] = P(0, 0, hz)
        j['spine'] = P(0, 0, hz + 0.08 * s)
        j['chest'] = P(0, 0, hz + 0.20 * s)
        j['neck'] = P(0, 0, cz)
        j['head'] = P(0, 0, cz + 0.035 * s)
        j['head_top'] = P(0, 0, H)
        arm = 0.17 * s
        fore = 0.15 * s
        shoulder_z = cz - 0.02 * s
        for side, sx in (('L', 1), ('R', -1)):
            j[f'clavicle_{side}'] = P(sx * 0.03 * H, 0, shoulder_z)
            j[f'shoulder_{side}'] = P(sx * sh, 0, shoulder_z)
            j[f'elbow_{side}'] = P(sx * (sh + 0.03 * H), 0.01 * H, shoulder_z - arm)
            j[f'wrist_{side}'] = P(sx * (sh + 0.045 * H), -0.015 * H, shoulder_z - arm - fore)
            j[f'hand_end_{side}'] = P(sx * (sh + 0.05 * H), -0.02 * H, shoulder_z - arm - fore - 0.06 * H)
            j[f'hip_{side}'] = P(sx * hip, 0, hz - 0.02 * s)
            j[f'knee_{side}'] = P(sx * hip * 1.05, -0.01 * H, (hz - 0.02 * s) * 0.52)
            j[f'ankle_{side}'] = P(sx * hip * 1.05, 0.005 * H, 0.045 * s)
            j[f'toe_{side}'] = P(sx * hip * 1.05, -0.06 * s, 0.0)
        self.girth = b['girth']
        self.s = s
        for side in ('L', 'R'):
            o, x, y, z = self.hand_frame(side)
            # Точка хвата: рукоять проходит поперёк кулака (вдоль оси «вперёд»), между ладонью и пальцами.
            j[f'grip_{side}'] = o + x * (-0.010 * H) + z * (0.040 * H)

    def hand_frame(self, side: str):
        """Оси кисти в покое: начало — запястье; z — вдоль кисти к костяшкам, x — тыльная сторона
        (от тела), y — вперёд (к большому пальцу). Все векторы — мир."""
        j = self.j
        sx = 1 if side == 'L' else -1
        o = j[f'wrist_{side}']
        z = (j[f'hand_end_{side}'] - o).normalized()
        x = Vector((sx, 0, 0))
        x = (x - z * x.dot(z)).normalized()
        y = z.cross(x) if side == 'L' else x.cross(z)
        if y.y > 0:
            y = -y
        return o, x, y.normalized(), z

    def bones(self) -> list[tuple[str, Vector, Vector, str | None]]:
        j = self.j
        fwd = Vector((0, -0.06 * self.height, 0))
        out = [
            ('root', j['root'], j['root'] + Vector((0, 0.15 * self.s, 0)), None),
            ('hips', j['hips'], j['spine'], 'root'),
            ('spine', j['spine'], j['chest'], 'hips'),
            ('chest', j['chest'], j['neck'], 'spine'),
            ('neck', j['neck'], j['head'], 'chest'),
            ('head', j['head'], j['head_top'], 'neck'),
        ]
        for s in ('L', 'R'):
            out += [
                (f'clavicle_{s}', j[f'clavicle_{s}'], j[f'shoulder_{s}'], 'chest'),
                (f'upper_arm_{s}', j[f'shoulder_{s}'], j[f'elbow_{s}'], f'clavicle_{s}'),
                (f'forearm_{s}', j[f'elbow_{s}'], j[f'wrist_{s}'], f'upper_arm_{s}'),
                (f'hand_{s}', j[f'wrist_{s}'], j[f'hand_end_{s}'], f'forearm_{s}'),
                # оружие: кость от центра кулака вдоль рукояти — поперёк ладони, вперёд
                (f'prop_{s}', j[f'grip_{s}'], j[f'grip_{s}'] + fwd, f'hand_{s}'),
                (f'thigh_{s}', j[f'hip_{s}'], j[f'knee_{s}'], 'hips'),
                (f'shin_{s}', j[f'knee_{s}'], j[f'ankle_{s}'], f'thigh_{s}'),
                (f'foot_{s}', j[f'ankle_{s}'], j[f'toe_{s}'], f'shin_{s}'),
            ]
        return out


def make_armature(name: str, bones: list[tuple[str, Vec, Vec, str | None]]) -> bpy.types.Object:
    arm = bpy.data.armatures.new(name)
    obj = bpy.data.objects.new(name, arm)
    bpy.context.scene.collection.objects.link(obj)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.mode_set(mode='EDIT')
    eb = arm.edit_bones
    for bname, head, tail, parent in bones:
        b = eb.new(bname)
        b.head = Vector(head)
        b.tail = Vector(tail)
        b.roll = 0.0
        if parent:
            b.parent = eb[parent]
            b.use_connect = False
    bpy.ops.object.mode_set(mode='OBJECT')
    for pb in obj.pose.bones:
        pb.rotation_mode = 'QUATERNION'
    return obj


def add_chain(bones: list, prefix: str, parent: str, points: Sequence[Vec]):
    """Цепочка костей по точкам: cape_1, cape_2, … (плащи, хвосты, волосы, крылья)."""
    prev = parent
    for i, (a, b) in enumerate(zip(points, points[1:]), start=1):
        name = f'{prefix}_{i}'
        bones.append((name, Vector(a), Vector(b), prev))
        prev = name
    return bones


def bind(mesh: bpy.types.Object, armature: bpy.types.Object):
    """Привязка меша к скелету по готовым группам вершин (имена = кости)."""
    mesh.parent = armature
    mod = mesh.modifiers.new('Armature', 'ARMATURE')
    mod.object = armature
    names = {b.name for b in armature.data.bones}
    missing = [g.name for g in mesh.vertex_groups if g.name not in names]
    if missing:
        raise ValueError(f'{mesh.name}: группы без костей {missing}')
