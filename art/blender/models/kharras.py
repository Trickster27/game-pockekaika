"""Кхаррас, Князь Пепла (Бездна, атакующий, Огонь, легендарный). Раса — демон.

«Ушёл из Бездны, когда понял, что Мгла сожрёт и её.»
Силуэт «клин»: широкие плечи и голый торс, перепончатые крылья, чёрные рога назад, светлые
вздыбленные волосы, хвост с наконечником-пикой. Пальцы с когтями, в правой ладони живёт пламя.
Красная кожа, тёмные штаны, золото пояса и ожерелья, глаза горят.
"""
import math

from mathutils import Vector

from lib import body, materials, mesh, motion, palette, rig
from lib.movesets import claws

H = 1.95


def build_kharras(clips=True):
    hm = rig.Humanoid(height=H, build='normal')
    j, k = hm.j, H / 1.8
    colors = palette.palette_for('abyss', 'fire', '#c23b32', hair='#f2d36b', brow='#5a1a18',
                                 cloth1='#a8262a', cloth2='#2a1216', trim='#e8a840', leather='#1e1014',
                                 flesh='#6e1a22', bone='#2a1a1c', black='#140c10', element='#ff7a2a',
                                 element2='#ffe08a', misc1='#ffb347')
    mats = materials.toon_materials('kharras', colors)
    b = mesh.Builder('kharras')

    # ——— торс: голая грудь с рельефом, штаны ниже пояса ———
    prof = body.torso(b, hm, slot='skin', chest=1.2, belly=0.92, segs=12, top_r=0.08,
                      split=j['hips'].z + 0.06, lower_slot='cloth2')
    cz, hz, sz = j['chest'].z, j['hips'].z, j['spine'].z
    S = lambda z, x, pad=0.0: body.surface(prof, z, x, -1, pad)  # noqa: E731
    for sx in (1, -1):  # грудные мышцы
        p = S(cz + 0.045 * k, sx * 0.06 * k, -0.012 * k)
        b.sphere(0.07 * k, p, scale=(1.05, 0.45, 0.72), segs=10, rings=6, slot='skin', bone='chest')
    for row in range(3):  # пресс
        z = sz + (0.06 - 0.055 * row) * k
        for sx in (1, -1):
            p = S(z, sx * 0.026 * k, -0.006 * k)
            b.sphere(0.026 * k, p, scale=(1.0, 0.45, 0.85), segs=6, rings=4, slot='skin',
                     bone='chest' if row == 0 else 'spine')
    # ожерелье: золотая цепь у основания шеи, огненный камень
    nz = j['neck'].z
    ring = [Vector((math.sin(a) * 0.105 * k, -math.cos(a) * 0.085 * k + 0.012 * k, nz - 0.055 * k - 0.03 * k * math.cos(a)))
            for a in [i / 12 * 2 * math.pi for i in range(13)]]
    b.tube(ring, 0.009 * k, segs=5, slot='trim', bones='chest', cap=False)
    pend = ring[0] + Vector((0, -0.012 * k, -0.03 * k))
    b.plate([(0, 0.02), (0.016, -0.004), (0, -0.03), (-0.016, -0.004)], 0.012 * k, pend, (1, 0, 0), (0, 0, 1),
            slot='element', bone='chest', glow=True, bevel=0.5)
    body.neck(b, hm, slot='skin', r=0.058)
    body.belt(b, hm, slot='trim', buckle='trim', gem='element')
    # набедренная повязка спереди и сзади (качается)
    fy = S(hz + 0.02, 0).y - 0.01
    for name, y0, sgn in (('flap', fy, -1), ('flapb', -fy, 1)):
        rows = []
        for r in range(4):
            t = r / 3
            z = hz + 0.01 - 0.4 * k * t
            rows.append([Vector((x * k * (1 - 0.15 * t), y0 + sgn * 0.02 * t, z)) for x in (-0.08, -0.027, 0.027, 0.08)])
        b.sheet(rows, 0.01 * k, slot='cloth1', bones=['hips', f'{name}_1', f'{name}_2', f'{name}_2'],
                normal_hint=(0, sgn, 0))
        rows = [[Vector((x * k * 0.85, y0 + sgn * (0.006 + 0.02), hz - 0.37 * k)) for x in (-0.08, 0.08)],
                [Vector((x * k * 0.85, y0 + sgn * (0.006 + 0.022), hz - 0.4 * k)) for x in (-0.08, 0.08)]]
        b.sheet(rows, 0.012 * k, slot='trim', bones=[f'{name}_2', f'{name}_2'], normal_hint=(0, sgn, 0))

    # ——— руки: могучие, золотые браслеты, когти ———
    for s in 'LR':
        body.arm(b, hm, s, upper='skin', fore='skin', r=(0.058, 0.047, 0.035))
        w, e = j[f'wrist_{s}'], j[f'elbow_{s}']
        for t, rr in ((0.08, 0.044), (0.2, 0.046)):
            b.limb(w + (e - w) * (t - 0.04), w + (e - w) * (t + 0.04), rr * k, rr * k, segs=8, slot='trim',
                   bone=f'forearm_{s}', smooth=False)
        sh = j[f'shoulder_{s}']
        sx = 1 if s == 'L' else -1
        b.limb(sh + Vector((sx * 0.01, 0, -0.12)) * k, sh + Vector((sx * 0.01, 0, -0.07)) * k, 0.064 * k, 0.064 * k,
               segs=8, slot='trim', bone=f'upper_arm_{s}', smooth=False)
        b.open_hand(hm, s, slot='skin', claw_slot='black', spread=16, curl=34, claw=0.032)
    # пламя в правой ладони: язык огня растёт из ладони (по нормали ладони) и светится
    o, X, Y, Z = hm.hand_frame('R')
    c = o + Z * 0.05 * k - X * 0.055 * k
    b.sphere(0.04 * k, c, segs=8, rings=6, slot='element', bone='hand_R', glow=True)
    b.sphere(0.024 * k, c - X * 0.01 * k, segs=6, rings=4, slot='element2', bone='hand_R', glow=True)
    for i, (dz, dy, ln, r) in enumerate(((0.0, 0.0, 0.13, 0.03), (0.025, 0.02, 0.09, 0.02), (-0.02, -0.02, 0.10, 0.02),
                                         (0.01, -0.03, 0.07, 0.016))):
        p0 = c + Z * dz * k + Y * dy * k
        b.limb(p0, p0 - X * ln * k + Z * 0.01 * k, r * k, 0.001, segs=6, slot='element' if i else 'misc1',
               bone='hand_R', glow=True)

    # ——— ноги: штаны, сапоги с золотым отворотом ———
    for s in 'LR':
        body.leg(b, hm, s, thigh='cloth2', shin='cloth2', r=(0.08, 0.056, 0.044))
        body.boot(b, hm, s, slot='leather', sole='black', cuff='trim')

    # ——— голова: демон с горящими глазами, рогами и вздыбленными волосами ———
    pts = body.head(b, hm, skin='skin', ears='pointed', brow=1.5, jaw=1.12, nose=1.1, eyes='glow')
    hk = pts['k']
    hc = pts['center']
    # клыки
    for sx in (1, -1):
        p = hc + Vector((sx * 0.018, -0.1, -0.075)) * hk
        b.limb(p, p + Vector((0, -0.004, -0.022)) * hk, 0.006 * hk, 0.001, segs=4, slot='white', bone='head',
               smooth=False)
    # рога: от лба наружу, вверх и назад
    for sx in (1, -1):
        hp = [hc + Vector((sx * 0.055, -0.05, 0.075)) * hk, hc + Vector((sx * 0.1, -0.03, 0.135)) * hk,
              hc + Vector((sx * 0.13, 0.04, 0.2)) * hk, hc + Vector((sx * 0.12, 0.14, 0.24)) * hk,
              hc + Vector((sx * 0.1, 0.22, 0.22)) * hk]
        b.tube(hp, [0.03 * hk, 0.026 * hk, 0.019 * hk, 0.011 * hk, 0.002], segs=7, slot='black', bones='head')
        for t in (1, 2):  # кольца-наросты
            b.tube([hp[t] - (hp[t + 1] - hp[t]) * 0.08, hp[t] + (hp[t + 1] - hp[t]) * 0.08],
                   (0.03 if t == 1 else 0.022) * hk, segs=7, slot='bone', bones='head')
    # волосы: шипастая грива назад-вверх
    rnd = [0.0, 0.7, -0.5, 0.35, -0.2, 0.9, -0.8, 0.15, 0.55, -0.35, 0.25, -0.65, 0.45, -0.1]
    n = 0
    for ring_i, (el, cnt, ln) in enumerate(((60, 5, 0.12), (35, 6, 0.14), (8, 6, 0.13))):
        for i in range(cnt):
            az = math.radians(-70 + 140 * i / max(1, cnt - 1) + rnd[n % len(rnd)] * 8)
            n += 1
            e = math.radians(el)
            d = Vector((math.sin(az) * math.cos(e), math.cos(az) * math.cos(e) * 0.9 + 0.25, math.sin(e)))
            if ring_i == 0:
                d = Vector((d.x, d.y + 0.2, d.z)).normalized()
            d.normalize()
            base = hc + d * 0.085 * hk + Vector((0, 0.01, 0.01)) * hk
            tip = base + (d + Vector((0, 0.55, 0.35))).normalized() * ln * hk
            b.limb(base, tip, 0.032 * hk, 0.002, segs=5, slot='hair', bone='head', smooth=False)
    b.sphere(0.1 * hk, hc + Vector((0, 0.012, 0.035)) * hk, scale=(0.92, 1.0, 0.85), segs=10, rings=6, slot='hair',
             bone='head')

    # ——— крылья: кожистые, перепонка между «пальцами» ———
    wing_pts = {}
    for s, sx in (('L', 1), ('R', -1)):
        root = Vector((sx * 0.07, 0.11, cz + 0.13)) * 1.0
        root.z = cz + 0.13 * k
        root.x, root.y = sx * 0.07 * k, 0.1 * k
        lead = [root, root + Vector((sx * 0.22, 0.2, 0.30)) * k, root + Vector((sx * 0.55, 0.30, 0.38)) * k,
                root + Vector((sx * 0.86, 0.40, 0.05)) * k]
        wing_pts[s] = lead
        bones = ['chest', f'wing{s}_1', f'wing{s}_2', f'wing{s}_3']
        # кости крыла (спицы)
        b.tube(lead, [0.035 * k, 0.03 * k, 0.022 * k, 0.004 * k], segs=6, slot='bone', bones=bones)
        # пальцы-спицы от «запястья» вниз — край перепонки зубцами
        wr = lead[2]
        fingers = [wr + Vector((sx * 0.26, 0.10, -0.55)) * k, wr + Vector((sx * 0.06, 0.05, -0.62)) * k,
                   wr + Vector((-sx * 0.16, 0.0, -0.52)) * k]
        for f in fingers:
            b.tube([wr, wr + (f - wr) * 0.5, f], [0.014 * k, 0.010 * k, 0.003 * k], segs=5, slot='bone',
                   bones=[f'wing{s}_2', f'wing{s}_3', f'wing{s}_3'])
        # перепонка: ряды от корня к кончику; в ряду — от передней кромки к задней (зубцы между пальцами)
        trail_root = root + Vector((sx * 0.02, 0.03, -0.34)) * k
        rows = [
            [lead[0], (lead[0] + trail_root) / 2, trail_root],
            [lead[1], lead[1] + Vector((sx * -0.02, 0.0, -0.32)) * k, fingers[2] + Vector((sx * -0.05, 0, 0.12)) * k],
            [lead[2], (lead[2] + fingers[1]) / 2 + Vector((0, 0, 0.06)) * k, fingers[1]],
            [(lead[2] + lead[3]) / 2, (lead[2] + fingers[0]) / 2 + Vector((sx * 0.1, 0, 0.1)) * k, fingers[0]],
            [lead[3], lead[3] + Vector((-sx * 0.02, 0, -0.06)) * k, lead[3] + Vector((-sx * 0.03, 0, -0.1)) * k],
        ]
        b.sheet(rows, 0.008 * k, slot='flesh', bones=['chest', f'wing{s}_1', f'wing{s}_2', f'wing{s}_3',
                                                       f'wing{s}_3'], normal_hint=(0, 1, 0), smooth=False)
        # коготь на сгибе крыла
        b.limb(lead[2], lead[2] + Vector((sx * 0.02, -0.02, 0.07)) * k, 0.016 * k, 0.001, segs=5, slot='black',
               bone=f'wing{s}_2', smooth=False)

    # ——— хвост с наконечником-пикой ———
    t0 = Vector((0, 0.11 * k, hz - 0.02 * k))
    tail = [t0, t0 + Vector((0, 0.16, -0.12)) * k, t0 + Vector((0, 0.32, -0.36)) * k,
            t0 + Vector((0.02, 0.44, -0.62)) * k, t0 + Vector((0.05, 0.62, -0.80)) * k]
    b.tube(tail, [0.045 * k, 0.036 * k, 0.026 * k, 0.017 * k, 0.01 * k], segs=7, slot='skin',
           bones=['hips', 'tail_1', 'tail_2', 'tail_3', 'tail_4'])
    tip = tail[-1]
    d = (tail[-1] - tail[-2]).normalized()
    side = d.cross(Vector((0, 0, 1))).normalized() if abs(d.z) < 0.95 else Vector((1, 0, 0))
    b.plate([(0, -0.01), (0.05, 0.04), (0, 0.12), (-0.05, 0.04)], 0.014 * k, tip, side, d, slot='black',
            bone='tail_4', bevel=0.6)

    tris = b.tris()
    obj = b.build(mats)

    bones = hm.bones()
    for s in 'LR':
        rig.add_chain(bones, f'wing{s}', 'chest', wing_pts[s])
    rig.add_chain(bones, 'tail', 'hips', tail)
    f0 = Vector((0, fy, hz + 0.01))
    rig.add_chain(bones, 'flap', 'hips', [f0, f0 + Vector((0, -0.01, -0.2)) * k, f0 + Vector((0, -0.02, -0.4)) * k])
    f0 = Vector((0, -fy, hz + 0.01))
    rig.add_chain(bones, 'flapb', 'hips', [f0, f0 + Vector((0, 0.01, -0.2)) * k, f0 + Vector((0, 0.02, -0.4)) * k])
    arm = rig.make_armature('kharras_rig', bones)
    rig.bind(obj, arm)
    out = {'objects': [arm, obj], 'height': H, 'tris_raw': tris, 'hm': hm}
    if clips:
        r = motion.Rig(arm, springs=[
            motion.Spring(['tail_1', 'tail_2', 'tail_3', 'tail_4'], stiffness=30, damping=5, gravity=4.0,
                          max_angle=55),
            motion.Spring(['flap_1', 'flap_2'], stiffness=60, damping=8, gravity=4.0, max_angle=45),
            motion.Spring(['flapb_1', 'flapb_2'], stiffness=60, damping=8, gravity=4.0, max_angle=45),
            motion.Spring(['wingL_3', 'wingR_3'], stiffness=110, damping=8, gravity=0.5, max_angle=25),
        ])
        out['clips'] = motion.bake(r, claws.clips(hm))
    return out


MODELS = {
    'demon': {'kind': 'hero', 'build': build_kharras, 'style': 'bob', 'stance': 'claws'},
}
