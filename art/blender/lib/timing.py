"""Стандартные клипы и их тайминги — договор между Blender и боем.

Тайминги сняты с BattleView.ts (Фаза 0, docs/3d-migration/00-audit.md, раздел 2.3):
impact — момент (с), когда в бою появляется урон/эффект; клип обязан «попадать» в него
(контакт клинка, выпуск стрелы, пик каста). Рантайм дополнительно подгоняет timeScale клипа,
если код поменяет тайминг, — по полю impact из catalog.json.
"""

FPS = 30

#: имя клипа → (длительность с, impact с или None, цикл)
CLIPS = {
    'idle': (2.4, None, True),
    'attack': (0.65, 0.29, False),         # fxDash: замах 120 мс + рывок 170 мс = контакт 290 мс
    'attack_ranged': (0.70, 0.22, False),  # fxProjectiles: прицел 200 мс, выпуск 220 мс
    'skill': (0.82, 0.22, False),          # castPose: подъём 220 мс, удержание 340, опускание 260
    'ult': (1.00, 0.42, False),            # charge: 340 мс + вспышка на 420 мс
    'hit': (0.30, 0.0, False),             # отдача 300 мс
    'hit_crit': (0.42, 0.0, False),        # крит 420 мс
    'stunned': (1.20, None, True),
    'death': (0.85, None, False),          # shatter 850 мс, последний кадр держится
    'revive': (0.70, None, False),         # reviveView 600–700 мс
    'spawn': (0.80, None, False),          # пауза волны 800 мс
    'victory': (1.60, None, False),        # нового в бою нет — отыгрывается после победы
    'roar': (0.80, 0.40, False),           # только боссы: ярость, вторая фаза
}

#: Обязательный набор для героя/врага; у босса добавляется roar.
REQUIRED = ['idle', 'attack', 'attack_ranged', 'skill', 'ult', 'hit', 'hit_crit', 'stunned', 'death',
            'revive', 'spawn', 'victory']
BOSS_EXTRA = ['roar']

#: Период стойки по стилю (IdleStyle из src/assets/art/meta.ts).
IDLE_PERIOD = {'bob': 2.4, 'sway': 3.0, 'float': 2.8, 'heavy': 3.2}


def frames(seconds: float) -> int:
    return round(seconds * FPS)
