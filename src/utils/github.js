export const GITHUB_USER = 'JhosepAC';
export const GITHUB_PROFILE = `https://github.com/${GITHUB_USER}`;
const API = 'https://api.github.com';
const TTL = 5 * 60 * 1000;
const CACHE_KEY = 'portfolio-github-v1';

async function getJSON(url, signal) {
    const response = await fetch(url, { signal, headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error(response.status === 403 || response.status === 429 ? 'rateLimit' : 'unavailable');
    return response.json();
}

export function readGitHubCache() {
    try {
        const data = JSON.parse(sessionStorage.getItem(CACHE_KEY));
        return data && Array.isArray(data.repos) && Number.isFinite(data.updatedAt) ? data : null;
    } catch { return null; }
}

export async function fetchGitHub(signal, force = false) {
    const cached = readGitHubCache();
    if (!force && cached && Date.now() - cached.updatedAt < TTL) return cached;
    const repos = [];
    // Read all public repositories, including accounts with more than 100.
    for (let page = 1; ; page++) {
        const batch = await getJSON(`${API}/users/${GITHUB_USER}/repos?per_page=100&sort=pushed&page=${page}`, signal);
        repos.push(...batch);
        if (batch.length < 100) break;
    }
    const data = { repos, updatedAt: Date.now() };
    try { sessionStorage.setItem(CACHE_KEY, JSON.stringify(data)); } catch { /* Storage is optional. */ }
    return data;
}

export async function fetchCommits(repo, signal) {
    // Names come from GitHub, but encode path segments before requesting them.
    return getJSON(`${API}/repos/${GITHUB_USER}/${encodeURIComponent(repo)}/commits?per_page=5`, signal);
}

export async function fetchContributions(signal, year = 'last') {
    // Public community mirror of GitHub's contribution calendar; no client secret.
    const period = /^\d{4}$/.test(String(year)) ? year : 'last';
    const data = await getJSON(`https://github-contributions-api.jogruber.de/v4/${GITHUB_USER}?y=${period}`, signal);
    if (!Array.isArray(data.contributions)) throw new Error('unavailable');
    return data.contributions.filter(day => /^\d{4}-\d{2}-\d{2}$/.test(day.date) && Number.isFinite(day.count));
}

export async function fetchRepositoryActivity(repo, signal) {
    const key = `portfolio-commits-v1:${repo}`;
    try {
        const cached = JSON.parse(sessionStorage.getItem(key));
        if (cached && Array.isArray(cached.commits) && Date.now() - cached.updatedAt < TTL) return cached.commits;
    } catch { /* Storage is optional. */ }
    const commits = await getJSON(`${API}/repos/${GITHUB_USER}/${encodeURIComponent(repo)}/commits?per_page=30`, signal);
    try { sessionStorage.setItem(key, JSON.stringify({ commits, updatedAt: Date.now() })); } catch { /* Storage is optional. */ }
    return commits;
}

export function relativeTime(date, language, now = Date.now()) {
    const seconds = Math.max(0, Math.floor((now - new Date(date).getTime()) / 1000));
    const formatter = new Intl.RelativeTimeFormat(language, { numeric: 'auto' });
    for (const [unit, size] of [['year', 31536000], ['month', 2592000], ['day', 86400], ['hour', 3600], ['minute', 60]]) {
        if (seconds >= size) return formatter.format(-Math.floor(seconds / size), unit);
    }
    return formatter.format(-seconds, 'second');
}

// A recent push is evidence of activity, not proof of a developer being online.
export const hasFreshPush = (repo, now = Date.now()) => {
    const age = now - new Date(repo.pushed_at).getTime();
    return !repo.archived && !repo.fork && repo.size > 0 && age >= 0 && age < 15 * 60 * 1000;
};
