"""Манекен: проверка пайплайна целиком (скелет, палитра, все клипы, экспорт). В игру не идёт."""
from lib import anim, materials, mesh, palette, rig


def build_mannequin():
    H = 1.8
    hm = rig.Humanoid(height=H, build='normal')
    j = hm.j
    colors = palette.palette_for('order', 'light', 'fair')
    mats = materials.toon_materials('_mannequin', colors)
    b = mesh.Builder('_mannequin')
    g = hm.girth

    # тело
    b.lathe([(0.10 * g, j['hips'].z - 0.05), (0.13 * g, j['hips'].z + 0.02), (0.11 * g, j['spine'].z + 0.04)],
            slot='cloth2', bone='hips', segs=8)
    b.lathe([(0.11 * g, j['spine'].z + 0.04), (0.15 * g, j['chest'].z + 0.06), (0.08, j['neck'].z)],
            slot='cloth1', bone='chest', segs=8, scale=(1.0, 0.75))
    b.limb(j['neck'], j['head'], 0.04, 0.045, slot='skin', bone='neck')
    b.sphere(0.12, (0, -0.01, j['head'].z + 0.11), scale=(0.9, 0.95, 1.05), slot='skin', bone='head', segs=10,
             rings=7)
    for side, sx in (('L', 1), ('R', -1)):
        b.sphere(0.018, (sx * 0.045, -0.115, j['head'].z + 0.12), slot='eye', bone='head', segs=6, rings=4)
        b.limb(j[f'shoulder_{side}'], j[f'elbow_{side}'], 0.05 * g, 0.042 * g, slot='cloth1', bone=f'upper_arm_{side}')
        b.limb(j[f'elbow_{side}'], j[f'wrist_{side}'], 0.042 * g, 0.034 * g, slot='skin', bone=f'forearm_{side}')
        b.sphere(0.04, j[f'hand_end_{side}'], slot='leather', bone=f'hand_{side}', segs=6, rings=4)
        b.limb(j[f'hip_{side}'], j[f'knee_{side}'], 0.065 * g, 0.05 * g, slot='cloth2', bone=f'thigh_{side}')
        b.limb(j[f'knee_{side}'], j[f'ankle_{side}'], 0.05 * g, 0.038 * g, slot='leather', bone=f'shin_{side}')
        b.box((0.08, 0.17, 0.06), (j[f'ankle_{side}'].x, -0.04, 0.03), slot='leather', bone=f'foot_{side}')
    # меч в правой руке: клинок вверх от кулака, светящийся осколок в рукояти
    hx, hy, hz = j['hand_end_R']
    b.limb((hx, hy, hz - 0.06), (hx, hy, hz + 0.06), 0.015, 0.015, slot='leather', bone='prop_R')
    b.box((0.16, 0.03, 0.025), (hx, hy, hz + 0.065), slot='trim', bone='prop_R')
    b.prism([(-0.03, 0), (0.03, 0), (0.02, 0.62), (0, 0.70), (-0.02, 0.62)], 0.012, (hx, hy, hz + 0.08),
            slot='metal', bone='prop_R')
    b.sphere(0.022, (hx, hy - 0.015, hz + 0.065), slot='element', bone='prop_R', glow=True, segs=6, rings=4)

    tris = b.tris()
    body = b.build(mats)
    arm = rig.make_armature('_mannequin_rig', hm.bones())
    rig.bind(body, arm)
    clips = anim.humanoid_clips(arm, H, style='bob', stance='melee', boss=True)
    return {'objects': [arm, body], 'clips': clips, 'height': H, 'tris_raw': tris}


MODELS = {
    '_mannequin': {'kind': 'hero', 'build': build_mannequin, 'dev': True},
}
