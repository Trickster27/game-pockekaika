import { describe, expect, it } from 'vitest';
import { SKINS, skinCss, skinMatrix3, skinPixiMatrix } from '@/content/skins';

describe('облики: одна формула для меню и боя', () => {
  it('CSS-фильтр собирается из тех же шагов, что и матрица', () => {
    expect(skinCss('dusk')).toBe('sepia(0.55) hue-rotate(215deg) saturate(1.5) brightness(0.96)');
    expect(skinCss(undefined)).toBeUndefined();
  });

  it('облик в бою цветной, а не серый: каналы цвета различаются', () => {
    for (const s of SKINS) {
      const m = skinMatrix3(s.id)!;
      const px = (r: number, g: number, b: number) =>
        [0, 1, 2].map((i) => m[i * 3]! * r + m[i * 3 + 1]! * g + m[i * 3 + 2]! * b);
      // красный плащ после облика всё ещё не серый
      const [r, g, b] = px(0.8, 0.2, 0.2);
      expect(Math.max(r!, g!, b!) - Math.min(r!, g!, b!)).toBeGreaterThan(0.15);
    }
  });

  it('матрица Pixi не трогает прозрачность', () => {
    const m = skinPixiMatrix('gilded')!;
    expect(m).toHaveLength(20);
    expect(m.slice(15)).toEqual([0, 0, 0, 1, 0]);
  });

  it('все коэффициенты матрицы — конечные числа', () => {
    const m = skinMatrix3('gilded')!;
    expect(m.every((x) => Number.isFinite(x))).toBe(true);
  });
});
