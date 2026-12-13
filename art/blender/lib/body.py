"""Общие части тела и брони гуманоидов — из них собираются все герои (модульность Фазы 3).

Все функции берут точки суставов из rig.Humanoid, поэтому части совпадают со скелетом при любом росте
и телосложении. k = рост / 1,8 — масштаб деталей.
"""
from __future__ import annotations

import math

from mathutils import Vector

from .mesh import Builder
from .rig import Humanoid


def K(hm: Humanoid) -> float:
    return hm.height / 1.8


def _mid(a, b, t=0.5):
    return Vector(a).lerp(Vector(b), t)


# ———————————————————— тело ————————————————————

def torso_profile(hm: Humanoid, *, chest=1.0, belly=1.0, depth=0.70, top_r=0.075):
    """Сечения торса снизу вверх: (радиус, z, сжатие по Y, сдвиг по Y)."""
    j, k, g = hm.j, K(hm), hm.girth
    hz, sz, cz, nz = j['hips'].z, j['spine'].z, j['chest'].z, j['neck'].z
    return [
        (0.130 * g * k, hz - 0.075 * k, depth * 1.02, 0.004 * k),
        (0.150 * g * k, hz - 0.02 * k, depth * 1.0, 0.004 * k),
        (0.140 * g * belly * k, sz + 0.02 * k, depth * 0.95, -0.004 * k * belly),
        (0.165 * g * chest * k, cz + 0.06 * k, depth * 0.92, -0.012 * k * chest),
        (0.170 * g * chest * k, cz + 0.13 * k, depth * 0.85, -0.004 * k),
        (0.12 * g * k, nz - 0.025 * k, 0.9, 0.006 * k),
        (top_r * k, nz + 0.01 * k, 1.0, 0.008 * k),
    ]


def surface(prof, z: float, x: float, side: int = -1, pad: float = 0.006) -> Vector:
    """Точка на поверхности торса (side −1 — грудь, +1 — спина) на высоте z и сдвиге x, с запасом pad наружу."""
    i = max(0, min(len(prof) - 2, next((n for n, p in enumerate(prof) if p[1] > z), len(prof) - 1) - 1))
    a, c = prof[i], prof[i + 1]
    t = max(0.0, min(1.0, (z - a[1]) / max(1e-6, c[1] - a[1])))
    r, sy, dy = (a[0] + (c[0] - a[0]) * t, a[2] + (c[2] - a[2]) * t, a[3] + (c[3] - a[3]) * t)
    u = max(-0.98, min(0.98, x / max(1e-6, r)))
    y = side * sy * r * math.sqrt(1 - u * u) + dy
    return Vector((x, y + side * pad, z))


def torso(b: Builder, hm: Humanoid, *, slot='cloth1', chest=1.0, belly=1.0, depth=0.70, segs=10, top_r=0.075,
          lower_slot=None, split=None):
    """Торс от таза до шеи: эллиптические сечения, плавная привязка к hips/spine/chest.
    split — высота (м), ниже которой идёт lower_slot (пояс/штаны другого цвета). Возвращает профиль."""
    j, k = hm.j, K(hm)
    hz, sz, cz, nz = j['hips'].z, j['spine'].z, j['chest'].z, j['neck'].z
    prof = torso_profile(hm, chest=chest, belly=belly, depth=depth, top_r=top_r)
    bz = [(hz - 0.03 * k, 'hips'), (hz + 0.03 * k, 'hips'), (sz + 0.05 * k, 'spine'), (cz + 0.04 * k, 'chest'),
          (nz, 'chest')]
    if split is None:
        b.lathe(prof, slot=slot, bones_by_z=bz, segs=segs)
        return prof
    lo = [p for p in prof if p[1] <= split]
    hi = [p for p in prof if p[1] >= split]
    # общий шов: вставляем сечение на высоте split в обе части
    i = next(i for i, p in enumerate(prof) if p[1] > split)
    a, c = prof[i - 1], prof[i]
    t = (split - a[1]) / (c[1] - a[1])
    cut = tuple(a[n] + (c[n] - a[n]) * t for n in range(4))
    b.lathe(lo + [cut], slot=lower_slot or slot, bones_by_z=bz, segs=segs, cap=True)
    b.lathe([cut] + hi, slot=slot, bones_by_z=bz, segs=segs, cap=True)
    return prof


def neck(b: Builder, hm: Humanoid, *, slot='skin', r=0.05):
    j, k = hm.j, K(hm)
    b.limb(j['neck'] - Vector((0, 0, 0.03 * k)), j['head'] + Vector((0, 0.005, 0.02 * k)), r * k, r * 0.92 * k,
           segs=7, slot=slot, bone={'neck': 1.0})


def head(b: Builder, hm: Humanoid, *, skin='skin', ears='human', brow=1.0, jaw=1.0, nose=1.0, eyes='normal',
         eye_slot='eye', mouth=True, size=1.0) -> dict[str, Vector]:
    """Голова с лицом: череп, скулы и челюсть, нос, надбровные дуги, уши, глаза (белок + радужка).
    Возвращает опорные точки (макушка, лоб, глаза, затылок, подбородок) — для шлемов, рогов, волос."""
    j, k = hm.j, K(hm) * size * hm_head_scale(hm)
    base = j['head']
    c = base + Vector((0, -0.006 * k, 0.115 * k))  # центр черепа
    bone = 'head'
    # череп
    b.sphere(0.105 * k, c, scale=(0.88, 0.98, 1.02), segs=12, rings=9, slot=skin, bone=bone)
    # лицо: скулы и челюсть
    b.sphere(0.078 * k, c + Vector((0, -0.038 * k, -0.06 * k)), scale=(0.95 * jaw, 0.85, 0.82), segs=10, rings=7,
             slot=skin, bone=bone)
    b.box((0.07 * k * jaw, 0.06 * k, 0.04 * k), c + Vector((0, -0.07 * k, -0.105 * k)), slot=skin, bone=bone,
          taper=1.25, smooth=True)
    # нос
    b.plate([(0, 0), (0.016, -0.045), (-0.016, -0.045)], 0.02 * k * nose,
            c + Vector((0, -0.105 * k, -0.005 * k)), (1, 0, 0), (0, -0.25, 1), slot=skin, bone=bone, bevel=0.6)
    # надбровья
    for sx in (1, -1):
        b.limb(c + Vector((sx * 0.012 * k, -0.098 * k, 0.03 * k)), c + Vector((sx * 0.062 * k, -0.082 * k, 0.034 * k)),
               0.012 * k * brow, 0.008 * k * brow, segs=5, slot='brow' if brow > 1.2 else skin, bone=bone)
    pts = {'center': c, 'top': c + Vector((0, 0, 0.105 * k)), 'back': c + Vector((0, 0.095 * k, 0)),
           'forehead': c + Vector((0, -0.09 * k, 0.05 * k)), 'chin': c + Vector((0, -0.09 * k, -0.12 * k)),
           'k': k}
    # глаза
    for sx in (1, -1):
        e = c + Vector((sx * 0.037 * k, -0.088 * k, 0.008 * k))
        pts[f'eye_{"L" if sx > 0 else "R"}'] = e
        if eyes == 'glow':
            b.sphere(0.016 * k, e, scale=(1.2, 0.6, 0.7), segs=8, rings=5, slot='element', bone=bone, glow=True)
        elif eyes != 'none':
            b.sphere(0.017 * k, e, scale=(1.15, 0.7, 0.85), segs=8, rings=5, slot='white', bone=bone)
            b.sphere(0.0105 * k, e + Vector((0, -0.009 * k, 0)), scale=(1, 0.6, 1), segs=6, rings=4, slot=eye_slot,
                     bone=bone)
    if mouth:
        b.box((0.034 * k, 0.008 * k, 0.006 * k), c + Vector((0, -0.106 * k, -0.068 * k)), slot='mouth', bone=bone)
    # уши
    for sx in (1, -1):
        ec = c + Vector((sx * 0.09 * k, 0.01 * k, -0.01 * k))
        if ears == 'pointed':
            b.plate([(0, -0.02), (0.06, 0.05), (0.01, 0.025), (-0.005, 0.02)], 0.012 * k, ec,
                    (sx * 0.5, 0.6, 0.6), (0, 0.1, 1), slot=skin, bone=bone)
        elif ears == 'human':
            b.sphere(0.022 * k, ec, scale=(0.45, 0.8, 1.15), segs=6, rings=5, slot=skin, bone=bone)
    return pts


def hm_head_scale(hm: Humanoid) -> float:
    return {'dwarf': 1.12, 'small': 1.25, 'heavy': 0.98}.get(hm.build, 1.0)


def arm(b: Builder, hm: Humanoid, side: str, *, upper='skin', fore='skin', r=(0.05, 0.041, 0.032), segs=7,
        joint_slot=None, shoulder=True):
    """Рука: плечо (сфера дельты), плечевая часть, локоть (общий у двух костей), предплечье."""
    j, k, g = hm.j, K(hm), hm.girth
    s, e, w = j[f'shoulder_{side}'], j[f'elbow_{side}'], j[f'wrist_{side}']
    rs, re, rw = (x * k * g for x in r)
    if shoulder:
        b.sphere(rs * 1.25, s + Vector((0, 0, -0.01 * k)), segs=8, rings=6, slot=upper, bone=f'upper_arm_{side}')
    b.limb(s, e, rs, re, segs=segs, slot=upper, bone=f'upper_arm_{side}')
    b.sphere(re * 1.04, e, segs=7, rings=5, slot=joint_slot or upper,
             bone={f'upper_arm_{side}': 0.5, f'forearm_{side}': 0.5})
    b.limb(e, w, re * 1.02, rw, segs=segs, slot=fore, bone=f'forearm_{side}', flat=0.9)


def leg(b: Builder, hm: Humanoid, side: str, *, thigh='cloth2', shin='cloth2', r=(0.075, 0.052, 0.040), segs=8,
        knee_slot=None):
    j, k, g = hm.j, K(hm), hm.girth
    h, n, a = j[f'hip_{side}'], j[f'knee_{side}'], j[f'ankle_{side}']
    rh, rk, ra = (x * k * g for x in r)
    b.limb(h + Vector((0, 0, 0.03 * k)), n, rh, rk, segs=segs, slot=thigh, bone=f'thigh_{side}')
    b.sphere(rk * 1.05, n, segs=7, rings=5, slot=knee_slot or thigh, bone={f'thigh_{side}': 0.5, f'shin_{side}': 0.5})
    b.limb(n, a, rk, ra, segs=segs, slot=shin, bone=f'shin_{side}')


def boot(b: Builder, hm: Humanoid, side: str, *, slot='leather', sole='black', cuff=None, style='boot', size=1.0):
    """Обувь от голеностопа: голенище (кость голени), стопа и носок (кость стопы)."""
    j, k = hm.j, K(hm) * size
    a, t = j[f'ankle_{side}'], j[f'toe_{side}']
    bone = f'foot_{side}'
    if style in ('boot', 'sabaton'):
        b.limb(a + Vector((0, 0, -0.035 * k)), a + Vector((0, 0.002, 0.12 * k)), 0.047 * k, 0.05 * k, segs=8,
               slot=slot, bone=f'shin_{side}', cap=True)
        b.box((0.085 * k, 0.15 * k, 0.065 * k), Vector((a.x, a.y - 0.03 * k, 0.033 * k)), slot=slot, bone=bone,
              taper=0.8, smooth=style == 'boot')
        b.box((0.08 * k, 0.07 * k, 0.05 * k), Vector((a.x, t.y + 0.012 * k, 0.025 * k)), slot=slot, bone=bone,
              taper=0.75, smooth=style == 'boot')
        b.box((0.09 * k, 0.215 * k, 0.014 * k), Vector((a.x, a.y - 0.05 * k, 0.007 * k)), slot=sole, bone=bone)
        if style == 'sabaton':  # пластины поверх стопы
            for i in range(3):
                b.box((0.088 * k, 0.03 * k, 0.012 * k),
                      Vector((a.x, a.y - (0.055 + 0.03 * i) * k, (0.066 - 0.012 * i) * k)), slot='metal', bone=bone,
                      rot=(-18, 0, 0))
        if cuff:
            b.limb(a + Vector((0, 0, 0.09 * k)), a + Vector((0, 0.004, 0.135 * k)), 0.056 * k, 0.06 * k, segs=8,
                   slot=cuff, bone=f'shin_{side}')
    elif style == 'hoof':
        b.limb(a + Vector((0, 0, -0.02 * k)), Vector((a.x, a.y - 0.03 * k, 0.03 * k)), 0.042 * k, 0.05 * k, segs=7,
               slot=slot, bone=bone)
        b.limb(Vector((a.x, a.y - 0.03 * k, 0.035 * k)), Vector((a.x, a.y - 0.04 * k, 0.0)), 0.052 * k, 0.058 * k,
               segs=7, slot=sole, bone=bone)
    elif style == 'claw':  # когтистая лапа демона
        b.box((0.08 * k, 0.12 * k, 0.05 * k), Vector((a.x, a.y - 0.04 * k, 0.03 * k)), slot=slot, bone=bone,
              taper=0.8, smooth=True)
        for i, dx in enumerate((-0.025, 0.0, 0.025)):
            p0 = Vector((a.x + dx * k, a.y - 0.09 * k, 0.025 * k))
            b.limb(p0, p0 + Vector((dx * 0.4 * k, -0.06 * k, -0.02 * k)), 0.012 * k, 0.001, segs=4, slot=sole,
                   bone=bone, smooth=False)


# ———————————————————— броня ————————————————————

def pauldron(b: Builder, hm: Humanoid, side: str, *, slot='metal', trim='trim', size=1.0, layers=3, spikes=0,
             spike_slot='metal_dark'):
    """Наплечник: купол и пластины-ламели, сидит на плече и едет с плечевой костью."""
    j, k = hm.j, K(hm) * size
    sx = 1 if side == 'L' else -1
    s = j[f'shoulder_{side}']
    bone = {f'upper_arm_{side}': 0.75, f'clavicle_{side}': 0.25}
    c = s + Vector((sx * 0.012 * k, 0.0, 0.025 * k))
    b.sphere(0.088 * k, c, scale=(1.0, 1.05, 0.72), segs=10, rings=6, slot=slot, bone=bone, smooth=False)
    b.lathe([(0.09 * k, -0.005 * k), (0.095 * k, 0.0)], c, scale=(1.0, 1.08), slot=trim, bone=bone, segs=10,
            cap=False)
    for i in range(1, layers):
        z = -0.032 * k * i
        r = 0.088 * k * (1 - 0.06 * i)
        b.lathe([(r, z - 0.026 * k), (r * 1.06, z)], c + Vector((sx * 0.015 * k * i, 0, 0)), scale=(0.92, 1.05),
                slot=slot if i % 2 else trim, bone={f'upper_arm_{side}': 1.0}, segs=10, cap=False, smooth=False)
    for i in range(spikes):
        a = math.radians(-30 + 60 * i / max(1, spikes - 1))
        base = c + Vector((sx * 0.04 * k, math.sin(a) * 0.05 * k, 0.05 * k))
        b.limb(base, base + Vector((sx * 0.05 * k, math.sin(a) * 0.02 * k, 0.07 * k)), 0.018 * k, 0.001, segs=5,
               slot=spike_slot, bone=bone, smooth=False)


def couter(b: Builder, hm: Humanoid, side: str, *, slot='metal', size=1.0):
    j, k = hm.j, K(hm) * size
    sx = 1 if side == 'L' else -1
    e = j[f'elbow_{side}'] + Vector((sx * 0.006 * k, 0.03 * k, 0))
    b.sphere(0.05 * k, e, scale=(0.9, 0.85, 0.9), segs=8, rings=5, slot=slot,
             bone={f'upper_arm_{side}': 0.4, f'forearm_{side}': 0.6}, smooth=False)
    b.plate([(-0.05, -0.04), (0.05, -0.04), (0.035, 0.05), (-0.035, 0.05)], 0.012 * k,
            e + Vector((sx * 0.045 * k, 0.01 * k, 0)), (0, 1, 0), (0, 0, 1), slot=slot,
            bone={f'upper_arm_{side}': 0.4, f'forearm_{side}': 0.6})


def poleyn(b: Builder, hm: Humanoid, side: str, *, slot='metal', trim='trim', size=1.0):
    j, k = hm.j, K(hm) * size
    n = j[f'knee_{side}'] + Vector((0, -0.04 * k, 0.005 * k))
    bone = {f'thigh_{side}': 0.45, f'shin_{side}': 0.55}
    b.sphere(0.052 * k, n, scale=(1.0, 0.7, 1.0), segs=8, rings=6, slot=slot, bone=bone, smooth=False)
    b.plate([(-0.06, 0), (0.06, 0), (0.0, 0.07)], 0.012 * k, n + Vector((0, -0.01 * k, 0.03 * k)), (1, 0, 0),
            (0, -0.3, 1), slot=trim, bone=bone)


def belt(b: Builder, hm: Humanoid, *, slot='leather', buckle='trim', z=None, r=None, gem=None):
    j, k, g = hm.j, K(hm), hm.girth
    zz = j['hips'].z + 0.035 * k if z is None else z
    rr = (0.156 * g * k) if r is None else r
    b.lathe([(rr, zz - 0.026 * k, 0.74), (rr * 1.01, zz + 0.026 * k, 0.74)], slot=slot,
            bones_by_z=[(0, 'hips')], segs=12, cap=False, smooth=False)
    b.box((0.06 * k, 0.02 * k, 0.05 * k), Vector((0, -rr * 0.74 - 0.008 * k, zz)), slot=buckle, bone='hips',
          taper=0.9)
    if gem:
        b.sphere(0.012 * k, Vector((0, -rr * 0.74 - 0.02 * k, zz)), segs=6, rings=4, slot=gem, bone='hips', glow=True)


def tassets(b: Builder, hm: Humanoid, *, slot='metal', trim='trim', rows=3, width=0.13, front=True):
    """Набедренные пластины (на ноги, едут с бёдрами), спереди — ещё и защита паха."""
    j, k = hm.j, K(hm)
    hz = j['hips'].z
    for side, sx in (('L', 1), ('R', -1)):
        h = j[f'hip_{side}']
        for i in range(rows):
            z = hz - (0.005 + 0.052 * i) * k
            w = width * k * (1 - 0.06 * i)
            c = Vector((h.x + sx * 0.035 * k, -0.06 * k, z))
            b.plate([(-w / 2, -0.03 * k), (w / 2, -0.03 * k), (w / 2 * 0.92, 0.03 * k), (-w / 2 * 0.92, 0.03 * k)],
                    0.012 * k, c, (1, 0, 0), (0, 0.42, 1), slot=slot if i < rows - 1 else trim,
                    bone={f'thigh_{side}': 0.7, 'hips': 0.3})


def cape(b: Builder, hm: Humanoid, *, slot='cloth3', lining=None, length=0.95, width=0.42, chain=('cape_1', 'cape_2',
                                                                                                      'cape_3')):
    """Плащ от плеч до икр: ткань с изгибом по спине, ряды привязаны к цепочке cape_*."""
    j, k = hm.j, K(hm)
    top = j['neck'].z - 0.02 * k
    rows = []
    R = 5
    C = 7
    for r in range(R):
        t = r / (R - 1)
        z = top - length * k * t
        wdt = width * k * (0.85 + 0.35 * t)
        y0 = 0.085 * k + 0.07 * k * t + 0.03 * k * math.sin(t * math.pi)
        row = []
        for c in range(C):
            u = c / (C - 1) * 2 - 1
            x = u * wdt / 2
            y = y0 - (1 - u * u) * 0.03 * k * (1 - t) + abs(u) * -0.06 * k * (1 - t * 0.6)
            row.append(Vector((x, y, z)))
        rows.append(row)
    bones = ['chest'] + list(chain)
    b.sheet(rows, 0.012 * k, slot=slot, bones=bones, normal_hint=(0, 1, 0))


def kite_shield(b: Builder, hm: Humanoid, side='L', *, face='cloth2', rim='trim', boss_slot='trim', emblem='element',
                size=1.0, glow_emblem=True):
    """Каплевидный щит на предплечье (снаружи руки): лицевая сторона смотрит наружу."""
    j, k = hm.j, K(hm) * size
    sx = 1 if side == 'L' else -1
    e, w = j[f'elbow_{side}'], j[f'wrist_{side}']
    c = _mid(e, w, 0.55) + Vector((sx * 0.07 * k, -0.01 * k, 0.0))
    bone = f'forearm_{side}'
    U = Vector((0, -1, 0))  # ширина щита — вперёд/назад
    V = (w - e).normalized() * -1  # «верх» щита — к локтю
    outline = []
    for i in range(14):
        a = math.pi * i / 13
        outline.append((math.cos(a) * 0.19 * k, 0.12 * k + math.sin(a) * 0.12 * k))
    outline += [(-0.17 * k, -0.06 * k), (-0.08 * k, -0.25 * k), (0.0, -0.33 * k), (0.08 * k, -0.25 * k),
                (0.17 * k, -0.06 * k)]
    outline = list(reversed(outline))
    # кромка (шире) и поле (уже, выпуклое)
    W = U.cross(V).normalized()
    if W.x * sx < 0:
        U = -U
    b.plate(outline, 0.03 * k, c, U, V, slot=rim, bone=bone, bevel=0.3)
    inner = [(x * 0.87, y * 0.87 + 0.004 * k) for x, y in outline]
    b.plate(inner, 0.05 * k, c + Vector((sx * 0.006 * k, 0, 0)), U, V, slot=face, bone=bone, bevel=0.55)
    # эмблема солнца
    sc = c + Vector((sx * 0.032 * k, 0, 0)) + V * 0.05 * k
    b.sphere(0.04 * k, sc, scale=(0.45, 1, 1), segs=10, rings=6, slot=emblem, bone=bone, glow=glow_emblem)
    for i in range(8):
        a = 2 * math.pi * i / 8
        d = U * math.cos(a) + V * math.sin(a)
        p0 = sc + d * 0.05 * k
        b.limb(p0, p0 + d * 0.05 * k, 0.012 * k, 0.001, segs=4, slot=boss_slot, bone=bone, smooth=False)
    # ремни с внутренней стороны
    b.box((0.02 * k, 0.05 * k, 0.03 * k), _mid(e, w, 0.3) + Vector((sx * 0.045 * k, 0, 0)), slot='leather',
          bone=bone)
    return c


def longsword(b: Builder, hm: Humanoid, side='R', *, blade=0.92, blade_slot='metal', guard='trim', grip='leather',
              pommel='trim', gem='element', fuller_glow=True):
    """Длинный меч: рукоять поперёк кулака (ось кости prop), клинок вперёд, гарда и плоскость клинка —
    по линии «костяшки — запястье» (лезвие смотрит туда, куда бьёт кулак)."""
    j, k = hm.j, K(hm)
    g = j[f'grip_{side}']
    o, X, Y, Z = hm.hand_frame(side)
    bone = f'prop_{side}'
    fwd = Y  # вдоль рукояти к клинку
    edge = Z  # к лезвию
    hand_w = 0.05 * k
    # рукоять
    b.limb(g + fwd * (hand_w + 0.035 * k) * -1, g + fwd * (hand_w + 0.005 * k), 0.016 * k, 0.017 * k, segs=6,
           slot=grip, bone=bone)
    # навершие
    b.sphere(0.026 * k, g - fwd * (hand_w + 0.05 * k), scale=(0.8, 1, 1.1), segs=8, rings=5, slot=pommel, bone=bone,
             smooth=False)
    # гарда: перекрестье по линии лезвия, концы чуть загнуты к клинку
    gc = g + fwd * (hand_w + 0.012 * k)
    b.tube([gc - edge * 0.13 * k + fwd * 0.02 * k, gc - edge * 0.06 * k, gc, gc + edge * 0.06 * k,
            gc + edge * 0.13 * k + fwd * 0.02 * k], [0.012 * k, 0.016 * k, 0.02 * k, 0.016 * k, 0.012 * k], segs=6,
           slot=guard, bones=bone, smooth=False)
    if gem:  # осколок Солнца в перекрестье
        b.sphere(0.02 * k, gc + X * 0.0, scale=(1.3, 0.8, 1.0), segs=8, rings=5, slot=gem, bone=bone, glow=True)
    # клинок: ромбовидное сечение (ребро), сужается к острию
    base = gc + fwd * 0.018 * k
    L = blade * k
    w0, w1 = 0.034 * k, 0.026 * k
    pts = [(-w0, 0.0), (w0, 0.0), (w1, L * 0.82), (0.0, L), (-w1, L * 0.82)]
    b.plate(pts, 0.014 * k, base, edge, fwd, slot=blade_slot, bone=bone, bevel=0.75)
    if fuller_glow:  # светящийся дол
        b.plate([(-0.005 * k, 0.04 * k), (0.005 * k, 0.04 * k), (0.004 * k, L * 0.7), (-0.004 * k, L * 0.7)],
                0.0152 * k, base, edge, fwd, slot='element2', bone=bone, glow=True)


def warhammer(b: Builder, hm: Humanoid, side='R', *, haft=0.95, head_slot='metal', haft_slot='wood', band='trim',
              rune='element', below=0.18, head=1.0):
    """Двуручный молот: древко вдоль кости prop (вперёд от кулака), голова на конце; below — сколько
    древка остаётся позади кулака (м). Возвращает точку хвата второй руки в осях кости prop."""
    j, k0 = hm.j, K(hm)
    g = j[f'grip_{side}']
    o, X, Y, Z = hm.hand_frame(side)
    bone = f'prop_{side}'
    fwd = Y
    a = g - fwd * below * k0
    tip = g + fwd * haft * k0
    k = k0 * head  # дальше — размеры головы молота
    b.limb(a, tip, 0.021 * k0 * max(1.0, head * 0.85), 0.024 * k0 * max(1.0, head * 0.85), segs=7, slot=haft_slot,
           bone=bone)
    b.sphere(0.03 * k0 * head, a - fwd * 0.01 * k0, segs=7, rings=5, slot=band, bone=bone, smooth=False)
    for t in (0.33, 0.62):  # обмотка и кольца
        p = g + fwd * (haft * t) * k0
        b.limb(p - fwd * 0.03 * k0, p + fwd * 0.03 * k0, 0.026 * k0 * head, 0.026 * k0 * head, segs=7, slot=band,
               bone=bone, smooth=False)
    # голова: массивный брусок поперёк древка (бойки — вдоль линии удара Z)
    hc = tip - fwd * 0.06 * k
    b.box((0.13 * k, 0.15 * k, 0.30 * k), hc, slot=head_slot, bone=bone,
          rot=tuple(math.degrees(v) for v in _frame_euler(X, fwd, Z)), taper=1.0, smooth=False)
    for sgn in (1, -1):  # бойки
        f = hc + Z * sgn * 0.17 * k
        b.limb(hc + Z * sgn * 0.13 * k, f, 0.075 * k, 0.085 * k, segs=8, slot=head_slot, bone=bone, smooth=False)
        b.limb(f, f + Z * sgn * 0.015 * k, 0.088 * k, 0.088 * k, segs=8, slot=band, bone=bone, smooth=False)
    # руна на щеках молота
    for sgn in (1, -1):
        rc = hc + X * sgn * 0.067 * k
        b.plate([(-0.03 * k, -0.05 * k), (0.03 * k, -0.05 * k), (0.0, 0.07 * k)], 0.006 * k, rc, fwd, Z,
                slot=rune, bone=bone, glow=True)
        b.plate([(-0.012 * k, -0.065 * k), (0.012 * k, -0.065 * k), (0.012 * k, 0.03 * k), (-0.012 * k, 0.03 * k)],
                0.007 * k, rc, fwd, Z, slot=rune, bone=bone, glow=True)
    # навершие-шип
    b.limb(tip + fwd * 0.02 * k, tip + fwd * 0.1 * k, 0.03 * k, 0.001, segs=6, slot=band, bone=bone, smooth=False)
    return (0.0, haft * k0 * 0.55, 0.0)


def _frame_euler(x: Vector, y: Vector, z: Vector):
    from mathutils import Matrix
    return Matrix((x, y, z)).transposed().to_euler('XYZ')
