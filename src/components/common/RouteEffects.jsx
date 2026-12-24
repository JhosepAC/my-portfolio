import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useAppReady } from '../../context/AppReadyContext';

export default function RouteEffects() {
    const { pathname, hash } = useLocation();
    const ready = useAppReady();
    const previousPath = useRef(null);

    useEffect(() => {
        if (!ready) return;
        const frame = requestAnimationFrame(() => {
            const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            const previous = previousPath.current;
            const isRouteChange = previous !== null && previous !== pathname;
            // Same-page hash navigation scrolls smoothly; a new route starts at the top.
            const behavior = previous === pathname && !reducedMotion ? 'smooth' : 'instant';
            previousPath.current = pathname;
            const id = hash.slice(1);
            const target = id ? document.getElementById(id) : null;
            if (target) {
                target.scrollIntoView({ behavior, block: 'start' });
            } else {
                window.scrollTo({ top: 0, behavior });
            }
            if (!isRouteChange) return;
            // Move keyboard focus to the new page heading for assistive technology.
            const focusTarget = target?.querySelector('h1, h2') || document.querySelector('[data-page-title]');
            if (focusTarget && !focusTarget.hasAttribute('tabindex')) {
                focusTarget.setAttribute('tabindex', '-1');
            }
            focusTarget?.focus({ preventScroll: true });
        });
        return () => cancelAnimationFrame(frame);
    // Query-only changes (for example catalogue filters) must keep scroll and input focus.
    }, [pathname, hash, ready]);

    return null;
}
