import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const SERVER_ENTRY = path.join(ROOT, 'dist-ssr', 'entry-server.js');
const SEO_START = '<!--seo-start-->';
const SEO_END = '<!--seo-end-->';
const ROOT_MARKER = '<div id="root"></div>';

if (!existsSync(SERVER_ENTRY)) {
    throw new Error('SSR bundle not found. Run "npm run build:ssr" before "npm run prerender".');
}

const { renderRoute, getAllLocalizedRoutes, projectOgSources, getPortfolioDocument } = await import(
    pathToFileURL(SERVER_ENTRY).href
);
const template = await readFile(path.join(DIST, 'index.html'), 'utf8');
if (!template.includes(SEO_START) || !template.includes(SEO_END) || !template.includes(ROOT_MARKER)) {
    throw new Error('index.html is missing the SEO markers or the #root mount point.');
}

function escapeXml(value = '') {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');
}

function escapeAttr(value = '') {
    return String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
}

function routeFile(urlPath) {
    // Flat .html files per route: Cloudflare Pages serves /proyectos from
    // proyectos.html without forcing a trailing slash, matching our canonicals.
    if (urlPath === '/') return path.join(DIST, 'index.html');
    return `${path.join(DIST, ...urlPath.split('/').filter(Boolean))}.html`;
}

function injectPage({ html, head, seo, urlPath, marker = urlPath }) {
    const withHead = template.replace(
        new RegExp(`${SEO_START}[\\s\\S]*?${SEO_END}`),
        () => `${SEO_START}\n  ${head}\n  ${SEO_END}`
    );
    const withLang = withHead.replace(/<html lang="[^"]*">/, `<html lang="${escapeAttr(seo.htmlLang)}">`);
    return withLang.replace(
        ROOT_MARKER,
        () => `<div id="root" data-prerender-path="${escapeAttr(marker)}">${html}</div>`
    );
}

async function writePage(urlPath, outputFile, marker) {
    const rendered = await renderRoute(urlPath);
    const page = injectPage({ ...rendered, urlPath, marker: marker ?? urlPath });
    await mkdir(path.dirname(outputFile), { recursive: true });
    await writeFile(outputFile, page, 'utf8');
    return { urlPath, outputFile, bytes: Buffer.byteLength(page), seo: rendered.seo };
}

// 1. Static HTML for every indexable route in both languages.
const routes = getAllLocalizedRoutes();
const pages = [];
for (const route of routes) {
    pages.push(await writePage(route.urlPath, routeFile(route.urlPath)));
    console.log(`prerendered ${route.urlPath} -> ${path.relative(ROOT, pages.at(-1).outputFile)} (${pages.at(-1).bytes} bytes)`);
}

// 2. Real HTTP 404 page (noindex, no canonical).
const notFound = await writePage('/404', path.join(DIST, '404.html'), '/404');
console.log(`prerendered 404 -> ${path.relative(ROOT, notFound.outputFile)} (${notFound.bytes} bytes)`);

// 3. Social images for each project case study (1200x630 JPEG, cropped cover).
const ogDir = path.join(DIST, 'og', 'projects');
await mkdir(ogDir, { recursive: true });
const shade = Buffer.from(
    '<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">' +
        '<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="55%" stop-color="#0a0a0b" stop-opacity="0"/>' +
        '<stop offset="100%" stop-color="#0a0a0b" stop-opacity="0.6"/>' +
        '</linearGradient></defs><rect width="1200" height="630" fill="url(#g)"/></svg>'
);
for (const project of projectOgSources) {
    const sourcePath = path.join(DIST, ...project.image.split('?')[0].split('/').filter(Boolean));
    if (!existsSync(sourcePath)) {
        throw new Error(`Cover image for ${project.slug} was not found at ${sourcePath}`);
    }
    const output = path.join(ogDir, `${project.slug}.jpg`);
    await sharp(sourcePath)
        .resize(1200, 630, { fit: 'cover', position: 'centre' })
        .composite([{ input: shade }])
        .jpeg({ quality: 82, mozjpeg: true })
        .toFile(output);
    const meta = await sharp(output).metadata();
    console.log(`og image ${project.slug}: ${meta.width}x${meta.height} ${meta.format} (${(await stat(output)).size} bytes)`);
}

// 4. Dynamic sitemap based on route definitions and git history.
const HOME_FILES = [
    'src/pages/Home.jsx',
    'src/i18n/locales/es.json',
    'src/i18n/locales/en.json',
    'src/seo/metadata.js',
    'src/data/projectsData.jsx',
    'src/utils/constants.js',
];
const CATALOG_FILES = [
    'src/pages/Projects.jsx',
    'src/i18n/locales/es.json',
    'src/i18n/locales/en.json',
    'src/seo/metadata.js',
    'src/data/projectsData.jsx',
];
const PROJECT_FILES = [
    'src/pages/ProjectCaseStudy.jsx',
    'src/i18n/locales/es.json',
    'src/i18n/locales/en.json',
    'src/seo/metadata.js',
    'src/data/projectsData.jsx',
    'src/components/projects/ProjectHero.jsx',
];

function git(args) {
    try {
        return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    } catch {
        return '';
    }
}

async function lastmodFor(route) {
    const files = route.kind === 'home' ? HOME_FILES : route.kind === 'projects' ? CATALOG_FILES : PROJECT_FILES;
    const existing = files.filter(file => existsSync(path.join(ROOT, file)));
    const committed = git(['log', '-1', '--format=%cI', '--', ...existing]);
    const dirty = git(['status', '--porcelain', '--', ...existing]);
    let newest = committed ? new Date(committed).getTime() : 0;
    if (dirty || !committed) {
        for (const file of existing) {
            const info = await stat(path.join(ROOT, file));
            newest = Math.max(newest, info.mtimeMs);
        }
    }
    const date = newest ? new Date(newest) : new Date();
    return date.toISOString().slice(0, 10);
}

const lastmods = new Map();
const byPath = new Map();
for (const route of routes) {
    if (!byPath.has(route.path)) byPath.set(route.path, []);
    byPath.get(route.path).push(route);
    if (!lastmods.has(route.path)) lastmods.set(route.path, await lastmodFor(route));
}

function routeSlugGroup(route) {
    return route.path;
}

const sitemapLines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
];
for (const route of routes) {
    const siblings = byPath.get(routeSlugGroup(route)) || [];
    sitemapLines.push('  <url>');
    sitemapLines.push(`    <loc>${escapeXml(route.absoluteUrl)}</loc>`);
    sitemapLines.push(`    <lastmod>${lastmods.get(route.path)}</lastmod>`);
    for (const sibling of siblings) {
        sitemapLines.push(
            `    <xhtml:link rel="alternate" hreflang="${sibling.lang === 'es' ? 'es-PE' : 'en'}" href="${escapeXml(sibling.absoluteUrl)}" />`
        );
    }
    const defaultRoute = siblings.find(item => item.lang === 'es') || siblings[0];
    if (defaultRoute) {
        sitemapLines.push(`    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(defaultRoute.absoluteUrl)}" />`);
    }
    sitemapLines.push('  </url>');
}
sitemapLines.push('</urlset>', '');
await writeFile(path.join(DIST, 'sitemap.xml'), sitemapLines.join('\n'), 'utf8');
console.log(`sitemap.xml: ${routes.length} URLs`);

// 5. Machine-readable portfolio document for AI reviewers and agents.
const portfolioDocument = getPortfolioDocument();
await writeFile(
    path.join(DIST, 'portfolio.json'),
    `${JSON.stringify(portfolioDocument, null, 2)}\n`,
    'utf8'
);
console.log(`portfolio.json: ${portfolioDocument.projects.length} projects, ${portfolioDocument.site.indexableRoutes} indexable routes`);

// 6. Redirects: canonical clean URLs, no SPA catch-all. Cloudflare Pages serves 404.html for unknown paths.
const redirects = ['/index.html / 301'];
for (const route of routes) {
    if (route.urlPath === '/') continue;
    redirects.push(`${route.urlPath}/ ${route.urlPath} 301`);
    redirects.push(`${route.urlPath}.html ${route.urlPath} 301`);
    redirects.push(`${route.urlPath}/index.html ${route.urlPath} 301`);
}
await writeFile(path.join(DIST, '_redirects'), `${redirects.join('\n')}\n`, 'utf8');
console.log(`_redirects: ${redirects.length} rules (no SPA fallback)`);

// Keep the build summary available to the validation script and maintainers.
await writeFile(
    path.join(DIST, 'build-manifest.json'),
    JSON.stringify(
        {
            generatedAt: new Date().toISOString(),
            routes: routes.map(route => ({ urlPath: route.urlPath, lastmod: lastmods.get(route.path), output: path.relative(DIST, routeFile(route.urlPath)).replace(/\\/g, '/') })),
            notFound: '404.html',
            ogImages: projectOgSources.map(project => `/og/projects/${project.slug}.jpg`),
            portfolio: 'portfolio.json',
        },
        null,
        2
    ) + '\n',
    'utf8'
);

// Remove stale artifacts from previous builds if any.
await rm(path.join(DIST, 'og', '.tmp'), { recursive: true, force: true });
