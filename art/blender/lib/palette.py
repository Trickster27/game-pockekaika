"""Палитра «Тёмного витража» для 3D и текстура-палитра персонажа.

Цвет модели берётся не из уникальной текстуры, а из маленькой палитры 64×64:
16×16 клеток по 4 пикселя, каждая клетка — смысловой «слот» (кожа, ткань, металл…).
UV каждой грани указывает в центр клетки своего слота. Отсюда:
  • вес текстуры — пара сотен байт, один материал на модель;
  • облик (skin) = другая палитра той же раскладки, модель не меняется;
  • редкость/стихия меняют только клетки, а не геометрию.

Модуль чистый Python (без bpy): палитру можно собрать и проверить в тестах.
"""
from __future__ import annotations

import struct
import zlib

# ———————————————————— визуальная библия ————————————————————

LEAD = '#0a0710'  # свинцовый контур витража
OUTLINE = '#0d0912'
NIGHT = '#15122a'  # фон боя и интерфейса
DAWN_GOLD = '#ffd36b'
ASH_VIOLET = '#a37cff'

ELEMENT = {
    'fire': '#ff7a2a',
    'thorn': '#7fd08a',
    'stone': '#c9a46a',
    'tide': '#4fd6e0',
    'light': '#fff0b8',
    'dark': '#a37cff',
}

#: Основные цвета фракций: ткань 1/2/3, отделка, металл, кожа (материал).
FACTION = {
    'order': dict(cloth1='#e8e2d4', cloth2='#3d5a9e', cloth3='#9e2b35', trim='#e0b04a', metal='#c9ced8',
                  leather='#6b4a35'),
    'grove': dict(cloth1='#4f8a46', cloth2='#2f5a3a', cloth3='#a8c86a', trim='#d9c27a', metal='#8f9a6a',
                  leather='#7a5636'),
    'ash': dict(cloth1='#4a4558', cloth2='#26222f', cloth3='#7d6aa8', trim='#b8b2c8', metal='#8a8798',
                leather='#3d3540'),
    'abyss': dict(cloth1='#b8322a', cloth2='#3a1418', cloth3='#ff8a3a', trim='#e8a040', metal='#4a3a3a',
                  leather='#5a2a22'),
    'forge': dict(cloth1='#8a5a34', cloth2='#4a5568', cloth3='#c8783a', trim='#d9a040', metal='#a8b0bc',
                  leather='#6a4a30'),
    # враги без фракции
    'mist': dict(cloth1='#4a3f6a', cloth2='#241d38', cloth3='#8a6ad0', trim='#c4b4ff', metal='#5a5470',
                 leather='#30283f'),
    'void': dict(cloth1='#1c1830', cloth2='#0c0a18', cloth3='#5a4aa8', trim='#e6d4ff', metal='#3a3650',
                 leather='#1a1626'),
}

SKIN_TONES = {
    'fair': '#f0cfb2', 'warm': '#d9a47e', 'tan': '#b07a52', 'deep': '#7a4f36',
    'pale': '#dcd6e6', 'ashen': '#a8a2b4', 'green': '#8fbf7a', 'red': '#c8443a', 'blue': '#7ab4d0',
}

#: Смысловые слоты палитры. Номер слота = номер клетки (строка = слот // 16, столбец = слот % 16).
SLOTS = [
    'outline',    # 0 — не используется геометрией, цвет контура для рантайма
    'skin', 'hair', 'eye', 'mouth', 'brow',
    'cloth1', 'cloth2', 'cloth3', 'trim', 'metal', 'metal_dark', 'leather', 'wood', 'bone', 'stone',
    'element', 'element2', 'white', 'black', 'gem', 'fur', 'scale', 'shell', 'flesh', 'misc1', 'misc2',
]
SLOT = {name: i for i, name in enumerate(SLOTS)}

CELLS = 16
CELL_PX = 4
SIZE = CELLS * CELL_PX  # 64


def slot_uv(slot: str | int) -> tuple[float, float]:
    """UV центра клетки слота (glTF/Blender: v снизу вверх)."""
    i = SLOT[slot] if isinstance(slot, str) else slot
    col, row = i % CELLS, i // CELLS
    u = (col + 0.5) / CELLS
    v = 1.0 - (row + 0.5) / CELLS
    return u, v


# ———————————————————— цвет ————————————————————

def rgb(c: str) -> tuple[int, int, int]:
    c = c.lstrip('#')
    return int(c[0:2], 16), int(c[2:4], 16), int(c[4:6], 16)


def hexc(r) -> str:
    return '#' + ''.join(f'{max(0, min(255, round(v))):02x}' for v in r)


def mix(a: str, b: str, t: float) -> str:
    ra, rb = rgb(a), rgb(b)
    return hexc([ra[i] + (rb[i] - ra[i]) * t for i in range(3)])


def lighten(c: str, t=0.3) -> str:
    return mix(c, '#ffffff', t)


def darken(c: str, t=0.3) -> str:
    return mix(c, OUTLINE, t)


def linear(c: str) -> tuple[float, float, float]:
    """sRGB → линейный цвет для материалов Blender."""
    def f(v):
        v /= 255
        return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
    return tuple(f(v) for v in rgb(c))


def palette_for(faction: str = 'order', element: str = 'light', skin: str = 'fair', **over: str) -> dict[str, str]:
    """Палитра персонажа: база фракции + стихия + переопределения."""
    f = FACTION[faction]
    el = ELEMENT[element]
    p = {
        'outline': OUTLINE,
        'skin': SKIN_TONES.get(skin, skin),
        'hair': '#3a2a22',
        'eye': '#1a1420',
        'mouth': '#8a3a3a',
        'brow': '#2a1e18',
        'metal_dark': darken(f['metal'], 0.45),
        'wood': '#7a5638',
        'bone': '#e6dcc4',
        'stone': '#8a8494',
        'element': el,
        'element2': lighten(el, 0.45),
        'white': '#f4f0ea',
        'black': '#1a1622',
        'gem': el,
        'fur': '#7a6a5a',
        'scale': '#4a6a5a',
        'shell': '#c87a5a',
        'flesh': '#b86a6a',
        'misc1': '#808080',
        'misc2': '#606060',
        **f,
    }
    p.update(over)
    return p


# ———————————————————— PNG ————————————————————

def palette_png(colors: dict[str, str]) -> bytes:
    """PNG 64×64 RGB: клетки слотов залиты цветом, пустые — нейтрально-серые."""
    grid = [[(128, 128, 128)] * CELLS for _ in range(CELLS)]
    for name, c in colors.items():
        if name in SLOT:
            i = SLOT[name]
            grid[i // CELLS][i % CELLS] = rgb(c)
    raw = bytearray()
    for y in range(SIZE):
        raw.append(0)
        row = grid[y // CELL_PX]
        for x in range(SIZE):
            raw.extend(row[x // CELL_PX])

    def chunk(tag: bytes, data: bytes) -> bytes:
        return struct.pack('>I', len(data)) + tag + data + struct.pack('>I', zlib.crc32(tag + data) & 0xFFFFFFFF)

    return (b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', SIZE, SIZE, 8, 2, 0, 0, 0))
            + chunk(b'IDAT', zlib.compress(bytes(raw), 9)) + chunk(b'IEND', b''))
