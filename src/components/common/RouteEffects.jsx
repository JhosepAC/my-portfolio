import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAppReady } from '../../context/AppReadyContext';

export default function RouteEffects() {
    const { pathname, hash } = useLocation();
    const { i18n } = useTranslation();
    const ready = useAppReady();
    const previousPath = useRef(null);

    useEffect(() => {
        document.documentElement.lang = i18n.resolvedLanguage || 'es';
    }, [i18n.resolvedLanguage]);

    useEffect(() => {
        if (!ready) return;
        const frame = requestAnimationFrame(() => {
            const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            // Animate section navigation; position a new page before its entrance.
            const behavior = previousPath.current === pathname && !reducedMotion ? 'smooth' : 'instant';
            previousPath.current = pathname;
            const id = hash.slice(1);
            const target = id ? document.getElementById(id) : null;
            if (target) {
                target.scrollIntoView({ behavior, block: 'start' });
            } else {
                window.scrollTo({ top: 0, behavior });
            }
            const focusTarget = target?.querySelector('h1, h2') || document.querySelector('[data-page-title]');
            if (focusTarget) {
                focusTarget.setAttribute('tabindex', '-1');
                focusTarget.focus({ preventScroll: true });
            }
        });
        return () => cancelAnimationFrame(frame);
    // Query-only changes (for example catalogue filters) must keep scroll and input focus.
    }, [pathname, hash, ready]);

    return null;
}
