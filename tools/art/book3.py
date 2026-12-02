"""Книги III–IV (главы 9–18): враги и боссы. Боссы Морана, Орвин, Ирэль и Игнар — ещё и арт искупленных героев.

Персонажи собраны из заготовок ниже (рыцарь, заклинатель, лучник, громила, дух, зверь, громада) —
каждому свои цвета, оружие и детали, чтобы глава читалась по силуэту и палитре.
"""
from kit import *
from mobs import quadruped

ICE = '#bfe8ff'
FROST = '#7fc8f0'
OATH = '#f0d890'
ROT = '#9be07a'
BRASS = '#d8a040'
STEAM = '#e8e0d0'
MOON = '#e8eeff'
SILVER = '#c8d0e8'
SEA = '#4fd6e0'
FLAME = '#ff8a3a'
DREAM = '#ffc8f0'
VOID = '#c88aff'
BLOOD = '#ff5d7a'
STAR = '#fff4c8'


# ———————————————————— заготовки ————————————————————

def knight(R, out, key, *, armor, trim, eye, skin='#d8c0a8', h=106, build_=1.25, cape_c=None, helm_kind='knight',
           weapon=None, shield=None, glow=None, idle='heavy', pants=None, boots=None, deco='', horns_c=None, tattered=True):
    """Латник: шлем, наплечники, оружие в руке и щит (или вторая рука)."""
    b = Body(h, build_)
    sh_f, sh_b = (19, b.sh + 4), (-19, b.sh + 4)
    weapon = weapon or W_sword(50, '#eef2f8', trim, '#4a3418', glow, 1.2)
    back = []
    if cape_c:
        back.append(('cape', (0, b.sh), cape(b, cape_c, 0.95, 1.1, tattered=tattered, inner=dark(cape_c, 0.3)), sway(2.4, 3, 0.5)))
    back_arm = pauldron(-19, b.sh + 4, 9, armor, 2, -1) + arm(sh_b, (-26, b.chest + 6), (-22, b.waist), 6, armor, skin)
    if shield:
        back_arm += rot(-24, b.waist - 2, 0, shield)
    hg = (lambda b: helm(b, armor, helm_kind, trim, eye) + (horns(b, horns_c, 'curl', 0.9) if horns_c else ''))
    fx = [('glow', (0, b.chest), halo(0, b.chest, 20, glow), pulse(0.4, 2.4))] if glow else None
    R[key] = humanoid(key, out, h=h, build_=build_, skin=skin, kind='beast',
                      legs_kw=dict(pants=pants or dark(armor, 0.3), boots=boots or dark(armor, 0.5), stance=1.5, armor=True, trim=trim),
                      body=lambda b: torso_m(b, armor, belt=dark(armor, 0.5), buckle=trim, deco=deco + gem(0, b.chest, 4, eye)),
                      head_kw=dict(eye=eye, glow_eyes=eye), headgear=hg, back=back,
                      back_arm=(back_arm, sh_b),
                      front_arm=(pauldron(19, b.sh + 4, 9, armor, 2, 1) + arm(sh_f, (26, b.chest + 6), (24, b.waist - 4), 6, armor, skin)
                                 + rot(24, b.waist - 4, 20, weapon), sh_f),
                      fx=fx, hand=(42, b.waist - 52), period=3.2, blink_p=0, idle=idle)


def caster(R, out, key, *, robe_c, trim, eye, orb, skin='#e8d0b8', h=100, female=False, hood=True, staff='crescent',
           wood='#4a3a2a', hair_c=None, hair_style=None, cape_c=None, glow=None, kind=None, headgear=None, book=False, beast=False):
    """Заклинатель: ряса, посох (или книга), свечение у навершия."""
    b = Body(h, 1.0, female)
    sh_f, sh_b = ((11 if female else 14), b.sh + 3), (-(11 if female else 14), b.sh + 3)
    back = []
    if cape_c:
        back.append(('cape', (0, b.sh), cape(b, cape_c, 0.95, 1.15, inner=dark(cape_c, 0.3)), sway(2.6, 3, 0.5)))
    if female:
        body = lambda b: skirt(b, robe_c, 1.0, 1.2, trim=trim) + torso_f(b, light(robe_c, 0.1), trim=trim, skin=skin, belt=dark(robe_c, 0.4), deco=gem(0, b.chest + 8, 2.4, orb))
    else:
        body = lambda b: robe(b, robe_c, trim=trim, open_front=dark(robe_c, 0.3)) + torso_m(b, dark(robe_c, 0.1), belt=dark(robe_c, 0.5), buckle=trim)
    hg = headgear or ((lambda b: helm(b, dark(robe_c, 0.2), 'hood')) if hood else None)
    weapon = W_book(dark(robe_c, 0.2), orb) if book else W_staff(66, wood, orb, staff)
    fx = [('orb', (26, b.waist - 72), halo(26, b.waist - 72, 12, glow or orb), pulse(0.6, 1.4))]
    R[key] = humanoid(key, out, h=h, female=female, skin=skin, kind=kind or ('beast' if beast else None),
                      legs_kw=dict(pants=dark(robe_c, 0.2), boots=dark(robe_c, 0.5)),
                      body=body, head_kw=dict(eye=eye, glow_eyes=eye if beast else False), hair_style=hair_style, hair_c=hair_c,
                      headgear=hg, back=back,
                      back_arm=(arm(sh_b, (-22, b.chest + 2), (-26, b.chest - 8), 5, robe_c, skin) + halo(-28, b.chest - 12, 7, glow or orb), sh_b),
                      front_arm=(arm(sh_f, (22, b.chest + 6), (22, b.waist - 6), 5, robe_c, skin)
                                 + (rot(24, b.waist - 10, 0, weapon) if book else rot(22, b.waist - 6, 4, weapon)), sh_f),
                      fx=fx, hand=(26, b.waist - 72), period=3.0, blink_p=0 if beast else 4.0, top=h + 10)


def archer(R, out, key, *, coat, trim, eye, skin='#e8d0b8', h=102, female=True, hair_c='#e8f0ff', hair_style='braid',
           bow_wood='#d8e8f8', glow=None, cape_c=None, crossbow=False, beast=False, headgear=None):
    b = Body(h, 1.0, female)
    sh_f, sh_b = ((11 if female else 13), b.sh + 3), (-(11 if female else 13), b.sh + 3)
    back = [('quiver', (-10, b.sh), rot(-12, b.sh + 10, -20, shape('M-4 0 L4 0 L4 26 L-4 26 Z', dark(coat, 0.3))), None)]
    if cape_c:
        back.insert(0, ('cape', (0, b.sh), cape(b, cape_c, 0.9, 1.1, inner=trim), sway(2.6, 3, 0.5)))
    body = ((lambda b: skirt(b, coat, 0.7, 1.1, slit=True, trim=trim) + torso_f(b, light(coat, 0.1), trim=trim, skin=skin, belt=dark(coat, 0.4)))
            if female else (lambda b: torso_m(b, coat, belt=dark(coat, 0.4), buckle=trim)))
    weapon = W_crossbow(dark(coat, 0.3), trim) if crossbow else W_bow(54, bow_wood, '#e8e0c8', True, glow)
    R[key] = humanoid(key, out, h=h, female=female, skin=skin, kind='beast' if beast else None,
                      hair_style=hair_style, hair_c=hair_c, headgear=headgear,
                      legs_kw=dict(pants=dark(coat, 0.2), boots=dark(coat, 0.5), stance=1.3),
                      body=body, head_kw=dict(eye=eye, glow_eyes=eye if beast else False), back=back,
                      back_arm=(arm(sh_b, (-20, b.chest + 2), (-28, b.chest - 6), 4.4, coat, skin), sh_b),
                      front_arm=(arm(sh_f, (22, b.chest), (30, b.sh - 4), 4.4, coat, skin) + rot(30, b.sh - 4, 0, weapon), sh_f),
                      fx=[('spark', (34, b.sh - 4), halo(34, b.sh - 4, 9, glow or trim), pulse(0.5, 1.6))],
                      hand=(34, b.sh - 4), period=2.8, hair_sway=3, blink_p=0 if beast else 4.0, top=h + 8)


def brute(R, out, key, *, skin, cloth, eye, weapon, h=112, build_=1.45, horns_c=None, deco='', back=None, idle='heavy', bulk=1.15, fx=None, headgear=None):
    """Громила: широкий торс, голые руки, тяжёлое оружие."""
    b = Body(h, build_)
    sh_f, sh_b = (21, b.sh + 4), (-21, b.sh + 4)
    R[key] = humanoid(key, out, h=h, build_=build_, skin=skin, kind='beast',
                      legs_kw=dict(pants=cloth, boots=dark(cloth, 0.4), stance=1.7),
                      body=lambda b: torso_m(b, skin, belt=dark(cloth, 0.3), buckle=eye, bulk=bulk, deco=deco),
                      head_kw=dict(eye=eye, glow_eyes=eye),
                      headgear=headgear or ((lambda b: horns(b, horns_c, 'curl', 1.1)) if horns_c else None), back=back,
                      back_arm=(arm(sh_b, (-30, b.chest + 6), (-26, b.waist), 8, None, skin), sh_b),
                      front_arm=(arm(sh_f, (30, b.chest + 6), (28, b.waist - 6), 8, None, skin) + rot(28, b.waist - 6, 16, weapon), sh_f),
                      fx=fx, hand=(44, b.waist - 50), period=3.4, idle=idle, blink_p=0)


def spirit(R, out, key, *, c, core, eye, wings_c=None, tail=True, top=96, size=1.0, extra=''):
    """Парящий дух: капля-тело, хвост, глаза-огоньки, крылья по желанию."""
    start(key)
    s = size
    parts = []
    if wings_c:
        parts.append(part('wings', (0, -60 * s), wings('fairy', wings_c, 1.2 * s, -62 * s), sway(10, 1.2, 0), follow=True))
    if tail:
        parts.append(part('tail', (0, -30 * s), shape(f'M{-12 * s} {-50 * s} Q{-20 * s} {-26 * s} {-8 * s} {-6 * s} Q0 {-16 * s} {8 * s} {-4 * s} Q{20 * s} {-26 * s} {12 * s} {-50 * s} Z',
                                                     D.lin(c, dark(c, 0.6))), sway(5, 1.8, 0)))
    body = (shape(f'M{-20 * s} {-52 * s} Q{-24 * s} {-84 * s} 0 {-90 * s} Q{24 * s} {-84 * s} {20 * s} {-52 * s} Q{10 * s} {-40 * s} 0 {-42 * s} Q{-10 * s} {-40 * s} {-20 * s} {-52 * s} Z', D.vol(c))
            + halo(0, -66 * s, 14 * s, core) + dot(-7 * s, -70 * s, 2.6 * s, eye, 1) + dot(7 * s, -70 * s, 2.6 * s, eye, 1) + extra)
    parts.append(part('body', (0, -60 * s), body, breathe(0.05, 1.8), breath=True))
    parts.append(part('glow', (0, -66 * s), halo(0, -66 * s, 24 * s, core), pulse(0.5, 1.4), follow=True, role='fx'))
    R[key] = build(out, key, parts, hand=(0, -66 * s), top=top, idle='float')


def colossus(R, out, key, *, body_c, accent, eye, horns_c=None, maw=True, crystals=None, top=132, extra='', arm_extra=''):
    """Громада-босс: массивное тело, пасть, рога, руки-лапы, аура."""
    start(key)
    parts = [
        part('aura', (0, -60), halo(0, -62, 62, accent), pulse(0.4, 3)),
        part('legs', (0, -20), line([(-22, -30), (-26, -2)], 13, dark(body_c, 0.3)) + line([(22, -30), (26, -2)], 13, dark(body_c, 0.3)), None),
        part('body', (0, -10), shape('M-46 -20 Q-58 -70 -24 -96 Q0 -110 24 -96 Q58 -70 46 -20 Q24 -26 0 -18 Q-24 -26 -46 -20 Z', D.vol(body_c))
             + (''.join(shape(f'M{x} {y} L{x + 4} {y - 14} L{x + 8} {y} Z', D.lin('#ffffff', crystals), sw=1.4) for x, y in ((-40, -70), (-30, -88), (24, -88), (34, -70))) if crystals else '')
             + halo(0, -56, 14, accent) + gem(0, -56, 6, light(accent, 0.4)) + extra, breathe(0.025, 2.8), breath=True),
    ]
    if maw:
        parts.append(part('maw', (0, -40), shape('M-26 -44 Q0 -14 26 -44 Q20 -22 0 -16 Q-20 -22 -26 -44 Z', '#1a0a06')
                          + ''.join(shape(f'M{x} -40 L{x + 3} -30 L{x + 6} -40 Z', '#f4ead2', sw=1) for x in range(-22, 20, 6)), breathe(0.08, 2.8, 0.5), follow=True))
    parts.append(part('eyes', (0, -80), shape('M-20 -84 L-8 -78 L-20 -74 Z M20 -84 L8 -78 L20 -74 Z', eye, sw=1.2) + halo(-14, -79, 8, eye) + halo(14, -79, 8, eye), pulse(0.4, 1.4), follow=True, role='head'))
    if horns_c:
        parts.append(part('horns', (0, -96), shape('M-26 -92 L-54 -128 L-16 -100 Z M26 -92 L54 -128 L16 -100 Z', D.vol(horns_c)), sway(1.5, 2.8, 0), follow=True, role='head'))
    parts.append(part('armFront', (40, -60), line([(40, -60), (56, -44), (58, -24)], 11, body_c) + arm_extra
                      + ''.join(line([(56 + i * 3, -24), (58 + i * 4, -14)], 2, '#f4ead2') for i in range(3)), swing(3, 2.8, 0.4), follow=True, role='weapon'))
    R[key] = build(out, key, parts, hand=(58, -18), top=top, idle='heavy')


def make(out):
    R = {}

    # ═════════ Глава 9: Ледяной предел ═════════
    R['frost_wolf'] = quadruped('frost_wolf', out, c='#a8c8e0', belly='#e8f4ff', eye=FROST, crystals=ICE, mane='#e8f4ff', size=1.05, tail_c='#d8e8f8', top=70)
    archer(R, out, 'rime_archer', coat='#5a7aa0', trim=ICE, eye='#7fc8f0', skin='#e8f0f8', hair_c='#f0f8ff', glow=ICE, cape_c='#d8e8f8')
    brute(R, out, 'frost_troll', skin='#a8b8c8', cloth='#5a6a7a', eye=FROST, weapon=W_club('#c8dcef'), horns_c='#e8f4ff',
          deco=''.join(shape(f'M{x} -64 L{x + 3} -72 L{x + 6} -64 Z', ICE, sw=1) for x in (-14, -4, 8)))
    caster(R, out, 'ice_maiden', robe_c='#7aa8d0', trim=ICE, eye='#bfe8ff', orb=ICE, skin='#e8f4ff', female=True, hood=False,
           hair_style='long', hair_c='#f0f8ff', staff='claw', wood='#a8c8e0', headgear=lambda b: helm(b, '#d8e8f8', 'crown', ICE, ICE))
    caster(R, out, 'morana', robe_c='#2a4a7a', trim=ICE, eye='#9fe8ff', orb='#e8f8ff', skin='#d8e8f8', female=True, hood=False, h=110,
           hair_style='long', hair_c='#e8f4ff', staff='claw', wood='#8ab0d8', cape_c='#1a3050', glow=ICE,
           headgear=lambda b: helm(b, '#bfe8ff', 'crown', ICE, '#9fe8ff'))

    # ═════════ Глава 10: Город Первых Хранителей ═════════
    knight(R, out, 'warden_ghost', armor='#a8b0c8', trim=OATH, eye='#f0e8b0', skin='#c8d0e0', cape_c='#6a7090', glow='#f0e8b0', idle=None)
    brute(R, out, 'gargoyle', skin='#7a7a80', cloth='#4a4a52', eye='#ffb347', weapon=W_axe(40, '#9a9aa0', '#4a4a52'), horns_c='#5a5a62', h=104,
          back=[('wings', (0, -70), wings('bat', '#6a6a72', 0.9, -72), sway(5, 2.4, 0))])
    caster(R, out, 'lich_scribe', robe_c='#3a3048', trim=OATH, eye='#9be07a', orb='#9be07a', skin='#d8d0b8', book=True, beast=True, cape_c='#2a2238')
    knight(R, out, 'oath_knight', armor='#d8d0b0', trim=OATH, eye='#ffe7a0', cape_c='#8a2a2a', shield=W_shield_kite(14, 30, '#e8e0c0', OATH, '#f0c860'),
           weapon=W_spear(72, '#6b4a2b', '#eef2f8'))
    knight(R, out, 'orvin', armor='#e8d8a0', trim='#ffe7a0', eye='#fff4c8', skin='#e8d0b0', h=112, cape_c='#f0e8d0', helm_kind='crown',
           weapon=W_sword(56, '#fff4c8', '#f0c860', '#6b4a2b', '#ffd36b', 1.3), glow='#ffd36b', tattered=False, idle=None)

    # ═════════ Глава 11: Чумные топи ═════════
    R['bog_toad'] = quadruped('bog_toad', out, c='#5a7a3a', belly='#c8d890', eye='#ffe070', size=0.95, tail_c='#4a6a2a', top=60,
                              extra=''.join(dot(x, -42, 2.6, '#8aa84a', 1) for x in (-14, -4, 8)))
    spirit(R, out, 'mire_wisp', c='#4a6a3a', core='#c8f070', eye='#f0ffb0', size=0.85, top=84)
    brute(R, out, 'rot_golem', skin='#5a6a40', cloth='#3a4428', eye=ROT, weapon=W_club('#4a3a2a'), h=116,
          deco=''.join(dot(x, y, 3, '#8aa84a', 1) for x, y in ((-12, -70), (6, -60), (-4, -52))))
    caster(R, out, 'plague_doctor', robe_c='#2a2a2a', trim='#8a7a5a', eye='#c8f070', orb=ROT, skin='#d8c8b0', beast=True,
           headgear=lambda b: helm(b, '#1a1a1a', 'cap', '#8a7a5a') + shape(f'M6 {b.hy} L30 {b.hy + 8} L6 {b.hy + 10} Z', '#d8d0c0'))
    colossus(R, out, 'rot_mother', body_c='#4a5a2a', accent='#c8f070', eye='#f0ff90', crystals='#9be07a',
             extra=''.join(dot(x, y, 4, '#8aa84a', 1.2) for x, y in ((-30, -50), (30, -60), (-12, -90), (16, -84))))

    # ═════════ Глава 12: Часовой город ═════════
    knight(R, out, 'clock_guard', armor='#b88a40', trim='#f0d090', eye='#ffcc70', helm_kind='knight', weapon=W_hammer(44, '#c8a060', '#4a3418', '#ffcc70'),
           shield=W_shield_round(14, '#8a6a30', '#f0d090', BRASS))
    start('steam_spider')
    legs8 = ''.join(line([(x * 0.4, -26), (x, -40), (x * 1.3, -2)], 3.4, '#6a5238') for x in (-36, -26, -14, 14, 26, 36))
    parts = [
        part('legs', (0, -26), legs8, sway(2, 0.8, 0)),
        part('body', (0, -30), shape('M-24 -28 Q-26 -54 0 -56 Q26 -54 24 -28 Q12 -16 0 -18 Q-12 -16 -24 -28 Z', D.vol('#b88a40'))
             + shape('M-10 -44 Q0 -60 10 -44 Z', '#4a3418') + halo(0, -40, 10, FLAME) + dot(-6, -36, 2.6, '#ffcc70', 1) + dot(6, -36, 2.6, '#ffcc70', 1), breathe(0.04, 1.2), breath=True),
        part('steam', (0, -60), ''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{STEAM}" opacity=".5" stroke="none"/>' for x, y, r in ((-6, -64, 6), (4, -72, 8), (-2, -82, 5))), bob(4, 1.6), role='fx'),
    ]
    R['steam_spider'] = build(out, 'steam_spider', parts, hand=(0, -36), top=86, idle='bob')
    archer(R, out, 'brass_gunner', coat='#6a4a2a', trim=BRASS, eye='#ffcc70', skin='#e0b890', female=False, hair_style='short', hair_c='#5a3a1a',
           crossbow=True, headgear=lambda b: helm(b, '#8a6a30', 'cap', BRASS))
    caster(R, out, 'gear_tinker', robe_c='#5a4a3a', trim=BRASS, eye='#ffcc70', orb='#ffcc70', skin='#e8c8a0', hood=False, h=88,
           hair_style='wild', hair_c='#c8c8c8', staff='claw', wood='#8a6a30', headgear=lambda b: helm(b, '#6a5238', 'cap', BRASS))
    colossus(R, out, 'grand_engine', body_c='#8a6a30', accent='#ffcc70', eye='#ffe0a0', maw=False, horns_c='#c8a060',
             extra=''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="none" stroke="#4a3418" stroke-width="3"/>' for x, y, r in ((-24, -60, 12), (22, -70, 9), (0, -36, 8))),
             arm_extra=rot(58, -24, 0, W_hammer(30, '#c8a060', '#4a3418', '#ffcc70')))

    # ═════════ Глава 13: Лунный храм ═════════
    spirit(R, out, 'moon_moth', c='#5a5a8a', core=MOON, eye='#e8eeff', wings_c='#c8d0ff', tail=False, size=0.9, top=88)
    brute(R, out, 'werewolf', skin='#5a4a4a', cloth='#3a2a2a', eye='#ffe070', weapon=W_dagger(20, '#e8e8f0', True), h=110, build_=1.35,
          back=[('mane', (0, -80), shape('M-22 -84 Q0 -112 22 -84 Q30 -64 0 -58 Q-30 -64 -22 -84 Z', D.vol('#3a2e2e')), sway(3, 2, 0))],
          headgear=lambda b: (shape(f'M-10 {b.hy - 6} L-16 {b.hy - 24} L-2 {b.hy - 10} Z M10 {b.hy - 6} L16 {b.hy - 24} L2 {b.hy - 10} Z', D.vol('#4a3a3a'))
                              + shape(f'M-6 {b.hy + 2} Q0 {b.hy + 16} 6 {b.hy + 2} Q0 {b.hy + 8} -6 {b.hy + 2} Z', '#3a2e2e')
                              + ''.join(shape(f'M{x} {b.hy + 8} L{x + 1.5} {b.hy + 12} L{x + 3} {b.hy + 8} Z', '#f4ead2', sw=0.6) for x in (-4, 1))))
    knight(R, out, 'silver_sentinel', armor='#c8d0e8', trim=MOON, eye='#e8eeff', cape_c='#3a4270', shield=W_shield_kite(14, 30, '#a8b0d0', MOON, '#e8eeff'),
           weapon=W_spear(70, '#6a7090', '#e8eeff'))
    caster(R, out, 'moon_priestess', robe_c='#3a4270', trim=MOON, eye='#c8d0ff', orb=MOON, skin='#e8e8f8', female=True, hood=False,
           hair_style='long', hair_c='#d8d8f0', headgear=lambda b: helm(b, '#c8d0e8', 'circlet', MOON, MOON))
    caster(R, out, 'irel', robe_c='#1a1e40', trim=SILVER, eye='#c8d0ff', orb=MOON, skin='#e0e4f8', female=True, hood=False, h=112,
           hair_style='long', hair_c='#c8d0f0', staff='crescent', wood='#8a90b0', cape_c='#0e1230', glow=MOON,
           headgear=lambda b: helm(b, '#d8dcf0', 'crown', MOON, '#c8d0ff'))

    # ═════════ Глава 14: Море бурь ═════════
    knight(R, out, 'corsair', armor='#3a5a6a', trim='#d9a94a', eye='#7fd8ff', skin='#a8c8c0', helm_kind='cap', cape_c='#2a3a4a', h=102, build_=1.1,
           weapon=W_sword(46, '#d8e0e8', '#d9a94a', '#4a3418', None, 1.0), idle=None)
    brute(R, out, 'sharkman', skin='#6a8aa0', cloth='#2a4a5a', eye='#ff5d5d', weapon=W_trident(66, SEA, '#2f6f8a'), h=112,
          headgear=lambda b: (shape(f'M-6 {b.hy - b.hr} L4 {b.hy - b.hr - 22} L10 {b.hy - b.hr + 2} Z', D.vol('#5a7a90'))
                              + shape(f'M-8 {b.hy + 4} Q0 {b.hy + 14} 8 {b.hy + 4} Q0 {b.hy + 8} -8 {b.hy + 4} Z', '#2a1a1a')
                              + ''.join(shape(f'M{x} {b.hy + 5} L{x + 1.5} {b.hy + 9} L{x + 3} {b.hy + 5} Z', '#f4ead2', sw=0.6) for x in (-6, -2, 2))))
    brute(R, out, 'reef_golem', skin='#c88a7a', cloth='#4a6a7a', eye=SEA, weapon=W_club('#e8a090'), h=118, build_=1.55,
          deco=''.join(shape(f'M{x} -60 L{x + 4} -74 L{x + 8} -60 Z', '#ff9aa0', sw=1) for x in (-16, -2, 10)))
    caster(R, out, 'sea_witch', robe_c='#1e4a5e', trim=SEA, eye='#7fefff', orb=SEA, skin='#a8d8d0', female=True, hood=False,
           hair_style='wild', hair_c='#2a6a5a', staff='claw', wood='#3a5a4a')
    start('kraken')
    kc = '#5a2a4a'
    tents = ''.join(curve(f'M{x} -20 Q{x + d * 14} 0 {x + d * 26} -10 Q{x + d * 36} -24 {x + d * 30} -40', 9, kc) for x, d in ((-30, -1), (-14, -1), (14, 1), (30, 1)))
    parts = [
        part('aura', (0, -60), halo(0, -62, 64, SEA), pulse(0.4, 3)),
        part('tentacles', (0, -10), tents + ''.join(dot(x, -6, 2, '#e8a0c0', 0.8) for x in (-40, -24, 24, 40)), sway(6, 2.2, 0)),
        part('body', (0, -40), shape('M-36 -20 Q-46 -90 0 -116 Q46 -90 36 -20 Q18 -10 0 -12 Q-18 -10 -36 -20 Z', D.vol(kc))
             + ''.join(dot(x, y, 3, '#e8a0c0', 1) for x, y in ((-20, -90), (16, -96), (-8, -70), (22, -64))), breathe(0.03, 2.6), breath=True),
        part('eyes', (0, -50), dot(-14, -48, 6, '#ffe070', 1.4) + dot(14, -48, 6, '#ffe070', 1.4) + dot(-14, -48, 2.4, '#0d0912', 0) + dot(14, -48, 2.4, '#0d0912', 0), pulse(0.3, 1.6), follow=True, role='head'),
        part('armFront', (40, -40), curve('M36 -30 Q60 -50 56 -80 Q52 -96 66 -100', 10, kc), swing(5, 2.4, 0.4), follow=True, role='weapon'),
    ]
    R['kraken'] = build(out, 'kraken', parts, hand=(64, -98), top=128, idle='heavy')

    # ═════════ Глава 15: Драконий хребет ═════════
    knight(R, out, 'drakonid', armor='#8a2a1a', trim='#f0a040', eye='#ffd36b', skin='#a84a2a', helm_kind='horned', cape_c=None, h=108,
           weapon=W_axe(42, '#d8c8b0', '#4a2a1a', True), horns_c='#e8c070', idle=None)
    R['wyvern'] = quadruped('wyvern', out, c='#8a3a1a', belly='#f0a060', eye='#ffe070', horns_c='#e8c070', size=1.05, tail_c='#6a2a14', top=78,
                            extra=wings('bat', '#a84a2a', 0.55, -40, '#f08a4a'))
    knight(R, out, 'dragon_guard', armor='#5a4a3a', trim=FLAME, eye='#ffb347', helm_kind='horned', h=112, build_=1.4,
           shield=W_shield_round(15, '#6a3a1a', '#e8c070', FLAME), weapon=W_hammer(46, '#8a6a4a', '#3a2414', FLAME))
    caster(R, out, 'ash_shaman', robe_c='#5a2a1a', trim=FLAME, eye='#ffb347', orb=FLAME, skin='#a86a4a', beast=True, staff='claw', wood='#3a2414',
           headgear=lambda b: horns(b, '#e8c070', 'straight', 0.9))
    start('ignar')
    dc = '#8a1a10'
    parts = [
        part('aura', (-8, -60), halo(-8, -64, 62, FLAME), pulse(0.4, 3)),
        part('wings', (-8, -80), wings('bat', '#a8301a', 1.25, -88, '#f06a3a'), sway(4, 2.6, 0)),
        part('tail', (-34, -30), curve('M-30 -30 Q-52 -10 -60 -36 Q-62 -50 -54 -54', 9, dc), sway(8, 2.2, 0)),
        part('legs', (-8, -20), line([(-24, -30), (-28, -2)], 12, dark(dc, 0.3)) + line([(10, -30), (14, -2)], 12, dark(dc, 0.3)), None),
        part('body', (-8, -40), shape('M-40 -20 Q-50 -70 -16 -88 Q14 -96 28 -70 Q38 -40 24 -20 Q-6 -10 -40 -20 Z', D.vol(dc))
             + shape('M-22 -30 Q-6 -70 10 -30 Q-6 -22 -22 -30 Z', '#f0a060', sw=1.4), breathe(0.025, 2.8), breath=True),
        part('head', (20, -88), shape('M12 -84 Q14 -106 32 -108 Q50 -104 54 -92 Q50 -82 36 -80 Q24 -78 12 -84 Z', D.vol(dc))
             + shape('M20 -104 L10 -124 L28 -106 Z M32 -108 L30 -128 L40 -106 Z', D.vol('#e8c070'))
             + dot(36, -96, 3, '#ffe070', 1) + halo(36, -96, 8, '#ffe070') + halo(54, -90, 9, FLAME), sway(3, 2.4, 0.4), follow=True, role='head'),
        part('armFront', (22, -50), line([(22, -50), (34, -36), (36, -20)], 9, dc), swing(3, 2.8, 0.4), follow=True, role='weapon'),
    ]
    R['ignar'] = build(out, 'ignar', parts, hand=(54, -90), top=130, idle='heavy')

    # ═════════ Глава 16: Чертоги Сна ═════════
    spirit(R, out, 'sleep_wisp', c='#8a6aa8', core=DREAM, eye='#ffe8ff', size=0.85, top=84,
           extra=shape('M-6 -96 Q0 -106 6 -96', 'none') + ''.join(dot(x, y, 1.3, STAR, 0) for x, y in ((-24, -96), (22, -100), (-28, -60))))
    R['nightmare'] = quadruped('nightmare', out, c='#2a1a3a', belly='#4a2a5a', eye='#ff5dd0', mane='#8a3aff', size=1.15, tail_c='#8a3aff', top=78)
    knight(R, out, 'dream_keeper', armor='#a898c8', trim=DREAM, eye='#ffe8ff', cape_c='#5a3a7a', shield=W_shield_round(15, '#7a6aa8', DREAM, DREAM),
           weapon=W_staff(60, '#d8c8f0', DREAM, 'crescent'), tattered=False)
    knight(R, out, 'faceless', armor='#2a2438', trim='#d8d0e8', eye='#e8e4f0', skin='#e8e4f0', helm_kind='hood', cape_c='#1a1428', h=108, build_=1.1,
           weapon=W_dagger(22, '#e8e8f0', True, '#d8c8ff'), idle=None)
    knight(R, out, 'nightmare_king', armor='#2a1a3a', trim='#ff5dd0', eye='#ff8ae0', skin='#c8b8d8', helm_kind='crown', cape_c='#1a0e28', h=118,
           build_=1.35, weapon=W_scythe(70, '#d8c8f0', '#2a1a3a'), glow='#8a3aff', horns_c='#4a2a5a', idle=None)

    # ═════════ Глава 17: Пустотный двор ═════════
    brute(R, out, 'soul_eater', skin='#3a2a4a', cloth='#1a1028', eye=BLOOD, weapon=W_scythe(60, '#c8b8e8', '#2a1a3a'), h=112, build_=1.3,
          fx=[('souls', (0, -60), ''.join(halo(x, y, 6, VOID) for x, y in ((-30, -90), (30, -96), (-36, -50))), pulse(0.5, 1.8))])
    caster(R, out, 'void_jester', robe_c='#4a1a4a', trim='#ffd36b', eye=BLOOD, orb=VOID, skin='#e8e0f0', hood=False, beast=True, staff='claw', wood='#2a1a2a',
           headgear=lambda b: horns(b, '#8a2a8a', 'curl', 1.3) + dot(-14, b.hy - 22, 3, '#ffd36b', 1) + dot(14, b.hy - 22, 3, '#ffd36b', 1))
    knight(R, out, 'void_knight', armor='#24183a', trim=VOID, eye=BLOOD, helm_kind='horned', cape_c='#140c22', h=112, build_=1.35,
           shield=W_shield_kite(15, 32, '#1a1028', VOID, BLOOD), weapon=W_sword(52, '#c8b8e8', VOID, '#1a1028', VOID, 1.3))
    knight(R, out, 'void_prince', armor='#1a1028', trim='#ffd36b', eye=BLOOD, skin='#d8c8e8', helm_kind='crown', cape_c='#0c0818', h=120, build_=1.35,
           weapon=W_sword(60, '#e8d8ff', '#ffd36b', '#1a1028', BLOOD, 1.4), glow=BLOOD, horns_c='#3a2856', tattered=False, idle=None)

    # ═════════ Глава 18: Сердце Пожирателя ═════════
    spirit(R, out, 'void_maw', c='#2a1040', core=BLOOD, eye='#ffd9e0', size=1.1, top=100,
           extra=shape('M-14 -58 Q0 -40 14 -58 Q8 -46 0 -44 Q-8 -46 -14 -58 Z', '#05030a') + ''.join(shape(f'M{x} -56 L{x + 2} -50 L{x + 4} -56 Z', '#efe6cf', sw=0.8) for x in range(-12, 10, 4)))
    caster(R, out, 'star_shepherd', robe_c='#2a2a5a', trim=STAR, eye='#fff4c8', orb=STAR, skin='#d8d8f0', beast=True, staff='crescent', wood='#c8c0a0',
           cape_c='#14143a', glow=STAR)
    colossus(R, out, 'devourer', body_c='#140a28', accent='#7a3aff', eye=BLOOD, horns_c='#3a2856', crystals=STAR,
             extra=''.join(halo(x, y, 5, BLOOD) + dot(x, y, 2, '#ffd9e0', 0.8) for x, y in ((-30, -60), (30, -60), (-18, -80), (18, -80), (0, -96))))
    # ═════════ Герои-спутники Книг III–IV ═════════
    # Ингрид, северная охотница: меховой капюшон, ледяное копьё
    b = Body(104, 1.0, True)
    skin = '#f0dcc8'
    sh_f, sh_b = (11, b.sh + 3), (-11, b.sh + 3)
    R['ingrid'] = humanoid(
        'ingrid', out, h=104, female=True, skin=skin, hair_style='braid', hair_c='#e8d8a0',
        legs_kw=dict(pants='#4a5a6a', boots='#5a3a2a', stance=1.3, trim=ICE),
        body=lambda b: skirt(b, '#6a7a8a', 0.6, 1.1, slit=True, trim='#e8e0d0') + torso_f(b, '#7a8a9a', trim='#e8e0d0', skin=skin, belt='#5a3a2a', deco=gem(0, b.chest + 8, 2.2, ICE)),
        back=[('fur', (0, b.sh), cape(b, '#d8d0c0', 0.75, 1.2, inner='#8a7a6a', hood=True), sway(2.6, 3, 0.5))],
        head_kw=dict(eye='#7fc8f0'),
        back_arm=(arm(sh_b, (-18, b.chest + 4), (-22, b.chest - 8), 4.4, '#7a8a9a', skin), sh_b),
        front_arm=(arm(sh_f, (20, b.chest + 2), (24, b.sh - 2), 4.4, '#7a8a9a', skin) + rot(24, b.sh - 2, -30, W_spear(74, '#8a6a4a', ICE)), sh_f),
        fx=[('frost', (30, b.sh - 30), halo(30, b.sh - 30, 10, ICE), pulse(0.5, 1.8))],
        hand=(40, b.sh - 40), period=2.8, hair_sway=4, top=114)

    # Эдмунд, хранитель архива: седой, мантия с фонарём и книгой
    b = Body(98, 0.95)
    skin = '#e8d0b8'
    sh_f, sh_b = (13, b.sh + 3), (-13, b.sh + 3)
    R['edmund'] = humanoid(
        'edmund', out, h=98, build_=0.95, skin=skin, hair_style='short', hair_c='#e8e8e8',
        legs_kw=dict(pants='#4a3a5a', boots='#3a2a1a'),
        body=lambda b: robe(b, '#5a4a7a', trim=OATH, open_front='#3a2a4a') + torso_m(b, '#4a3a6a', belt='#3a2a1a', buckle=OATH),
        head_kw=dict(eye='#6a8ab0', beard='#e8e8e8', age=1),
        back_arm=(arm(sh_b, (-20, b.chest + 4), (-22, b.waist - 2), 5, '#5a4a7a', skin) + rot(-22, b.waist - 2, 0, W_lantern(OATH, '#fff0b8')), sh_b),
        front_arm=(arm(sh_f, (20, b.chest + 4), (22, b.chest - 4), 5, '#5a4a7a', skin) + rot(24, b.chest - 8, 0, W_book('#7a5a2a', OATH)), sh_f),
        fx=[('lantern', (-22, b.waist + 8), halo(-22, b.waist + 8, 12, '#fff0b8'), pulse(0.5, 2))],
        hand=(26, b.chest - 12), period=3.2, top=106)

    # Ягна, болотная ведьма: широкополая шляпа, плащ из мха, посох с черепком
    b = Body(100, 1.0, True)
    skin = '#d8c8a0'
    sh_f, sh_b = (11, b.sh + 3), (-11, b.sh + 3)
    R['yagna'] = humanoid(
        'yagna', out, h=100, female=True, skin=skin, hair_style='wild', hair_c='#4a5a2a',
        legs_kw=dict(pants='#3a4a2a', boots='#3a2a1a'),
        body=lambda b: skirt(b, '#4a5a2a', 1.0, 1.3, trim=ROT, tattered=True) + torso_f(b, '#5a6a3a', trim=ROT, skin=skin, belt='#3a2a1a', deco=gem(0, b.chest + 8, 2.4, ROT)),
        back=[('moss', (0, b.sh), cape(b, '#3a4a20', 0.95, 1.2, tattered=True, inner='#6a8a3a'), sway(2.6, 3, 0.5))],
        head_kw=dict(eye='#c8f070', lips='#6a3a3a'),
        headgear=lambda b: shape(f'M-26 {b.hy - 6} Q0 {b.hy - 14} 26 {b.hy - 6} Q14 {b.hy - 10} 8 {b.hy - 30} L2 {b.hy - 44} L-8 {b.hy - 28} Q-14 {b.hy - 10} -26 {b.hy - 6} Z', D.vol('#2a2a1a')),
        back_arm=(arm(sh_b, (-18, b.chest + 4), (-22, b.chest - 6), 4.2, '#5a6a3a', skin) + halo(-24, b.chest - 10, 7, ROT), sh_b),
        front_arm=(arm(sh_f, (20, b.chest + 4), (22, b.waist - 6), 4.2, '#5a6a3a', skin) + rot(22, b.waist - 6, 4, W_staff(68, '#4a3a2a', ROT, 'claw')), sh_f),
        fx=[('brew', (26, b.waist - 74), halo(26, b.waist - 74, 12, ROT), pulse(0.6, 1.6))],
        hand=(26, b.waist - 74), period=3.0, hair_sway=5, top=114)

    # Фрея, мастер шестерён: гномка в очках, кожаный фартук, механическая рука-ключ
    b = Body(86, 1.15, True)
    skin = '#f0c8a8'
    sh_f, sh_b = (12, b.sh + 3), (-12, b.sh + 3)
    R['freya'] = humanoid(
        'freya', out, h=86, build_=1.15, female=True, skin=skin, hair_style='pony', hair_c='#d8603a',
        legs_kw=dict(pants='#5a4a3a', boots='#3a2a1a', stance=1.3, trim=BRASS),
        body=lambda b: torso_f(b, '#8a6a3a', trim=BRASS, skin=skin, belt='#3a2a1a', deco=gem(0, b.chest + 6, 2.6, '#ffcc70')),
        back=[('pack', (0, b.sh), ''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="none" stroke="#8a6a30" stroke-width="3"/>' for x, y, r in ((-14, b.sh + 4, 8), (-4, b.sh - 6, 5))), sway(1.2, 2, 0))],
        head_kw=dict(eye='#7fb8ff'),
        headgear=lambda b: shape(f'M-10 {b.hy - 6} L10 {b.hy - 6}', 'none') + f'<circle cx="-5" cy="{b.hy - 8}" r="4" fill="#bfe8ff" fill-opacity=".7"/><circle cx="5" cy="{b.hy - 8}" r="4" fill="#bfe8ff" fill-opacity=".7"/>',
        back_arm=(arm(sh_b, (-18, b.chest + 4), (-20, b.waist - 2), 5, '#8a6a3a', skin, glove='#5a4a3a'), sh_b),
        front_arm=(arm(sh_f, (20, b.chest + 4), (22, b.waist - 6), 5, '#8a6a3a', skin, glove='#5a4a3a') + rot(22, b.waist - 6, 20, W_wrench(BRASS)), sh_f),
        fx=[('gears', (0, b.hy - 20), ''.join(f'<circle cx="{x}" cy="{y}" r="5" fill="none" stroke="{BRASS}" stroke-width="2" stroke-dasharray="3 2"/>' for x, y in ((-28, b.hy - 18), (30, b.hy - 26))), pulse(0.4, 2))],
        hand=(30, b.waist - 30), period=2.6, hair_sway=4, top=98)

    # Мирэль, серебряная лучница: светлая туника, лунный лук
    archer(R, out, 'mirel', coat='#c8d0e8', trim=MOON, eye='#9fb8ff', skin='#f0e4e0', hair_c='#e8e8f8', hair_style='long', bow_wood='#e8eeff', glow=MOON, cape_c='#5a6aa8')

    # Дрейк, капитан бурь: треуголка, синий камзол, сабля и пистоль
    b = Body(106, 1.15)
    skin = '#d8a888'
    sh_f, sh_b = (16, b.sh + 4), (-16, b.sh + 4)
    R['drake'] = humanoid(
        'drake', out, h=106, build_=1.15, skin=skin, hair_style='long', hair_c='#2a1a14',
        legs_kw=dict(pants='#e8e0d0', boots='#2a1a14', stance=1.5),
        body=lambda b: torso_m(b, '#1e3a5a', belt='#5a3a1a', buckle='#d9a94a', collar='#e8e0d0', deco=''.join(dot(6, b.chest + i * 6, 1.6, '#d9a94a', 0.8) for i in range(3))),
        back=[('coat', (0, b.sh), cape(b, '#1a2e48', 0.9, 1.0, inner='#8a2a2a'), sway(2.6, 2.8, 0.5))],
        head_kw=dict(eye='#4fd6e0', beard='#2a1a14'),
        headgear=lambda b: shape(f'M-26 {b.hy - 8} Q0 {b.hy - 20} 26 {b.hy - 8} L18 {b.hy - 26} Q0 {b.hy - 34} -18 {b.hy - 26} Z', D.vol('#1a1a24')) + hl(f'M-22 {b.hy - 10} Q0 {b.hy - 20} 22 {b.hy - 10}', '#d9a94a', 2, 1),
        back_arm=(arm(sh_b, (-24, b.chest + 2), (-30, b.chest - 6), 5.4, '#1e3a5a', skin) + rot(-32, b.chest - 8, -70, shape('M0 0 L-4 -16 L4 -16 Z', '#3a2a1a') + line([(0, -16), (0, -28)], 3, '#6a6a7a')), sh_b),
        front_arm=(arm(sh_f, (24, b.chest + 6), (24, b.waist - 4), 5.4, '#1e3a5a', skin) + rot(24, b.waist - 4, 24, W_sword(48, '#dfe8f0', '#d9a94a', '#3a2a1a', None, 1.1)), sh_f),
        fx=[('spray', (0, -10), ''.join(dot(x, y, 1.6, '#cfefff', 0) for x, y in ((-36, -20), (34, -14), (-30, -8))), sway(4, 2, 0))],
        hand=(42, b.waist - 46), period=2.8, hair_sway=4, top=118)

    # Раксар, драконий рыцарь: красные латы с чешуёй, рогатый шлем, щит-крыло
    knight(R, out, 'raksar', armor='#a8301a', trim='#f0a040', eye='#ffd36b', skin='#e0b090', h=110, build_=1.3, helm_kind='horned',
           cape_c='#5a1a10', shield=W_shield_kite(15, 32, '#6a1a10', '#f0a040', FLAME), weapon=W_spear(74, '#3a2414', '#ffb347'), glow=FLAME, tattered=False, idle=None)

    # Сомния, хранительница снов: ночное платье в звёздах, полумесяц-посох, сонная вуаль
    caster(R, out, 'somnia', robe_c='#2a1e4a', trim=DREAM, eye='#c8a8ff', orb=DREAM, skin='#efe0f0', female=True, hood=False, h=104,
           hair_style='long', hair_c='#4a2e7a', staff='crescent', wood='#c8b8e8', cape_c='#1a1236', glow='#d8b8ff',
           headgear=lambda b: helm(b, '#d8c8f0', 'circlet', DREAM, '#c8a8ff') + ''.join(dot(x, b.hy - 30 + (x * x) / 60, 1.4, STAR, 0) for x in (-20, -8, 6, 18)))

    # Каин, пустотный клинок: чёрный плащ, бледное лицо, два кинжала
    b = Body(106, 1.05)
    skin = '#d8d0e0'
    sh_f, sh_b = (14, b.sh + 3), (-14, b.sh + 3)
    R['kain'] = humanoid(
        'kain', out, h=106, build_=1.05, skin=skin, hair_style='spiky', hair_c='#1a1028',
        legs_kw=dict(pants='#1a1028', boots='#0e0818', stance=1.6),
        body=lambda b: torso_m(b, '#24183a', belt='#0e0818', buckle=VOID, deco=gem(0, b.chest, 3.4, BLOOD)),
        back=[('cape', (0, b.sh), cape(b, '#120c20', 1.0, 1.15, tattered=True, inner='#4a1a4a'), sway(3, 2.6, 0.5))],
        head_kw=dict(eye=BLOOD, glow_eyes=BLOOD),
        back_arm=(arm(sh_b, (-22, b.chest + 4), (-28, b.waist - 4), 4.8, '#24183a', skin) + rot(-28, b.waist - 4, -150, W_dagger(22, '#c8b8e8', True, VOID)), sh_b),
        front_arm=(arm(sh_f, (24, b.chest + 4), (28, b.waist - 8), 4.8, '#24183a', skin) + rot(28, b.waist - 8, 30, W_dagger(22, '#c8b8e8', True, VOID)), sh_f),
        fx=[('void', (0, b.chest), halo(0, b.chest, 22, VOID), pulse(0.5, 2.2))],
        hand=(36, b.waist - 26), period=2.6, hair_sway=3, blink_p=0, top=116)

    # Астрея, дочь звёзд: сияющее платье, корона из лучей, звёзды вокруг
    b = Body(106, 1.0, True)
    skin = '#fff0e0'
    sh_f, sh_b = (11, b.sh + 3), (-11, b.sh + 3)
    R['astrea'] = humanoid(
        'astrea', out, h=106, female=True, skin=skin, hair_style='long', hair_c='#fff4c8',
        legs_kw=dict(pants='#f0e0b0', boots='#d8b860', trim=STAR),
        body=lambda b: skirt(b, '#f0e8ff', 1.05, 1.35, trim=STAR) + torso_f(b, '#fff8e8', trim='#ffd36b', skin=skin, belt='#d8b860', deco=gem(0, b.chest + 8, 2.8, '#ffd36b')),
        back=[('rays', (0, b.hy), ''.join(line([(0, b.hy), (int(46 * __import__('math').cos(a)), int(b.hy + 46 * __import__('math').sin(a)))], 2.4, '#fff4c8') for a in [i * 0.52 - 3.14 for i in range(7)]), pulse(0.4, 2.4)),
              ('cape', (0, b.sh), cape(b, '#d8d0ff', 0.95, 1.2, inner='#fff4c8'), sway(2.4, 3, 0.5))],
        head_kw=dict(eye='#ffd36b', lips='#d8788a'),
        headgear=lambda b: helm(b, '#ffe8a0', 'crown', '#ffd36b', '#ffffff'),
        back_arm=(arm(sh_b, (-18, b.chest + 2), (-22, b.chest - 10), 4.2, None, skin, cuff='#ffd36b') + halo(-24, b.chest - 14, 9, STAR), sh_b),
        front_arm=(arm(sh_f, (20, b.chest + 2), (24, b.chest - 10), 4.2, None, skin, cuff='#ffd36b') + halo(26, b.chest - 14, 9, STAR) + gem(26, b.chest - 14, 4, '#ffffff'), sh_f),
        fx=[('stars', (0, b.hy), ''.join(dot(x, y, 1.6, STAR, 0) for x, y in ((-36, -112), (38, -108), (-42, -70), (40, -60), (0, -128))), pulse(0.5, 2)),
            ('glow', (0, b.chest), halo(0, b.chest, 30, '#fff4c8'), pulse(0.3, 2.6))],
        hand=(26, b.chest - 14), period=3.0, hair_sway=5, top=128)
    return R
