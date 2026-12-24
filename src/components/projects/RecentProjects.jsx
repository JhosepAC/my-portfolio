import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowUpRight, ChevronDown, GitCommitHorizontal, GitBranch, Star, GitFork, CircleDot, Activity } from 'lucide-react';
import { fetchRepositoryActivity, hasFreshPush, relativeTime } from '../../utils/github';
import { parseCommit, recentRepositories } from '../../utils/githubStats';
import { isGitHubUrl } from '../../utils/projectUrls';
import TechnologyLabel from './TechnologyLabel';

function CommitList({ repo, now, limit = 5 }) {
    const { t, i18n } = useTranslation();
    const [commits, setCommits] = useState(null);
    const [error, setError] = useState(false);
    const [attempt, setAttempt] = useState(0);
    useEffect(() => {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort('timeout'), 15000);
        fetchRepositoryActivity(repo, controller.signal).then(result => {
            if (!controller.signal.aborted) setCommits(result);
        }).catch(() => {
            if (!controller.signal.aborted || controller.signal.reason === 'timeout') setError(true);
        }).finally(() => clearTimeout(timeout));
        return () => { controller.abort(); clearTimeout(timeout); };
    }, [repo, attempt]);
    if (error) return <div className="catalog-commit-list"><p>{t('projectsPage.unavailable')}</p><button type="button" onClick={() => { setError(false); setAttempt(value => value + 1); }}>{t('projectsPage.retry')}</button></div>;
    if (!commits) return <p className="catalog-commit-list" role="status">{t('projectsPage.loading')}</p>;
    const types = commits.reduce((counts, commit) => { const { group } = parseCommit(commit.commit.message); counts[group] = (counts[group] || 0) + 1; return counts; }, {});
    return <div className="catalog-commit-list">
        {commits.length ? <ul>{commits.slice(0, limit).map(commit => {
            const parsed = parseCommit(commit.commit.message);
            const commitUrl = isGitHubUrl(commit.html_url) ? commit.html_url : null;
            const content = <><span className={`catalog-commit-prefix commit-${parsed.group}`}>{parsed.prefix}</span>{parsed.text}</>;
            return <li key={commit.sha}>
                <code>{commit.sha.slice(0, 7)}</code>
                <div>{commitUrl ? <a href={commitUrl} target="_blank" rel="noopener noreferrer">{content}</a> : <span>{content}</span>}<span className="catalog-commit-author">{commit.commit.author?.name} · {relativeTime(commit.commit.author?.date || commit.commit.committer.date, i18n.resolvedLanguage, now)}</span></div>
                <time dateTime={commit.commit.author?.date || commit.commit.committer.date}>{relativeTime(commit.commit.author?.date || commit.commit.committer.date, i18n.resolvedLanguage, now)}</time>
            </li>;
        })}</ul> : <p>{t('projectsPage.noCommits')}</p>}
        <div className="catalog-commit-summary"><span><GitCommitHorizontal size={14} aria-hidden="true" />{t('projectsPage.sampleCommits', { count: commits.length })}</span><div>{['feat', 'fix', 'refactor'].filter(type => types[type]).map(type => <span key={type} className={`commit-${type}`}>{type} <b>{types[type]}</b></span>)}</div></div>
    </div>;
}

function Repository({ repo, now, lead = false }) {
    const { t, i18n } = useTranslation();
    const [expanded, setExpanded] = useState(lead);
    const fresh = hasFreshPush(repo, now);
    const repoUrl = isGitHubUrl(repo.html_url) ? repo.html_url : null;
    return <article className={`catalog-repo ${lead ? 'catalog-repo-lead' : 'catalog-repo-compact'} ${fresh ? 'is-fresh' : ''}`}>
        <div className="catalog-repo-heading">
            <div className="catalog-repo-identity"><h3>{repoUrl ? <a href={repoUrl} target="_blank" rel="noopener noreferrer">{repo.name}</a> : repo.name}</h3><span className="catalog-branch"><GitBranch size={13} aria-hidden="true" />{repo.default_branch}</span></div>
            <time className={`catalog-push-time ${fresh ? 'is-fresh' : ''}`} dateTime={repo.pushed_at} title={new Date(repo.pushed_at).toLocaleString(i18n.resolvedLanguage)}>{t('projectsPage.pushed', { time: relativeTime(repo.pushed_at, i18n.resolvedLanguage, now) })}</time>
        </div>
        {repo.description && <p className="catalog-repo-description">{repo.description}</p>}
        <div className="catalog-repo-meta">
            {repo.language && <TechnologyLabel name={repo.language} />}
            <span title={t('projectsPage.stars')} className={repo.stargazers_count > 0 ? 'has-stars' : undefined}><Star size={14} aria-hidden="true" />{repo.stargazers_count}</span>
            <span title={t('projectsPage.forks')}><GitFork size={14} aria-hidden="true" />{repo.forks_count}</span>
            <span title={t('projectsPage.openIssues')}><CircleDot size={14} aria-hidden="true" />{repo.open_issues_count}</span>
            <button type="button" className="catalog-commits-toggle" aria-expanded={expanded} aria-controls={`commits-${repo.id}`} onClick={() => setExpanded(value => !value)}><GitCommitHorizontal size={15} aria-hidden="true" />{t(`projectsPage.${expanded ? 'hideCommits' : 'commits'}`)}<ChevronDown size={14} aria-hidden="true" /></button>
        </div>
        <div id={`commits-${repo.id}`} hidden={!expanded}>{expanded && <CommitList repo={repo.name} now={now} limit={lead ? 3 : 5} />}</div>
        {expanded && repoUrl && <a className="catalog-repo-link" href={repoUrl} target="_blank" rel="noopener noreferrer">{t('projectsPage.viewRepository')}<ArrowUpRight size={14} aria-hidden="true" /></a>}
    </article>;
}

export default function RecentProjects({ data, loading, now }) {
    const { t } = useTranslation();
    const [onlyFresh, setOnlyFresh] = useState(false);
    const repos = recentRepositories(data?.repos || []);
    const fresh = repos.filter(repo => hasFreshPush(repo, now));
    const lead = fresh.length ? fresh : repos.slice(0, 2);
    const older = repos.filter(repo => !lead.some(item => item.id === repo.id));
    return <section className="catalog-recent" aria-label={t('projectsPage.recentTitle')}>
        <div className="catalog-activity-filters" role="group" aria-label={t('projectsPage.publicActivity')}><button type="button" aria-pressed={!onlyFresh} onClick={() => setOnlyFresh(false)}>{t('projectsPage.allActivity')}</button><button type="button" aria-pressed={onlyFresh} onClick={() => setOnlyFresh(true)}><span className="catalog-fresh-dot" />{t('projectsPage.onlyFresh')}{fresh.length > 0 && <span className="catalog-live-count">{fresh.length}</span>}</button></div>
        {loading && !data ? <p className="catalog-loading" role="status">{t('projectsPage.loading')}</p> : onlyFresh && !fresh.length ? <div className="catalog-empty"><h2>{t('projectsPage.noActivity')}</h2><p>{t('projectsPage.noActivityHint')}</p><button type="button" onClick={() => setOnlyFresh(false)}>{t('projectsPage.allActivity')}</button></div> : lead.length > 0 && <>
            <div className={`catalog-activity-lead ${fresh.length ? 'has-fresh-pushes' : ''}`}>
                <header className="catalog-panel-heading"><div><h2 id="recent-heading">{t(`projectsPage.${fresh.length ? 'fresh' : 'latestActivity'}`)}</h2><p>{t(`projectsPage.${fresh.length ? 'freshHint' : 'recentHint'}`)}</p></div><span className="catalog-activity-badge"><Activity size={14} aria-hidden="true" />{t(`projectsPage.${fresh.length ? 'recentPushes' : 'publicActivity'}`)}</span></header>
                <div className="catalog-repo-list">{lead.map(repo => <Repository key={repo.id} repo={repo} now={now} lead />)}</div>
            </div>
            {!onlyFresh && older.length > 0 && <section className="catalog-older-activity" aria-labelledby="older-heading"><header className="catalog-panel-heading"><h2 id="older-heading">{t('projectsPage.olderActivity')}</h2><span>{t('projectsPage.byLastPush')}</span></header><div className="catalog-repo-list">{older.map(repo => <Repository key={repo.id} repo={repo} now={now} />)}</div></section>}
        </>}
    </section>;
}
