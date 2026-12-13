"""Торвальд, Рунный Молот (Кузня, защитник, Камень, легендарный). Раса — гном.

«Выковал первую печать, сдерживающую Мглу.»
Силуэт «наковальня»: низкий и широкий, огромные круглые наплечники, рогатый шлем с горящей руной,
белая борода до пояса с золотыми кольцами на косах, двуручный рунный молот. Сталь с голубым отливом,
кожа и золото кузни; руны и глаза светятся холодным голубым.
"""
import math

from mathutils import Vector

from lib import body, materials, mesh, motion, palette, rig
from lib.movesets import hammer2h

H = 1.45


def build_torvald(clips=True):
    hm = rig.Humanoid(height=H, build='dwarf')
    j, k = hm.j, H / 1.8
    colors = palette.palette_for('forge', 'stone', '#d9a47e', hair='#ece6da', brow='#ece6da',
                                 metal='#a9b4ca', metal_dark='#6a7592', cloth1='#8a97b2', cloth2='#4a4f66',
                                 cloth3='#7a4a2a', leather='#3a2618', wood='#5a3a22', trim='#d9a94a',
                                 bone='#e6dcc4', element='#7fe7ff', element2='#dffaff', gem='#7fe7ff',
                                 misc1='#c9c2b4')
    mats = materials.toon_materials('torvald', colors)
    b = mesh.Builder('torvald')

    # ——— корпус: кираса с руной, кольчуга ниже, широкий пояс ———
    prof = body.torso(b, hm, slot='metal', chest=1.1, belly=1.15, depth=0.95, segs=12, top_r=0.085,
                      split=j['hips'].z + 0.07 * k, lower_slot='metal_dark')
    cz, hz, sz = j['chest'].z, j['hips'].z, j['spine'].z
    S = lambda z, x, pad=0.008: body.surface(prof, z, x, -1, pad)  # noqa: E731
    # грудная пластина-накладка (сине-стальная) и руна
    zs = [sz - 0.01 * k, sz + 0.06 * k, cz + 0.02 * k, cz + 0.11 * k]
    rows = [[S(z, x * k) for x in (-0.11, -0.055, 0, 0.055, 0.11)] for z in reversed(zs)]
    b.sheet(rows, 0.012 * k, slot='cloth1', bones=['chest', 'chest', 'spine', 'spine'], normal_hint=(0, -1, 0))
    rc = S(cz + 0.03 * k, 0, 0.02 * k)
    b.plate([(-0.022, -0.05), (0.022, -0.05), (0.0, 0.06)], 0.006, rc, (1, 0, 0), (0, 0, 1), slot='element',
            bone='chest', glow=True)
    b.plate([(-0.006, -0.07), (0.006, -0.07), (0.006, 0.02), (-0.006, 0.02)], 0.007, rc, (1, 0, 0), (0, 0, 1),
            slot='element', bone='chest', glow=True)
    body.belt(b, hm, slot='leather', buckle='trim', gem='element', r=0.2 * k)
    # кольчужный подол спереди и сзади (качается), кожаная юбка-фартук
    for name, sgn in (('flap', -1), ('flapb', 1)):
        y0 = sgn * (abs(S(hz, 0).y) + 0.006)
        rows = []
        for r in range(4):
            t = r / 3
            z = hz + 0.02 * k - 0.26 * k * t
            rows.append([Vector((x * k * (1 + 0.1 * t), y0 + sgn * 0.02 * t, z)) for x in (-0.13, -0.045, 0.045, 0.13)])
        b.sheet(rows, 0.012 * k, slot='metal_dark' if sgn > 0 else 'cloth3',
                bones=['hips', f'{name}_1', f'{name}_2', f'{name}_2'], normal_hint=(0, sgn, 0))
    body.tassets(b, hm, slot='metal', trim='trim', rows=2, width=0.15)

    # ——— руки: рукава, наручи, кожаные перчатки ———
    for s in 'LR':
        body.arm(b, hm, s, upper='cloth2', fore='cloth2', r=(0.06, 0.05, 0.04))
        w, e = j[f'wrist_{s}'], j[f'elbow_{s}']
        b.limb(w + (e - w) * 0.04, w + (e - w) * 0.62, 0.05 * k * hm.girth, 0.056 * k * hm.girth, segs=8,
               slot='metal', bone=f'forearm_{s}', smooth=False)
        for t in (0.08, 0.56):
            b.limb(w + (e - w) * (t - 0.03), w + (e - w) * (t + 0.03), 0.058 * k * hm.girth, 0.058 * k * hm.girth,
                   segs=8, slot='trim', bone=f'forearm_{s}', smooth=False)
        body.pauldron(b, hm, s, slot='metal', trim='trim', size=1.3, layers=2)
        b.fist(hm, s, slot='leather', knuckle_slot='leather', glove=True)

    # ——— ноги: короткие и крепкие, сапоги с окованными носами ———
    for s in 'LR':
        body.leg(b, hm, s, thigh='cloth2', shin='cloth2', r=(0.085, 0.066, 0.052))
        body.boot(b, hm, s, slot='leather', sole='black', cuff='metal', size=1.25)
        a = j[f'ankle_{s}']
        b.sphere(0.05 * k * 1.25, Vector((a.x, j[f'toe_{s}'].y + 0.02 * k, 0.03 * k)), scale=(1, 1.1, 0.7), segs=8,
                 rings=5, slot='metal', bone=f'foot_{s}', smooth=False)

    # ——— голова: нос, брови, горящие глаза, шлем с рогами и руной ———
    pts = body.head(b, hm, skin='skin', ears='human', brow=1.6, jaw=1.15, nose=1.8, eyes='glow')
    hk, hc = pts['k'], pts['center']
    helm = [(1.06, -0.01), (1.07, 0.04), (1.0, 0.085), (0.8, 0.125), (0.45, 0.15), (0.0, 0.158)]
    b.lathe([(r * 0.105 * hk, hc.z + z * hk, 1.0, 0.0) for r, z in helm], at=(0, hc.y + 0.004, 0), slot='metal',
            bone='head', segs=12, smooth=False)
    b.lathe([(0.113 * hk, hc.z - 0.018 * hk, 1.0), (0.116 * hk, hc.z + 0.012 * hk, 1.0)], at=(0, hc.y + 0.004, 0),
            slot='trim', bone='head', segs=12, cap=False, smooth=False)
    for i in range(3):  # гребень-полоса по куполу
        a = math.radians(-60 + 60 * i)
        p = hc + Vector((0, math.sin(a) * 0.12, math.cos(a) * 0.125)) * hk
        b.box((0.024 * hk, 0.05 * hk, 0.012 * hk), p, slot='trim', bone='head', rot=(math.degrees(-a), 0, 0))
    # наносник и руна на лбу
    b.plate([(-0.012, 0.03), (0.012, 0.03), (0.008, -0.07), (-0.008, -0.07)], 0.012 * hk,
            hc + Vector((0, -0.115, 0.0)) * hk, (1, 0, 0), (0, -0.15, 1), slot='metal', bone='head')
    rf = hc + Vector((0, -0.118, 0.065)) * hk
    b.plate([(-0.02, -0.022), (0.02, -0.022), (0.0, 0.03)], 0.008 * hk, rf, (1, 0, 0), (0, -0.4, 1), slot='element',
            bone='head', glow=True)
    # рога: наружу, вверх и вперёд кончиками (как у старого арта)
    for sx in (1, -1):
        hp = [hc + Vector((sx * 0.1, 0.0, 0.06)) * hk, hc + Vector((sx * 0.17, -0.01, 0.1)) * hk,
              hc + Vector((sx * 0.21, -0.03, 0.18)) * hk, hc + Vector((sx * 0.2, -0.07, 0.25)) * hk]
        b.tube(hp, [0.032 * hk, 0.026 * hk, 0.016 * hk, 0.002], segs=7, slot='bone', bones='head')
        b.tube([hp[0] - Vector((sx * 0.012, 0, 0)) * hk, hp[0] + Vector((sx * 0.02, 0, 0)) * hk], 0.036 * hk, segs=7,
               slot='trim', bones='head')
    # усы и борода: широкая волна от скул до пояса, две косы с золотыми кольцами
    for sx in (1, -1):
        m = [hc + Vector((sx * 0.012, -0.112, -0.035)) * hk, hc + Vector((sx * 0.05, -0.11, -0.05)) * hk,
             hc + Vector((sx * 0.085, -0.095, -0.09)) * hk, hc + Vector((sx * 0.09, -0.08, -0.14)) * hk]
        b.tube(m, [0.016 * hk, 0.02 * hk, 0.015 * hk, 0.004 * hk], segs=6, slot='hair', bones='head')
    bz = hc + Vector((0, -0.07, -0.09)) * hk
    beard = [bz, bz + Vector((0, -0.04, -0.1)) * k, bz + Vector((0, -0.05, -0.24)) * k, bz + Vector((0, -0.045, -0.36)) * k]
    b.tube(beard, [0.085 * hk, 0.105 * k, 0.085 * k, 0.03 * k], segs=9, slot='hair', bones=['head', 'beard_1', 'beard_2',
                                                                                               'beard_3'],
           flat=1.35, up=(0, -1, 0))
    b.sphere(0.08 * hk, hc + Vector((0, -0.07, -0.085)) * hk, scale=(1.25, 0.8, 0.8), segs=10, rings=6, slot='hair',
             bone='head')
    for sx in (1, -1):
        br = [p + Vector((sx * 0.045 * k, -0.012 * k, 0)) for p in beard[1:]]
        br.append(br[-1] + Vector((0, 0.005, -0.08)) * k)
        b.tube(br, [0.028 * k, 0.024 * k, 0.02 * k, 0.012 * k], segs=6, slot='hair',
               bones=['beard_1', 'beard_2', 'beard_3', 'beard_3'])
        ring = br[-2] + (br[-1] - br[-2]) * 0.3
        b.tube([ring + Vector((0, 0, 0.018)) * k, ring - Vector((0, 0, 0.018)) * k], 0.026 * k, segs=7, slot='trim',
               bones='beard_3')

    # ——— молот ———
    lhand = body.warhammer(b, hm, 'R', haft=0.98, head_slot='metal', haft_slot='wood', band='trim', rune='element',
                           below=0.40, head=1.45)
    del lhand

    tris = b.tris()
    obj = b.build(mats)

    bones = hm.bones()
    rig.add_chain(bones, 'beard', 'head', beard)
    for name, sgn in (('flap', -1), ('flapb', 1)):
        f0 = Vector((0, sgn * (abs(S(hz, 0).y) + 0.006), hz + 0.02 * k))
        rig.add_chain(bones, name, 'hips', [f0, f0 + Vector((0, sgn * 0.01, -0.13)) * k,
                                            f0 + Vector((0, sgn * 0.02, -0.26)) * k])
    arm = rig.make_armature('torvald_rig', bones)
    rig.bind(obj, arm)
    out = {'objects': [arm, obj], 'height': H, 'tris_raw': tris, 'hm': hm}
    if clips:
        r = motion.Rig(arm, two_hand=('hand_L', 'prop_R', (0.0, -0.24 * k, 0.0), 180.0),
                       prop_tip={'R': (0.92 * k, 0.17 * k)}, springs=[
            motion.Spring(['beard_1', 'beard_2', 'beard_3'], stiffness=70, damping=8, gravity=5.0, max_angle=40,
                          behind=None, ground=0.05),
            motion.Spring(['flap_1', 'flap_2'], stiffness=70, damping=9, gravity=4.0, max_angle=40),
            motion.Spring(['flapb_1', 'flapb_2'], stiffness=70, damping=9, gravity=4.0, max_angle=40),
        ])
        out['clips'] = motion.bake(r, hammer2h.clips(hm))
    return out


MODELS = {
    'torvald': {'kind': 'hero', 'build': build_torvald, 'style': 'heavy', 'stance': 'hammer2h'},
}
