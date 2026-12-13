"""Ардан, Рыцарь Рассвета (Орден Рассветного Щита, защитник, Свет, легендарный).

«Последний рыцарь, видевший целое Солнце. Носит его осколок в рукояти меча.»
Силуэт «башня»: закрытый шлем с короной и красным плюмажем, широкие наплечники, белый табард с золотом,
красный плащ, каплевидный синий щит с солнцем, длинный меч со светящимся осколком в перекрестье.
"""
import math

from mathutils import Vector

from lib import body, materials, mesh, motion, palette, rig
from lib.movesets import sword_shield

H = 1.8


def build_ardan(clips=True):
    hm = rig.Humanoid(height=H, build='normal')
    j, k = hm.j, H / 1.8
    colors = palette.palette_for('order', 'light', 'fair', element='#ffd36b', element2='#fff4c8',
                                 cloth3='#a3242f', metal='#c4ccd8', metal_dark='#5a6272', black='#120e18')
    mats = materials.toon_materials('ardan', colors)
    b = mesh.Builder('ardan')

    # ——— корпус: кираса, табард, пояс, набедренники ———
    prof = body.torso(b, hm, slot='metal', chest=1.14, belly=1.02, segs=12, top_r=0.08,
                      split=j['hips'].z + 0.075, lower_slot='metal_dark')
    cz, hz = j['chest'].z, j['hips'].z
    S = lambda z, x, pad=0.008: body.surface(prof, z, x, -1, pad)  # noqa: E731
    # табард: белое полотно поверх кирасы, повторяет её изгиб; золотая полоса и солнце на груди
    zs = [hz + 0.07, j['spine'].z + 0.02, cz + 0.02, cz + 0.1, cz + 0.17]
    half = [0.085, 0.09, 0.1, 0.1, 0.065]
    rows = [[S(z, h * k * u) for u in (-1, -0.5, 0, 0.5, 1)] for z, h in zip(reversed(zs), reversed(half))]
    b.sheet(rows, 0.008, slot='cloth1', bones=['chest', 'chest', 'spine', 'spine', 'hips'], normal_hint=(0, -1, 0))
    rows = [[S(z, x * k, 0.015) for x in (-0.013, 0.013)] for z in reversed(zs[:-1])]
    b.sheet(rows, 0.006, slot='trim', bones=['chest', 'spine', 'spine', 'hips'], normal_hint=(0, -1, 0))
    sun = S(cz + 0.075, 0, 0.022)
    b.sphere(0.03 * k, sun, scale=(1, 0.35, 1), segs=10, rings=5, slot='trim', bone='chest')
    for i in range(8):
        a = 2 * math.pi * i / 8 + math.pi / 8
        d = Vector((math.cos(a), 0, math.sin(a)))
        b.limb(sun + d * 0.034 * k, sun + d * 0.062 * k, 0.01 * k, 0.001, segs=4, slot='trim', bone='chest',
               smooth=False)
    body.belt(b, hm, slot='leather', buckle='trim', gem='element')
    # передняя юбка табарда (качается: цепочка flap_*)
    fy = S(hz + 0.02, 0).y - 0.012
    rows = []
    for r in range(4):
        t = r / 3
        z = hz + 0.02 - 0.36 * k * t
        rows.append([Vector((x * k * (1 - 0.1 * t), fy - 0.025 * t, z)) for x in (-0.085, -0.03, 0.03, 0.085)])
    b.sheet(rows, 0.01 * k, slot='cloth1', bones=['hips', 'flap_1', 'flap_2', 'flap_2'], normal_hint=(0, -1, 0))
    rows = [[Vector((x * k, fy - 0.008 - 0.025 * r / 3, hz + 0.02 - 0.34 * k * r / 3)) for x in (-0.013, 0.013)]
            for r in range(4)]
    b.sheet(rows, 0.006, slot='trim', bones=['hips', 'flap_1', 'flap_2', 'flap_2'], normal_hint=(0, -1, 0))
    body.tassets(b, hm, slot='metal', trim='trim', rows=3, width=0.125)
    # горжет
    b.lathe([(0.1 * k, j['neck'].z - 0.04 * k, 0.85), (0.085 * k, j['neck'].z + 0.02 * k, 0.9),
             (0.07 * k, j['neck'].z + 0.05 * k, 1.0)], slot='metal', bones_by_z=[(0, 'chest'), (0.0, 'chest')],
            segs=10, smooth=False)

    # ——— руки ———
    for s in 'LR':
        body.arm(b, hm, s, upper='metal_dark', fore='metal', r=(0.052, 0.043, 0.036), joint_slot='metal')
        body.pauldron(b, hm, s, slot='metal', trim='trim', size=1.18, layers=3)
        body.couter(b, hm, s, slot='metal')
        w = j[f'wrist_{s}']
        e = j[f'elbow_{s}']
        b.limb(w + (e - w) * 0.05, w + (e - w) * 0.28, 0.046 * k, 0.05 * k, segs=8, slot='trim',
               bone=f'forearm_{s}', smooth=False)  # раструб латной перчатки
        b.fist(hm, s, slot='metal', knuckle_slot='metal_dark', glove=True)

    # ——— ноги ———
    for s in 'LR':
        body.leg(b, hm, s, thigh='metal_dark', shin='metal', r=(0.078, 0.054, 0.043), knee_slot='metal')
        body.poleyn(b, hm, s, slot='metal', trim='trim')
        body.boot(b, hm, s, slot='metal', sole='black', style='sabaton')

    # ——— шлем: топфхельм с короной и плюмажем ———
    nz = j['head'].z
    hc = Vector((0, -0.004 * k, nz))
    helm = [(0.085, -0.02), (0.104, 0.03), (0.112, 0.10), (0.112, 0.17), (0.104, 0.215), (0.07, 0.24), (0.0, 0.245)]
    b.lathe([(r * k, nz + z * k, 1.04, 0.0) for r, z in helm], slot='metal', bones_by_z=[(0, 'head')], segs=12,
            smooth=False)
    # гребень-ребро спереди
    b.plate([(-0.008, 0.02), (0.008, 0.02), (0.008, 0.24), (-0.008, 0.24)], 0.03 * k, hc + Vector((0, -0.112 * k, 0)),
            (1, 0, 0), (0, 0, 1), slot='metal', bone='head')
    # смотровая щель и прорезь дыхания, глаза светятся изнутри
    b.box((0.17 * k, 0.03 * k, 0.017 * k), hc + Vector((0, -0.106 * k, 0.135 * k)), slot='black', bone='head')
    for sx in (1, -1):
        b.sphere(0.009 * k, hc + Vector((sx * 0.038 * k, -0.115 * k, 0.135 * k)), scale=(1.6, 0.5, 0.7), segs=6,
                 rings=4, slot='element', bone='head', glow=True)
        for i in range(3):
            b.box((0.008 * k, 0.03 * k, 0.03 * k), hc + Vector((sx * (0.03 + 0.018 * i) * k, -0.104 * k, 0.07 * k)),
                  slot='black', bone='head')
    # корона: золотой обод и зубцы
    b.lathe([(0.108 * k, nz + 0.2 * k, 1.04), (0.11 * k, nz + 0.232 * k, 1.04)], slot='trim',
            bones_by_z=[(0, 'head')], segs=12, cap=False, smooth=False)
    for i in range(7):
        a = -math.pi / 2 + (i - 3) * 0.42
        p = Vector((math.cos(a) * 0.106 * k, math.sin(a) * 0.11 * k - 0.004 * k, nz + 0.232 * k))
        tall = 0.06 if i == 3 else 0.04
        b.plate([(-0.018, 0.0), (0.018, 0.0), (0.0, tall)], 0.008 * k, p, (-math.sin(a), math.cos(a), 0), (0, 0, 1),
                slot='trim', bone='head')
    b.sphere(0.014 * k, Vector((0, -0.125 * k, nz + 0.25 * k)), segs=6, rings=4, slot='element', bone='head',
             glow=True)
    # плюмаж: красный гребень назад-вверх на цепочке plume_*
    p0 = Vector((0, 0.0, nz + 0.25 * k))
    pts = [p0, p0 + Vector((0, 0.06, 0.09)) * k, p0 + Vector((0, 0.17, 0.10)) * k, p0 + Vector((0, 0.27, 0.03)) * k]
    b.tube(pts, [0.03 * k, 0.05 * k, 0.045 * k, 0.012 * k], segs=7, slot='cloth3',
           bones=['head', 'plume_1', 'plume_2', 'plume_3'], flat=0.55, up=(1, 0, 0))

    # ——— плащ ———
    body.cape(b, hm, slot='cloth3', length=1.02, width=0.44)
    # застёжки плаща
    for sx in (1, -1):
        b.sphere(0.022 * k, Vector((sx * 0.1 * k, -0.07 * k, j['neck'].z - 0.03 * k)), segs=8, rings=5, slot='trim',
                 bone='chest', smooth=False)

    # ——— щит и меч ———
    body.kite_shield(b, hm, 'L', face='cloth2', rim='trim', emblem='element', size=1.0)
    body.longsword(b, hm, 'R', blade=0.9, blade_slot='metal', guard='trim', gem='element')

    tris = b.tris()
    obj = b.build(mats)

    bones = hm.bones()
    back = Vector((0, 0.11 * k, j['neck'].z - 0.03 * k))
    rig.add_chain(bones, 'cape', 'chest', [back, back + Vector((0, 0.04, -0.3)) * k,
                                           back + Vector((0, 0.08, -0.64)) * k, back + Vector((0, 0.12, -1.0)) * k])
    rig.add_chain(bones, 'plume', 'head', pts)
    f0 = Vector((0, fy, hz + 0.02))
    rig.add_chain(bones, 'flap', 'hips', [f0, f0 + Vector((0, -0.01, -0.17)) * k, f0 + Vector((0, -0.02, -0.34)) * k])
    arm = rig.make_armature('ardan_rig', bones)
    rig.bind(obj, arm)
    out = {'objects': [arm, obj], 'height': H, 'tris_raw': tris, 'hm': hm}
    if clips:
        r = motion.Rig(arm, prop_tip={'R': (0.96, 0.02)}, springs=[
            motion.Spring(['cape_1', 'cape_2', 'cape_3'], stiffness=22, damping=6, gravity=14.0, max_angle=80,
                          behind=('chest', 0.06)),
            motion.Spring(['plume_1', 'plume_2', 'plume_3'], stiffness=70, damping=6, gravity=1.0, max_angle=50),
            motion.Spring(['flap_1', 'flap_2'], stiffness=80, damping=9, gravity=2.0, max_angle=40),
        ])
        out['clips'] = motion.bake(r, sword_shield.clips(hm))
    return out


MODELS = {
    'knight': {'kind': 'hero', 'build': build_ardan, 'style': 'bob', 'stance': 'sword_shield'},
}
