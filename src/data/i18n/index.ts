import type { Locale } from '../schema';
import { th, type TranslationDict, type TranslationKey } from './th';
import { en } from './en';

export type { TranslationKey, TranslationDict };

const DICTIONARIES: Record<Locale, TranslationDict> = {
  th,
  en,
};

export function getDictionary(locale: Locale): TranslationDict {
  return DICTIONARIES[locale] ?? th;
}

/**
 * Translate a key for the given locale.
 * Accepts string as well as TranslationKey so schema keys stay ergonomic.
 */
export function t(key: string, locale: Locale = 'th'): string {
  const dict = getDictionary(locale) as Record<string, string>;
  return dict[key] ?? (th as Record<string, string>)[key] ?? key;
}

export function getGrindLabel(grind: number, locale: Locale = 'th'): string {
  const clamped = Math.min(5, Math.max(1, Math.round(grind)));
  return t(`param.grind.${clamped}`, locale);
}
