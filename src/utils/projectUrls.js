export const projectPath = (slug) => `/proyectos/${slug}`;

export function isExternalProjectUrl(value) {
    if (typeof value !== 'string' || !value.trim()) return false;
    try {
        const url = new URL(value);
        return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password;
    } catch {
        return false;
    }
}

/** Accepts only HTTPS github.com URLs returned by the GitHub API. */
export function isGitHubUrl(value) {
    if (!isExternalProjectUrl(value)) return false;
    try {
        const url = new URL(value);
        return url.protocol === 'https:' && ['github.com', 'www.github.com'].includes(url.hostname.toLowerCase());
    } catch {
        return false;
    }
}
