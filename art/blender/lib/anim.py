"""Анимации: позы в понятных величинах → ключи Blender → отдельные клипы glTF.

Поза — словарь «кость → углы в градусах» в смысловых осях (знаки одинаковые для обеих сторон тела):
  • конечности (upper_arm, forearm, hand, thigh, shin): fwd — вперёд (+) / назад (−),
    out — от тела (+) / к телу (−), twist — поворот вокруг своей оси;
  • позвоночник и голова (hips, spine, chest, neck, head): fwd — наклон вперёд, side — наклон
    к своему левому плечу, turn — поворот к своей левой стороне;
  • clavicle: up — пожать плечом; prop_* (оружие): fwd — наклонить «верх» оружия вперёд;
  • root: fwd/side/turn как у торса + сдвиг; ключи `<кость>@` — смещение в метрах (x, y, z).
Углы задаются в осях мира в позе покоя и пересчитываются в локальные оси кости.
Каждый клип — отдельное действие (Action) на своей NLA-дорожке: экспортёр glTF делает из них
отдельные анимации с теми же именами.
"""
from __future__ import annotations

import math
from typing import Callable

import bpy
from mathutils import Euler, Matrix, Quaternion, Vector

from . import timing

Pose = dict[str, dict[str, float] | tuple[float, float, float]]

LIMBS = ('upper_arm', 'forearm', 'hand', 'thigh', 'shin', 'foot')


def _side(name: str) -> int:
    return 1 if name.endswith('_L') else -1 if name.endswith('_R') else 0


def _world_rotation(name: str, a: dict[str, float]) -> Matrix:
    """Смысловые углы → поворот в осях мира (Z вверх, персонаж смотрит в −Y, его левая сторона +X)."""
    s = _side(name)
    base = name.rsplit('_', 1)[0] if s else name
    pitch = roll = yaw = 0.0
    if base in LIMBS:
        # висящая вниз кость: поворот вокруг +X уводит её кончик назад → «вперёд» = −pitch
        pitch = -a.get('fwd', 0.0)
        roll = -s * a.get('out', 0.0)
        yaw = s * a.get('twist', 0.0)
    elif base == 'clavicle':
        roll = -s * a.get('up', 0.0)
        pitch = -a.get('fwd', 0.0)
    elif base == 'prop':
        pitch = a.get('fwd', 0.0)
        roll = -s * a.get('out', 0.0)
        yaw = s * a.get('twist', 0.0)
    else:
        pitch = a.get('fwd', 0.0)
        roll = a.get('side', 0.0)
        yaw = a.get('turn', 0.0)
        # цепочки (плащ, хвост, волосы, крылья): те же оси, что у торса
    e = Euler((math.radians(pitch), math.radians(roll), math.radians(yaw)), 'XYZ')
    return e.to_matrix()


def apply_pose(arm: bpy.types.Object, pose: Pose):
    """Ставит позу (все неупомянутые кости — в покой)."""
    for pb in arm.pose.bones:
        rest = pb.bone.matrix_local.to_3x3()
        rest_inv = rest.inverted()
        a = pose.get(pb.name)
        if isinstance(a, dict) and a:
            local = rest_inv @ _world_rotation(pb.name, a) @ rest
            pb.rotation_quaternion = local.to_quaternion()
        else:
            pb.rotation_quaternion = Quaternion()
        off = pose.get(pb.name + '@')
        pb.location = (rest_inv @ Vector(off)) if off else Vector()


def merge(*poses: Pose) -> Pose:
    """Наложение поз: углы складываются, смещения тоже."""
    out: dict = {}
    for p in poses:
        for k, v in p.items():
            if k.endswith('@'):
                prev = out.get(k, (0, 0, 0))
                out[k] = tuple(prev[i] + v[i] for i in range(3))
            else:
                d = dict(out.get(k, {}))
                for axis, val in v.items():
                    d[axis] = d.get(axis, 0.0) + val
                out[k] = d
    return out


def scale_offsets(p: Pose, k: float) -> Pose:
    return {name: (tuple(c * k for c in v) if name.endswith('@') else v) for name, v in p.items()}


def make_clip(arm: bpy.types.Object, name: str, keys: list[tuple[float, Pose]]):
    """Клип из ключевых поз [(время с, поза)] → Action на NLA-дорожке с именем клипа."""
    ad = arm.animation_data or arm.animation_data_create()
    act = bpy.data.actions.new(name)
    act.use_fake_user = True
    ad.action = act
    prev: dict[str, Quaternion] = {}
    for t, pose in keys:
        f = 1 + timing.frames(t)
        apply_pose(arm, pose)
        for pb in arm.pose.bones:
            q = pb.rotation_quaternion.copy()
            if pb.name in prev and prev[pb.name].dot(q) < 0:  # без «перекрутов» между ключами
                q.negate()
                pb.rotation_quaternion = q
            prev[pb.name] = q
            pb.keyframe_insert('rotation_quaternion', frame=f, group=pb.name)
            pb.keyframe_insert('location', frame=f, group=pb.name)
    track = ad.nla_tracks.new()
    track.name = name
    track.strips.new(name, 1, act)
    track.mute = False
    ad.action = None
    apply_pose(arm, {})
    return act


# ———————————————————— стандартный набор клипов гуманоида ————————————————————

STANCES = {
    # оружие в правой руке, левая — щит/кулак
    'melee': {
        'upper_arm_R': dict(fwd=18, out=10), 'forearm_R': dict(fwd=55), 'prop_R': dict(fwd=20),
        'upper_arm_L': dict(fwd=22, out=12), 'forearm_L': dict(fwd=70),
    },
    # посох/книга/фонарь: руки ближе к телу, одна чуть поднята
    'caster': {
        'upper_arm_R': dict(fwd=12, out=8), 'forearm_R': dict(fwd=60), 'prop_R': dict(fwd=-10),
        'upper_arm_L': dict(fwd=10, out=14), 'forearm_L': dict(fwd=45),
    },
    # лук в левой руке
    'ranged': {
        'upper_arm_L': dict(fwd=30, out=10), 'forearm_L': dict(fwd=25), 'prop_L': dict(fwd=0),
        'upper_arm_R': dict(fwd=10, out=8), 'forearm_R': dict(fwd=40),
    },
    'unarmed': {
        'upper_arm_R': dict(fwd=10, out=10), 'forearm_R': dict(fwd=45),
        'upper_arm_L': dict(fwd=10, out=10), 'forearm_L': dict(fwd=45),
    },
}

LEGS_READY = {
    'thigh_L': dict(fwd=10, out=4), 'shin_L': dict(fwd=-16), 'foot_L': dict(fwd=6),
    'thigh_R': dict(fwd=4, out=4), 'shin_R': dict(fwd=-12), 'foot_R': dict(fwd=8),
}


def humanoid_clips(arm: bpy.types.Object, height: float, *, style='bob', stance='melee', boss=False,
                   extra: Callable[[str, float], Pose] | None = None) -> dict[str, dict]:
    """Полный набор клипов гуманоида. Возвращает метаданные клипов для catalog.json.

    extra(clip, t) — добавка к позе (вторичное движение плаща, крыльев, хвоста и т.п.).
    """
    h = height / 1.8
    S = merge(LEGS_READY, STANCES[stance], {'hips@': (0, 0, -0.025 * h)})
    if style == 'heavy':
        S = merge(S, {'hips@': (0, 0, -0.02 * h), 'chest': dict(fwd=6), 'thigh_L': dict(out=4),
                      'thigh_R': dict(out=4)})
    if style == 'float':
        S = merge(STANCES[stance], {
            'root@': (0, 0, 0.16 * h), 'thigh_L': dict(fwd=18), 'shin_L': dict(fwd=-28),
            'thigh_R': dict(fwd=8), 'shin_R': dict(fwd=-34), 'foot_L': dict(fwd=-20), 'foot_R': dict(fwd=-25)})
    ranged = stance == 'ranged'

    def X(p: Pose, t: float, clip: str) -> Pose:
        return merge(p, extra(clip, t)) if extra else p

    def off(x=0.0, y=0.0, z=0.0):
        return (x * h, y * h, z * h)

    clips: dict[str, list[tuple[float, Pose]]] = {}

    # idle: дыхание + стиль стойки, цикл
    per = timing.IDLE_PERIOD.get(style, 2.4)
    idle = []
    for i in range(5):
        t = per * i / 4
        ph = math.sin(2 * math.pi * i / 4)
        ph2 = math.cos(2 * math.pi * i / 4)
        p = merge(S, {
            'chest': dict(fwd=1.6 * ph), 'head': dict(fwd=-1.2 * ph, side=1.0 * ph2),
            'upper_arm_L': dict(out=2.0 * ph), 'upper_arm_R': dict(out=2.0 * ph),
            'hips@': off(z=-0.008 * ph),
        })
        if style == 'float':
            p = merge(p, {'root@': off(z=0.035 * ph), 'shin_L': dict(fwd=-6 * ph), 'shin_R': dict(fwd=6 * ph)})
        if style == 'sway':
            p = merge(p, {'hips': dict(side=2.5 * ph2), 'chest': dict(turn=4 * ph2, side=-2 * ph2)})
        if style == 'heavy':
            p = merge(p, {'chest': dict(fwd=2.0 * ph), 'clavicle_L': dict(up=3 * ph), 'clavicle_R': dict(up=3 * ph)})
        idle.append((t, X(p, t, 'idle')))
    clips['idle'] = idle

    # attack: замах → контакт (0.29) → проводка → возврат
    wind = merge(S, {'chest': dict(turn=24, fwd=-8), 'head': dict(turn=-12),
                     'upper_arm_R': dict(fwd=150, out=18), 'forearm_R': dict(fwd=40), 'prop_R': dict(fwd=-45),
                     'hips@': off(z=-0.02)})
    hit = merge(S, {'chest': dict(turn=-20, fwd=18), 'head': dict(turn=10, fwd=-8),
                    'upper_arm_R': dict(fwd=72, out=4), 'forearm_R': dict(fwd=8), 'prop_R': dict(fwd=70),
                    'thigh_L': dict(fwd=26), 'shin_L': dict(fwd=-22), 'thigh_R': dict(fwd=-16),
                    'hips@': off(z=-0.05), 'root@': off(y=-0.06)})
    follow = merge(hit, {'chest': dict(fwd=5, turn=-8), 'upper_arm_R': dict(fwd=-30, out=-12),
                         'prop_R': dict(fwd=15)})
    clips['attack'] = [(0, S), (0.12, wind), (0.29, hit), (0.42, follow), (0.65, S)]

    # attack_ranged: лук (натянуть → выпуск 0.22) или бросок/выстрел рукой
    if ranged:
        draw = merge(S, {'chest': dict(turn=22), 'head': dict(turn=-18),
                         'upper_arm_L': dict(fwd=60, out=4), 'forearm_L': dict(fwd=-20),
                         'upper_arm_R': dict(fwd=75, out=-10), 'forearm_R': dict(fwd=110),
                         'clavicle_R': dict(fwd=-10)})
        rel = merge(draw, {'upper_arm_R': dict(fwd=-15, out=25), 'forearm_R': dict(fwd=-60), 'chest': dict(fwd=-4)})
    else:
        draw = merge(S, {'chest': dict(turn=20, fwd=-6), 'upper_arm_R': dict(fwd=100, out=20),
                         'forearm_R': dict(fwd=60), 'prop_R': dict(fwd=-20)})
        rel = merge(S, {'chest': dict(turn=-16, fwd=10), 'upper_arm_R': dict(fwd=85, out=-6),
                        'forearm_R': dict(fwd=-30), 'prop_R': dict(fwd=40), 'root@': off(y=-0.03)})
    clips['attack_ranged'] = [(0, S), (0.18, draw), (0.22, rel), (0.40, merge(rel, {'chest': dict(fwd=-3)})),
                              (0.70, S)]

    # skill: руки вверх (пик 0.22), удержание, опускание
    up = merge(S, {'upper_arm_L': dict(fwd=130, out=28), 'upper_arm_R': dict(fwd=130, out=28),
                   'forearm_L': dict(fwd=-35), 'forearm_R': dict(fwd=-35), 'prop_R': dict(fwd=-30),
                   'chest': dict(fwd=-10), 'head': dict(fwd=-14), 'hips@': off(z=0.02)})
    clips['skill'] = [(0, S), (0.22, up), (0.40, merge(up, {'chest': dict(fwd=-3)})), (0.56, up), (0.82, S)]

    # ult: сжаться и собрать силу → взрыв (0.42) → удержание → возврат
    gather = merge(S, {'chest': dict(fwd=26), 'head': dict(fwd=12),
                       'upper_arm_L': dict(fwd=40, out=-26), 'upper_arm_R': dict(fwd=40, out=-26),
                       'forearm_L': dict(fwd=95), 'forearm_R': dict(fwd=95),
                       'thigh_L': dict(fwd=20), 'shin_L': dict(fwd=-30), 'thigh_R': dict(fwd=20),
                       'shin_R': dict(fwd=-30), 'hips@': off(z=-0.08)})
    burst = merge(S, {'chest': dict(fwd=-18), 'head': dict(fwd=-16),
                      'upper_arm_L': dict(fwd=110, out=70), 'upper_arm_R': dict(fwd=110, out=70),
                      'forearm_L': dict(fwd=-20), 'forearm_R': dict(fwd=-20), 'prop_R': dict(fwd=-20),
                      'hips@': off(z=0.04), 'root@': off(z=0.05)})
    clips['ult'] = [(0, S), (0.30, gather), (0.36, gather), (0.42, burst), (0.70, burst), (1.0, S)]

    # hit / hit_crit: отшатнуться назад (+Y) и вернуться
    rec = merge(S, {'chest': dict(fwd=-14), 'head': dict(fwd=-18), 'upper_arm_L': dict(out=12),
                    'upper_arm_R': dict(out=12), 'root@': off(y=0.05)})
    clips['hit'] = [(0, S), (0.06, rec), (0.30, S)]
    crit = merge(S, {'chest': dict(fwd=-24, side=6), 'head': dict(fwd=-28), 'upper_arm_L': dict(out=22, fwd=20),
                     'upper_arm_R': dict(out=22, fwd=20), 'thigh_L': dict(fwd=14), 'shin_L': dict(fwd=-20),
                     'hips@': off(z=-0.04), 'root@': off(y=0.10)})
    clips['hit_crit'] = [(0, S), (0.07, crit), (0.20, merge(crit, {'chest': dict(fwd=8)})), (0.42, S)]

    # stunned: голова кружится, руки повисли, цикл
    slack = merge(LEGS_READY, {'chest': dict(fwd=14), 'hips@': off(z=-0.05), 'thigh_L': dict(fwd=8),
                               'thigh_R': dict(fwd=8), 'shin_L': dict(fwd=-12), 'shin_R': dict(fwd=-12),
                               'upper_arm_L': dict(out=6), 'upper_arm_R': dict(out=6), 'prop_R': dict(fwd=40)})
    if style == 'float':
        slack = merge(slack, {'root@': off(z=0.10)})
    stun = []
    for i in range(5):
        a = 2 * math.pi * i / 4
        stun.append((1.2 * i / 4, X(merge(slack, {'head': dict(side=12 * math.cos(a), fwd=8 + 8 * math.sin(a)),
                                                    'chest': dict(side=4 * math.cos(a))}), 1.2 * i / 4, 'stunned')))
    clips['stunned'] = stun

    # death: подогнуться → упасть вперёд и лежать
    buckle = merge(S, {'chest': dict(fwd=30), 'head': dict(fwd=20), 'thigh_L': dict(fwd=55), 'thigh_R': dict(fwd=50),
                       'shin_L': dict(fwd=-95), 'shin_R': dict(fwd=-90), 'upper_arm_L': dict(out=20),
                       'upper_arm_R': dict(out=20, fwd=20), 'hips@': off(z=-0.28)})
    lie = {'root': dict(fwd=84), 'root@': off(y=-0.05, z=0.03), 'chest': dict(fwd=6), 'head': dict(turn=35, fwd=-10),
           'upper_arm_L': dict(fwd=150, out=20), 'upper_arm_R': dict(fwd=100, out=40), 'prop_R': dict(fwd=60),
           'thigh_L': dict(fwd=4), 'thigh_R': dict(fwd=-4), 'foot_L': dict(fwd=-40), 'foot_R': dict(fwd=-40)}
    clips['death'] = [(0, rec), (0.25, buckle), (0.62, merge(lie, {'root': dict(fwd=6)})), (0.85, lie)]

    # revive: из лежачей позы в стойку с подскоком
    clips['revive'] = [(0, lie), (0.30, buckle), (0.55, merge(S, {'hips@': off(z=0.04), 'chest': dict(fwd=-8)})),
                       (0.70, S)]

    # spawn: появиться из присяда
    low = merge(gather, {'hips@': off(z=-0.12), 'chest': dict(fwd=14)})
    clips['spawn'] = [(0, low), (0.45, merge(S, {'hips@': off(z=0.05), 'chest': dict(fwd=-6)})),
                      (0.62, merge(S, {'hips@': off(z=-0.015)})), (0.80, S)]

    # victory: оружие вверх, вторая рука на поясе
    win = merge(S, {'upper_arm_R': dict(fwd=165, out=15), 'forearm_R': dict(fwd=10), 'prop_R': dict(fwd=-60),
                    'upper_arm_L': dict(fwd=-10, out=35), 'forearm_L': dict(fwd=80, out=-30),
                    'chest': dict(fwd=-10, turn=-8), 'head': dict(fwd=-12, turn=8), 'hips@': off(z=0.02)})
    clips['victory'] = [(0, S), (0.30, win), (0.55, merge(win, {'hips@': off(z=0.03), 'chest': dict(fwd=-4)})),
                        (0.9, win), (1.6, merge(win, {'chest': dict(fwd=2)}))]

    if boss:
        roar = merge(S, {'chest': dict(fwd=-25), 'head': dict(fwd=-30), 'upper_arm_L': dict(fwd=30, out=60),
                         'upper_arm_R': dict(fwd=30, out=60), 'forearm_L': dict(fwd=40), 'forearm_R': dict(fwd=40),
                         'hips@': off(z=-0.03)})
        clips['roar'] = [(0, S), (0.25, merge(S, {'chest': dict(fwd=15)})), (0.40, roar),
                         (0.55, merge(roar, {'chest': dict(side=4)})), (0.65, merge(roar, {'chest': dict(side=-4)})),
                         (0.80, S)]

    meta = {}
    for name, keys in clips.items():
        dur, impact, loop = timing.CLIPS[name]
        if name == 'idle':
            dur = per
        keys = [(t, X(p, t, name)) if name not in ('idle', 'stunned') else (t, p) for t, p in keys]
        make_clip(arm, name, keys)
        meta[name] = {'dur': round(dur, 3), 'impact': impact, 'loop': loop}
    return meta
