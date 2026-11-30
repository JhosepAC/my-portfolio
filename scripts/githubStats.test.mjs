import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseCommit, commitBreakdown, contributionStats, recentRepositories } from '../src/utils/githubStats.js';

test('conventional commits retain scope and group performance, CI and maintenance accurately', () => {
    assert.deepEqual(parseCommit('feat(auth)!: add passkeys\n\nDetails'), { group: 'feat', prefix: 'feat(auth)!: ', text: 'add passkeys' });
    assert.equal(parseCommit('perf: reduce bundle size').group, 'refactor');
    assert.equal(parseCommit('ci: run checks').group, 'test');
    assert.equal(parseCommit('docs: document setup').group, 'other');
    assert.equal(parseCommit('Merge pull request #3').text, 'Merge pull request #3');
});
test('commit distribution deduplicates shared commits and totals reconcile with the sample', () => {
    const commits = ['feat: add', 'fix: patch', 'perf: optimize', 'ci: deploy', 'Update README'].map((message, index) => ({ sha: String(index), commit: { message } }));
    const result = commitBreakdown([...commits, commits[0]]);
    assert.equal(result.total, 5);
    assert.equal(Object.values(result.counts).reduce((sum, count) => sum + count, 0), result.total);
    assert.deepEqual(result.counts, { feat: 1, refactor: 1, fix: 1, test: 1, other: 1 });
});
test('contribution streak counts yesterday when today is empty and separates gaps', () => {
    const days = [
        { date: '2026-11-23', count: 2 }, { date: '2026-11-24', count: 3 },
        { date: '2026-11-25', count: 1 }, { date: '2026-11-26', count: 0 },
        { date: '2026-11-27', count: 4 }, { date: '2026-11-28', count: 5 },
        { date: '2026-11-29', count: 0 },
    ];
    assert.deepEqual(contributionStats(days, '2026-11-29'), { total: 15, activeDays: 5, longest: 3, current: 2, best: 5 });
    assert.equal(contributionStats(days, '2026-11-30').current, 0);
    assert.deepEqual(contributionStats([], '2026-11-29'), { total: 0, activeDays: 0, longest: 0, current: 0, best: 0 });
});
test('missing days break streaks and future entries are excluded', () => {
    assert.deepEqual(contributionStats([{ date: '2026-11-26', count: 1 }, { date: '2026-11-28', count: 1 }, { date: '2026-11-30', count: 8 }], '2026-11-29'), { total: 2, activeDays: 2, longest: 1, current: 1, best: 1 });
});
test('recent repository selection excludes forks, empty and archived repositories without mutating input', () => {
    const repos = [
        { name: 'old', size: 1, pushed_at: '2026-11-20' }, { name: 'new', size: 1, pushed_at: '2026-11-29' },
        { name: 'fork', size: 1, fork: true }, { name: 'archive', size: 1, archived: true }, { name: 'empty', size: 0 },
    ];
    assert.deepEqual(recentRepositories(repos).map(repo => repo.name), ['new', 'old']);
    assert.equal(repos[0].name, 'old');
});
