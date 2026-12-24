import { useLocation } from 'react-router-dom';
import { getLangFromPath, localePath } from '../seo/config';

/** Current URL language and a helper that builds locale-prefixed paths. */
export function useLocale() {
    const { pathname } = useLocation();
    const lang = getLangFromPath(pathname);
    const lpath = (path = '/') => localePath(lang, path);
    return { lang, lpath };
}
