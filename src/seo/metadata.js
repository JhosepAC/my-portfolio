import es from '../i18n/locales/es.json';
import en from '../i18n/locales/en.json';
import { PROJECTS_DATA } from '../data/projectsData';
import { CONTACT_DATA, SOCIAL_LINKS } from '../utils/constants';
import { isExternalProjectUrl } from '../utils/projectUrls';
import {
    DEFAULT_LOCALE,
    DEFAULT_OG_IMAGE,
    DEFAULT_OG_IMAGE_ALT,
    DEFAULT_OG_IMAGE_HEIGHT,
    DEFAULT_OG_IMAGE_WIDTH,
    LOCALES,
    PERSON_NAME,
    SITE_NAME,
    SITE_URL,
    absoluteUrl,
    appPathFromLocation,
    getLangFromPath,
    localePath,
    localizedUrl,
    normalizePath,
    SUPPORTED_LOCALES,
} from './config';

const TRANSLATIONS = { es, en };

const PROJECT_TYPE_FALLBACK = { es: 'Proyecto', en: 'Project' };

const PERSON_DESCRIPTION = {
    es: 'Jhosep Argomedo es estudiante de Ingeniería de Software en la Universidad Peruana de Ciencias Aplicadas (UPC, Perú) y desarrollador Full Stack. Construye aplicaciones web, móviles y de escritorio con React, Next.js, Node.js, Python, Rust y Flutter.',
    en: 'Jhosep Argomedo is a Software Engineering student at Universidad Peruana de Ciencias Aplicadas (UPC, Peru) and a Full Stack developer. He builds web, mobile and desktop applications with React, Next.js, Node.js, Python, Rust and Flutter.',
};

const HOME_SEO = {
    es: {
        title: 'Jhosep Argomedo | Desarrollador Full Stack y Software Engineer',
        description:
            'Portafolio de Jhosep Argomedo, desarrollador Full Stack y estudiante de Ingeniería de Software en UPC. Proyectos web, móviles y escritorio con React, Node.js y Python.',
    },
    en: {
        title: 'Jhosep Argomedo | Full Stack Developer & Software Engineer',
        description:
            'Portfolio of Jhosep Argomedo, Full Stack developer and Software Engineering student at UPC. Web, mobile and desktop projects using React, Node.js, Python and Flutter.',
    },
};

const CATALOG_SEO = {
    es: {
        title: 'Proyectos de Jhosep Argomedo | Portafolio Full Stack',
        description:
            'Catálogo de proyectos de Jhosep Argomedo: {{count}} aplicaciones web y de escritorio con React, Next.js, TypeScript, Python, Rust y más. Casos de estudio con código y demos.',
    },
    en: {
        title: 'Projects by Jhosep Argomedo | Full Stack Portfolio',
        description:
            'Project catalog of Jhosep Argomedo: {{count}} web and desktop applications built with React, Next.js, TypeScript, Python, Rust and more. Case studies with source code and demos.',
    },
};

const PERSON_KNOWS_ABOUT = [
    'React',
    'Next.js',
    'Vue.js',
    'JavaScript',
    'TypeScript',
    'Node.js',
    'Python',
    'Flutter',
    'C#',
    'ASP.NET Core',
    'Rust',
    'Tauri',
    'SQL Server',
    'PostgreSQL',
    'MySQL',
    'MongoDB',
    'Supabase',
    'WebRTC',
    'Socket.IO',
    'Docker',
    'Git',
    'Scrum',
    'Desarrollo web',
    'Desarrollo móvil',
    'Desarrollo de escritorio',
    'Inteligencia artificial',
    'Visión por computadora',
];

const PERSON_SAME_AS = [
    'https://github.com/JhosepAC',
    'https://www.linkedin.com/in/jhosep-ac/',
    'https://x.com/jhosep__ac',
    ...SOCIAL_LINKS.filter(link => link.id === 'instagram').map(link => link.url),
];

const PROGRAMMING_LANGUAGES = ['JavaScript', 'TypeScript', 'Python', 'Rust', 'C#', 'HTML5', 'CSS3'];

export function trimDescription(text = '', max = 158) {
    const clean = String(text).replace(/\s+/g, ' ').trim();
    if (clean.length <= max) return clean;
    const cut = clean.slice(0, max - 1);
    const lastSpace = cut.lastIndexOf(' ');
    return `${cut.slice(0, lastSpace > 80 ? lastSpace : max - 1).replace(/[,.;:\s]+$/, '')}…`;
}

export function getRouteDefinitions() {
    return [
        { kind: 'home', path: '/' },
        { kind: 'projects', path: '/proyectos' },
        ...PROJECTS_DATA.map(project => ({
            kind: 'project',
            path: `/proyectos/${project.slug}`,
            slug: project.slug,
            project,
        })),
    ];
}

/** Resolves an application path (no locale prefix) to a route descriptor. */
export function resolveRoute(appPathname = '/') {
    const path = appPathFromLocation(appPathname);
    if (path === '/') return { kind: 'home', path };
    if (path === '/proyectos') return { kind: 'projects', path };
    const match = path.match(/^\/proyectos\/([^/]+)$/);
    if (match) {
        const project = PROJECTS_DATA.find(item => item.slug === match[1]);
        if (project) return { kind: 'project', path, slug: project.slug, project };
    }
    return { kind: 'notFound', path };
}

export function getAllLocalizedRoutes() {
    return getRouteDefinitions().flatMap(route =>
        SUPPORTED_LOCALES.map(lang => ({
            ...route,
            lang,
            urlPath: localePath(lang, route.path),
            absoluteUrl: localizedUrl(lang, route.path),
        }))
    );
}

function languageRoute(appPath, lang) {
    const locale = LOCALES[lang] || LOCALES[DEFAULT_LOCALE];
    return {
        canonical: localePath(lang, appPath),
        canonicalUrl: localizedUrl(lang, appPath),
        lang: LOCALES[lang] ? lang : DEFAULT_LOCALE,
        htmlLang: locale.htmlLang,
        hreflang: locale.hreflang,
        ogLocale: locale.ogLocale,
    };
}

function alternatesFor(appPath) {
    return [
        ...SUPPORTED_LOCALES.map(lang => ({
            hreflang: LOCALES[lang].hreflang,
            href: localizedUrl(lang, appPath),
        })),
        { hreflang: 'x-default', href: localizedUrl(DEFAULT_LOCALE, appPath) },
    ];
}

function imageObject(path, width, height, alt, type = 'image/jpeg') {
    return { url: absoluteUrl(path), width, height, alt, type };
}

function defaultRoutingImage(lang) {
    return imageObject(
        DEFAULT_OG_IMAGE,
        DEFAULT_OG_IMAGE_WIDTH,
        DEFAULT_OG_IMAGE_HEIGHT,
        DEFAULT_OG_IMAGE_ALT[lang] || DEFAULT_OG_IMAGE_ALT[DEFAULT_LOCALE]
    );
}

function projectImage(project, alt) {
    return imageObject(`/og/projects/${project.slug}.jpg`, 1200, 630, alt);
}

function projectTypeLabel(lang, project) {
    const type = TRANSLATIONS[lang]?.caseStudy?.types?.[project.metadata?.type];
    return type || PROJECT_TYPE_FALLBACK[lang] || PROJECT_TYPE_FALLBACK[DEFAULT_LOCALE];
}

function personEntity(lang) {
    return {
        '@type': 'Person',
        '@id': `${SITE_URL}/#person`,
        name: PERSON_NAME,
        alternateName: 'Jhosep AC',
        url: `${SITE_URL}/`,
        image: absoluteUrl(DEFAULT_OG_IMAGE),
        description: PERSON_DESCRIPTION[lang] || PERSON_DESCRIPTION[DEFAULT_LOCALE],
        jobTitle:
            lang === 'en'
                ? 'Full Stack Developer & Software Engineering Student'
                : 'Desarrollador Full Stack y Estudiante de Ingeniería de Software',
        knowsAbout: PERSON_KNOWS_ABOUT,
        sameAs: PERSON_SAME_AS,
        alumniOf: {
            '@type': 'CollegeOrUniversity',
            name: 'Universidad Peruana de Ciencias Aplicadas (UPC)',
        },
        address: {
            '@type': 'PostalAddress',
            addressLocality: 'Lima',
            addressCountry: 'PE',
        },
        hasOccupation: {
            '@type': 'Occupation',
            name: lang === 'en' ? 'Full Stack Developer' : 'Desarrollador Full Stack',
            skills: 'React, Next.js, TypeScript, Node.js, Python, SQL, Git',
        },
        mainEntityOfPage: {
            '@type': 'ProfilePage',
            '@id': `${SITE_URL}/#webpage`,
            url: `${SITE_URL}/`,
        },
    };
}

function websiteEntity() {
    return {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: SITE_NAME,
        inLanguage: SUPPORTED_LOCALES.map(lang => LOCALES[lang].htmlLang),
        creator: { '@id': `${SITE_URL}/#person` },
        publisher: { '@id': `${SITE_URL}/#person` },
    };
}

function breadcrumbEntity(canonicalUrl, items) {
    return {
        '@type': 'BreadcrumbList',
        '@id': `${canonicalUrl}#breadcrumb`,
        itemListElement: items.map((item, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: item.name,
            item: item.url,
        })),
    };
}

function isPublishedProject(project) {
    const hasLive = isExternalProjectUrl(project.live);
    const hasRelease = isExternalProjectUrl(project.release);
    return (project.statusKey === 'production' && hasLive) || hasRelease;
}

function projectEntity(project, content, lang, canonicalUrl, image) {
    const hasRepo = isExternalProjectUrl(project.github);
    const hasRelease = isExternalProjectUrl(project.release);
    const isPublishedApp = isPublishedProject(project);
    const isDesktop = project.category === 'desktop';
    const languages = project.technologies
        .map(tech => tech.name)
        .filter(name => PROGRAMMING_LANGUAGES.includes(name));

    const entity = {
        '@type': isPublishedApp
            ? hasRepo
                ? ['SoftwareApplication', 'SoftwareSourceCode']
                : 'SoftwareApplication'
            : 'SoftwareSourceCode',
        '@id': `${canonicalUrl}#project`,
        name: project.name,
        description: content.summary,
        url: canonicalUrl,
        image: image.url,
        author: { '@id': `${SITE_URL}/#person` },
        creator: { '@id': `${SITE_URL}/#person` },
        inLanguage: LOCALES[lang].htmlLang,
        keywords: project.technologies.map(tech => tech.name).join(', '),
        sameAs: [project.github, project.live, project.release].filter(isExternalProjectUrl),
    };

    if (languages.length) entity.programmingLanguage = languages;
    if (hasRepo) entity.codeRepository = project.github;
    if (project.metadata?.year) entity.dateCreated = String(project.metadata.year);
    if (isPublishedApp) {
        entity.applicationCategory = isDesktop ? 'DesktopApplication' : 'WebApplication';
        if (isDesktop && project.slug === 'gitpilot') entity.operatingSystem = 'Windows, Linux';
    }
    if (hasRelease) entity.downloadUrl = project.release;

    return entity;
}

function buildJsonLd({ kind, lang, seo, project }) {
    const graph = [personEntity(lang), websiteEntity()];
    const canonicalUrl = seo.canonicalUrl;
    const homeUrl = localizedUrl(lang, '/');
    const catalogUrl = localizedUrl(lang, '/proyectos');
    const catalogName = TRANSLATIONS[lang].nav.projects;
    const pageType =
        kind === 'home' ? 'ProfilePage' : kind === 'projects' ? 'CollectionPage' : 'WebPage';

    const webPage = {
        '@type': pageType,
        '@id': `${canonicalUrl}#webpage`,
        url: canonicalUrl,
        name: seo.title,
        description: seo.description,
        inLanguage: seo.htmlLang,
        isPartOf: { '@id': `${SITE_URL}/#website` },
        about: { '@id': `${SITE_URL}/#person` },
        author: { '@id': `${SITE_URL}/#person` },
        publisher: { '@id': `${SITE_URL}/#person` },
        primaryImageOfPage: {
            '@type': 'ImageObject',
            url: seo.image.url,
            width: seo.image.width,
            height: seo.image.height,
            caption: seo.image.alt,
        },
    };

    if (kind === 'home') {
        webPage.mainEntity = { '@id': `${SITE_URL}/#person` };
    }

    if (kind === 'projects') {
        webPage.mainEntity = {
            '@type': 'ItemList',
            name: seo.title,
            numberOfItems: PROJECTS_DATA.length,
            itemListElement: PROJECTS_DATA.map((item, index) => ({
                '@type': 'ListItem',
                position: index + 1,
                name: item.name,
                url: localizedUrl(lang, `/proyectos/${item.slug}`),
            })),
        };
        webPage.breadcrumb = { '@id': `${canonicalUrl}#breadcrumb` };
        graph.push(breadcrumbEntity(canonicalUrl, [
            { name: TRANSLATIONS[lang].nav.home, url: homeUrl },
            { name: catalogName, url: catalogUrl },
        ]));
    }

    if (kind === 'project' && project) {
        const content = TRANSLATIONS[lang].caseStudy.items[project.slug];
        const entity = projectEntity(project, content, lang, canonicalUrl, seo.image);
        graph.push(entity);
        webPage.mainEntity = { '@id': entity['@id'] };
        webPage.breadcrumb = { '@id': `${canonicalUrl}#breadcrumb` };
        graph.push(breadcrumbEntity(canonicalUrl, [
            { name: TRANSLATIONS[lang].nav.home, url: homeUrl },
            { name: catalogName, url: catalogUrl },
            { name: project.name, url: canonicalUrl },
        ]));
    }

    graph.push(webPage);
    return { '@context': 'https://schema.org', '@graph': graph };
}

/**
 * Builds the complete, unique SEO payload for any public route or the 404 page.
 * @param {{ kind: string, path?: string, lang?: string, project?: object }} options
 */
export function getSeo({ kind = 'notFound', path = '/', lang = DEFAULT_LOCALE, project } = {}) {
    const locale = LOCALES[lang] ? lang : DEFAULT_LOCALE;
    const t = TRANSLATIONS[locale];

    if (kind === 'notFound') {
        const routing = languageRoute(normalizePath(path), locale);
        return {
            title: `404 | ${PERSON_NAME}`,
            description: t.caseStudy.noPageText,
            robots: 'noindex, follow',
            canonical: null,
            canonicalUrl: null,
            alternates: [],
            lang: locale,
            htmlLang: routing.htmlLang,
            ogLocale: routing.ogLocale,
            ogType: 'website',
            image: defaultRoutingImage(locale),
            jsonLd: null,
        };
    }

    let title;
    let description;
    let image;
    let appPath = path;
    let ogType = 'website';

    if (kind === 'home') {
        appPath = '/';
        title = HOME_SEO[locale].title;
        description = HOME_SEO[locale].description;
        image = defaultRoutingImage(locale);
    } else if (kind === 'projects') {
        appPath = '/proyectos';
        title = CATALOG_SEO[locale].title;
        description = CATALOG_SEO[locale].description.replace('{{count}}', String(PROJECTS_DATA.length));
        image = defaultRoutingImage(locale);
    } else {
        if (!project) throw new Error('Project metadata requires a project record');
        appPath = `/proyectos/${project.slug}`;
        const content = t.caseStudy.items[project.slug];
        if (!content?.summary) throw new Error(`Missing case study copy for ${project.slug} (${locale})`);
        const typeLabel = projectTypeLabel(locale, project);
        title = `${project.name} — ${typeLabel} | ${PERSON_NAME}`;
        description = trimDescription(content.summary);
        image = projectImage(project, `${project.name} — ${content.tagline}`);
        ogType = 'article';
    }

    const routing = languageRoute(appPath, locale);

    const seo = {
        title,
        description,
        robots: 'index, follow',
        canonical: routing.canonical,
        canonicalUrl: routing.canonicalUrl,
        alternates: alternatesFor(appPath),
        lang: routing.lang,
        htmlLang: routing.htmlLang,
        ogLocale: routing.ogLocale,
        ogType,
        image,
        siteName: SITE_NAME,
        jsonLd: null,
    };

    seo.jsonLd = buildJsonLd({ kind, lang: locale, seo, project });
    return seo;
}

const PORTFOLIO_CASE_STUDY_FIELDS = [
    'tagline',
    'summary',
    'problem',
    'objectives',
    'solution',
    'architecture',
    'highlights',
    'technicalDecisions',
    'challenges',
    'learnings',
    'future',
    'galleryIntro',
    'results',
    'telegram',
];

function pickCaseStudyContent(item = {}) {
    const content = {};
    for (const field of PORTFOLIO_CASE_STUDY_FIELDS) {
        if (item[field] !== undefined) content[field] = item[field];
    }
    return content;
}

function projectLinks(project) {
    const raw = {
        github: project.github,
        live: project.live,
        release: project.release,
        telegram: project.telegram?.url,
    };
    return Object.fromEntries(
        Object.entries(raw).map(([key, value]) => [key, isExternalProjectUrl(value) ? value : null])
    );
}

/**
 * Builds the machine-readable portfolio document written to /portfolio.json.
 * It reuses the same project data, locales and URL helpers as the HTML pages,
 * so AI reviewers get canonical URLs, verified links and full case-study copy
 * without duplicating or inventing facts.
 */
export function getPortfolioDocument() {
    const email = CONTACT_DATA.find(item => item.id === 'email')?.value || null;
    const phone = CONTACT_DATA.find(item => item.id === 'phone')?.value || null;
    const definitions = getRouteDefinitions();

    const localized = (build) =>
        Object.fromEntries(SUPPORTED_LOCALES.map(lang => [lang, build(TRANSLATIONS[lang], lang)]));

    const routes = definitions.map(route => ({
        type: route.kind,
        slug: route.slug || null,
        paths: Object.fromEntries(SUPPORTED_LOCALES.map(lang => [lang, localePath(lang, route.path)])),
        urls: Object.fromEntries(SUPPORTED_LOCALES.map(lang => [lang, localizedUrl(lang, route.path)])),
    }));

    const projects = PROJECTS_DATA.map(project => {
        const content = localized(t => pickCaseStudyContent(t.caseStudy.items[project.slug]));
        return {
            slug: project.slug,
            name: project.name,
            category: project.category,
            categoryLabel: localized(t => t.projectsPage?.categories?.[project.category] || project.category),
            type: project.metadata?.type || null,
            typeLabel: localized((t, lang) => (project.metadata?.type ? projectTypeLabel(lang, project) : project.category)),
            status: project.statusKey,
            statusLabel: localized(t => t.caseStudy.status[project.statusKey] || project.statusKey),
            year: project.metadata?.year || null,
            featured: Boolean(project.featured),
            isPublishedApplication: isPublishedProject(project),
            technologies: project.technologies.map(tech => tech.name),
            links: projectLinks(project),
            urls: {
                es: localizedUrl('es', `/proyectos/${project.slug}`),
                en: localizedUrl('en', `/proyectos/${project.slug}`),
            },
            ogImage: absoluteUrl(`/og/projects/${project.slug}.jpg`),
            content,
        };
    });

    return {
        schemaVersion: '1.0',
        generatedAt: new Date().toISOString(),
        site: {
            name: SITE_NAME,
            url: `${SITE_URL}/`,
            defaultLocale: DEFAULT_LOCALE,
            locales: SUPPORTED_LOCALES.map(lang => ({
                code: lang,
                label: LOCALES[lang].label,
                htmlLang: LOCALES[lang].htmlLang,
                hreflang: LOCALES[lang].hreflang,
                url: localizedUrl(lang, '/'),
            })),
            indexableRoutes: definitions.length * SUPPORTED_LOCALES.length,
        },
        person: {
            name: PERSON_NAME,
            alternateName: 'Jhosep AC',
            jobTitle: {
                es: 'Desarrollador Full Stack y Estudiante de Ingeniería de Software',
                en: 'Full Stack Developer & Software Engineering Student',
            },
            description: PERSON_DESCRIPTION,
            profile: localized(t => [t.hero.subtitle1, t.hero.subtitle2, t.hero.subtitle3].filter(Boolean).join(' ')),
            availability: localized(t => t.hero.status),
            location: 'Lima, Peru',
            email,
            phone,
            profiles: SOCIAL_LINKS.map(link => ({
                id: link.id,
                name: link.name,
                url: link.url,
                ...(link.handle ? { handle: link.handle } : {}),
            })),
            knowsAbout: PERSON_KNOWS_ABOUT,
        },
        routes,
        projects,
        documents: {
            llmsTxt: absoluteUrl('/llms.txt'),
            cvMarkdown: absoluteUrl('/cv.md'),
            aiCatalog: absoluteUrl('/.well-known/ai-catalog.json'),
            sitemap: absoluteUrl('/sitemap.xml'),
            robots: absoluteUrl('/robots.txt'),
        },
        usageNotes: [
            'Use the canonical URLs in routes and projects; Spanish pages live at the root and English pages under /en.',
            'Do not invent emails, phone numbers, dates, project URLs, metrics or production statuses.',
            'Only projects with isPublishedApplication=true are presented as published applications; others are in development.',
            'content holds the same bilingual case-study copy rendered on the prerendered project pages.',
        ],
    };
}

/** Convenience helper for a location pathname (with or without locale prefix). */
export function getSeoForPathname(pathname = '/') {
    const lang = getLangFromPath(pathname);
    const route = resolveRoute(appPathFromLocation(pathname));
    return {
        ...getSeo({ ...route, lang }),
        route,
    };
}

export { PERSON_DESCRIPTION, PERSON_KNOWS_ABOUT };
