import type { SaveData } from '@/save/schema';

/**
 * Занятые герои: на тренировке, в экспедиции или в ритуале пробуждения. Такие герои не идут в бой,
 * не годятся в жертву для звёзд и слияния и не могут отправиться куда-то ещё.
 */
export type BusyKind = 'training' | 'expedition' | 'awaken';

type BusySave = Pick<SaveData, 'training'> & {
  expeditions?: SaveData['expeditions'];
  heroes?: SaveData['heroes'];
};

export function busyKind(save: BusySave, uid: string): BusyKind | null {
  if (save.training?.slots.some((s) => s.heroUid === uid)) return 'training';
  // Ритуал пробуждения: герой занят, пока не забрали результат.
  if (save.heroes?.some((h) => h.uid === uid && h.awakenAt)) return 'awaken';
  if (save.expeditions?.board.some((m) => !m.done && m.party?.includes(uid))) return 'expedition';
  return null;
}

export function busyUids(save: BusySave): Set<string> {
  const out = new Set<string>();
  for (const h of save.heroes ?? []) if (h.awakenAt) out.add(h.uid);
  for (const s of save.training?.slots ?? []) out.add(s.heroUid);
  for (const m of save.expeditions?.board ?? []) if (!m.done) for (const u of m.party ?? []) out.add(u);
  return out;
}

export function isBusy(save: Parameters<typeof busyUids>[0], uid: string): boolean {
  return busyKind(save, uid) !== null;
}
