import { useState, useEffect, useCallback, useRef } from 'react';

const STORAGE_KEY = 'theme';
const DARK = 'dark';
const LIGHT = 'light';

function getStoredTheme() {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        return stored === DARK || stored === LIGHT ? stored : null;
    } catch {
        return null;
    }
}

function getSystemPreference() {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return LIGHT;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? DARK : LIGHT;
}

function getInitialTheme() {
    if (typeof window === 'undefined') return LIGHT;
    return getStoredTheme() || getSystemPreference();
}

function applyThemeToDocument(value) {
    if (typeof document === 'undefined') return;
    document.documentElement.setAttribute('data-theme', value);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
        meta.setAttribute('content', value === DARK ? '#0a0a0b' : '#f2f2f2');
    }
}

export function useTheme() {
    // Prerendered markup uses the light theme. The inline script in index.html
    // applies the stored preference before paint; React resolves it after mount
    // so hydration matches the static HTML.
    const [state, setState] = useState({ theme: LIGHT, resolved: false });
    const { theme, resolved } = state;
    const userToggled = useRef(false);

    useEffect(() => {
        const initial = getInitialTheme();
        applyThemeToDocument(initial);
        // Hydration-safe: resolve the stored/system preference after mount.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setState({ theme: initial, resolved: true });
    }, []);

    useEffect(() => {
        if (resolved) applyThemeToDocument(theme);
    }, [theme, resolved]);

    useEffect(() => {
        if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined;
        const mql = window.matchMedia('(prefers-color-scheme: dark)');
        const handler = (e) => {
            if (userToggled.current || getStoredTheme()) return;
            setState(prev => ({ ...prev, theme: e.matches ? DARK : LIGHT }));
        };
        mql.addEventListener?.('change', handler);
        return () => mql.removeEventListener?.('change', handler);
    }, []);

    const toggleTheme = useCallback(() => {
        userToggled.current = true;
        setState(prev => {
            const next = prev.theme === DARK ? LIGHT : DARK;
            try { localStorage.setItem(STORAGE_KEY, next); } catch { /* Storage is optional. */ }
            return { ...prev, theme: next };
        });
    }, []);

    const setThemeValue = useCallback((value) => {
        if (value !== DARK && value !== LIGHT) return;
        userToggled.current = true;
        try { localStorage.setItem(STORAGE_KEY, value); } catch { /* Storage is optional. */ }
        setState(prev => ({ ...prev, theme: value }));
    }, []);

    return { theme, toggleTheme, setTheme: setThemeValue };
}
