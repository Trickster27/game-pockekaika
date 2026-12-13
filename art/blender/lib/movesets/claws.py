"""Когти и пламя (демон-боец: Кхаррас). Обе руки — раскрытые когтистые кисти, в правой — огонь.

Координаты кулаков — «как в покое» (м, для 1,8 м; x — к левому боку, y — назад, z — вверх), едут с грудью.
У раскрытой кисти: aim — ось поперёк ладони (к большому пальцу), edge — куда смотрят пальцы.
Ладонь левой руки смотрит в −(aim×edge), правой — в (aim×edge).
Крылья: wings(раскрыть 0…1, поднять°, взмах°) — складываются за спиной, раскрываются в рывке и ульте.

Атака — двойной удар когтями (khar_claws: «два быстрых удара»): левая лапа 0,17 → правая 0,29 (урон).
"""
from __future__ import annotations

import math

from ..motion import Clip, over
from ..timing import CLIPS, IDLE_PERIOD


def wings(open_: float = 0.35, lift: float = 0.0, flap: float = 0.0, raw: bool = False) -> dict:
    """Поза крыльев. open_ 0 — сложены по спине, 1 — распахнуты; lift — поднять (°); flap — взмах вниз (°).
    Ключи с '=' — заменяют крылья базовой позы, а не прибавляются (raw=True — для самой базовой позы)."""
    f = 1.0 - open_
    pre = '' if raw else '='
    out = {}
    # знаки проверены численно: у левого крыла turn+ — назад, side+ — вниз; правое — зеркально
    for s, sx in (('L', 1), ('R', -1)):
        out[f'{pre}wing{s}_1'] = {'turn': sx * (f * 48 - 14), 'side': sx * (-lift + f * 14 + flap * 0.5), 'fwd': -f * 10}
        out[f'{pre}wing{s}_2'] = {'turn': sx * (f * 62 - 12), 'side': sx * (f * 38 - lift * 0.4 + flap), 'fwd': f * 6}
        out[f'{pre}wing{s}_3'] = {'turn': sx * (f * 34 - 6), 'side': sx * (f * 22 + flap * 0.6)}
    return out


def clips(hm, style: str = 'bob') -> list[Clip]:
    k = hm.height / 1.8

    def P(x, y, z):
        return (x * k, y * k, z * k)

    D = lambda x, y, z: (x, y, z)  # noqa: E731

    # ——— стойка: низкая, хищная; левая лапа впереди когтями к врагу, правая с огнём у бедра ладонью вверх ———
    G = {
        'foot_L@': P(0.05, -0.12, 0), 'foot_R@': P(-0.06, 0.12, 0), 'foot_R': {'twist': 24}, 'foot_L': {'twist': 8},
        'hips@': P(0, 0.02, -0.09), 'hips': {'turn': -10, 'fwd': 5}, 'knee_L': {'out': 10}, 'knee_R': {'out': 14},
        'spine': {'fwd': 3, 'turn': -2}, 'chest': {'fwd': 3, 'turn': -6},
        'head': {'fwd': 4},
        'gripL@': P(0.20, -0.30, 1.20), 'aimL@': D(-1, 0, 0.15), 'edgeL@': D(0.05, -0.55, 1), 'elbowL@': D(1, 0.3, -0.7),
        'gripR@': P(-0.30, -0.16, 0.98), 'aimR@': D(-1, 0, 0.1), 'edgeR@': D(0.2, -1, 0.15), 'elbowR@': D(-0.8, 0.6, -0.4),
        **wings(0.42, raw=True),
        'tail_1': {'side': 6},
    }
    out: list[Clip] = []

    # ——— idle: тяжёлое дыхание хищника, крылья чуть «дышат», огонь покачивается ———
    per = IDLE_PERIOD.get(style, 2.4)
    keys = []
    for i in range(5):
        a = 2 * math.pi * i / 4
        s, c = math.sin(a), math.cos(a)
        keys.append((per * i / 4, over(G, {
            'chest': {'fwd': 2.2 * s}, 'spine': {'fwd': 1.0 * s}, 'head': {'fwd': -1.4 * s},
            '+hips@': P(0.008 * c, 0, -0.008 * s), 'hips': {'side': 1.5 * c},
            '+gripL@': P(0.006 * c, 0, 0.014 * s), '+gripR@': P(0, 0, 0.012 * s),
            **{kk: {ax: v + (1.5 * s if ax == 'side' else 0) for ax, v in vv.items()}
               for kk, vv in wings(0.42 + 0.05 * s).items()},
        }), 'smooth'))
    out.append(Clip('idle', keys, per, None, True))

    # ——— attack: левая лапа (0,17) → правая огненная (0,29, урон) → проводка → стойка ———
    load = over(G, {
        'hips': {'turn': 6}, 'hips@': P(0, 0.04, -0.10), 'spine': {'turn': 4}, 'chest': {'turn': 10, 'fwd': -2},
        'gripL@': P(0.30, 0.02, 1.48), 'aimL@': D(-0.6, 0.3, 0.6), 'edgeL@': D(0.2, -0.3, 1), 'elbowL@': D(1, 0.6, 0),
        'gripR@': P(-0.26, -0.10, 1.10),
        **wings(0.55, 6),
    })
    claw1 = over(G, {
        'foot_L@': P(0.05, -0.20, 0), 'hips@': P(0, -0.08, -0.12), 'hips': {'turn': -6, 'fwd': 4},
        'spine': {'turn': -4, 'fwd': 3}, 'chest': {'turn': -14, 'fwd': 4},
        'gripL@': P(0.30, -0.56, 1.52), 'aimL@': D(-0.5, -0.3, -0.8), 'edgeL@': D(-0.6, -0.8, -0.3),
        'elbowL@': D(1, 0.2, -0.5),
        'gripR@': P(-0.36, 0.08, 1.30), 'aimR@': D(-0.4, 0.4, 0.7), 'edgeR@': D(0, -0.4, 1), 'elbowR@': D(-1, 0.5, 0.2),
        **wings(0.65, 4, 10),
    })
    claw2 = over(G, {
        'foot_L@': P(0.05, -0.22, 0), 'foot_R@': P(-0.05, 0.06, 0.0), 'hips@': P(0, -0.13, -0.13),
        'hips': {'turn': 18, 'fwd': 4}, 'spine': {'turn': 8, 'fwd': 3}, 'chest': {'turn': 16, 'fwd': 6},
        'gripR@': P(-0.22, -0.58, 1.50), 'aimR@': D(0.5, -0.3, -0.8), 'edgeR@': D(0.6, -0.8, -0.3),
        'elbowR@': D(-1, 0.3, -0.4),
        'gripL@': P(0.24, -0.10, 0.95), 'aimL@': D(-0.6, 0.3, -0.5), 'edgeL@': D(0.2, -0.6, -1),
        **wings(0.8, 8, -12),
    })
    follow = over(claw2, {
        'hips': {'turn': 4}, 'chest': {'turn': 6, 'fwd': 3},
        '+gripR@': P(0.14, 0.12, -0.30), 'edgeR@': D(0.6, -0.2, -1),
        **wings(0.6, 4),
    })
    out.append(Clip('attack', [
        (0.0, G, 'smooth'), (0.09, load, 'out'), (0.17, claw1, 'in'), (0.23, over(claw1, {'chest': {'turn': 8}}), 'inout'),
        # дуга правой лапы снаружи и сверху (не через плечо), удар чуть раньше 0,29 — к кадру урона кисть уже у цели
        (0.255, over(claw1, {'chest': {'turn': 18}, 'hips': {'turn': 10}, 'gripR@': P(-0.55, -0.30, 1.62),
                             'aimR@': D(0.2, -0.3, -0.9), 'edgeR@': D(0.2, -1, 0.2), 'elbowR@': D(-1, 0.3, 0.2)}), 'inout'),
        (0.28, claw2, 'in'), (0.31, claw2, 'hold'), (0.42, follow, 'out'), (0.65, G, 'inout'),
    ], CLIPS['attack'][0], CLIPS['attack'][1]))

    # ——— attack_ranged: огненный шар из правой ладони (выпуск 0,22) ———
    draw = over(G, {
        'hips': {'turn': -12}, 'chest': {'turn': -16, 'fwd': -2}, '+hips@': P(0, 0.04, 0),
        'gripR@': P(-0.36, 0.14, 1.12), 'aimR@': D(-1, 0, 0.1), 'edgeR@': D(0.1, -0.6, 1), 'elbowR@': D(-0.8, 0.6, -0.4),
        'gripL@': P(0.24, -0.42, 1.25), 'aimL@': D(-1, 0, 0.1), 'edgeL@': D(0, -1, 0.4),
        **wings(0.5, 6),
    })
    cast = over(G, {
        'foot_L@': P(0.05, -0.20, 0), 'hips@': P(0, -0.10, -0.11), 'hips': {'turn': 14}, 'chest': {'turn': 16, 'fwd': 3},
        'gripR@': P(-0.08, -0.62, 1.50), 'aimR@': D(1, 0, 0.1), 'edgeR@': D(0, -0.2, 1), 'elbowR@': D(-0.6, 0.6, -0.6),
        'gripL@': P(0.26, -0.04, 1.05), 'aimL@': D(-1, 0.2, 0), 'edgeL@': D(0.3, -0.4, -1),
        **wings(0.75, 6, -10),
    })
    out.append(Clip('attack_ranged', [
        (0.0, G, 'smooth'), (0.14, draw, 'out'), (0.22, cast, 'in'), (0.40, over(cast, {'chest': {'fwd': -3}}), 'out'),
        (0.70, G, 'inout'),
    ], CLIPS['attack_ranged'][0], CLIPS['attack_ranged'][1]))

    # ——— skill «Ярость»: распрямиться, руки в стороны, крылья настежь, рык вверх (пик 0,22) ———
    rage = over(G, {
        'hips@': P(0, 0.0, -0.06), 'hips': {'fwd': -4, 'turn': 10}, 'spine': {'fwd': -8}, 'chest': {'fwd': -14, 'turn': 6},
        'look': {'free': 0.8}, 'head': {'fwd': -22},
        'gripL@': P(0.58, -0.10, 1.12), 'aimL@': D(0, -1, 0.2), 'edgeL@': D(0.6, 0, 1), 'elbowL@': D(0.4, 0.6, -1),
        'gripR@': P(-0.58, -0.10, 1.12), 'aimR@': D(0, 1, 0.2), 'edgeR@': D(-0.6, 0, 1), 'elbowR@': D(-0.4, 0.6, -1),
        **wings(1.0, 14),
    })
    out.append(Clip('skill', [
        (0.0, G, 'smooth'), (0.10, over(G, {'+hips@': P(0, 0, -0.04), 'chest': {'fwd': 8}, **wings(0.1)}), 'out'),
        (0.22, rage, 'in'), (0.40, over(rage, {'chest': {'fwd': -2}, **wings(0.95, 10)}), 'inout'),
        (0.56, rage, 'inout'), (0.82, G, 'inout'),
    ], CLIPS['skill'][0], CLIPS['skill'][1]))

    # ——— ult «Врата Бездны»: взлёт на носки, руки вверх, крылья вверх → удар ладонями о землю (0,42) ———
    rise = over(G, {
        'hips@': P(0, 0.0, 0.03), 'hips': {'fwd': -6, 'turn': 10}, 'spine': {'fwd': -6}, 'chest': {'fwd': -10, 'turn': 6},
        'foot_L': {'fwd': 25}, 'foot_R': {'fwd': 25}, '+foot_L@': P(0, 0, 0.05), '+foot_R@': P(0, 0, 0.05),
        'look': {'free': 0.6}, 'head': {'fwd': -14},
        'gripL@': P(0.22, -0.10, 2.0), 'aimL@': D(-1, 0, 0), 'edgeL@': D(0, 0, 1), 'elbowL@': D(1, 0, 0.2),
        'gripR@': P(-0.22, -0.10, 2.0), 'aimR@': D(1, 0, 0), 'edgeR@': D(0, 0, 1), 'elbowR@': D(-1, 0, 0.2),
        **wings(1.0, 30),
    })
    slam = over(G, {
        'foot_L@': P(0.10, -0.16, 0), 'foot_R@': P(-0.10, 0.18, 0), 'hips@': P(0, -0.04, -0.42),
        'hips': {'fwd': 22, 'turn': 10}, 'spine': {'fwd': 14}, 'chest': {'fwd': 22, 'turn': 6}, 'head': {'fwd': -10},
        'gripL@': P(0.16, -0.48, 0.25), 'aimL@': D(-1, 0, 0), 'edgeL@': D(0, -1, -0.15), 'elbowL@': D(1, 0.3, 0.2),
        'gripR@': P(-0.16, -0.48, 0.25), 'aimR@': D(1, 0, 0), 'edgeR@': D(0, -1, -0.15), 'elbowR@': D(-1, 0.3, 0.2),
        **wings(0.9, -12, 30),
    })
    out.append(Clip('ult', [
        (0.0, G, 'smooth'), (0.30, rise, 'out'), (0.36, over(rise, {'+hips@': P(0, 0, 0.01), **wings(1.0, 36)}), 'hold'),
        (0.42, slam, 'in'), (0.72, over(slam, {'+hips@': P(0, 0, 0.02)}), 'out'), (1.0, G, 'inout'),
    ], CLIPS['ult'][0], CLIPS['ult'][1]))

    # ——— hit / hit_crit ———
    flinch = over(G, {
        '+hips@': P(0, 0.05, -0.01), 'spine': {'fwd': -5}, 'chest': {'fwd': -10, 'turn': 8}, 'head': {'fwd': -14},
        '+gripL@': P(0.04, 0.1, 0.06), '+gripR@': P(-0.04, 0.08, 0.06), **wings(0.6, 8),
    })
    out.append(Clip('hit', [(0.0, G, 'smooth'), (0.06, flinch, 'out'), (0.30, G, 'inout')],
                    CLIPS['hit'][0], CLIPS['hit'][1]))
    stagger = over(G, {
        '+hips@': P(0.02, 0.14, -0.04), 'hips': {'turn': 10, 'side': -5}, 'spine': {'fwd': -9},
        'chest': {'fwd': -18, 'turn': 12}, 'head': {'fwd': -22, 'side': 6}, 'foot_R@': P(-0.06, 0.28, 0.07),
        'gripL@': P(0.40, -0.12, 1.30), 'aimL@': D(-0.5, -0.5, 0.6), 'gripR@': P(-0.42, -0.05, 1.22),
        **wings(0.9, 20, -20),
    })
    out.append(Clip('hit_crit', [
        (0.0, G, 'smooth'), (0.07, stagger, 'out'), (0.16, over(stagger, {'foot_R@': P(-0.06, 0.28, 0)}), 'inout'),
        (0.30, over(G, {'+foot_R@': P(0, 0.06, 0.04)}), 'inout'), (0.42, G, 'inout'),
    ], CLIPS['hit_crit'][0], CLIPS['hit_crit'][1]))

    # ——— stunned: руки повисли, крылья обвисли, голова мотается ———
    daze = over(G, {
        '+hips@': P(0, 0.01, -0.04), 'spine': {'fwd': 8}, 'chest': {'fwd': 12}, 'look': {'free': 0.7},
        'gripL@': P(0.26, -0.10, 0.82), 'aimL@': D(0, -1, 0), 'edgeL@': D(0, 0, -1),
        'gripR@': P(-0.28, -0.08, 0.84), 'aimR@': D(0, -1, 0), 'edgeR@': D(0, 0, -1),
        **wings(0.0, -6),
    })
    keys = []
    for i in range(5):
        a = 2 * math.pi * i / 4
        keys.append((1.2 * i / 4, over(daze, {'head': {'side': 12 * math.cos(a), 'fwd': 10 + 8 * math.sin(a)},
                                              'chest': {'side': 3 * math.cos(a)}, 'hips': {'side': -2 * math.cos(a)},
                                              '+hips@': P(0.012 * math.cos(a), 0, 0)}), 'smooth'))
    out.append(Clip('stunned', keys, CLIPS['stunned'][0], None, True))

    # ——— death: удар → на колено → рухнуть ничком, крылья накрывают тело ———
    kneel = over(G, {
        'hips@': P(0, 0.12, -0.46), 'hips': {'fwd': 14, 'turn': -4}, 'spine': {'fwd': 14}, 'chest': {'fwd': 18},
        'head': {'fwd': 20}, 'foot_L@': P(0.04, -0.14, 0), 'foot_R@': P(-0.04, 0.32, 0.07), 'foot_R': {'fwd': 55},
        'gripL@': P(0.26, -0.30, 0.70), 'aimL@': D(-1, 0, 0), 'edgeL@': D(0, -0.3, -1),
        'gripR@': P(-0.28, -0.32, 0.62), 'aimR@': D(1, 0, 0), 'edgeR@': D(0, -0.3, -1), 'look': {'free': 0.6},
        **wings(0.55, -8),
    })
    lie = over(kneel, {
        'root': {'fwd': 84}, 'root@': P(0, 0.80, 0.03), 'hips@': P(0, 0.0, -0.02), '=hips': {'fwd': 0},
        '=spine': {'fwd': -6}, '=chest': {'fwd': -8}, '=head': {'turn': 40, 'fwd': -18},
        'foot_L@': P(0.06, 0.02, 0.0), 'foot_R@': P(-0.1, 0.04, 0.04), '=foot_R': {'fwd': -20},
        'gripR@': P(-0.42, -0.06, 1.45), 'aimR@': D(0, 0, 1), 'edgeR@': D(-0.6, -0.2, 0.8), 'elbowR@': D(-1, 0.3, 0),
        'gripL@': P(0.40, -0.06, 1.30), 'aimL@': D(0, 0, 1), 'edgeL@': D(0.6, -0.2, 0.8), 'elbowL@': D(1, 0.3, 0),
        'look': {'free': 1},
        **wings(0.85, -20, 10),
    })
    out.append(Clip('death', [
        (0.0, flinch, 'smooth'), (0.14, stagger, 'out'), (0.40, kneel, 'inout'),
        (0.68, over(lie, {'root': {'fwd': -8}, '+root@': P(0, 0, 0.03)}), 'in'), (0.85, lie, 'out'),
    ], CLIPS['death'][0], None))
    out.append(Clip('revive', [(0.0, lie, 'smooth'), (0.28, kneel, 'inout'),
                               (0.52, over(G, {'+hips@': P(0, 0, 0.03), **wings(0.9, 10)}), 'out'), (0.70, G, 'inout')],
                    CLIPS['revive'][0], None))

    # ——— spawn: присел, укрывшись крыльями → распрямился, крылья распахнулись ———
    cocoon = over(kneel, {
        'chest': {'fwd': 6}, 'head': {'fwd': 6}, 'look': {'free': 0.0},
        'gripL@': P(0.12, -0.32, 0.95), 'aimL@': D(-1, 0, 0.3), 'edgeL@': D(0, -0.3, 1),
        'gripR@': P(-0.16, -0.30, 0.90), 'aimR@': D(-1, 0, 0.1), 'edgeR@': D(0.2, -1, 0.1),
        # крылья обёрнуты вперёд вокруг тела, как кокон
        **{f'={n}{s}_{i}': v for s, sx in (('L', 1), ('R', -1)) for n in ('wing',) for i, v in (
            (1, {'turn': sx * -38, 'side': sx * 24, 'fwd': 10}), (2, {'turn': sx * -55, 'side': sx * 30}),
            (3, {'turn': sx * -30, 'side': sx * 20}))},
    })
    out.append(Clip('spawn', [(0.0, cocoon, 'smooth'), (0.18, cocoon, 'hold'),
                              (0.50, over(G, {'+hips@': P(0, 0, 0.02), **wings(1.0, 20)}), 'out'),
                              (0.80, G, 'inout')], CLIPS['spawn'][0], None))

    # ——— victory: огонь в кулаке над головой, крылья раскрыты, хищная усмешка ———
    win = over(G, {
        'hips@': P(0, 0.0, -0.04), 'hips': {'turn': 8}, 'chest': {'fwd': -8, 'turn': 8}, 'head': {'fwd': -10},
        'gripR@': P(-0.12, -0.12, 1.98), 'aimR@': D(-1, 0, 0), 'edgeR@': D(0, -0.2, 1), 'elbowR@': D(-1, 0.2, 0),
        'gripL@': P(0.24, -0.06, 1.0), 'aimL@': D(-0.6, 0.3, -0.4), 'edgeL@': D(0.4, -0.3, -1),
        **wings(1.0, 18),
    })
    out.append(Clip('victory', [
        (0.0, G, 'smooth'), (0.35, win, 'out'), (0.55, over(win, {'+hips@': P(0, 0, 0.012), **wings(0.9, 10, 14)}), 'inout'),
        (0.8, win, 'inout'), (1.6, over(win, {'chest': {'fwd': 2}}), 'inout'),
    ], CLIPS['victory'][0], None))
    return out
