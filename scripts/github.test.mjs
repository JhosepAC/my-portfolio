import assert from 'node:assert/strict';
import { test, afterEach } from 'node:test';
import { fetchGitHub, fetchCommits, fetchContributions, hasFreshPush, relativeTime } from '../src/utils/github.js';
const originalFetch = globalThis.fetch;
const originalStorage = globalThis.sessionStorage;
const store = new Map();
Object.defineProperty(globalThis, 'sessionStorage', { configurable: true, value: { getItem: key => store.get(key) || null, setItem: (key, value) => store.set(key, value) } });
afterEach(() => { globalThis.fetch = originalFetch; store.clear(); });
const json = value => ({ ok: true, json: async () => value });

test('fresh activity requires a push within 15 minutes on an original nonempty repository', () => {
    const now = Date.parse('2026-11-29T12:00:00Z');
    const repo = { pushed_at: '2026-11-29T11:59:00Z', size: 1 };
    assert.equal(hasFreshPush(repo, now), true);
    for (const change of [{ pushed_at: '2026-11-29T11:45:00Z' }, { pushed_at: '2026-11-29T12:01:00Z' }, { archived: true }, { fork: true }, { size: 0 }]) assert.equal(hasFreshPush({ ...repo, ...change }, now), false);
});
test('pagination reads every repository page, then reuses the cache', async () => {
    const calls = [];
    globalThis.fetch = async url => { calls.push(url); return json(url.includes('page=2') ? [{ name: 'last' }] : Array.from({ length: 100 }, (_, i) => ({ name: `repo-${i}` }))); };
    const data = await fetchGitHub(new AbortController().signal);
    assert.equal(data.repos.length, 101);
    assert.equal(calls.length, 2);
    assert.deepEqual(await fetchGitHub(new AbortController().signal), data);
    assert.equal(calls.length, 2);
});
test('forced refresh bypasses cache and rate limits preserve the last good data', async () => {
    globalThis.fetch = async () => json([]);
    await fetchGitHub(new AbortController().signal);
    globalThis.fetch = async () => ({ ok: false, status: 403 });
    await assert.rejects(fetchGitHub(new AbortController().signal, true), /rateLimit/);
    assert.deepEqual((await fetchGitHub(new AbortController().signal)).repos, []);
});
test('commit requests encode repository names and cap the default branch result to five', async () => {
    let url;
    globalThis.fetch = async value => { url = value; return json([]); };
    await fetchCommits('project/name', new AbortController().signal);
    assert.match(url, /project%2Fname\/commits\?per_page=5$/);
});
test('contributions reject malformed payloads and preserve real zeros', async () => {
    globalThis.fetch = async () => json({ contributions: [{ date: '2026-11-29', count: 0 }, { date: 'invalid', count: 3 }, { date: '2026-11-28', count: '4' }] });
    assert.deepEqual(await fetchContributions(new AbortController().signal), [{ date: '2026-11-29', count: 0 }]);
    globalThis.fetch = async () => json({});
    await assert.rejects(fetchContributions(new AbortController().signal), /unavailable/);
});
test('relative times distinguish minutes and days in both locales', () => {
    const now = Date.parse('2026-11-29T12:00:00Z');
    assert.equal(relativeTime('2026-11-29T11:58:00Z', 'es', now), 'hace 2 minutos');
    assert.equal(relativeTime('2026-11-27T12:00:00Z', 'en', now), '2 days ago');
});
process.on('exit', () => Object.defineProperty(globalThis, 'sessionStorage', { configurable: true, value: originalStorage }));
