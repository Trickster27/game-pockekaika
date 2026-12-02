import { create } from 'zustand';
import ru from './ru.json';
import en from './en.json';

/**
 * Простой i18n без внешних библиотек. Ключи — пути в JSON через точку: t('camp.level', { level: 3 }).
 * Чтобы добавить язык: положите en.json / uk.json с той же структурой и добавьте его в DICTS.
 * Отсутствующий ключ берётся из русского словаря, а если нет и там — показывается сам ключ.
 */
export type Dict = typeof ru;
type Tree = { [k: string]: string | Tree };

export const LOCALES = [
  { id: 'ru', label: 'Русский', ready: true },
  { id: 'en', label: 'English', ready: true },
  { id: 'uk', label: 'Українська', ready: false },
] as const;
export type LocaleId = (typeof LOCALES)[number]['id'];

const DICTS: Partial<Record<LocaleId, Tree>> = { ru: ru as Tree, en: en as Tree };

function lookup(tree: Tree | undefined, key: string): string | undefined {
  let cur: string | Tree | undefined = tree;
  for (const part of key.split('.')) {
    if (cur === undefined || typeof cur === 'string') return undefined;
    cur = cur[part];
  }
  return typeof cur === 'string' ? cur : undefined;
}

/** Английское единственное число после «1»: «1 heroes» → «1 hero». */
const EN_SINGULAR: Record<string, string> = {
  heroes: 'hero',
  shards: 'shard',
  coins: 'coin',
  times: 'time',
  battles: 'battle',
  wins: 'win',
  points: 'point',
  trophies: 'trophy',
  expeditions: 'expedition',
  steps: 'step',
  days: 'day',
  attacks: 'attack',
  zones: 'zone',
  tomes: 'tome',
  books: 'book',
  floors: 'floor',
  stars: 'star',
  turns: 'turn',
  hours: 'hour',
  minutes: 'minute',
  members: 'member',
  items: 'item',
  scrolls: 'scroll',
  summons: 'summon',
  levels: 'level',
};
const EN_ONE = new RegExp(`(^|[^\\d.,])1 (${Object.keys(EN_SINGULAR).join('|')})\\b`, 'g');

export function translate(locale: LocaleId, key: string, params?: Record<string, string | number>): string {
  const raw = lookup(DICTS[locale], key) ?? lookup(DICTS.ru, key) ?? key;
  if (!params) return raw;
  const out = raw.replace(/\{(\w+)\}/g, (_, p: string) => String(params[p] ?? `{${p}}`));
  return locale === 'en'
    ? out.replace(EN_ONE, (_, pre: string, w: string) => `${pre}1 ${EN_SINGULAR[w]}`)
    : out;
}

interface I18nState {
  locale: LocaleId;
  setLocale: (l: LocaleId) => void;
}
export const useI18n = create<I18nState>((set) => ({
  locale: 'ru',
  setLocale: (locale) => set({ locale: DICTS[locale] ? locale : 'ru' }),
}));

/** Хук для компонентов: возвращает t(), привязанный к текущему языку. */
export function useT() {
  const locale = useI18n((s) => s.locale);
  return (key: string, params?: Record<string, string | number>) => translate(locale, key, params);
}

/** Локаль для дат и чисел (Intl). */
export const intlLocale = () => (useI18n.getState().locale === 'en' ? 'en-GB' : 'ru-RU');

export const formatNumber = (n: number) =>
  Math.floor(n)
    .toLocaleString(useI18n.getState().locale === 'en' ? 'en-US' : 'ru-RU')
    .replace(/\s/g, '\u2009');

/** Короткая запись для тесных мест (шапка): до 100 тыс. — полностью, дальше «128 тыс.», «1,28 млн». */
export const formatCompact = (n: number) => {
  if (Math.abs(n) < 100_000) return formatNumber(n);
  const en = useI18n.getState().locale === 'en';
  return new Intl.NumberFormat(en ? 'en-US' : 'ru-RU', {
    notation: 'compact',
    // «1,28 млн», «12,3 млн», «123 млн» — чем больше число, тем меньше знаков: влезает в шапку.
    maximumFractionDigits:
      Math.abs(n) < 1_000_000 ? 0 : Math.abs(n) < 10_000_000 ? 2 : Math.abs(n) < 100_000_000 ? 1 : 0,
  })
    .format(Math.floor(n))
    .replace(/\s/g, '\u2009');
};

/** Перевод вне React-компонентов (действия, сервисы). */
export function tr(key: string, params?: Record<string, string | number>): string {
  return translate(useI18n.getState().locale, key, params);
}
