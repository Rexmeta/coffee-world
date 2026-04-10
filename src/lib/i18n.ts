import ko from '../i18n/ko.json';
import en from '../i18n/en.json';

export type Locale = 'ko' | 'en';

const translations = { ko, en } as const;

export function t(locale: Locale, key: string, vars?: Record<string, string | number>): string {
  const keys = key.split('.');
  let value: unknown = translations[locale];

  for (const k of keys) {
    if (typeof value !== 'object' || value === null) return key;
    value = (value as Record<string, unknown>)[k];
  }

  if (typeof value !== 'string') return key;

  if (vars) {
    return value.replace(/\{\{(\w+)\}\}/g, (_, k) => String(vars[k] ?? ''));
  }

  return value;
}

export function getLocaleFromUrl(url: URL): Locale {
  const [, lang] = url.pathname.split('/');
  if (lang === 'en') return 'en';
  return 'ko';
}

export function localePath(path: string, locale: Locale): string {
  if (locale === 'ko') return path;
  return `/en${path}`;
}

export function getScoreLabel(score: number, locale: Locale): string {
  if (score >= 90) return t(locale, 'recommendations.scoreLabels.exceptional');
  if (score >= 85) return t(locale, 'recommendations.scoreLabels.excellent');
  if (score >= 80) return t(locale, 'recommendations.scoreLabels.verygood');
  return t(locale, 'recommendations.scoreLabels.standard');
}

export function getScoreClass(score: number): string {
  if (score >= 90) return 'score-exceptional';
  if (score >= 85) return 'score-excellent';
  if (score >= 80) return 'score-verygood';
  return 'score-standard';
}
