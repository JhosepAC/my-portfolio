import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from './App';
import './i18n/config';
import { setI18nLanguage } from './i18n/config';
import { getAllLocalizedRoutes, getPortfolioDocument, getSeoForPathname } from './seo/metadata';
import { renderHeadTags } from './seo/head';
import { PROJECTS_DATA } from './data/projectsData';

/**
 * Renders one public route to static HTML plus its managed SEO head.
 * Uses renderToString (not a streaming renderer) so the HTML contains no inline
 * React completion scripts and stays compatible with a strict script-src CSP.
 * @param {string} urlPath URL pathname including the locale prefix (for example "/en/proyectos").
 */
export async function renderRoute(urlPath = '/') {
    const seo = getSeoForPathname(urlPath);
    await setI18nLanguage(seo.lang);
    const html = renderToString(
        <StaticRouter location={urlPath}>
            <App />
        </StaticRouter>
    );
    return { html, head: renderHeadTags(seo), seo };
}

export { getAllLocalizedRoutes, getPortfolioDocument };

/** Cover URLs resolved by Vite, used by the build to generate 1200x630 project OG images. */
export const projectOgSources = PROJECTS_DATA.map(project => ({
    slug: project.slug,
    name: project.name,
    image: project.image,
}));
