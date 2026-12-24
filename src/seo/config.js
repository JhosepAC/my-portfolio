// Central SEO configuration shared by the client app, the static prerenderer
// and the build validation scripts. Keep every SEO decision in this folder.

export const SITE_URL = 'https://jhosep-ac.pages.dev';
export const SITE_NAME = 'Jhosep Argomedo — Portafolio';
export const PERSON_NAME = 'Jhosep Argomedo';
export const DEFAULT_OG_IMAGE = '/og-image-v2.jpg';
export const DEFAULT_OG_IMAGE_WIDTH = 1200;
export const DEFAULT_OG_IMAGE_HEIGHT = 630;
export const DEFAULT_OG_IMAGE_ALT = {
    es: 'Jhosep Argomedo — Portafolio de desarrollo de software',
    en: 'Jhosep Argomedo — Software development portfolio',
};

export const LOCALES = {
    es: {
        prefix: '',
        htmlLang: 'es-PE',
        hreflang: 'es-PE',
        ogLocale: 'es_PE',
        label: 'Español',
    },
    en: {
        prefix: '/en',
        htmlLang: 'en',
        hreflang: 'en',
        ogLocale: 'en_US',
        label: 'English',
    },
};

export const DEFAULT_LOCALE = 'es';
export const SUPPORTED_LOCALES = Object.keys(LOCALES);

/** Returns the locale declared by a URL path. Unprefixed paths are Spanish. */
export function getLangFromPath(pathname = '/') {
    return /^\/en(\/|$)/.test(pathname) ? 'en' : DEFAULT_LOCALE;
}

/** Removes the locale prefix so React Router can match one route table. */
export function stripLocalePrefix(pathname = '/') {
    if (pathname === '/en' || pathname === '/en/') return '/';
    if (pathname.startsWith('/en/')) return pathname.slice(3) || '/';
    return pathname || '/';
}

/** Normalizes trailing slashes (canonical URLs never end with one, except '/'). */
export function normalizePath(pathname = '/') {
    if (!pathname) return '/';
    const withSlash = pathname.startsWith('/') ? pathname : `/${pathname}`;
    const collapsed = withSlash.replace(/\/{2,}/g, '/');
    if (collapsed.length > 1 && collapsed.endsWith('/')) return collapsed.slice(0, -1);
    return collapsed;
}

/** Returns the canonical path for an application path in a given locale. */
export function localePath(lang, appPath = '/') {
    const locale = LOCALES[lang] ? lang : DEFAULT_LOCALE;
    const normalized = normalizePath(appPath);
    const prefix = LOCALES[locale].prefix;
    if (!prefix) return normalized;
    return normalized === '/' ? prefix : `${prefix}${normalized}`;
}

/** Application path without locale prefix and without trailing slash. */
export function appPathFromLocation(pathname = '/') {
    return normalizePath(stripLocalePrefix(pathname));
}

export function absoluteUrl(pathname = '/') {
    if (/^https?:\/\//i.test(pathname)) return pathname;
    return `${SITE_URL}${pathname.startsWith('/') ? pathname : `/${pathname}`}`;
}

export function localizedUrl(lang, appPath = '/') {
    return absoluteUrl(localePath(lang, appPath));
}
