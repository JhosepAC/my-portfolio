// Analytics is opt-in/configurable through Vite env variables:
//   VITE_CLARITY_ID  -> Microsoft Clarity project id (defaults to the existing id)
//   VITE_GA4_ID      -> Google Analytics 4 measurement id (optional, disabled when empty)
// Do Not Track / Global Privacy Control are respected and nothing loads during SSR.

const ENV = import.meta.env || {};
const CLARITY_ID = ENV.VITE_CLARITY_ID ?? 'zg7b13vti7';
const GA4_ID = ENV.VITE_GA4_ID || '';
let initialized = false;
let gaLoaded = false;
let clarityLoaded = false;
let lastPageView = '';

function isBrowser() {
    return typeof window !== 'undefined' && typeof document !== 'undefined';
}

function privacyBlocked() {
    if (!isBrowser()) return true;
    const nav = window.navigator || {};
    return nav.globalPrivacyControl === true || nav.doNotTrack === '1' || window.doNotTrack === '1';
}

function loadClarity(id) {
    if (!id || clarityLoaded || !isBrowser()) return;
    clarityLoaded = true;
    import('@microsoft/clarity')
        .then(module => {
            const Clarity = module.default || module;
            if (Clarity?.init) Clarity.init(id);
        })
        .catch(() => { clarityLoaded = false; });
}

function loadGa4(id) {
    if (!id || gaLoaded || !isBrowser()) return;
    gaLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function gtag() { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', id, { send_page_view: false, anonymize_ip: true });
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
    script.dataset.analytics = 'ga4';
    document.head.appendChild(script);
}

export function initAnalytics() {
    if (initialized || !isBrowser()) return;
    initialized = true;
    if (!ENV.PROD || privacyBlocked()) return;
    loadClarity(CLARITY_ID);
    loadGa4(GA4_ID);
}

export function trackPageView(pathname) {
    if (!isBrowser() || !pathname || privacyBlocked()) return;
    const pagePath = `${pathname}${window.location.search || ''}`;
    if (pagePath === lastPageView) return;
    lastPageView = pagePath;
    if (GA4_ID && typeof window.gtag === 'function') {
        window.gtag('event', 'page_view', {
            page_path: pagePath,
            page_location: window.location.href,
            page_title: document.title,
        });
    }
}

export function trackEvent(name, params = {}) {
    if (!isBrowser() || !name || privacyBlocked()) return;
    if (GA4_ID && typeof window.gtag === 'function') {
        window.gtag('event', name, params);
    }
    if (CLARITY_ID) {
        try { window.clarity?.('event', name); } catch { /* Analytics is best-effort. */ }
    }
}
