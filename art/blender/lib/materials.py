"""Материалы «Тёмного витража» для экспорта в glTF.

В GLB у персонажа ровно два материала, их имена — договор с рантаймом (src/render/three/toon.ts):
  • `toon`  — base color из палитры 64×64 (фильтр Nearest), без металличности; в игре заменяется на
              MeshToonMaterial с 3-ступенчатым градиентом + контур (inverted hull);
  • `glow`  — то же + эмиссия (свечение стихии: осколки, руны, глаза, клинки). В игре — без теней, цвет
              можно перекрасить (облик, пробуждение, стихия).

В самом Blender материалы похожи на итог (для портретов и превью): шейдер Principled + палитра.
"""
from __future__ import annotations

import os
import tempfile

import bpy

from . import palette as pal


def palette_image(name: str, colors: dict[str, str]) -> bpy.types.Image:
    """Палитра как упакованная картинка Blender (уйдёт внутрь GLB)."""
    data = pal.palette_png(colors)
    fd, path = tempfile.mkstemp(suffix='.png')
    with os.fdopen(fd, 'wb') as f:
        f.write(data)
    img = bpy.data.images.load(path)
    img.name = f'{name}_palette'
    img.pack()
    img.filepath_raw = ''
    os.unlink(path)
    return img


def _base(name: str, img: bpy.types.Image) -> bpy.types.Material:
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes.get('Principled BSDF')
    tex = nt.nodes.new('ShaderNodeTexImage')
    tex.image = img
    tex.interpolation = 'Closest'  # клетки палитры не должны смешиваться
    nt.links.new(tex.outputs['Color'], bsdf.inputs['Base Color'])
    bsdf.inputs['Metallic'].default_value = 0.0
    bsdf.inputs['Roughness'].default_value = 0.85
    return m


def toon_materials(name: str, colors: dict[str, str], glow_strength: float = 2.0):
    """Пара материалов [toon, glow] на одной палитре."""
    img = palette_image(name, colors)
    toon = _base('toon', img)
    glow = _base('glow', img)
    nt = glow.node_tree
    bsdf = nt.nodes.get('Principled BSDF')
    tex = next(n for n in nt.nodes if n.type == 'TEX_IMAGE')
    nt.links.new(tex.outputs['Color'], bsdf.inputs['Emission Color'])
    bsdf.inputs['Emission Strength'].default_value = glow_strength
    return [toon, glow]
