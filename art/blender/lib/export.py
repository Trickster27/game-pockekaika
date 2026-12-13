"""Экспорт в GLB: один персонаж = один файл, анимации — отдельные клипы (по NLA-дорожкам)."""
from __future__ import annotations

import bpy


def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.fps = 30
    sc.frame_start = 1


def export_glb(path: str, objects, *, draco: bool = False, animations: bool = True):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objects:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format='GLB',
        use_selection=True,
        export_yup=True,
        export_apply=False,
        export_texcoords=True,
        export_normals=True,
        export_tangents=False,
        export_materials='EXPORT',
        export_image_format='AUTO',
        export_cameras=False,
        export_lights=False,
        export_extras=True,
        export_skins=True,
        export_def_bones=False,
        export_rest_position_armature=True,
        export_animations=animations,
        export_animation_mode='NLA_TRACKS',
        export_force_sampling=True,
        export_frame_step=1,
        export_anim_slide_to_zero=True,
        export_optimize_animation_size=True,
        export_draco_mesh_compression_enable=draco,
    )
