"""Двуручный молот (гном-защитник: Торвальд). Правая кисть ведёт древко (кость prop_R), левая держит
древко ниже (motion.Rig.two_hand) и может отпустить его: 'release': {'L': 0…1} + своя цель gripL@.

Координаты — «как в покое» для гнома 1,45 м (x — к левому боку, y — назад, z — вверх), едут с грудью.
aimR — куда смотрит древко (к голове молота), edgeR — куда смотрит ударная грань.
Удар — вертикальный «колун» сверху (torv_rune): замах за голову → удар 0,29 → отскок.
Ульта «Молот кузни» (torv_quake): прыжок и удар о землю на 0,42.
"""
from __future__ import annotations

import math

from ..motion import Clip, over
from ..timing import CLIPS, IDLE_PERIOD


def clips(hm, style: str = 'heavy') -> list[Clip]:
    k = hm.height / 1.45

    def P(x, y, z):
        return (x * k, y * k, z * k)

    D = lambda x, y, z: (x, y, z)  # noqa: E731

    hold = {'release': {'L': 0.0}, 'gripL@': P(0.02, -0.26, 0.52), 'aimL@': D(0, -1, 0), 'edgeL@': D(0, 0, -1)}
    # ——— стойка: ноги широко, молот наискось у правого плеча, голова молота над плечом ———
    G = {
        'foot_L@': P(0.04, -0.08, 0), 'foot_R@': P(-0.05, 0.08, 0), 'foot_R': {'twist': 22}, 'foot_L': {'twist': 10},
        'hips@': P(0, 0.01, -0.035), 'hips': {'turn': -8, 'fwd': 3}, 'knee_L': {'out': 14}, 'knee_R': {'out': 16},
        'spine': {'fwd': 2}, 'chest': {'fwd': 3, 'turn': -6},
        'gripR@': P(-0.12, -0.28, 0.70), 'aimR@': D(-0.35, -0.05, 1), 'edgeR@': D(0, -1, 0), 'elbowR@': D(-1, 0.4, -0.5),
        **hold,
    }
    out: list[Clip] = []

    # ——— idle: тяжёлое ровное дыхание, молот покачивается, борода живёт ———
    per = IDLE_PERIOD.get(style, 3.2)
    keys = []
    for i in range(5):
        a = 2 * math.pi * i / 4
        s, c = math.sin(a), math.cos(a)
        keys.append((per * i / 4, over(G, {
            'chest': {'fwd': 1.6 * s}, 'spine': {'fwd': 0.8 * s}, 'head': {'fwd': -1.0 * s},
            '+hips@': P(0.006 * c, 0, -0.006 * s), 'hips': {'side': 1.4 * c},
            '+gripR@': P(0.004 * c, 0, 0.01 * s), '+aimR@': D(0.03 * c, 0, 0),
        }), 'smooth'))
    out.append(Clip('idle', keys, per, None, True))

    # ——— attack: замах за голову (0,13) → молот вертикально (0,22) → удар (0,29) → отскок → стойка ———
    wind = over(G, {
        'hips@': P(0, 0.05, -0.01), 'hips': {'turn': 4, 'fwd': -4}, 'spine': {'fwd': -5}, 'chest': {'fwd': -10, 'turn': 4},
        'head': {'fwd': 4}, '+foot_L@': P(0, 0.03, 0.03),
        'gripR@': P(-0.06, 0.02, 1.28), 'aimR@': D(0, 0.62, 0.6), 'edgeR@': D(0, -0.74, 0.67), 'elbowR@': D(-1, 0.3, 0.4),
    })
    over_top = over(G, {
        'hips@': P(0, -0.02, -0.02), 'hips': {'turn': 8}, 'spine': {'fwd': 0}, 'chest': {'fwd': -2, 'turn': 8},
        'foot_L@': P(0.04, -0.14, 0.04),
        'gripR@': P(-0.05, -0.18, 1.32), 'aimR@': D(0, -0.25, 1), 'edgeR@': D(0, -1, -0.25), 'elbowR@': D(-1, 0.2, 0.3),
    })
    impact = over(G, {
        'foot_L@': P(0.04, -0.17, 0), 'hips@': P(0, -0.09, -0.11), 'hips': {'turn': 10, 'fwd': 5},
        'spine': {'fwd': 4}, 'chest': {'fwd': 8, 'turn': 8}, 'head': {'fwd': -6},
        'gripR@': P(-0.06, -0.46, 0.84), 'aimR@': D(0, -0.85, -0.5), 'edgeR@': D(0, -0.3, -0.95), 'elbowR@': D(-1, 0.4, -0.3),
    })
    bounce = over(impact, {'+gripR@': P(0, 0.02, 0.06), 'aimR@': D(0, -0.95, -0.1), 'chest': {'fwd': -3}})
    out.append(Clip('attack', [
        (0.0, G, 'smooth'), (0.13, wind, 'out'), (0.22, over_top, 'in'), (0.29, impact, 'in'), (0.36, bounce, 'out'),
        (0.48, over(G, {'+hips@': P(0, -0.02, -0.02)}), 'inout'), (0.65, G, 'inout'),
    ], CLIPS['attack'][0], CLIPS['attack'][1]))

    # ——— attack_ranged: тычок головой молота вперёд — с бойка срывается рунная волна (0,22) ———
    cock = over(G, {
        'hips': {'turn': -10}, 'chest': {'turn': -14, 'fwd': -2}, '+hips@': P(0, 0.03, 0),
        'gripR@': P(-0.20, 0.05, 0.80), 'aimR@': D(-0.2, -1, 0.15), 'edgeR@': D(0, 0, 1), 'elbowR@': D(-1, 0.5, -0.3),
    })
    jab = over(G, {
        'foot_L@': P(0.04, -0.16, 0), 'hips@': P(0, -0.08, -0.07), 'hips': {'turn': 12}, 'chest': {'turn': 12, 'fwd': 6},
        'gripR@': P(-0.06, -0.40, 0.86), 'aimR@': D(0.05, -1, 0.05), 'edgeR@': D(0, 0, 1), 'elbowR@': D(-1, 0.4, -0.3),
    })
    out.append(Clip('attack_ranged', [
        (0.0, G, 'smooth'), (0.14, cock, 'out'), (0.22, jab, 'in'), (0.40, over(jab, {'chest': {'fwd': -3}}), 'out'),
        (0.70, G, 'inout'),
    ], CLIPS['attack_ranged'][0], CLIPS['attack_ranged'][1]))

    # ——— skill «Рунная печать»: молот бойком в землю (0,22), левый кулак вперёд — руны встают щитом ———
    plant = over(G, {
        'hips@': P(0, -0.02, -0.06), 'hips': {'turn': 4, 'fwd': 4}, 'chest': {'fwd': 2, 'turn': 6}, 'head': {'fwd': -4},
        'foot_L@': P(0.05, -0.12, 0),
        'gripR@': P(-0.16, -0.34, 0.86), 'aimR@': D(-0.1, -0.25, -1), 'edgeR@': D(0, -1, 0.25), 'elbowR@': D(-1, 0.3, -0.4),
        'release': {'L': 1.0}, 'gripL@': P(0.22, -0.42, 1.0), 'aimL@': D(0, -0.3, 1), 'edgeL@': D(0, -1, -0.2),
        'elbowL@': D(1, 0.2, -0.6),
    })
    lift = over(G, {'gripR@': P(-0.12, -0.30, 0.95), 'aimR@': D(-0.15, -0.2, -1), 'edgeR@': D(0, -1, 0.2),
                    'chest': {'fwd': -4}, '+hips@': P(0, 0, 0.02)})
    out.append(Clip('skill', [
        (0.0, G, 'smooth'), (0.12, lift, 'out'), (0.22, plant, 'in'), (0.40, over(plant, {'+gripL@': P(0, -0.02, 0.02)}),
                                                                      'inout'),
        (0.56, plant, 'inout'), (0.82, G, 'inout'),
    ], CLIPS['skill'][0], CLIPS['skill'][1]))

    # ——— ult «Молот кузни»: присед → прыжок с молотом за головой (0,32) → удар о землю (0,42) ———
    crouch = over(G, {
        'hips@': P(0, 0.03, -0.16), 'hips': {'fwd': 12}, 'spine': {'fwd': 8}, 'chest': {'fwd': 10},
        'gripR@': P(-0.18, 0.06, 0.62), 'aimR@': D(-0.2, 0.7, -0.4), 'edgeR@': D(0, 0.4, 0.9), 'elbowR@': D(-1, 0.4, 0),
    })
    air = over(G, {
        'root@': P(0, -0.08, 0.30), 'hips@': P(0, 0.0, 0.0), 'hips': {'fwd': -6}, 'spine': {'fwd': -6},
        'chest': {'fwd': -12}, 'head': {'fwd': 6},
        'foot_L@': P(0.04, -0.04, 0.10), 'foot_R@': P(-0.05, 0.14, 0.14), 'foot_L': {'fwd': 30}, 'foot_R': {'fwd': 40},
        'gripR@': P(-0.06, 0.04, 1.34), 'aimR@': D(0, 0.7, 0.5), 'edgeR@': D(0, -0.6, 0.8), 'elbowR@': D(-1, 0.3, 0.4),
    })
    slam = over(G, {
        'root@': P(0, -0.16, 0), 'foot_L@': P(0.06, -0.12, 0), 'foot_R@': P(-0.07, 0.14, 0), 'hips@': P(0, -0.06, -0.20),
        'hips': {'fwd': 16, 'turn': 6}, 'spine': {'fwd': 12}, 'chest': {'fwd': 18, 'turn': 4}, 'head': {'fwd': -10},
        'gripR@': P(-0.05, -0.50, 0.80), 'aimR@': D(0, -0.6, -0.8), 'edgeR@': D(0, -0.8, 0.6), 'elbowR@': D(-1, 0.4, -0.2),
    })
    out.append(Clip('ult', [
        (0.0, G, 'smooth'), (0.18, crouch, 'out'), (0.32, air, 'inout'), (0.42, slam, 'in'),
        (0.72, over(slam, {'+hips@': P(0, 0, 0.02)}), 'out'), (1.0, over(G, {'root@': P(0, -0.16, 0)}), 'inout'),
    ], CLIPS['ult'][0], CLIPS['ult'][1]))

    # ——— hit / hit_crit / stunned ———
    flinch = over(G, {
        '+hips@': P(0, 0.04, -0.01), 'spine': {'fwd': -4}, 'chest': {'fwd': -8, 'turn': 6}, 'head': {'fwd': -12},
        '+gripR@': P(-0.02, 0.06, 0.04), 'aimR@': D(-0.5, 0.1, 1),
    })
    out.append(Clip('hit', [(0.0, G, 'smooth'), (0.06, flinch, 'out'), (0.30, G, 'inout')],
                    CLIPS['hit'][0], CLIPS['hit'][1]))
    stagger = over(G, {
        '+hips@': P(0.02, 0.10, -0.03), 'hips': {'turn': 8, 'side': -4}, 'spine': {'fwd': -7},
        'chest': {'fwd': -14, 'turn': 10}, 'head': {'fwd': -18, 'side': 6}, 'foot_R@': P(-0.06, 0.22, 0.06),
        'gripR@': P(-0.18, -0.12, 0.82), 'aimR@': D(-0.7, 0.2, 0.8),
    })
    out.append(Clip('hit_crit', [
        (0.0, G, 'smooth'), (0.07, stagger, 'out'), (0.16, over(stagger, {'foot_R@': P(-0.06, 0.22, 0)}), 'inout'),
        (0.30, over(G, {'+foot_R@': P(0, 0.05, 0.03)}), 'inout'), (0.42, G, 'inout'),
    ], CLIPS['hit_crit'][0], CLIPS['hit_crit'][1]))
    daze = over(G, {
        '+hips@': P(0, 0.01, -0.03), 'spine': {'fwd': 6}, 'chest': {'fwd': 10}, 'look': {'free': 0.7},
        'gripR@': P(-0.16, -0.30, 0.62), 'aimR@': D(-0.1, -0.2, -1), 'edgeR@': D(0, -1, 0.2),
    })
    keys = []
    for i in range(5):
        a = 2 * math.pi * i / 4
        keys.append((1.2 * i / 4, over(daze, {'head': {'side': 12 * math.cos(a), 'fwd': 10 + 8 * math.sin(a)},
                                              'chest': {'side': 3 * math.cos(a)}, 'hips': {'side': -2 * math.cos(a)},
                                              '+hips@': P(0.01 * math.cos(a), 0, 0)}), 'smooth'))
    out.append(Clip('stunned', keys, CLIPS['stunned'][0], None, True))

    # ——— death: на колено, опершись на молот → рухнуть ничком, молот рядом ———
    kneel = over(G, {
        'hips@': P(0, 0.08, -0.26), 'hips': {'fwd': 12, 'turn': -4}, 'spine': {'fwd': 12}, 'chest': {'fwd': 14},
        'head': {'fwd': 18}, 'foot_L@': P(0.04, -0.10, 0), 'foot_R@': P(-0.05, 0.22, 0.05), 'foot_R': {'fwd': 55},
        'gripR@': P(-0.20, -0.36, 0.60), 'aimR@': D(-0.1, -0.3, -1), 'edgeR@': D(0, -1, 0.3), 'look': {'free': 0.6},
    })
    lie = over(kneel, {
        'root': {'fwd': 84}, 'root@': P(0, 0.56, 0.05), 'hips@': P(0, 0.0, -0.02), '=hips': {'fwd': 0},
        '=spine': {'fwd': -6}, '=chest': {'fwd': -8}, '=head': {'turn': 40, 'fwd': -14},
        'foot_L@': P(0.05, 0.02, 0.0), 'foot_R@': P(-0.07, 0.04, 0.04), '=foot_R': {'fwd': -20},
        'gripR@': P(-0.32, -0.08, 1.12), 'aimR@': D(-0.3, 0, 1), 'edgeR@': D(-1, 0, -0.3), 'elbowR@': D(-1, 0.3, 0),
        'look': {'free': 1},
    })
    out.append(Clip('death', [
        (0.0, flinch, 'smooth'), (0.14, stagger, 'out'), (0.40, kneel, 'inout'),
        (0.68, over(lie, {'root': {'fwd': -8}, '+root@': P(0, 0, 0.03)}), 'in'), (0.85, lie, 'out'),
    ], CLIPS['death'][0], None))
    out.append(Clip('revive', [(0.0, lie, 'smooth'), (0.28, kneel, 'inout'),
                               (0.52, over(G, {'+hips@': P(0, 0, 0.02)}), 'out'), (0.70, G, 'inout')],
                    CLIPS['revive'][0], None))

    # ——— spawn: с колена, опираясь на молот, — в стойку ———
    vow = over(kneel, {'chest': {'fwd': -8}, 'head': {'fwd': 6}, 'look': {'free': 0.0}})
    out.append(Clip('spawn', [(0.0, vow, 'smooth'), (0.15, vow, 'hold'), (0.55, over(G, {'+hips@': P(0, 0, 0.02)}), 'out'),
                              (0.80, G, 'inout')], CLIPS['spawn'][0], None))

    # ——— victory: молот поднят над головой обеими руками, рык в небо ———
    win = over(G, {
        'hips@': P(0, 0.0, -0.02), 'hips': {'turn': 6}, 'chest': {'fwd': -10, 'turn': 6}, 'head': {'fwd': -14},
        'look': {'free': 0.5},
        'gripR@': P(-0.12, -0.10, 1.44), 'aimR@': D(-1, 0, 0.25), 'edgeR@': D(0, 0, 1), 'elbowR@': D(-1, 0.2, -0.2),
    })
    out.append(Clip('victory', [
        (0.0, G, 'smooth'), (0.35, win, 'out'), (0.55, over(win, {'+hips@': P(0, 0, 0.012)}), 'inout'),
        (1.6, over(win, {'chest': {'fwd': 2}}), 'inout'),
    ], CLIPS['victory'][0], None))
    return out
