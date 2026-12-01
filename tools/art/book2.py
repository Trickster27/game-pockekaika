"""Книга II: главы 7–8 (Стеклянная пустыня, Корни мира) — враги и боссы; новые герои Сахра и Кайлен."""
from kit import *
from mobs import quadruped

SUN = '#ffd36b'
GLASS = '#9ff0e0'
ROOT = '#5fb070'
EYE = '#ff5d7a'


def make(out):
    R = {}

    # ═════════ Глава 7: Стеклянная пустыня ═════════
    # Стеклянный скорпион: янтарный панцирь, хрустальные шипы
    R['glass_scorpion'] = quadruped('glass_scorpion', out, c='#b8863a', belly='#e8c070', eye=GLASS, crystals=GLASS,
                                    horns_c='#6a4a1a', size=1.0, tail_c='#d8a050', top=64,
                                    extra=''.join(shape(f'M{x} -40 L{x + 3} -50 L{x + 6} -40 Z', D.lin('#ffffff', GLASS), sw=1.2) for x in (-18, -6, 6)))

    # Звездоед: парящая пасть с хвостом из звёздной пыли
    start('star_eater')
    parts = [
        part('tail', (0, -30), shape('M-14 -56 Q-24 -28 -14 -6 Q-6 -16 0 -4 Q6 -16 14 -6 Q24 -28 14 -56 Z', D.lin('#5a3a8a', '#120a24')), sway(4, 1.8, 0)),
        part('body', (0, -50), shape('M-24 -54 Q-26 -84 0 -92 Q26 -84 24 -54 Q12 -40 0 -42 Q-12 -40 -24 -54 Z', D.vol('#4a2a6a'))
             + shape('M-16 -62 Q0 -40 16 -62 Q12 -48 0 -44 Q-12 -48 -16 -62 Z', '#0c0718')
             + ''.join(shape(f'M{x} -60 L{x + 2.5} -52 L{x + 5} -60 Z', '#f4ead2', sw=0.8) for x in range(-14, 12, 5))
             + dot(-8, -74, 2.6, SUN, 1) + dot(8, -74, 2.6, SUN, 1) + halo(0, -74, 14, SUN), breathe(0.04, 1.8), breath=True),
        part('armFront', (18, -66), line([(18, -66), (32, -70), (38, -84)], 4, '#4a2a6a') + gem(40, -88, 3.2, SUN), swing(6, 1.8, 0), follow=True, role='weapon'),
        part('glow', (0, -70), halo(0, -70, 20, '#c79cff') + ''.join(dot(x, y, 1.3, '#fff4c8', 0) for x, y in ((-30, -96), (28, -100), (-34, -40), (32, -34))), pulse(0.5, 1.6), follow=True, role='fx'),
    ]
    R['star_eater'] = build(out, 'star_eater', parts, hand=(40, -88), top=100, idle='float')

    # Стеклянный рыцарь: доспех из оплавленного песка, стеклянный клинок
    b = Body(106, 1.25)
    sh_f, sh_b = (19, b.sh + 4), (-19, b.sh + 4)
    R['glass_knight'] = humanoid('glass_knight', out, h=106, build_=1.25, skin='#c8a87a', kind='beast',
                                 legs_kw=dict(pants='#8a6a3a', boots='#4a3418', stance=1.5, armor=True, trim=GLASS),
                                 body=lambda b: torso_m(b, '#c89a50', belt='#4a3418', buckle=GLASS, deco=gem(0, b.chest, 4, GLASS)),
                                 head_kw=dict(eye=GLASS, glow_eyes=GLASS), headgear=lambda b: helm(b, '#d8b070', 'knight', GLASS, GLASS),
                                 back=[('cape', (0, b.sh), cape(b, '#6a4a1a', 0.9, 1.1, tattered=True, inner='#e8c070'), sway(2.4, 3, 0.5))],
                                 back_arm=(pauldron(-19, b.sh + 4, 9, '#d8b070', 2, -1) + arm(sh_b, (-26, b.chest + 6), (-22, b.waist), 6, '#c89a50', '#c8a87a') + rot(-24, b.waist - 2, 0, W_shield_round(13, '#b8863a', GLASS, '#e8c070')), sh_b),
                                 front_arm=(pauldron(19, b.sh + 4, 9, '#d8b070', 2, 1) + arm(sh_f, (26, b.chest + 6), (24, b.waist - 4), 6, '#c89a50', '#c8a87a') + rot(24, b.waist - 4, 20, W_sword(50, '#dffcf6', '#b8863a', '#4a3418', GLASS, 1.2)), sh_f),
                                 hand=(42, b.waist - 52), period=3.2, blink_p=0, idle='heavy')

    # Жрец дюн: песчаная ряса, посох с солнечным серпом
    b = Body(100)
    sh_f, sh_b = (14, b.sh + 3), (-14, b.sh + 3)
    R['dune_priest'] = humanoid('dune_priest', out, h=100, skin='#c8a080', kind='beast',
                                legs_kw=dict(pants='#8a6a4a', boots='#4a3418'),
                                body=lambda b: robe(b, '#c8985a', trim=SUN, open_front='#6a4a2a') + torso_m(b, '#b8884a', belt='#4a3418', buckle=SUN),
                                head_kw=dict(eye=SUN, glow_eyes=SUN),
                                headgear=lambda b: helm(b, '#8a6a4a', 'hood'),
                                back_arm=(arm(sh_b, (-22, b.chest + 2), (-26, b.chest - 8), 5, '#b8884a', '#c8a080'), sh_b),
                                front_arm=(arm(sh_f, (22, b.chest + 6), (22, b.waist - 6), 5, '#b8884a', '#c8a080') + rot(22, b.waist - 6, 4, W_staff(66, '#6a4a2a', SUN, 'crescent')), sh_f),
                                fx=[('sun', (26, b.waist - 72), halo(26, b.waist - 72, 12, SUN), pulse(0.6, 1.4))],
                                hand=(26, b.waist - 72), period=3.2, blink_p=0)

    # Солнцеед (босс главы 7): громада с пастью, рогами и янтарными кристаллами
    start('sun_eater')
    sb = '#6a3a1a'
    parts = [
        part('aura', (0, -60), halo(0, -62, 62, SUN), pulse(0.4, 3)),
        part('legs', (0, -20), line([(-22, -30), (-26, -2)], 13, '#4a2a10') + line([(22, -30), (26, -2)], 13, '#4a2a10'), None),
        part('body', (0, -10), shape('M-46 -20 Q-58 -70 -24 -96 Q0 -110 24 -96 Q58 -70 46 -20 Q24 -26 0 -18 Q-24 -26 -46 -20 Z', D.vol(sb))
             + ''.join(shape(f'M{x} {y} L{x + 4} {y - 14} L{x + 8} {y} Z', D.lin('#fff4c8', '#e8a040'), sw=1.4) for x, y in ((-40, -70), (-30, -88), (24, -88), (34, -70)))
             + halo(0, -56, 16, SUN) + gem(0, -56, 6, '#fff4c8'), breathe(0.025, 2.8), breath=True),
        part('maw', (0, -40), shape('M-26 -44 Q0 -14 26 -44 Q20 -22 0 -16 Q-20 -22 -26 -44 Z', '#1a0a06')
             + ''.join(shape(f'M{x} -40 L{x + 3} -30 L{x + 6} -40 Z', '#f4ead2', sw=1) for x in range(-22, 20, 6)), breathe(0.08, 2.8, 0.5), follow=True),
        part('eyes', (0, -80), shape('M-20 -84 L-8 -78 L-20 -74 Z M20 -84 L8 -78 L20 -74 Z', SUN, sw=1.2) + halo(-14, -79, 8, SUN) + halo(14, -79, 8, SUN), pulse(0.4, 1.4), follow=True, role='head'),
        part('horns', (0, -96), shape('M-26 -92 L-54 -128 L-16 -100 Z M26 -92 L54 -128 L16 -100 Z', D.vol('#e8c070')), sway(1.5, 2.8, 0), follow=True, role='head'),
        part('armFront', (40, -60), line([(40, -60), (56, -44), (58, -24)], 11, sb) + ''.join(line([(56 + i * 3, -24), (58 + i * 4, -14)], 2, '#f4ead2') for i in range(3)), swing(3, 2.8, 0.4), follow=True, role='weapon'),
    ]
    R['sun_eater'] = build(out, 'sun_eater', parts, hand=(58, -18), top=132, idle='heavy')

    # ═════════ Глава 8: Корни мира ═════════
    R['root_horror'] = quadruped('root_horror', out, c='#2a4a2a', belly='#4a6a3a', eye=EYE, crystals=ROOT, mane='#1a301a',
                                 size=1.1, tail_c='#3a5a2a', top=70,
                                 extra=''.join(curve(f'M{x} -40 Q{x + 4} -52 {x + 10} -50', 2.4, '#6a4a2a') for x in (-20, -6, 8)))

    b = Body(108, 1.3)
    sh_f, sh_b = (20, b.sh + 4), (-20, b.sh + 4)
    bark = ''.join(hl(f'M{x} {b.sh + 8} L{x + 2} {b.waist}', '#3a2414', 1.6, 1) for x in (-12, -4, 6, 12))
    R['heart_warden'] = humanoid('heart_warden', out, h=108, build_=1.3, skin='#6a8a5a', kind='beast',
                                 legs_kw=dict(pants='#4a3420', boots='#2a1a10', stance=1.6, armor=True, trim=ROOT),
                                 body=lambda b: torso_m(b, '#6a4a2a', belt='#2a1a10', buckle=ROOT, bulk=1.1, deco=bark + gem(0, b.chest, 4.4, '#9be07a')),
                                 head_kw=dict(eye='#9be07a', glow_eyes='#9be07a'),
                                 headgear=lambda b: horns(b, '#4a3420', 'straight', 1.1),
                                 back=[('leaves', (0, b.sh), ''.join(rot(x, b.sh - 4, a, shape('M0 0 Q-5 -8 0 -16 Q5 -8 0 0 Z', '#5fb070', sw=1.2)) for x, a in ((-18, -30), (-8, -10), (8, 10), (18, 30))), sway(4, 2.6, 0))],
                                 back_arm=(pauldron(-20, b.sh + 4, 10, '#6a4a2a', 2, -1) + arm(sh_b, (-28, b.chest + 6), (-24, b.waist), 7, '#6a4a2a', '#6a8a5a'), sh_b),
                                 front_arm=(pauldron(20, b.sh + 4, 10, '#6a4a2a', 2, 1) + arm(sh_f, (28, b.chest + 6), (26, b.waist - 6), 7, '#6a4a2a', '#6a8a5a') + rot(26, b.waist - 6, 16, W_hammer(46, '#8a6a4a', '#3a2414', '#9be07a')), sh_f),
                                 hand=(40, b.waist - 50), period=3.4, idle='heavy', blink_p=0)

    start('devourer_spawn')
    parts = [
        part('tendrils', (0, -16), ''.join(curve(f'M{x} -24 Q{x + d} -8 {x + d * 2} -4', 3.4, '#3a1a4a') for x, d in ((-14, -6), (-4, -2), (6, 3), (14, 6))), sway(6, 1.6, 0)),
        part('body', (0, -50), shape('M-26 -50 Q-28 -82 0 -88 Q28 -82 26 -50 Q14 -30 0 -32 Q-14 -30 -26 -50 Z', D.vol('#3a1a4a'))
             + shape('M-16 -60 Q0 -76 16 -60 Q0 -44 -16 -60 Z', '#f0e6ff', sw=1.6) + dot(0, -60, 6, EYE, 1.2) + dot(0, -60, 2.4, '#0d0912', 0)
             + halo(0, -60, 14, EYE), breathe(0.04, 2), breath=True),
        part('glow', (0, -60), halo(0, -60, 22, '#c79cff'), pulse(0.5, 1.4), follow=True, role='fx'),
    ]
    R['devourer_spawn'] = build(out, 'devourer_spawn', parts, hand=(0, -60), top=92, idle='float')

    # Аватар Пожирателя (финальный босс): космическая громада с короной рогов и множеством глаз
    start('devourer_avatar')
    dv = '#1a1030'
    eyes = ''.join(halo(x, y, 5, EYE) + dot(x, y, 2, '#ffd9e0', 0.8) for x, y in ((-30, -60), (30, -60), (-18, -80), (18, -80), (0, -96)))
    stars = ''.join(dot(x, y, r, '#fff4c8', 0) for x, y, r in ((-56, -118, 1.8), (54, -120, 2), (58, -40, 1.4), (-60, -50, 1.6), (34, -134, 1.2), (-30, -138, 1.4)))
    parts = [
        part('cosmos', (0, -70), halo(0, -70, 72, '#7a3aff') + stars, pulse(0.4, 3.2)),
        part('tendrils', (0, -10), ''.join(curve(f'M{x} -10 Q{x + d} 6 {x + d * 2} -2', 6, '#2a1848') for x, d in ((-40, -10), (-20, -8), (0, 4), (20, 8), (40, 10))), sway(5, 2, 0)),
        part('body', (0, -10), shape('M-52 -6 Q-66 -66 -28 -100 Q0 -120 28 -100 Q66 -66 52 -6 Q26 -16 0 -6 Q-26 -16 -52 -6 Z', D.vol(dv)) + eyes, breathe(0.025, 3), breath=True),
        part('maw', (0, -40), shape('M-30 -42 Q0 -8 30 -42 Q24 -18 0 -10 Q-24 -18 -30 -42 Z', '#05030a')
             + ''.join(shape(f'M{x} -38 L{x + 3} -26 L{x + 6} -38 Z', '#efe6cf', sw=1) for x in range(-26, 24, 6)) + halo(0, -26, 12, EYE), breathe(0.08, 3, 0.5), follow=True),
        part('crown', (0, -104), ''.join(shape(f'M{x} -100 L{x + d} -140 L{x + d * 0.4 + 6} -104 Z', D.vol('#3a2856')) for x, d in ((-34, -14), (-16, -6), (4, 6), (24, 14))), sway(1.2, 3, 0), follow=True, role='head'),
    ]
    R['devourer_avatar'] = build(out, 'devourer_avatar', parts, hand=(0, -26), top=144, idle='heavy')

    # ═════════ Новые герои ═════════
    # Сахра, дочь дюн: песчаные шелка, повязка, посох с солнечным диском
    b = Body(102, 1.0, True)
    skin = '#c8905a'
    sh_f, sh_b = (11, b.sh + 3), (-11, b.sh + 3)
    sunstaff = W_staff(70, '#8a5a2a', SUN, 'claw')
    R['sahra'] = humanoid(
        'sahra', out, h=102, female=True, skin=skin, hair_style='long', hair_c='#2a1408',
        legs_kw=dict(pants='#e8c070', boots='#8a5a2a', trim=SUN),
        body=lambda b: skirt(b, '#c8343c', 0.85, 1.2, slit=True, trim=SUN) + torso_f(b, '#e8a040', trim=SUN, skin=skin, belt='#8a5a2a', bust=1.0,
                                                                                   deco=gem(0, b.chest + 8, 2.4, '#ff7a2a')),
        back=[('veil', (0, b.sh), cape(b, '#f0d090', 0.8, 1.2, inner='#c8343c'), sway(3, 2.8, 0.5))],
        head_kw=dict(eye='#ffb347', lips='#a8343a'),
        headgear=lambda b: helm(b, '#e8c070', 'circlet', SUN, '#ff7a2a'),
        back_arm=(arm(sh_b, (-18, b.chest + 4), (-22, b.chest - 8), 4.2, None, skin, cuff=SUN) + halo(-24, b.chest - 12, 8, '#ffb347'), sh_b),
        front_arm=(arm(sh_f, (20, b.chest + 4), (22, b.waist - 6), 4.2, None, skin, cuff=SUN) + rot(22, b.waist - 6, 6, sunstaff), sh_f),
        fx=[('sun', (26, b.waist - 76), halo(26, b.waist - 76, 14, SUN), pulse(0.6, 1.6)),
            ('sand', (0, 0), ''.join(dot(x, y, 1.2, '#e8c070', 0) for x, y in ((-30, -20), (28, -30), (-20, -50), (34, -60))), sway(6, 2.4, 0))],
        hand=(26, b.waist - 76), period=2.8, hair_sway=5, top=112)

    # Кайлен, звёздный странник: дорожный плащ, лук со звёздной тетивой
    b = Body(104, 1.05)
    skin = '#f0d0b0'
    sh_f, sh_b = (13, b.sh + 3), (-13, b.sh + 3)
    R['kaelen'] = humanoid(
        'kaelen', out, h=104, build_=1.05, skin=skin, hair_style='short', hair_c='#d8d0e8',
        legs_kw=dict(pants='#2a3450', boots='#3a2a1a', stance=1.3),
        body=lambda b: torso_m(b, '#3a4a70', belt='#3a2a1a', buckle='#bfe0ff', deco=gem(0, b.chest, 3, '#bfe0ff')),
        back=[('cape', (0, b.sh), cape(b, '#1a2440', 0.95, 1.1, inner='#bfe0ff'), sway(2.6, 3, 0.5)),
              ('quiver', (-10, b.sh), rot(-12, b.sh + 10, -20, shape('M-4 0 L4 0 L4 26 L-4 26 Z', '#6b4a2b')), None)],
        head_kw=dict(eye='#7fb8ff'),
        back_arm=(arm(sh_b, (-20, b.chest + 2), (-28, b.chest - 6), 4.6, '#3a4a70', skin), sh_b),
        front_arm=(arm(sh_f, (22, b.chest), (30, b.sh - 4), 4.6, '#3a4a70', skin) + rot(30, b.sh - 4, 0, W_bow(54, '#d8d0e8', '#bfe0ff', True, '#bfe0ff')), sh_f),
        fx=[('stars', (0, b.hy), ''.join(dot(x, y, 1.4, '#fff4c8', 0) for x, y in ((-34, -110), (36, -104), (-40, -80))), pulse(0.5, 2.2))],
        hand=(34, b.sh - 4), period=2.8, hair_sway=3, top=110)

    return R
