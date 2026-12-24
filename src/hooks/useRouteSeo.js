import { useEffect, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { getSeoForPathname } from '../seo/metadata';
import { applySeoToDocument } from '../seo/head';
import { setI18nLanguage } from '../i18n/config';
import { trackPageView } from '../utils/analytics';

/**
 * Keeps the document head and i18n language synchronized with the URL.
 * The same payload is used by the prerenderer, so static HTML and client
 * navigation always agree on title, canonical, hreflang and JSON-LD.
 */
export function useRouteSeo() {
    const { pathname } = useLocation();
    const seo = useMemo(() => getSeoForPathname(pathname), [pathname]);
    const lang = seo.lang;

    useEffect(() => {
        setI18nLanguage(lang);
    }, [lang]);

    useEffect(() => {
        applySeoToDocument(seo);
        trackPageView(seo.canonicalUrl ? new URL(seo.canonicalUrl).pathname : pathname);
    }, [seo, pathname]);

    return seo;
}
