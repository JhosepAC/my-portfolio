import { existsSync } from 'node:fs';
import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const SITE = 'https://jhosep-ac.pages.dev';
const SLUGS = ['cutly', 'qracer', 'ergovision-ai', 'finzi', 'joti', 'gitpilot', 'biovision-suite', 'meetmesh', 'fym'];
const PROJECT_NAMES = {
    cutly: 'Cutly', qracer: 'QRacer', 'ergovision-ai': 'Ergovision-AI', finzi: 'Finzi', joti: 'Joti',
    gitpilot: 'GitPilot', 'biovision-suite': 'BioVision Suite', meetmesh: 'MeetMesh', fym: 'FyM',
};
const PROJECT_EXPECTATIONS = {
    cutly: { status: 'in_development', published: false, links: { github: 'https://github.com/JhosepAC/cutly' } },
    qracer: { status: 'in_development', published: false, links: { github: 'https://github.com/JhosepAC/qracer' } },
    'ergovision-ai': { status: 'in_development', published: false, links: { github: 'https://github.com/JhosepAC/ergovision-ai' } },
    finzi: {
        status: 'production',
        published: true,
        links: { live: 'https://finzi-beta.vercel.app', telegram: 'https://t.me/FinziAssistantBot' },
    },
    joti: { status: 'in_development', published: false, links: { github: 'https://github.com/JhosepAC/joti' } },
    gitpilot: {
        status: 'in_development',
        published: true,
        links: {
            github: 'https://github.com/JhosepAC/gitpilot',
            release: 'https://github.com/JhosepAC/gitpilot/releases/tag/v1.0.0',
        },
    },
    'biovision-suite': {
        status: 'in_development',
        published: false,
        links: { github: 'https://github.com/JhosepAC/facial_recognition_suite' },
    },
    meetmesh: {
        status: 'in_development',
        published: false,
        links: { github: 'https://github.com/JhosepAC/videocall-app', live: 'https://meet-mesh.vercel.app' },
    },
    fym: {
        status: 'production',
        published: true,
        links: { github: 'https://github.com/JhosepAC/fym', live: 'https://fym-jac.vercel.app/' },
    },
};
const APP_ROUTES = ['/', '/proyectos', ...SLUGS.map(slug => `/proyectos/${slug}`)];

function localePath(lang, appPath) {
    if (lang === 'es') return appPath;
    return appPath === '/' ? '/en' : `/en${appPath}`;
}

const EXPECTED = APP_ROUTES.flatMap(appPath =>
    ['es', 'en'].map(lang => ({
        appPath,
        lang,
        urlPath: localePath(lang, appPath),
        absolute: `${SITE}${localePath(lang, appPath)}`,
        kind: appPath === '/' ? 'home' : appPath === '/proyectos' ? 'catalog' : 'project',
        slug: appPath.startsWith('/proyectos/') ? appPath.split('/').pop() : null,
    }))
);

const errors = [];
const checks = [];
let passed = 0;
function check(condition, message) {
    if (condition) {
        passed += 1;
    } else {
        errors.push(message);
    }
}
function section(name) {
    checks.push(name);
}

function decode(value = '') {
    return value
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#39;|&apos;/g, "'");
}

function attr(tag, name) {
    const match = tag.match(new RegExp(`\\b${name}="([^"]*)"`, 'i'));
    return match ? decode(match[1]) : null;
}

function metaContent(html, key) {
    const tags = html.match(/<meta\b[^>]*>/gi) || [];
    for (const tag of tags) {
        if (attr(tag, 'name') === key || attr(tag, 'property') === key) return attr(tag, 'content');
    }
    return null;
}

function linkHref(html, rel, hreflang = null) {
    const tags = html.match(/<link\b[^>]*>/gi) || [];
    for (const tag of tags) {
        if (attr(tag, 'rel') !== rel) continue;
        if (hreflang && attr(tag, 'hreflang') !== hreflang) continue;
        return attr(tag, 'href');
    }
    return null;
}

function linkByType(html, rel, type) {
    const tags = html.match(/<link\b[^>]*>/gi) || [];
    for (const tag of tags) {
        if (attr(tag, 'rel') !== rel || attr(tag, 'type') !== type) continue;
        return attr(tag, 'href');
    }
    return null;
}

function fileFor(urlPath) {
    if (urlPath === '/') return path.join(DIST, 'index.html');
    return `${path.join(DIST, ...urlPath.split('/').filter(Boolean))}.html`;
}

section('Prerendered HTML routes, metadata, alternates and structured data');
const titles = new Map();
const descriptions = new Map();
const htmlByPath = new Map();

for (const route of EXPECTED) {
    const file = fileFor(route.urlPath);
    check(existsSync(file), `Missing prerendered file for ${route.urlPath}: ${path.relative(ROOT, file)}`);
    if (!existsSync(file)) continue;
    const html = await readFile(file, 'utf8');
    htmlByPath.set(route.urlPath, html);
    const expectedLang = route.lang === 'es' ? 'es-PE' : 'en';
    const label = route.urlPath;

    // Language + title + description
    const langMatch = html.match(/<html\b[^>]*\blang="([^"]+)"/i);
    check(langMatch?.[1] === expectedLang, `${label}: expected <html lang="${expectedLang}">, got "${langMatch?.[1]}"`);
    const titleMatch = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
    const title = decode(titleMatch?.[1]?.trim() || '');
    check(Boolean(title), `${label}: missing title`);
    check(!titles.has(title), `${label}: duplicate title "${title}" also used by ${titles.get(title)}`);
    titles.set(title, label);
    const description = metaContent(html, 'description') || '';
    check(description.length >= 70 && description.length <= 170, `${label}: description length ${description.length} outside 70-170`);
    check(!descriptions.has(description), `${label}: duplicate description also used by ${descriptions.get(description)}`);
    descriptions.set(description, label);

    // Robots + canonical
    check(metaContent(html, 'robots') === 'index, follow', `${label}: robots meta should be "index, follow"`);
    check(linkHref(html, 'canonical') === route.absolute, `${label}: canonical should be ${route.absolute}, got ${linkHref(html, 'canonical')}`);

    // Reciprocal hreflang + x-default
    const esUrl = `${SITE}${localePath('es', route.appPath)}`;
    const enUrl = `${SITE}${localePath('en', route.appPath)}`;
    check(linkHref(html, 'alternate', 'es-PE') === esUrl, `${label}: hreflang es-PE should be ${esUrl}`);
    check(linkHref(html, 'alternate', 'en') === enUrl, `${label}: hreflang en should be ${enUrl}`);
    check(linkHref(html, 'alternate', 'x-default') === esUrl, `${label}: hreflang x-default should be ${esUrl}`);

    // Machine-readable resource discovery
    check(linkByType(html, 'alternate', 'application/json') === '/portfolio.json', `${label}: missing alternate link to /portfolio.json`);
    check(linkByType(html, 'alternate', 'text/markdown') === '/cv.md', `${label}: missing alternate link to /cv.md`);
    check(linkByType(html, 'alternate', 'text/plain') === '/llms.txt', `${label}: missing alternate link to /llms.txt`);
    check(linkHref(html, 'ai-catalog') === '/.well-known/ai-catalog.json', `${label}: missing ai-catalog discovery link`);

    // External links must not expose window.opener or referrer
    const blankTargets = [...html.matchAll(/<a\b[^>]*\btarget="_blank"[^>]*>/gi)].map(match => match[0]);
    check(
        blankTargets.every(tag => {
            const rel = new Set((attr(tag, 'rel') || '').split(/\s+/).filter(Boolean));
            return rel.has('noopener') && rel.has('noreferrer');
        }),
        `${label}: a target="_blank" link is missing rel="noopener noreferrer"`
    );

    // Social metadata
    const ogUrl = metaContent(html, 'og:url');
    check(ogUrl === route.absolute, `${label}: og:url should be ${route.absolute}, got ${ogUrl}`);
    check(Boolean(metaContent(html, 'og:title')), `${label}: missing og:title`);
    check(Boolean(metaContent(html, 'og:description')), `${label}: missing og:description`);
    check(Boolean(metaContent(html, 'og:image')?.startsWith('https://')), `${label}: missing absolute og:image`);
    check(metaContent(html, 'og:image:width') === '1200' && metaContent(html, 'og:image:height') === '630', `${label}: OG image must be 1200x630`);
    check(metaContent(html, 'twitter:card') === 'summary_large_image', `${label}: missing summary_large_image card`);
    check(Boolean(metaContent(html, 'twitter:title')) && Boolean(metaContent(html, 'twitter:image')), `${label}: incomplete Twitter metadata`);
    check(metaContent(html, 'og:title') === title, `${label}: og:title must match title`);
    check(metaContent(html, 'og:description') === description, `${label}: og:description must match description`);
    check(Boolean(metaContent(html, 'og:site_name')), `${label}: missing og:site_name`);
    check(metaContent(html, 'og:locale') === (route.lang === 'es' ? 'es_PE' : 'en_US'), `${label}: og:locale mismatch`);
    check(metaContent(html, 'og:locale:alternate') === (route.lang === 'es' ? 'en_US' : 'es_PE'), `${label}: og:locale:alternate mismatch`);
    check(Boolean(metaContent(html, 'og:image:alt')), `${label}: missing og:image:alt`);
    check(metaContent(html, 'og:image:type') === 'image/jpeg', `${label}: og:image:type should be image/jpeg`);
    check(metaContent(html, 'twitter:title') === title, `${label}: twitter:title must match title`);
    check(metaContent(html, 'twitter:description') === description, `${label}: twitter:description must match description`);
    check(metaContent(html, 'twitter:image') === metaContent(html, 'og:image'), `${label}: twitter:image must match og:image`);
    check(Boolean(metaContent(html, 'twitter:image:alt')), `${label}: missing twitter:image:alt`);
    if (route.kind === 'project') {
        check(metaContent(html, 'og:image')?.endsWith(`/og/projects/${route.slug}.jpg`), `${label}: project OG image should be /og/projects/${route.slug}.jpg`);
        check(metaContent(html, 'og:type') === 'article', `${label}: project og:type should be article`);
    }

    // JSON-LD
    const ldBlocks = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
    check(ldBlocks.length === 1, `${label}: expected exactly one JSON-LD block, got ${ldBlocks.length}`);
    let graph = [];
    if (ldBlocks.length) {
        try {
            const parsed = JSON.parse(ldBlocks[0][1]);
            check(parsed['@context'] === 'https://schema.org', `${label}: JSON-LD @context must be schema.org`);
            graph = Array.isArray(parsed['@graph']) ? parsed['@graph'] : [];
        } catch (error) {
            errors.push(`${label}: JSON-LD parse error: ${error.message}`);
        }
    }
    const types = graph.flatMap(item => (Array.isArray(item['@type']) ? item['@type'] : [item['@type']]));
    check(types.includes('Person') && types.includes('WebSite'), `${label}: JSON-LD must include Person and WebSite`);
    const pageType = route.kind === 'home' ? 'ProfilePage' : route.kind === 'catalog' ? 'CollectionPage' : 'WebPage';
    check(types.includes(pageType), `${label}: JSON-LD must include ${pageType}`);
    const webpage = graph.find(item => item['@type'] === pageType);
    check(webpage?.url === route.absolute, `${label}: JSON-LD ${pageType}.url mismatch`);
    check(webpage?.inLanguage === expectedLang, `${label}: JSON-LD inLanguage mismatch`);
    if (route.kind === 'home') {
        check(webpage?.mainEntity?.['@id'] === `${SITE}/#person`, `${label}: ProfilePage must point to Person`);
    }
    if (route.kind === 'catalog') {
        check(types.includes('BreadcrumbList'), `${label}: catalog JSON-LD missing BreadcrumbList`);
        check(webpage?.mainEntity?.['@type'] === 'ItemList' && webpage.mainEntity.numberOfItems === SLUGS.length, `${label}: catalog JSON-LD ItemList should list ${SLUGS.length} projects`);
    }
    if (route.kind === 'project') {
        check(types.includes('BreadcrumbList'), `${label}: project JSON-LD missing BreadcrumbList`);
        const breadcrumb = graph.find(item => item['@type'] === 'BreadcrumbList');
        check(breadcrumb?.itemListElement?.length === 3, `${label}: project breadcrumb should have 3 items`);
        const entity = graph.find(item => item['@id'] === `${route.absolute}#project`);
        check(Boolean(entity), `${label}: project JSON-LD entity missing`);
        const entityTypes = entity ? (Array.isArray(entity['@type']) ? entity['@type'] : [entity['@type']]) : [];
        const hasRepo = Boolean(entity?.codeRepository);
        const hasLive = entity?.sameAs?.some(url => /vercel\.app|t\.me/.test(url));
        const hasRelease = Boolean(entity?.downloadUrl);
        if (['finzi', 'fym', 'gitpilot'].includes(route.slug)) {
            check(entityTypes.includes('SoftwareApplication'), `${label}: published project must include SoftwareApplication`);
        } else {
            check(entityTypes.includes('SoftwareSourceCode') && !entityTypes.includes('SoftwareApplication'), `${label}: unpublished project must be SoftwareSourceCode only`);
        }
        if (route.slug === 'cutly' || route.slug === 'qracer' || route.slug === 'joti' || route.slug === 'gitpilot') {
            check(hasRepo, `${label}: expected codeRepository/source link`);
        }
        if (route.slug === 'finzi') check(hasLive, `${label}: Finzi live/Telegram link missing`);
        if (route.slug === 'gitpilot') check(hasRelease, `${label}: GitPilot release downloadUrl missing`);
    }
    const graphIds = new Set(graph.map(item => item?.['@id']).filter(Boolean));
    const danglingRefs = [];
    const collectRefs = node => {
        if (!node || typeof node !== 'object') return;
        if (Array.isArray(node)) {
            node.forEach(collectRefs);
            return;
        }
        const keys = Object.keys(node);
        if (keys.length === 1 && keys[0] === '@id' && typeof node['@id'] === 'string' && node['@id'].startsWith(SITE) && !graphIds.has(node['@id'])) {
            danglingRefs.push(node['@id']);
        }
        Object.values(node).forEach(collectRefs);
    };
    graph.forEach(collectRefs);
    check(danglingRefs.length === 0, `${label}: JSON-LD contains dangling local @id reference(s): ${danglingRefs.join(', ')}`);

    // No executable inline scripts or inline event handler attributes.
    const inlineScripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
        .filter(match => !/\bsrc=/i.test(match[1]) && !/type="application\/ld\+json"/i.test(match[1]));
    check(inlineScripts.length === 0, `${label}: found ${inlineScripts.length} executable inline script tag(s)`);
    const handlerTags = [...html.matchAll(/<[a-z][^>]*>/gi)].map(match => match[0]).filter(tag => /\son[a-z]+\s*=/i.test(tag));
    check(handlerTags.length === 0, `${label}: found ${handlerTags.length} inline event handler tag(s)`);

    // Visible prerendered body
    const rootMatch = html.match(/<div id="root"([^>]*)>([\s\S]*)<\/div>\s*<\/body>/);
    check(Boolean(rootMatch), `${label}: #root body not found`);
    const rootHtml = rootMatch?.[2] || '';
    check(attr(`<div ${rootMatch?.[1] || ''}>`, 'data-prerender-path') === route.urlPath, `${label}: data-prerender-path mismatch`);
    check(/<main\b[^>]*id="main-content"/.test(rootHtml), `${label}: missing main#main-content`);
    const h1Count = (rootHtml.match(/<h1\b/gi) || []).length;
    check(h1Count === 1, `${label}: expected exactly one h1, got ${h1Count}`);
    const imgTags = [...rootHtml.matchAll(/<img\b[^>]*>/gi)].map(match => match[0]);
    check(imgTags.every(tag => /\balt="/i.test(tag)), `${label}: found <img> without alt attribute`);
    const text = rootHtml.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    check(text.length > (route.kind === 'home' ? 1000 : 250), `${label}: prerendered text too short (${text.length} chars)`);
    check(!/style="[^"]*opacity:\s*0(?:[;\s"]|$)/i.test(rootHtml), `${label}: found opacity:0 inline style hiding prerendered content`);
    if (route.kind === 'project') {
        check(rootHtml.includes(PROJECT_NAMES[route.slug]), `${label}: project name missing from body`);
    }
    if (route.lang === 'en') {
        check(!rootHtml.includes('Saltar al contenido principal'), `${label}: Spanish skip-link leaked into English page`);
    }
}

const esHome = htmlByPath.get('/');
const enHome = htmlByPath.get('/en');
check(esHome && enHome && esHome !== enHome, 'Spanish and English home HTML should differ');
if (esHome && enHome) {
    check(esHome.includes('Jhosep Argomedo') && enHome.includes('Jhosep Argomedo'), 'Home pages must render the owner name');
    check(esHome.includes('Proyectos') && !esHome.includes('>Projects<'), 'Spanish home should render Spanish labels');
    check(enHome.includes('Projects') && !enHome.includes('>Proyectos<'), 'English home should render English labels');
}

section('404 page');
const notFoundPath = path.join(DIST, '404.html');
check(existsSync(notFoundPath), 'Missing dist/404.html');
if (existsSync(notFoundPath)) {
    const html = await readFile(notFoundPath, 'utf8');
    check(metaContent(html, 'robots') === 'noindex, follow', '404: robots must be noindex, follow');
    check(linkHref(html, 'canonical') === null, '404: must not declare a canonical URL');
    check(!/<link\b[^>]*rel="alternate"[^>]*hreflang=/i.test(html), '404: must not declare hreflang alternates');
    check(/<h1\b[^>]*>[\s\S]*?404|404[\s\S]*?<h1\b/i.test(html) || html.includes('case-error-code">404'), '404: missing 404 heading/content');
    check(/<title[^>]*>404/.test(html), '404: title should start with 404');
    check(html.includes('data-prerender-path="/404"'), '404: missing prerender marker');
}

section('Sitemap');
const sitemapPath = path.join(DIST, 'sitemap.xml');
check(existsSync(sitemapPath), 'Missing dist/sitemap.xml');
if (existsSync(sitemapPath)) {
    const xml = await readFile(sitemapPath, 'utf8');
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => decode(match[1]));
    check(locs.length === EXPECTED.length, `sitemap: expected ${EXPECTED.length} URLs, got ${locs.length}`);
    const expectedSet = new Set(EXPECTED.map(route => route.absolute));
    check(locs.every(loc => expectedSet.has(loc)), 'sitemap: contains unexpected or relative URLs');
    check(expectedSet.size === new Set(locs).size, 'sitemap: duplicate URL entries');
    check(!/<priority>|<changefreq>/i.test(xml), 'sitemap: must not include priority or changefreq');
    const lastmods = [...xml.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map(match => match[1]);
    check(lastmods.length === EXPECTED.length, 'sitemap: every URL needs a lastmod');
    check(lastmods.every(date => /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(Date.parse(date))), 'sitemap: invalid lastmod date');
    const alternates = [...xml.matchAll(/<xhtml:link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)];
    check(alternates.length === EXPECTED.length * 3, `sitemap: expected 3 alternates per URL (${EXPECTED.length * 3}), got ${alternates.length}`);
    const urlBlocks = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(match => match[1]);
    check(urlBlocks.length === EXPECTED.length, `sitemap: expected ${EXPECTED.length} <url> blocks, got ${urlBlocks.length}`);
    for (const block of urlBlocks) {
        const loc = decode(block.match(/<loc>([^<]+)<\/loc>/)?.[1] || '');
        const route = EXPECTED.find(item => item.absolute === loc);
        if (!route) continue;
        const altMap = Object.fromEntries(
            [...block.matchAll(/<xhtml:link rel="alternate" hreflang="([^"]+)" href="([^"]+)"\s*\/>/g)]
                .map(match => [match[1], decode(match[2])])
        );
        const esUrl = `${SITE}${localePath('es', route.appPath)}`;
        const enUrl = `${SITE}${localePath('en', route.appPath)}`;
        check(
            Object.keys(altMap).length === 3 && altMap['es-PE'] === esUrl && altMap.en === enUrl && altMap['x-default'] === esUrl,
            `sitemap: ${loc} has incorrect hreflang alternates`
        );
    }
    check(xml.trimStart().startsWith('<?xml') && /<urlset\b/.test(xml) && xml.trimEnd().endsWith('</urlset>'), 'sitemap: malformed XML envelope');
}

section('robots.txt, redirects and headers');
const robots = existsSync(path.join(DIST, 'robots.txt')) ? await readFile(path.join(DIST, 'robots.txt'), 'utf8') : '';
check(/^User-agent:\s*\*/m.test(robots), 'robots.txt: missing "User-agent: *"');
check(/^Allow:\s*\/\s*$/m.test(robots), 'robots.txt: missing Allow: /');
check(robots.includes(`Sitemap: ${SITE}/sitemap.xml`), 'robots.txt: missing absolute Sitemap directive');
check(!/^Agentmap:/mi.test(robots), 'robots.txt: remove non-standard Agentmap directive');

const redirectsPath = path.join(DIST, '_redirects');
check(existsSync(redirectsPath), 'Missing dist/_redirects');
if (existsSync(redirectsPath)) {
    const redirects = await readFile(redirectsPath, 'utf8');
    check(!/^\s*\/\*\s+\/index\.html\s+200/m.test(redirects), '_redirects: SPA catch-all must be removed');
    check(!/\s200\s*$/m.test(redirects), '_redirects: no 200 rewrites expected');
    const redirectLines = redirects.split(/\r?\n/).map(line => line.trim()).filter(line => line && !line.startsWith('#'));
    check(redirectLines.length <= 2000, `_redirects: exceeds Cloudflare Pages static redirect limit (${redirectLines.length}/2000)`);
    check(redirectLines.some(line => line === '/index.html / 301'), '_redirects: missing /index.html -> / 301');
    const rules = redirectLines.map(line => line.split(/\s+/));
    const bySource = new Map();
    for (const [source, target, status] of rules) {
        check(source !== target, `_redirects: self-redirect ${source}`);
        check(status === '301', `_redirects: ${source} should redirect with 301, got ${status}`);
        check(!bySource.has(source), `_redirects: duplicate source ${source}`);
        bySource.set(source, target);
        const targetKnown = target === '/' || EXPECTED.some(route => route.urlPath === target);
        check(targetKnown, `_redirects: ${source} points to unknown target ${target}`);
    }
    for (const [source, target] of bySource) {
        check(!bySource.has(target), `_redirects: redirect chain ${source} -> ${target} -> ${bySource.get(target)}`);
    }
    for (const route of EXPECTED) {
        if (route.urlPath === '/') continue;
        const escapedRoute = route.urlPath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        check(new RegExp(`^${escapedRoute}/ ${escapedRoute} 301$`, 'm').test(redirects), `_redirects: missing trailing-slash 301 for ${route.urlPath}`);
        check(new RegExp(`^${escapedRoute}\\.html ${escapedRoute} 301$`, 'm').test(redirects), `_redirects: missing .html 301 for ${route.urlPath}`);
        check(new RegExp(`^${escapedRoute}/index\\.html ${escapedRoute} 301$`, 'm').test(redirects), `_redirects: missing index.html 301 for ${route.urlPath}`);
    }
}

const headersPath = path.join(DIST, '_headers');
check(existsSync(headersPath), 'Missing dist/_headers');
if (existsSync(headersPath)) {
    const headers = await readFile(headersPath, 'utf8');
    check(!/^\s*\/\*/.test(headers), '_headers: C-style comment found; Cloudflare Pages comments must start with #');
    const headerLines = headers.split(/\r?\n/);
    check(headerLines.every(line => line.length <= 2000), '_headers: line exceeds Cloudflare Pages 2,000-character limit');
    let headerRuleCount = 0;
    let currentRule = null;
    for (const line of headerLines) {
        if (!line.trim() || line.trimStart().startsWith('#')) continue;
        if (/^\s/.test(line)) {
            check(Boolean(currentRule), `_headers: header line without a preceding URL rule: ${line.trim()}`);
            check(/^\s+[A-Za-z0-9-]+:\s+.+/.test(line), `_headers: malformed header line: ${line.trim()}`);
        } else {
            headerRuleCount += 1;
            currentRule = line.trim();
            check(/^(\/|https:\/\/)/.test(currentRule), `_headers: invalid URL pattern "${currentRule}"`);
        }
    }
    check(headerRuleCount <= 100, `_headers: exceeds Cloudflare Pages limit of 100 header rules (${headerRuleCount})`);
    const cspLine = headers.split(/\r?\n/).find(line => /^\s*Content-Security-Policy:/i.test(line));
    check(Boolean(cspLine), '_headers: missing Content-Security-Policy');
    if (cspLine) {
        const csp = cspLine.replace(/^\s*Content-Security-Policy:\s*/i, '');
        check(csp.includes("default-src 'self'"), 'CSP: missing default-src self');
        check(csp.includes("frame-ancestors 'none'"), 'CSP: missing frame-ancestors none');
        check(csp.includes("object-src 'none'"), 'CSP: missing object-src none');
        const scriptSrc = csp.split(';').map(part => part.trim()).find(part => part.startsWith('script-src ')) || '';
        check(Boolean(scriptSrc), 'CSP: missing script-src');
        const scriptDirectives = csp.split(';').map(part => part.trim()).filter(part => part.startsWith('script-src'));
        check(
            scriptDirectives.every(part => !part.includes("'unsafe-inline'") && !part.includes("'unsafe-eval'")),
            'CSP: script directives must not allow unsafe-inline/unsafe-eval'
        );
        check(scriptDirectives.includes("script-src-attr 'none'"), "CSP: script-src-attr should be 'none'");
        check(scriptSrc.includes('https://www.googletagmanager.com'), 'CSP: script-src missing googletagmanager');
        check(scriptSrc.includes('https://www.clarity.ms'), 'CSP: script-src missing clarity');
        check(csp.includes('https://fonts.googleapis.com') && csp.includes('https://fonts.gstatic.com'), 'CSP: missing Google Fonts origins');
        check(csp.includes('https://formspree.io'), 'CSP: missing Formspree');
        check(csp.includes('https://api.github.com') && csp.includes('https://github-contributions-api.jogruber.de'), 'CSP: missing GitHub API origins');
    }
    for (const header of ['X-Content-Type-Options: nosniff', 'X-Frame-Options: DENY', 'Referrer-Policy: strict-origin-when-cross-origin', 'Permissions-Policy:', 'Strict-Transport-Security:']) {
        check(headers.includes(header), `_headers: missing ${header}`);
    }
    check(/\/assets\/\*[\s\S]*?immutable/.test(headers), '_headers: hashed assets should be immutable');
    check(
        /\/portfolio\.json\s*\n\s+Content-Type: application\/json; charset=utf-8\s*\n\s+Access-Control-Allow-Origin: \*\s*\n\s+Cache-Control: public, max-age=3600/.test(headers),
        '_headers: /portfolio.json must be JSON, CORS-enabled and cached for 1 hour'
    );
    check(/\/llms\.txt[\s\S]*?Access-Control-Allow-Origin: \*/.test(headers), '_headers: /llms.txt should allow cross-origin reads');
    check(/\/cv\.md[\s\S]*?Access-Control-Allow-Origin: \*/.test(headers), '_headers: /cv.md should allow cross-origin reads');
}

section('Internal links, image references and social images');
const staticFiles = new Set(['/cv.md', '/llms.txt', '/robots.txt', '/sitemap.xml', '/favicon.ico', '/favicon.svg', '/og-image-v2.jpg', '/theme-init.js', '/font-loader.js', '/site.webmanifest', '/.well-known/ai-catalog.json', '/portfolio.json']);
const missingRefs = new Set();
for (const route of EXPECTED) {
    const html = htmlByPath.get(route.urlPath);
    if (!html) continue;
    const refs = new Set();
    for (const match of html.matchAll(/\b(?:src|href)="(\/[^"]*)"/g)) refs.add(decode(match[1]));
    for (const match of html.matchAll(/\bsrcset="([^"]*)"/g)) {
        for (const candidate of match[1].split(',')) {
            const url = candidate.trim().split(/\s+/)[0];
            if (url.startsWith('/')) refs.add(url);
        }
    }
    for (const raw of refs) {
        if (raw.startsWith('//')) continue;
        const clean = raw.split('#')[0].split('?')[0];
        if (!clean || clean === '/') continue;
        if (clean.startsWith('/assets/') || clean.startsWith('/og/') || /\.[a-z0-9]+$/i.test(clean)) {
            const file = path.join(DIST, ...clean.split('/').filter(Boolean));
            if (!existsSync(file)) missingRefs.add(`${clean} (from ${route.urlPath})`);
            continue;
        }
        const known = APP_ROUTES.includes(clean) || staticFiles.has(clean) || EXPECTED.some(item => item.urlPath === clean);
        if (!known) missingRefs.add(`${clean} (from ${route.urlPath})`);
    }
}
check(missingRefs.size === 0, `Broken internal references: ${[...missingRefs].slice(0, 10).join(', ')}`);

const ogDir = path.join(DIST, 'og', 'projects');
const defaultOg = path.join(DIST, 'og-image-v2.jpg');
check(existsSync(defaultOg), 'Missing default OG image og-image-v2.jpg');
if (existsSync(defaultOg)) {
    const meta = await sharp(defaultOg).metadata();
    check(meta.width === 1200 && meta.height === 630 && meta.format === 'jpeg', 'Default OG image og-image-v2.jpg must be 1200x630 JPEG');
    check((await stat(defaultOg)).size < 300 * 1024, 'Default OG image og-image-v2.jpg exceeds 300 KB');
}
for (const slug of SLUGS) {
    const file = path.join(ogDir, `${slug}.jpg`);
    check(existsSync(file), `Missing project OG image ${slug}.jpg`);
    if (existsSync(file)) {
        const meta = await sharp(file).metadata();
        check(meta.width === 1200 && meta.height === 630 && meta.format === 'jpeg', `OG image ${slug}.jpg must be 1200x630 JPEG`);
        check((await stat(file)).size < 300 * 1024, `OG image ${slug}.jpg exceeds 300 KB`);
    }
}

section('Structured portfolio JSON for AI reviewers');
const portfolioPath = path.join(DIST, 'portfolio.json');
check(existsSync(portfolioPath), 'Missing dist/portfolio.json');
if (existsSync(portfolioPath)) {
    let portfolio = null;
    try {
        portfolio = JSON.parse(await readFile(portfolioPath, 'utf8'));
    } catch (error) {
        errors.push(`portfolio.json: invalid JSON: ${error.message}`);
    }
    if (portfolio) {
        check(portfolio.schemaVersion === '1.0', 'portfolio.json: schemaVersion should be 1.0');
        check(typeof portfolio.generatedAt === 'string' && !Number.isNaN(Date.parse(portfolio.generatedAt)), 'portfolio.json: invalid generatedAt');
        check(portfolio.site?.url === `${SITE}/`, 'portfolio.json: site.url mismatch');
        check(portfolio.site?.defaultLocale === 'es', 'portfolio.json: defaultLocale should be es');
        check(portfolio.site?.indexableRoutes === EXPECTED.length, `portfolio.json: indexableRoutes should be ${EXPECTED.length}`);
        const locales = Array.isArray(portfolio.site?.locales) ? portfolio.site.locales : [];
        check(
            locales.length === 2 && locales.some(locale => locale.code === 'es' && locale.url === `${SITE}/`) &&
                locales.some(locale => locale.code === 'en' && locale.url === `${SITE}/en`),
            'portfolio.json: site.locales should list es and en home URLs'
        );
        const routePaths = new Set();
        const routeUrls = new Set();
        for (const route of Array.isArray(portfolio.routes) ? portfolio.routes : []) {
            for (const lang of ['es', 'en']) {
                if (route.paths?.[lang]) routePaths.add(route.paths[lang]);
                if (route.urls?.[lang]) routeUrls.add(route.urls[lang]);
            }
        }
        check(Array.isArray(portfolio.routes) && portfolio.routes.length === APP_ROUTES.length, `portfolio.json: routes should have ${APP_ROUTES.length} entries`);
        check(
            EXPECTED.every(route => routePaths.has(route.urlPath) && routeUrls.has(route.absolute)) && routePaths.size === EXPECTED.length,
            'portfolio.json: routes must cover all 22 localized URL paths'
        );
        check(portfolio.person?.name === 'Jhosep Argomedo', 'portfolio.json: person.name mismatch');
        check(portfolio.person?.email === 'jhosepjamil@gmail.com', 'portfolio.json: person.email mismatch');
        check(
            Array.isArray(portfolio.person?.profiles) && portfolio.person.profiles.some(profile => profile.url === 'https://github.com/JhosepAC'),
            'portfolio.json: person.profiles should include GitHub'
        );
        check(
            ['es', 'en'].every(lang => typeof portfolio.person?.description?.[lang] === 'string' && portfolio.person.description[lang].length > 40),
            'portfolio.json: person.description should be bilingual'
        );
        check(Array.isArray(portfolio.person?.knowsAbout) && portfolio.person.knowsAbout.length >= 10, 'portfolio.json: person.knowsAbout missing');

        const projects = Array.isArray(portfolio.projects) ? portfolio.projects : [];
        check(projects.length === SLUGS.length, `portfolio.json: expected ${SLUGS.length} projects, got ${projects.length}`);
        check(
            new Set(projects.map(project => project.slug)).size === SLUGS.length && SLUGS.every(slug => projects.some(project => project.slug === slug)),
            'portfolio.json: project slugs mismatch'
        );
        for (const slug of SLUGS) {
            const project = projects.find(item => item.slug === slug);
            const expected = PROJECT_EXPECTATIONS[slug];
            if (!project) continue;
            check(project.name === PROJECT_NAMES[slug], `portfolio.json: ${slug} name mismatch`);
            check(project.status === expected.status, `portfolio.json: ${slug} status should be ${expected.status}`);
            check(project.isPublishedApplication === expected.published, `portfolio.json: ${slug} isPublishedApplication should be ${expected.published}`);
            check(
                project.urls?.es === `${SITE}${localePath('es', `/proyectos/${slug}`)}` &&
                    project.urls?.en === `${SITE}${localePath('en', `/proyectos/${slug}`)}`,
                `portfolio.json: ${slug} canonical URLs mismatch`
            );
            check(project.ogImage === `${SITE}/og/projects/${slug}.jpg`, `portfolio.json: ${slug} ogImage mismatch`);
            check(
                Array.isArray(project.technologies) && project.technologies.length >= 4 && project.technologies.every(tech => typeof tech === 'string' && tech.trim()),
                `portfolio.json: ${slug} technologies missing`
            );
            check(
                ['es', 'en'].every(lang => typeof project.statusLabel?.[lang] === 'string' && project.statusLabel[lang].trim() && typeof project.typeLabel?.[lang] === 'string'),
                `portfolio.json: ${slug} bilingual labels missing`
            );
            const linkKeys = ['github', 'live', 'release', 'telegram'];
            check(
                JSON.stringify(Object.keys(project.links || {}).sort()) === JSON.stringify([...linkKeys].sort()),
                `portfolio.json: ${slug} links should contain ${linkKeys.join(', ')}`
            );
            for (const key of linkKeys) {
                const value = project.links?.[key] ?? null;
                const expectedValue = expected.links[key] || null;
                check(value === expectedValue, `portfolio.json: ${slug} ${key} link mismatch`);
                if (value !== null) {
                    let valid = false;
                    try {
                        const url = new URL(value);
                        valid = url.protocol === 'https:' && !url.username && !url.password;
                    } catch {
                        valid = false;
                    }
                    check(valid, `portfolio.json: ${slug} ${key} must be a clean HTTPS URL`);
                }
            }
            for (const lang of ['es', 'en']) {
                const content = project.content?.[lang];
                check(
                    ['tagline', 'summary', 'problem', 'solution', 'results'].every(field => typeof content?.[field] === 'string' && content[field].trim()),
                    `portfolio.json: ${slug}.content.${lang} is incomplete`
                );
            }
        }
        check(portfolio.documents?.llmsTxt === `${SITE}/llms.txt`, 'portfolio.json: documents.llmsTxt mismatch');
        check(portfolio.documents?.cvMarkdown === `${SITE}/cv.md`, 'portfolio.json: documents.cvMarkdown mismatch');
        check(portfolio.documents?.sitemap === `${SITE}/sitemap.xml`, 'portfolio.json: documents.sitemap mismatch');
        check(portfolio.documents?.aiCatalog === `${SITE}/.well-known/ai-catalog.json`, 'portfolio.json: documents.aiCatalog mismatch');
    }
}

section('Auxiliary documents');
const aiCatalogPath = path.join(DIST, '.well-known', 'ai-catalog.json');
check(existsSync(aiCatalogPath), 'Missing .well-known/ai-catalog.json');
if (existsSync(aiCatalogPath)) {
    try {
        const catalog = JSON.parse(await readFile(aiCatalogPath, 'utf8'));
        const entries = Array.isArray(catalog.entries) ? catalog.entries : [];
        check(entries.length >= 4, 'ai-catalog.json: expected at least 4 entries');
        const catalogUrls = entries.map(entry => entry.url);
        for (const expectedUrl of [`${SITE}/llms.txt`, `${SITE}/cv.md`, `${SITE}/sitemap.xml`, `${SITE}/portfolio.json`]) {
            check(catalogUrls.includes(expectedUrl), `ai-catalog.json: missing entry for ${expectedUrl}`);
        }
        for (const entry of entries) {
            check(
                ['identifier', 'displayName', 'type', 'url', 'description'].every(field => typeof entry?.[field] === 'string' && entry[field].trim()),
                'ai-catalog.json: entry is missing required text fields'
            );
            check(Array.isArray(entry?.tags) && entry.tags.length > 0, 'ai-catalog.json: entry tags missing');
            check(Array.isArray(entry?.representativeQueries) && entry.representativeQueries.length > 0, 'ai-catalog.json: representativeQueries missing');
            check(typeof entry?.updatedAt === 'string' && !Number.isNaN(Date.parse(entry.updatedAt)), 'ai-catalog.json: invalid updatedAt');
            check(typeof entry?.url === 'string' && entry.url.startsWith(`${SITE}/`), 'ai-catalog.json: entry URL must be absolute on the site');
            if (typeof entry?.url === 'string' && entry.url.startsWith(`${SITE}/`)) {
                const entryFile = path.join(DIST, entry.url.slice(SITE.length));
                check(existsSync(entryFile), `ai-catalog.json: entry target ${entry.url} does not exist in dist`);
            }
        }
    } catch (error) {
        errors.push(`ai-catalog.json: invalid JSON: ${error.message}`);
    }
}
const llms = existsSync(path.join(DIST, 'llms.txt')) ? await readFile(path.join(DIST, 'llms.txt'), 'utf8') : '';
check(llms.includes('https://jhosep-ac.pages.dev/en'), 'llms.txt: should mention the English URL prefix (/en)');
check(!/automatic browser-language detection/i.test(llms), 'llms.txt: remove stale browser auto-detection claim');
check(llms.includes(`${SITE}/portfolio.json`), 'llms.txt: should link /portfolio.json');
check(llms.includes(`${SITE}/.well-known/ai-catalog.json`), 'llms.txt: should link /.well-known/ai-catalog.json');
for (const slug of SLUGS) {
    check(llms.includes(PROJECT_NAMES[slug]), `llms.txt: missing project ${slug}`);
}

// Sanity: no unexpected HTML route directory without a manifest entry.
const manifestPath = path.join(DIST, 'build-manifest.json');
check(existsSync(manifestPath), 'Missing build-manifest.json');
if (existsSync(manifestPath)) {
    const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
    check(manifest.routes.length === EXPECTED.length, `build-manifest.json: expected ${EXPECTED.length} routes, got ${manifest.routes.length}`);
    check(manifest.portfolio === 'portfolio.json', 'build-manifest.json: portfolio artifact missing');
}

console.log(`Checked sections: ${checks.join(' | ')}`);
if (errors.length) {
    console.error(`\n[validate:seo] ${errors.length} problem(s) found (${passed} checks passed):`);
    for (const error of errors) console.error(` - ${error}`);
    process.exit(1);
}
console.log(`[validate:seo] OK — ${passed} checks passed across ${EXPECTED.length} routes + 404.`);
