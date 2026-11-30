export const COMMIT_TYPES = ['feat', 'refactor', 'fix', 'test', 'other'];

export function parseCommit(message) {
    const firstLine = message.split('\n')[0];
    const match = firstLine.match(/^(\w+)(\([^\n)]+\))?(!)?:\s*/);
    const type = match?.[1]?.toLowerCase();
    const group = type === 'perf' ? 'refactor' : ['ci', 'build'].includes(type) ? 'test' : COMMIT_TYPES.includes(type) ? type : 'other';
    return { group, prefix: match?.[0] || '', text: match ? firstLine.slice(match[0].length) : firstLine };
}

export function commitBreakdown(commits) {
    const unique = [...new Map(commits.map(commit => [commit.sha, commit])).values()];
    const counts = Object.fromEntries(COMMIT_TYPES.map(type => [type, 0]));
    unique.forEach(commit => { counts[parseCommit(commit.commit.message).group]++; });
    return { total: unique.length, counts };
}

const dayNumber = date => Math.floor(Date.parse(`${date}T00:00:00Z`) / 86400000);

export function contributionStats(days, today) {
    const sorted = [...days].filter(day => day.date <= today).sort((a, b) => a.date.localeCompare(b.date));
    let total = 0, activeDays = 0, longest = 0, run = 0, previous = null, best = 0;
    for (const day of sorted) {
        const number = dayNumber(day.date);
        total += day.count;
        best = Math.max(best, day.count);
        if (day.count > 0) {
            activeDays++;
            run = previous === number - 1 ? run + 1 : 1;
            longest = Math.max(longest, run);
        } else run = 0;
        previous = number;
    }
    const byDate = new Map(sorted.map(day => [dayNumber(day.date), day.count]));
    let end = dayNumber(today);
    if (!byDate.get(end)) end--;
    let current = 0;
    while (byDate.get(end) > 0) { current++; end--; }
    return { total, activeDays, longest, current, best };
}

export const recentRepositories = repos => repos.filter(repo => !repo.fork && !repo.archived && repo.size > 0)
    .sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at));
