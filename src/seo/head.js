// Renders the managed SEO head tags as HTML. The same output is used for the
// static prerendered files and for client-side navigation updates.

const ESCAPES = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
};

export function escapeHtml(value = '') {
    return String(value).replace(/[&<>"']/g, char => ESCAPES[char]);
}

function metaTag(attribute, key, value) {
    if (!value) return '';
    return `<meta ${attribute}="${escapeHtml(key)}" content="${escapeHtml(value)}" data-seo="true" />`;
}

export function renderHeadTags(seo) {
    if (!seo) return '';
    const lines = [];
    lines.push(`<title data-seo="true">${escapeHtml(seo.title)}</title>`);
    lines.push(metaTag('name', 'description', seo.description));
    lines.push(metaTag('name', 'author', 'Jhosep Argomedo'));
    lines.push(metaTag('name', 'robots', seo.robots));
    lines.push(metaTag('name', 'googlebot', seo.robots));

    if (seo.canonicalUrl) {
        lines.push(`<link rel="canonical" href="${escapeHtml(seo.canonicalUrl)}" data-seo="true" />`);
    }
    for (const alternate of seo.alternates || []) {
        lines.push(
            `<link rel="alternate" hreflang="${escapeHtml(alternate.hreflang)}" href="${escapeHtml(alternate.href)}" data-seo="true" />`
        );
    }

    lines.push(metaTag('property', 'og:type', seo.ogType || 'website'));
    lines.push(metaTag('property', 'og:site_name', seo.siteName || 'Jhosep Argomedo — Portafolio'));
    lines.push(metaTag('property', 'og:locale', seo.ogLocale));
    for (const alternate of (seo.alternates || []).filter(item => item.hreflang !== 'x-default')) {
        const localeValue = alternate.hreflang === 'en' ? 'en_US' : 'es_PE';
        if (localeValue !== seo.ogLocale) {
            lines.push(metaTag('property', 'og:locale:alternate', localeValue));
        }
    }
    lines.push(metaTag('property', 'og:title', seo.title));
    lines.push(metaTag('property', 'og:description', seo.description));
    if (seo.canonicalUrl) {
        lines.push(metaTag('property', 'og:url', seo.canonicalUrl));
    }
    if (seo.image) {
        lines.push(metaTag('property', 'og:image', seo.image.url));
        lines.push(metaTag('property', 'og:image:secure_url', seo.image.url));
        lines.push(metaTag('property', 'og:image:type', seo.image.type));
        lines.push(metaTag('property', 'og:image:width', String(seo.image.width)));
        lines.push(metaTag('property', 'og:image:height', String(seo.image.height)));
        lines.push(metaTag('property', 'og:image:alt', seo.image.alt));
    }

    lines.push(metaTag('name', 'twitter:card', 'summary_large_image'));
    lines.push(metaTag('name', 'twitter:site', '@jhosep__ac'));
    lines.push(metaTag('name', 'twitter:creator', '@jhosep__ac'));
    lines.push(metaTag('name', 'twitter:title', seo.title));
    lines.push(metaTag('name', 'twitter:description', seo.description));
    if (seo.image) {
        lines.push(metaTag('name', 'twitter:image', seo.image.url));
        lines.push(metaTag('name', 'twitter:image:alt', seo.image.alt));
    }
    if (seo.canonicalUrl) {
        lines.push(metaTag('name', 'twitter:url', seo.canonicalUrl));
    }

    if (seo.jsonLd) {
        const json = JSON.stringify(seo.jsonLd).replace(/</g, '\\u003c');
        lines.push(`<script type="application/ld+json" data-seo="true">${json}</script>`);
    }

    return lines.filter(Boolean).join('\n  ');
}

const MANAGED_SELECTORS = [
    'title',
    'meta[name="description"]',
    'meta[name="author"]',
    'meta[name="robots"]',
    'meta[name="googlebot"]',
    'meta[property^="og:"]',
    'meta[name^="twitter:"]',
    'link[rel="canonical"]',
    'link[rel="alternate"][hreflang]',
    'script[type="application/ld+json"]',
];

/** Keeps the document head in sync with the current route on client navigation. */
export function applySeoToDocument(seo) {
    if (typeof document === 'undefined' || !seo) return;
    document.documentElement.lang = seo.htmlLang;
    document.querySelectorAll(MANAGED_SELECTORS.join(',')).forEach(node => {
        if (node.closest('head')) node.remove();
    });
    const template = document.createElement('template');
    template.innerHTML = renderHeadTags(seo);
    const fragment = document.createDocumentFragment();
    while (template.content.firstChild) fragment.appendChild(template.content.firstChild);
    document.head.appendChild(fragment);
    document.title = seo.title;
}
