import { skinDef, type SkinDef } from '@/content/skins';
import type { OwnedHero, SaveData } from '@/save/schema';

/** Открыт ли облик герою: по звёздам или (облик-награда) для всех героев аккаунта. */
export function skinOpen(save: SaveData, h: OwnedHero, d: SkinDef): boolean {
  return d.reward ? save.skins.includes(`*:${d.id}`) : h.stars >= d.stars;
}

/** Открыть облик-награду для всех героев. */
export function unlockRewardSkin(save: SaveData, id: string) {
  if (!save.skins.includes(`*:${id}`)) save.skins.push(`*:${id}`);
}

/** Выбрать облик герою: только открытый (по звёздам); undefined — облик по умолчанию. */
export function setHeroSkin(save: SaveData, uid: string, skin?: string): true | 'notFound' | 'locked' {
  const h = save.heroes.find((x) => x.uid === uid);
  if (!h) return 'notFound';
  if (!skin) {
    delete h.skin;
    return true;
  }
  const d = skinDef(skin);
  if (!d) return 'notFound';
  if (!skinOpen(save, h, d)) return 'locked';
  h.skin = skin;
  if (!save.skins.includes(`${h.heroId}:${skin}`)) save.skins.push(`${h.heroId}:${skin}`);
  return true;
}
