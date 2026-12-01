import type { SiteLanguage } from './site-copy';

const languageKey = 'cellztech-language';
export const isSiteLanguage = (value: unknown): value is SiteLanguage =>
  value === 'en' || value === 'pl' || value === 'es' || value === 'uk';

/** A shared link must keep its chosen language, even when browser storage is blocked. */
export function localizedPath(path: string, lang: SiteLanguage): string {
  if (!path.startsWith('/') || path.startsWith('//')) return path;
  const url = new URL(path, 'https://www.cellztech.com');
  url.searchParams.set('lang', lang);
  return `${url.pathname}${url.search}${url.hash}`;
}

export function getInitialLanguage(): SiteLanguage {
  if (typeof window === 'undefined') return 'en';
  const query = new URLSearchParams(window.location.search).get('lang');
  if (isSiteLanguage(query)) return query;
  try {
    const stored = window.localStorage.getItem(languageKey);
    if (isSiteLanguage(stored)) return stored;
  } catch { /* Public navigation still works without browser storage. */ }
  return 'en';
}

export function rememberLanguage(lang: SiteLanguage): void {
  try { window.localStorage.setItem(languageKey, lang); } catch { /* URL remains authoritative. */ }
  const path = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  const localized = localizedPath(path, lang);
  if (localized !== path) window.history.replaceState(window.history.state, '', localized);
  document.documentElement.lang = lang;
}
