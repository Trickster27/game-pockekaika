"""Меч и щит (рыцарь, страж). Щит на левом предплечье, меч в правой руке.

Координаты кулаков и направления — «как в покое» (м; x — к левому боку, y — назад, z — вверх; персонаж
смотрит в −Y), они едут вместе с грудью. Числа даны для роста 1,8 м и масштабируются.
Правило поз (motion.over): векторы заменяются, '+ключ' — сдвиг; углы складываются.
Удар — диагональный рубящий из-за правого плеча с шагом левой ногой; контакт — 0,29 с (как в бою).
"""
from __future__ import annotations

import math

from ..motion import Clip, over
from ..timing import CLIPS, IDLE_PERIOD


def clips(hm, style: str = 'bob') -> list[Clip]:
    k = hm.height / 1.8

    def P(x, y, z):
        return (x * k, y * k, z * k)

    D = lambda x, y, z: (x, y, z)  # noqa: E731 — направление, не масштабируется

    # ——— стойка: левая нога впереди, щит у груди, меч у правого бедра остриём вверх-вперёд ———
    G = {
        'foot_L@': P(0.02, -0.11, 0), 'foot_R@': P(-0.03, 0.12, 0), 'foot_R': {'twist': 28}, 'foot_L': {'twist': 6},
        'hips@': P(0, 0.012, -0.055), 'hips': {'turn': -12, 'fwd': 3}, 'knee_L': {'out': 6}, 'knee_R': {'out': 12},
        'spine': {'fwd': 3, 'turn': -3}, 'chest': {'fwd': 4, 'turn': -6}, 'neck': {'turn': 6},
        'head': {'turn': 10, 'fwd': 2},
        'gripL@': P(0.13, -0.33, 1.10), 'aimL@': D(0.0, -0.2, 1), 'edgeL@': D(-0.7, -0.5, 0),
        'elbowL@': D(0.9, 0.2, -0.6),
        'gripR@': P(-0.27, -0.2, 1.0), 'aimR@': D(0.12, -0.62, 0.78), 'edgeR@': D(0, -0.8, -0.6),
        'elbowR@': D(-0.6, 0.6, -0.8),
    }
    out: list[Clip] = []

    # ——— idle: дыхание, перенос веса, щит и острие «живут» ———
    per = IDLE_PERIOD.get(style, 2.4)
    keys = []
    for i in range(5):
        a = 2 * math.pi * i / 4
        s, c = math.sin(a), math.cos(a)
        keys.append((per * i / 4, over(G, {
            'chest': {'fwd': 1.6 * s}, 'spine': {'fwd': 0.8 * s}, 'head': {'fwd': -1.0 * s, 'turn': 2 * c},
            '+hips@': P(0.006 * c, 0, -0.006 * s), 'hips': {'side': 1.2 * c},
            '+gripL@': P(0, 0, 0.012 * s), '+gripR@': P(0.006 * c, 0, 0.01 * s), '+aimR@': D(0.03 * c, 0, 0),
        }), 'smooth'))
    out.append(Clip('idle', keys, per, None, True))

    # ——— attack: замах за плечо → рубящий удар с шагом (контакт 0,29) → проводка → возврат ———
    wind = over(G, {
        'hips': {'turn': -5}, 'hips@': P(0, 0.04, -0.05), 'spine': {'turn': -4, 'fwd': -3},
        'chest': {'turn': -8, 'fwd': -6, 'side': -3}, 'head': {'fwd': 4},
        'gripR@': P(-0.30, 0.02, 1.58), 'aimR@': D(0.3, 0.6, 0.75), 'edgeR@': D(0, -0.3, 1), 'elbowR@': D(-0.9, 0.3, 0.1),
        '+gripL@': P(0.03, 0.1, 0.0),
    })
    swing = over(wind, {
        'foot_L@': P(0.015, -0.16, 0.07), 'hips@': P(0, -0.05, -0.065), 'hips': {'turn': 8}, 'chest': {'turn': 10},
        'gripR@': P(-0.12, -0.25, 1.55), 'aimR@': D(0.25, -0.35, 0.9), 'edgeR@': D(0.3, -1, 0.1),
    })
    contact = over(G, {
        'foot_L@': P(0.02, -0.19, 0), 'hips@': P(0, -0.13, -0.10), 'hips': {'turn': 16, 'fwd': 4},
        'spine': {'turn': 7, 'fwd': 6}, 'chest': {'turn': 14, 'fwd': 10, 'side': 3}, 'head': {'fwd': -6},
        'gripR@': P(0.12, -0.62, 1.06), 'aimR@': D(0.55, -0.7, -0.45), 'edgeR@': D(0.35, -0.2, -1),
        'elbowR@': D(-0.4, 0.6, -0.8),
        '+gripL@': P(0.04, 0.16, -0.08), 'aimL@': D(0.2, -0.1, 1),
    })
    follow = over(contact, {
        'hips': {'turn': 3}, 'chest': {'turn': 5, 'fwd': 4},
        '+gripR@': P(0.10, 0.12, -0.26), 'aimR@': D(0.65, -0.25, -0.7), 'edgeR@': D(0.5, 0, -1),
    })
    recover = over(G, {'+foot_L@': P(0, -0.05, 0.05), '+hips@': P(0, -0.04, 0.0)})
    out.append(Clip('attack', [
        (0.0, G, 'smooth'), (0.12, wind, 'out'), (0.21, swing, 'in'), (0.29, contact, 'in'), (0.42, follow, 'out'),
        (0.55, recover, 'inout'), (0.65, G, 'inout'),
    ], CLIPS['attack'][0], CLIPS['attack'][1]))

    # ——— attack_ranged: выпад-укол, из клинка срывается свет (выпуск 0,22) ———
    draw = over(G, {
        'hips': {'turn': -16}, 'chest': {'turn': -16, 'fwd': -2}, '+hips@': P(0, 0.04, -0.01),
        'gripR@': P(-0.25, 0.10, 1.15), 'aimR@': D(0.05, -1, 0.05), 'edgeR@': D(0, 0, -1), 'elbowR@': D(-0.7, 0.6, -0.5),
        '+gripL@': P(0.03, 0.1, 0.0),
    })
    thrust = over(G, {
        'foot_L@': P(0.02, -0.18, 0), 'hips@': P(0, -0.11, -0.10), 'hips': {'turn': 14}, 'chest': {'turn': 16, 'fwd': 8},
        'gripR@': P(-0.02, -0.66, 1.24), 'aimR@': D(0.0, -1, 0.06), 'edgeR@': D(0, 0, -1), 'elbowR@': D(-0.5, 0.6, -0.6),
        '+gripL@': P(0.0, 0.18, -0.06),
    })
    out.append(Clip('attack_ranged', [
        (0.0, G, 'smooth'), (0.15, draw, 'out'), (0.22, thrust, 'in'), (0.40, over(thrust, {'chest': {'fwd': -3}}), 'out'),
        (0.70, G, 'inout'),
    ], CLIPS['attack_ranged'][0], CLIPS['attack_ranged'][1]))

    # ——— skill «Клятва щита»: щит вперёд-вверх, меч у лица остриём вверх (пик 0,22) ———
    oath = over(G, {
        'hips@': P(0, -0.01, -0.075), 'chest': {'fwd': -5, 'turn': 4}, 'head': {'fwd': 6, 'turn': -6},
        'gripL@': P(0.15, -0.46, 1.28), 'aimL@': D(0.0, -0.3, 1), 'edgeL@': D(-0.6, -0.6, 0.1),
        'gripR@': P(-0.08, -0.30, 1.30), 'aimR@': D(0.0, -0.1, 1), 'edgeR@': D(0, -1, 0), 'elbowR@': D(-0.9, 0.3, -0.4),
    })
    out.append(Clip('skill', [
        (0.0, G, 'smooth'), (0.22, oath, 'out'), (0.40, over(oath, {'+hips@': P(0, 0, -0.012)}), 'inout'),
        (0.56, oath, 'inout'), (0.82, G, 'inout'),
    ], CLIPS['skill'][0], CLIPS['skill'][1]))

    # ——— ult «Натиск рассвета»: присесть, собрать свет у земли → меч в небо (0,42) ———
    gather = over(G, {
        'hips@': P(0, 0.05, -0.20), 'hips': {'fwd': 10}, 'spine': {'fwd': 10}, 'chest': {'fwd': 16, 'turn': -8},
        'head': {'fwd': 6}, 'foot_L@': P(0.03, -0.08, 0),
        'gripR@': P(-0.30, -0.10, 0.55), 'aimR@': D(0.1, 0.4, -1), 'edgeR@': D(0, -1, 0), 'elbowR@': D(-0.9, 0.4, 0),
        '+gripL@': P(0.05, 0.06, -0.12),
    })
    sky = over(G, {
        'hips@': P(0, -0.02, 0.0), 'hips': {'fwd': -4}, 'spine': {'fwd': -5}, 'chest': {'fwd': -10, 'turn': 6},
        'head': {'fwd': -16, 'turn': -8},
        'gripR@': P(-0.06, -0.12, 2.0), 'aimR@': D(0.0, -0.08, 1), 'edgeR@': D(0, -1, 0), 'elbowR@': D(-1, 0.2, 0.2),
        'gripL@': P(0.36, -0.12, 0.98), 'aimL@': D(0.4, -0.2, 1), 'edgeL@': D(0.2, -1, 0), 'elbowL@': D(1, 0.5, -0.4),
    })
    out.append(Clip('ult', [
        (0.0, G, 'smooth'), (0.30, gather, 'out'), (0.36, over(gather, {'+hips@': P(0, 0, -0.015)}), 'hold'),
        (0.42, sky, 'in'), (0.72, over(sky, {'chest': {'fwd': -2}}), 'out'), (1.0, G, 'inout'),
    ], CLIPS['ult'][0], CLIPS['ult'][1]))

    # ——— hit: щит принимает удар, корпус отбрасывает назад ———
    flinch = over(G, {
        '+hips@': P(0, 0.05, -0.01), 'spine': {'fwd': -5}, 'chest': {'fwd': -9, 'turn': 6}, 'head': {'fwd': -12},
        '+gripL@': P(0.02, 0.1, -0.02), '+gripR@': P(-0.04, 0.06, 0.04), 'aimR@': D(0.15, -0.4, 0.9),
    })
    out.append(Clip('hit', [(0.0, G, 'smooth'), (0.06, flinch, 'out'), (0.30, G, 'inout')],
                    CLIPS['hit'][0], CLIPS['hit'][1]))
    stagger = over(G, {
        '+hips@': P(0.02, 0.12, -0.035), 'hips': {'turn': 8, 'side': -4}, 'spine': {'fwd': -8},
        'chest': {'fwd': -16, 'turn': 12}, 'head': {'fwd': -20, 'side': 6}, 'foot_R@': P(-0.04, 0.26, 0.06),
        '+gripL@': P(0.08, 0.16, -0.12), 'aimL@': D(0.3, -0.1, 1),
        '+gripR@': P(-0.16, 0.14, 0.18), 'aimR@': D(-0.4, -0.3, 0.8),
    })
    out.append(Clip('hit_crit', [
        (0.0, G, 'smooth'), (0.07, stagger, 'out'), (0.16, over(stagger, {'foot_R@': P(-0.04, 0.26, 0)}), 'inout'),
        (0.30, over(G, {'+foot_R@': P(0, 0.06, 0.04)}), 'inout'), (0.42, G, 'inout'),
    ], CLIPS['hit_crit'][0], CLIPS['hit_crit'][1]))

    # ——— stunned: меч остриём в землю, щит обвис, голова кружится ———
    daze = over(G, {
        '+hips@': P(0, 0.01, -0.035), 'spine': {'fwd': 6}, 'chest': {'fwd': 10},
        'gripR@': P(-0.25, -0.28, 0.86), 'aimR@': D(0.05, -0.35, -1), 'edgeR@': D(0, -1, 0),
        'gripL@': P(0.25, -0.05, 0.86), 'aimL@': D(0.2, -0.4, 0.8), 'look': {'free': 0.7},
    })
    keys = []
    for i in range(5):
        a = 2 * math.pi * i / 4
        keys.append((1.2 * i / 4, over(daze, {'head': {'side': 12 * math.cos(a), 'fwd': 10 + 8 * math.sin(a)},
                                              'chest': {'side': 3 * math.cos(a)}, 'hips': {'side': -2 * math.cos(a)},
                                              '+hips@': P(0.012 * math.cos(a), 0, 0)}), 'smooth'))
    out.append(Clip('stunned', keys, CLIPS['stunned'][0], None, True))

    # ——— death: удар → колено вниз, опора на меч → рухнуть вперёд и лежать ———
    kneel = over(G, {
        'hips@': P(0, 0.12, -0.44), 'hips': {'fwd': 12, 'turn': -4}, 'spine': {'fwd': 14}, 'chest': {'fwd': 18},
        'head': {'fwd': 20}, 'foot_L@': P(0.02, -0.14, 0), 'foot_R@': P(-0.03, 0.32, 0.07), 'foot_R': {'fwd': 55},
        'gripR@': P(-0.32, -0.45, 0.80), 'aimR@': D(0.0, -0.3, -1), 'edgeR@': D(0, -1, 0),
        'gripL@': P(0.28, -0.12, 0.80), 'aimL@': D(0.3, -0.5, 0.5), 'look': {'free': 0.6},
    })
    lie = over(kneel, {
        'root': {'fwd': 84}, 'root@': P(0, 0.78, 0.02),  # тело ложится по центру клетки, а не на 1,7 м вперёд 'hips@': P(0, 0.0, -0.02), '=hips': {'fwd': 0},
        '=spine': {'fwd': -6}, '=chest': {'fwd': -10}, '=head': {'turn': 40, 'fwd': -18},
        'foot_L@': P(0.05, 0.02, 0.0), 'foot_R@': P(-0.08, 0.04, 0.04), '=foot_R': {'fwd': -20},
        # лёжа ничком: «вперёд» груди смотрит в пол, «вверх» — к голове. Меч плашмя справа, щит под рукой.
        'gripR@': P(-0.42, -0.08, 1.50), 'aimR@': D(-0.5, 0, 0.85), 'edgeR@': D(0.85, 0, 0.5),
        'elbowR@': D(-1, 0.3, 0),
        'gripL@': P(0.40, -0.06, 1.30), 'aimL@': D(0.3, 0, 1), 'edgeL@': D(0, 1, 0), 'elbowL@': D(1, 0.3, 0),
        'look': {'free': 1},
    })
    out.append(Clip('death', [
        (0.0, flinch, 'smooth'), (0.14, stagger, 'out'), (0.40, kneel, 'inout'),
        (0.68, over(lie, {'root': {'fwd': -8}, '+root@': P(0, 0, 0.03)}), 'in'), (0.85, lie, 'out'),
    ], CLIPS['death'][0], None))
    out.append(Clip('revive', [(0.0, lie, 'smooth'), (0.28, kneel, 'inout'),
                               (0.52, over(G, {'+hips@': P(0, 0, 0.03)}), 'out'), (0.70, G, 'inout')],
                    CLIPS['revive'][0], None))

    # ——— spawn: из коленопреклонённой клятвы — в стойку ———
    vow = over(kneel, {'gripR@': P(-0.12, -0.36, 1.02), 'aimR@': D(0, -0.2, -1), 'chest': {'fwd': -8},
                       'head': {'fwd': 10}})
    out.append(Clip('spawn', [(0.0, vow, 'smooth'), (0.15, vow, 'hold'), (0.55, over(G, {'+hips@': P(0, 0, 0.02)}), 'out'),
                              (0.80, G, 'inout')], CLIPS['spawn'][0], None))

    # ——— victory: щит к земле, меч к небу ———
    win = over(G, {
        'hips@': P(0, 0.0, -0.035), 'hips': {'turn': 8}, 'chest': {'fwd': -8, 'turn': 8}, 'head': {'fwd': -12, 'turn': -6},
        'gripR@': P(-0.04, -0.18, 1.95), 'aimR@': D(0.05, -0.2, 1), 'edgeR@': D(0, -1, 0), 'elbowR@': D(-1, 0.3, 0),
        'gripL@': P(0.30, -0.15, 0.85), 'aimL@': D(0.1, -0.5, 1), 'edgeL@': D(-0.3, -1, 0),
    })
    out.append(Clip('victory', [
        (0.0, G, 'smooth'), (0.35, win, 'out'), (0.55, over(win, {'+hips@': P(0, 0, 0.012)}), 'inout'),
        (1.6, over(win, {'chest': {'fwd': 2}}), 'inout'),
    ], CLIPS['victory'][0], None))
    return out
