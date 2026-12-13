"""Анимация v2: ключевые позы → поза на каждый кадр (кинематика, IK, пружины) → запечённые ключи.

Почему не ключи Blender + IK-ограничения: здесь всё детерминировано и считается в Python, без
контекста редактора, и одинаково работает в `blender -b` и в модуле bpy.

Поза — словарь:
  • `'chest': {'fwd': 10, 'side': 0, 'turn': 5}` — смысловые углы (конечности fwd/out/twist,
    торс fwd/side/turn, ключица up/fwd, оружие prop_* fwd/out/twist);
  • `'hips@': (x, y, z)` — смещение кости в метрах (оси мира: x — к левому боку персонажа, y — назад, z — вверх);
  • `'foot_L@': (x, y, z)` — куда поставить голеностоп относительно его места в покое (ноги решаются IK:
    стопы стоят, пока их не переставят; колени смотрят вперёд); `'foot_L': {'fwd': 20}` — носок вниз (+);
  • `'knee_L': {'out': 10}` — развернуть колено наружу (полюс IK).
Клип — ключи [(время, поза, изинг)], изинг сегмента, приходящего в ключ:
  'smooth' (кубический сплайн, по умолчанию), 'hold' (сплайн, но в ключе остановка), 'in' (разгон — удар),
  'out' (торможение), 'inout', 'linear', 'step'.
"""
from __future__ import annotations

import math
from dataclasses import dataclass, field

import bpy
from mathutils import Euler, Matrix, Quaternion, Vector

from . import timing

LIMBS = ('upper_arm', 'forearm', 'hand', 'thigh', 'shin', 'foot')


def _side(name: str) -> int:
    return 1 if name.endswith('_L') else -1 if name.endswith('_R') else 0


def _base(name: str) -> str:
    return name.rsplit('_', 1)[0] if _side(name) else name


def world_rot(name: str, a: dict[str, float]) -> Matrix:
    """Смысловые углы кости → поворот 3×3 в осях мира (поза покоя)."""
    s = _side(name)
    base = _base(name)
    if base in LIMBS and base != 'foot':
        pitch, roll, yaw = -a.get('fwd', 0.0), -s * a.get('out', 0.0), s * a.get('twist', 0.0)
    elif base == 'foot':
        pitch, roll, yaw = a.get('fwd', 0.0), -s * a.get('out', 0.0), s * a.get('twist', 0.0)
    elif base == 'clavicle':
        pitch, roll, yaw = -a.get('fwd', 0.0), -s * a.get('up', 0.0), 0.0
    elif base == 'prop':
        pitch, roll, yaw = a.get('fwd', 0.0), -s * a.get('out', 0.0), s * a.get('twist', 0.0)
    else:  # позвоночник, голова, цепочки
        pitch, roll, yaw = a.get('fwd', 0.0), a.get('side', 0.0), a.get('turn', 0.0)
    # порядок: сначала поворот вокруг своей оси (yaw), потом наклоны
    return (Euler((math.radians(pitch), math.radians(roll), 0), 'XYZ').to_matrix()
            @ Euler((0, 0, math.radians(yaw)), 'XYZ').to_matrix())


# ———————————————————— интерполяция поз ————————————————————

def flatten(p: dict) -> dict[tuple[str, str], float]:
    out = {}
    for k, v in p.items():
        if isinstance(v, dict):
            for ax, val in v.items():
                out[(k, ax)] = float(val)
        elif isinstance(v, (tuple, list)) and len(v) == 3 and not isinstance(v[0], str):
            for ax, val in zip('xyz', v):
                out[(k, ax)] = float(val)
    return out


def unflatten(f: dict[tuple[str, str], float]) -> dict:
    out: dict = {}
    for (k, ax), val in f.items():
        if k.endswith('@'):
            cur = list(out.get(k, (0.0, 0.0, 0.0)))
            cur['xyz'.index(ax)] = val
            out[k] = tuple(cur)
        else:
            out.setdefault(k, {})[ax] = val
    return out


def merge(*poses: dict) -> dict:
    """Наложение поз: углы и смещения складываются."""
    f: dict = {}
    for p in poses:
        for k, v in flatten(p).items():
            f[k] = f.get(k, 0.0) + v
    return unflatten(f)


def over(base: dict, d: dict) -> dict:
    """Поза поверх базовой: векторы ('…@') заменяются, с префиксом '+' — сдвигаются;
    углы складываются, с префиксом '=' — заменяются."""
    out = {k: (dict(v) if isinstance(v, dict) else v) for k, v in base.items()}
    for key, v in d.items():
        if key.startswith('+'):
            k = key[1:]
            cur = out.get(k, (0.0, 0.0, 0.0))
            out[k] = tuple(cur[i] + v[i] for i in range(3))
        elif key.startswith('='):
            out[key[1:]] = dict(v)
        elif key.endswith('@'):
            out[key] = tuple(v)
        else:
            cur = out.get(key, {})
            out[key] = {ax: cur.get(ax, 0.0) + v.get(ax, 0.0) for ax in set(cur) | set(v)}
    return out


def mul(p: dict, k: float) -> dict:
    return unflatten({key: v * k for key, v in flatten(p).items()})


def lerp(a: dict, b: dict, t: float) -> dict:
    fa, fb = flatten(a), flatten(b)
    keys = set(fa) | set(fb)
    return unflatten({k: fa.get(k, 0.0) + (fb.get(k, 0.0) - fa.get(k, 0.0)) * t for k in keys})


def _ease(kind: str, u: float) -> float:
    if kind == 'in':
        return u * u * u
    if kind == 'out':
        return 1 - (1 - u) ** 3
    if kind == 'inout':
        return u * u * (3 - 2 * u)
    if kind == 'step':
        return 0.0 if u < 1 else 1.0
    return u


def sample(keys: list[tuple[float, dict, str]], t: float, loop_dur: float | None = None) -> dict:
    """Поза в момент t. Сплайн Катмулла — Рома по всем числам позы; ключ 'hold' — остановка в ключе."""
    flat = [(kt, flatten(p), e) for kt, p, e in keys]
    names = set().union(*(f for _, f, _ in flat))
    n = len(flat)
    if t <= flat[0][0]:
        return unflatten({k: flat[0][1].get(k, 0.0) for k in names})
    if t >= flat[-1][0] and not loop_dur:
        return unflatten({k: flat[-1][1].get(k, 0.0) for k in names})
    i = max(j for j in range(n) if flat[j][0] <= t)
    i = min(i, n - 2)
    t0, f0, _ = flat[i]
    t1, f1, ease = flat[i + 1]
    seg = max(1e-6, t1 - t0)
    u = min(1.0, max(0.0, (t - t0) / seg))
    out = {}

    def tangent(j: int, k) -> float:
        # нулевая скорость в «hold»-ключах и на краях неповторяющегося клипа
        if flat[j][2] == 'hold' or (not loop_dur and (j == 0 or j == n - 1)):
            return 0.0
        if loop_dur:  # цикл: последний ключ совпадает с первым, соседи берутся через шов
            jp, tp = (j - 1, flat[j - 1][0]) if j > 0 else (n - 2, flat[n - 2][0] - loop_dur)
            jn, tn = (j + 1, flat[j + 1][0]) if j < n - 1 else (1, flat[1][0] + loop_dur)
            return (flat[jn][1].get(k, 0.0) - flat[jp][1].get(k, 0.0)) / max(1e-6, tn - tp)
        return (flat[j + 1][1].get(k, 0.0) - flat[j - 1][1].get(k, 0.0)) / max(1e-6, flat[j + 1][0] - flat[j - 1][0])

    for k in names:
        a, b = f0.get(k, 0.0), f1.get(k, 0.0)
        if ease in ('smooth', 'hold'):
            m0, m1 = tangent(i, k) * seg, tangent(i + 1, k) * seg
            u2, u3 = u * u, u * u * u
            out[k] = ((2 * u3 - 3 * u2 + 1) * a + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * b
                      + (u3 - u2) * m1)
        else:
            out[k] = a + (b - a) * _ease(ease, u)
    return unflatten(out)


# ———————————————————— скелет: прямая кинематика, IK, пружины ————————————————————

@dataclass
class Spring:
    """Цепочка с инерцией: кости отстают от родителя и качаются (плащ, хвост, борода, плюмаж, крылья)."""
    bones: list[str]
    stiffness: float = 60.0
    damping: float = 9.0
    gravity: float = 2.0
    max_angle: float = 70.0
    #: не дать цепочке уйти вперёд сквозь тело: минимальная координата «назад» (y) в осях кости `behind[0]`
    behind: tuple[str, float] | None = None
    #: не проваливаться под землю (z мира ≥ ground) — плащ ложится на пол, а не уходит в него
    ground: float | None = 0.02


@dataclass
class Rig:
    arm: bpy.types.Object
    ik_legs: bool = True
    springs: list[Spring] = field(default_factory=list)
    #: вторая рука на оружии: (кость руки 'hand_L', кость оружия 'prop_R', точка хвата в осях оружия, разворот кулака)
    two_hand: tuple[str, str, tuple[float, float, float], float] | None = None
    #: насколько голова удерживает взгляд на цели (0 — следует за корпусом, 1 — полностью)
    look_weight: float = 0.75
    #: длина оружия от кулака до ударной части и её «радиус» по сторонам: {'R': (0.8, 0.12)} — не под землю
    prop_tip: dict = field(default_factory=dict)
    floor: float = 0.0

    def __post_init__(self):
        bones = self.arm.data.bones
        self.order = [b.name for b in bones]
        self.parent = {b.name: (b.parent.name if b.parent else None) for b in bones}
        self.rest = {b.name: b.matrix_local.copy() for b in bones}
        self.rest3 = {n: m.to_3x3() for n, m in self.rest.items()}
        self.rel = {n: (self.rest[p].inverted() @ self.rest[n] if p else self.rest[n].copy())
                    for n, p in self.parent.items()}
        self.length = {b.name: b.length for b in bones}
        self.children: dict[str, list[str]] = {n: [] for n in self.order}
        for n, p in self.parent.items():
            if p:
                self.children[p].append(n)
        self.ankle_rest = {s: self.rest[f'foot_{s}'].translation.copy() for s in 'LR' if f'foot_{s}' in self.rest}

    # ——— прямая кинематика ———

    def world(self, basis: dict[str, Matrix]) -> dict[str, Matrix]:
        w: dict[str, Matrix] = {}
        for n in self.order:
            p = self.parent[n]
            w[n] = (w[p] if p else Matrix.Identity(4)) @ self.rel[n] @ basis[n]
        return w

    def update_branch(self, w: dict, basis: dict, start: str):
        stack = [start]
        while stack:
            n = stack.pop()
            p = self.parent[n]
            w[n] = (w[p] if p else Matrix.Identity(4)) @ self.rel[n] @ basis[n]
            stack.extend(self.children[n])

    def basis_from_pose(self, pose: dict) -> dict[str, Matrix]:
        basis = {}
        for n in self.order:
            r3 = self.rest3[n]
            a = pose.get(n)
            rot = (r3.inverted() @ world_rot(n, a) @ r3) if a else Matrix.Identity(3)
            m = rot.to_4x4()
            off = pose.get(n + '@')
            # у стоп при IK «foot_L@» — смещение цели, а не самой кости
            if off and not (self.ik_legs and n.startswith('foot_')):
                m.translation = r3.inverted() @ Vector(off)
            basis[n] = m
        return basis

    def _set_world_dir(self, w, basis, name: str, direction: Vector):
        """Повернуть кость так, чтобы она смотрела в направлении direction (мир), минимальным поворотом."""
        cur = w[name].to_3x3()
        y = (cur @ Vector((0, 1, 0))).normalized()
        q = y.rotation_difference(direction.normalized()).to_matrix()
        local = cur.inverted() @ q @ cur
        b = basis[name]
        t = b.translation.copy()
        basis[name] = (b.to_3x3() @ local).to_4x4()
        basis[name].translation = t
        self.update_branch(w, basis, name)

    def _set_world_rot(self, w, basis, name: str, rot3: Matrix):
        p = self.parent[name]
        parent3 = (w[p] if p else Matrix.Identity(4)) @ self.rel[name]
        local = parent3.to_3x3().inverted() @ rot3
        t = basis[name].translation.copy()
        basis[name] = local.to_4x4()
        basis[name].translation = t
        self.update_branch(w, basis, name)

    def _stabilize_head(self, w, basis, look_deg: float, weight: float):
        R = (w['root'] @ self.rest['root'].inverted()).to_3x3()
        base = R @ Vector((0, -1, 0))
        f = w['head'].to_3x3() @ self.rest3['head'].inverted() @ Vector((0, -1, 0))
        yaw = lambda v: math.atan2(-v.x, -v.y)  # noqa: E731 — рысканье вокруг Z
        cur = yaw(f) - yaw(base)
        cur = (cur + math.pi) % (2 * math.pi) - math.pi
        delta = (math.radians(look_deg) - cur) * min(1.0, weight)
        # половину поворота забирает шея, остальное голова
        up = R @ Vector((0, 0, 1))
        for bone, part in (('neck', 0.4), ('head', 0.6)):
            if bone in w:
                self._set_world_rot(w, basis, bone, Matrix.Rotation(delta * part, 3, up) @ w[bone].to_3x3())

    def two_bone_ik(self, w, basis, upper: str, lower: str, target: Vector, pole: Vector):
        h = w[upper].translation
        l1, l2 = self.length[upper], self.length[lower]
        d_vec = target - h
        d = max(1e-4, min(d_vec.length, (l1 + l2) * 0.999))
        u = d_vec.normalized()
        cos_a = max(-1.0, min(1.0, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)))
        a = math.acos(cos_a)
        n = pole - u * pole.dot(u)
        if n.length < 1e-6:
            n = Vector((0, -1, 0))
        n.normalize()
        knee = h + l1 * (math.cos(a) * u + math.sin(a) * n)
        self._set_world_dir(w, basis, upper, knee - h)
        self._set_world_dir(w, basis, lower, (h + u * d) - knee)

    def chest_space(self, w) -> Matrix:
        """Перевод точек «как в покое» в текущий мир: всё, что задано относительно груди, едет вместе с ней."""
        return w['chest'] @ self.rest['chest'].inverted()

    def prop_rest_frame(self, s: str):
        """Ось оружия и направление лезвия у кости prop в покое (мир)."""
        r3 = self.rest3[f'prop_{s}']
        axis = (r3 @ Vector((0, 1, 0))).normalized()
        hand = self.rest3[f'hand_{s}']
        edge = (hand @ Vector((0, 1, 0))).normalized()  # вдоль кисти — к костяшкам
        edge = (edge - axis * edge.dot(axis)).normalized()
        return axis, edge

    def _arm_ik(self, w, basis, s: str, pose: dict):
        C = self.chest_space(w)
        C3 = C.to_3x3()
        grip = C @ Vector(pose[f'grip{s}@'])
        aim = (C3 @ Vector(pose.get(f'aim{s}@', (0, -1, 0)))).normalized()
        edge_hint = C3 @ Vector(pose.get(f'edge{s}@', (0, 0, -1)))
        edge = edge_hint - aim * edge_hint.dot(aim)
        if edge.length < 1e-4:
            edge = Vector((0, -1, 0)) - aim * aim.y
        edge.normalize()
        # оружие не уходит под землю: если ударная часть ниже пола — кисть поднимается ровно настолько
        reach = self.prop_tip.get(s)
        if reach:
            ln, rad = reach
            low = min((grip + aim * ln).z - rad, grip.z - 0.05)
            if low < self.floor:
                grip.z += self.floor - low
        a0, e0 = self.prop_rest_frame(s)
        F0 = Matrix((a0, e0, a0.cross(e0))).transposed()
        F1 = Matrix((aim, edge, aim.cross(edge))).transposed()
        prop_rot = F1 @ F0.transposed() @ self.rest3[f'prop_{s}']
        rel_p = self.rel[f'prop_{s}']
        hand_rot = prop_rot @ rel_p.to_3x3().inverted()
        wrist = grip - hand_rot @ rel_p.translation
        sx = 1 if s == 'L' else -1
        pole = C3 @ Vector(pose.get(f'elbow{s}@', (sx * 0.6, 0.5, -1.0)))
        self.two_bone_ik(w, basis, f'upper_arm_{s}', f'forearm_{s}', wrist, pole)
        # предплечье поворачивается вслед за кистью (пронация), тогда щит и кулак смотрят куда надо
        fo = w[f'forearm_{s}'].to_3x3()
        fy = (fo @ Vector((0, 1, 0))).normalized()
        fx = fo @ Vector((1, 0, 0))
        hx = hand_rot @ (self.rest3[f'hand_{s}'].inverted() @ self.rest3[f'forearm_{s}']) @ Vector((1, 0, 0))
        px = (fx - fy * fx.dot(fy)).normalized()
        qx = (hx - fy * hx.dot(fy))
        if qx.length > 1e-5:
            qx.normalize()
            ang = math.atan2(px.cross(qx).dot(fy), px.dot(qx))
            twist = Matrix.Rotation(ang, 3, fy)
            self._set_world_rot(w, basis, f'forearm_{s}', twist @ fo)
        self._set_world_rot(w, basis, f'hand_{s}', hand_rot)

    # ——— одна поза целиком ———

    def solve(self, pose: dict, state: dict | None, dt: float) -> dict[str, Matrix]:
        basis = self.basis_from_pose(pose)
        w = self.world(basis)
        # взгляд: голова держит направление на цель (угол 'look' от «вперёд» root), гася повороты корпуса.
        # Как у живого бойца — корпус крутится в ударе, а глаза остаются на противнике.
        # поза: 'look': {'yaw': угол взгляда, 'free': 0…1 — отпустить голову (падение, оглушение)}
        look = pose.get('look', {})
        lw = self.look_weight * (1.0 - min(1.0, max(0.0, look.get('free', 0.0))))
        if 'head' in w and lw > 0:
            self._stabilize_head(w, basis, look.get('yaw', 0.0), lw)
        if self.ik_legs:
            hips3 = w['hips'].to_3x3()
            fwd = (hips3 @ self.rest3['hips'].inverted() @ Vector((0, -1, 0))).normalized()
            for s, sx in (('L', 1), ('R', -1)):
                if f'thigh_{s}' not in w:
                    continue
                off = Vector(pose.get(f'foot_{s}@', (0, 0, 0)))
                # цели стоп заданы в осях root: при падении (поворот root) ноги падают вместе с телом
                R = w['root'] @ self.rest['root'].inverted()
                target = R @ (self.ankle_rest[s] + off)
                knee = pose.get(f'knee_{s}', {})
                out = math.radians(knee.get('out', 0.0) + 8)
                side = Vector((sx, 0, 0))
                pole = (fwd * math.cos(out) + side * math.sin(out))
                self.two_bone_ik(w, basis, f'thigh_{s}', f'shin_{s}', target, pole)
                # стопа: поворот в мире задаётся позой, а не наследуется от голени
                foot = pose.get(f'foot_{s}', {})
                R3 = R.to_3x3()
                rel_hips = R3.inverted() @ hips3 @ self.rest3['hips'].inverted()
                follow = Euler((0, 0, rel_hips.to_euler('XYZ').z * 0.5), 'XYZ').to_matrix()  # носки чуть за тазом
                rot = R3 @ follow @ world_rot(f'foot_{s}', foot) @ self.rest3[f'foot_{s}']
                self._set_world_rot(w, basis, f'foot_{s}', rot)
        # руки по IK: 'gripL@' — где центр кулака, 'aimL@' — куда смотрит оружие (ось prop),
        # 'edgeL@' — куда лезвие/костяшки, 'elbowL@' — куда отвести локоть. Всё в осях «покоя», едет с грудью.
        for s in 'LR':
            if f'grip{s}@' in pose and f'upper_arm_{s}' in w:
                self._arm_ik(w, basis, s, pose)
        if self.two_hand:
            hand, prop, grip, flip = self.two_hand
            s = hand[-1]
            target = w[prop] @ Vector(grip)
            # кулак второй руки соосен рукояти (flip — разворот вокруг оси рукояти, градусы)
            want = w[prop].to_3x3() @ Matrix.Rotation(math.radians(flip), 3, 'Y')
            hand_rot = want @ self.rel[f'prop_{s}'].to_3x3().inverted()
            # запястье — там, откуда кулак (точка хвата prop_*) ложится ровно на рукоять
            wrist = target - hand_rot @ self.rel[f'prop_{s}'].translation
            # 'release': {'L': 0…1} — вторая рука отпускает древко и идёт к своей цели gripL@ (руна, жест)
            off = min(1.0, max(0.0, pose.get('release', {}).get(s, 0.0)))
            elbow_pole = Vector((0.6 if s == 'L' else -0.6, 0.2, -1.0))
            if off > 1e-3 and f'grip{s}@' in pose:
                # где была бы кисть сама по себе (IK уже посчитан выше) — смешиваем положение и поворот
                free_rot = w[hand].to_3x3()
                free_wrist = w[hand].translation.copy()
                wrist = wrist.lerp(free_wrist, off)
                hand_rot = hand_rot.to_quaternion().slerp(free_rot.to_quaternion(), off).to_matrix()
                elbow_pole = elbow_pole.lerp(Vector(pose.get(f'elbow{s}@', tuple(elbow_pole))), off)
            self.two_bone_ik(w, basis, f'upper_arm_{s}', f'forearm_{s}', wrist, elbow_pole)
            self._set_world_rot(w, basis, hand, hand_rot)
        if self.springs and state is not None:
            for sp in self.springs:
                for name in sp.bones:
                    if name not in w:
                        continue
                    head = w[name].translation.copy()
                    ln = self.length[name]
                    axis = (w[name].to_3x3() @ Vector((0, 1, 0))).normalized()
                    want = head + axis * ln
                    st = state.setdefault(name, {'p': want.copy(), 'v': Vector()})
                    acc = (want - st['p']) * sp.stiffness - st['v'] * sp.damping + Vector((0, 0, -sp.gravity))
                    st['v'] += acc * dt
                    st['p'] += st['v'] * dt
                    if sp.behind:
                        ref, min_y = sp.behind
                        inv = w[ref].inverted()
                        loc = inv @ st['p']
                        lim = min_y
                        # ось Y у позвоночника вверх, «назад» в осях кости — это −Z
                        if -loc.z < lim:
                            loc.z = -lim
                            st['p'] = w[ref] @ loc
                    if sp.ground is not None and st['p'].z < sp.ground:
                        st['p'].z = sp.ground
                        st['v'].z = max(0.0, st['v'].z)
                        st['v'].x *= 0.6
                        st['v'].y *= 0.6
                    d = st['p'] - head
                    if d.length < 1e-6:
                        continue
                    ang = axis.angle(d)
                    lim = math.radians(sp.max_angle)
                    if ang > lim:
                        q = axis.rotation_difference(d.normalized())
                        q = Quaternion(q.axis, lim)
                        d = q @ axis
                    st['p'] = head + d.normalized() * ln
                    self._set_world_dir(w, basis, name, d)
        return basis


@dataclass
class Clip:
    name: str
    keys: list[tuple[float, dict, str]]
    dur: float
    impact: float | None = None
    loop: bool = False


def bake(rig: Rig, clips: list[Clip]) -> dict[str, dict]:
    """Запекает клипы в отдельные Action на NLA-дорожках. Возвращает метаданные для catalog.json."""
    arm = rig.arm
    ad = arm.animation_data or arm.animation_data_create()
    meta = {}
    dt = 1.0 / timing.FPS
    for clip in clips:
        n = max(1, round(clip.dur * timing.FPS))
        state: dict = {}
        # разгон пружин: у цикла — целый лишний круг, у разового клипа — секунда в первой позе
        pre = n if clip.loop else timing.FPS
        for i in range(pre):
            t = (i * dt) % clip.dur if clip.loop else 0.0
            rig.solve(sample(clip.keys, t, clip.dur if clip.loop else None), state, dt)
        frames = []
        for i in range(n + 1):
            t = min(clip.dur, i * dt)
            pose = sample(clip.keys, t, clip.dur if clip.loop else None)
            frames.append(rig.solve(pose, state, dt))
        act = bpy.data.actions.new(clip.name)
        act.use_fake_user = True
        ad.action = act
        prev: dict[str, Quaternion] = {}
        for i, basis in enumerate(frames):
            f = 1 + i
            for pb in arm.pose.bones:
                m = basis[pb.name]
                q = m.to_quaternion()
                if pb.name in prev and prev[pb.name].dot(q) < 0:
                    q.negate()
                prev[pb.name] = q
                pb.rotation_quaternion = q
                pb.location = m.translation
                pb.keyframe_insert('rotation_quaternion', frame=f, group=pb.name)
                pb.keyframe_insert('location', frame=f, group=pb.name)
        track = ad.nla_tracks.new()
        track.name = clip.name
        track.strips.new(clip.name, 1, act)
        ad.action = None
        meta[clip.name] = {'dur': round(clip.dur, 3), 'impact': clip.impact, 'loop': clip.loop}
    for pb in arm.pose.bones:
        pb.rotation_quaternion = Quaternion()
        pb.location = Vector()
    return meta
