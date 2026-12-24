import { StrictMode } from 'react';
import { hydrateRoot, createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './index.css';
import './i18n/config';
import App from './App.jsx';
import { initAnalytics } from './utils/analytics';

initAnalytics();

if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
}

const container = document.getElementById('root');
const app = (
    <StrictMode>
        <BrowserRouter>
            <App />
        </BrowserRouter>
    </StrictMode>
);

// Prerendered routes carry the exact route path they were generated for. Hydrate
// only when it matches the current URL; fallback pages (for example a localized
// 404 served from 404.html) mount a fresh client render instead.
const normalize = path => (path.length > 1 && path.endsWith('/') ? path.slice(0, -1) : path);
if (
    container.hasChildNodes() &&
    container.dataset.prerenderPath &&
    normalize(container.dataset.prerenderPath) === normalize(window.location.pathname)
) {
    hydrateRoot(container, app);
} else {
    container.replaceChildren();
    createRoot(container).render(app);
}
