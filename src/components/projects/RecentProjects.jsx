import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowUpRight, ChevronDown, GitCommitHorizontal, GitBranch } from 'lucide-react';
import { fetchCommits, hasFreshPush, relativeTime } from '../../utils/github';

function CommitList({ repo, now }) {
    const { t, i18n } = useTranslation();
    const [commits, setCommits] = useState(null);
    const [error, setError] = useState(false);
    const [attempt, setAttempt] = useState(0);
    useEffect(() => {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort('timeout'), 15000);
        fetchCommits(repo, controller.signal).then(setCommits).catch(() => {
            if (!controller.signal.aborted || controller.signal.reason === 'timeout') setError(true);
        }).finally(() => clearTimeout(timeout));
        return () => { controller.abort(); clearTimeout(timeout); };
    }, [repo, attempt]);
    if (error) return <div className="catalog-commit-list"><p>{t('projectsPage.unavailable')}</p><button type="button" onClick={() => { setError(false); setAttempt(value => value + 1); }}>{t('projectsPage.retry')}</button></div>;
    if (!commits) return <p className="catalog-commit-list" role="status">{t('projectsPage.loading')}</p>;
    return <div className="catalog-commit-list">
        <p>{t('projectsPage.commitWindow')}</p>
        {commits.length ? <ul>{commits.map(commit => <li key={commit.sha}>
            <GitCommitHorizontal size={16} aria-hidden="true" /><div><a href={commit.html_url} target="_blank" rel="noreferrer">{commit.commit.message.split('\n')[0]}</a><span>{commit.commit.author?.name} · {relativeTime(commit.commit.author?.date || commit.commit.committer.date, i18n.resolvedLanguage, now)}</span></div><code>{commit.sha.slice(0, 7)}</code>
        </li>)}</ul> : <p>{t('projectsPage.noCommits')}</p>}
    </div>;
}

function Repository({ repo, now }) {
    const { t, i18n } = useTranslation();
    const [expanded, setExpanded] = useState(false);
    const fresh = hasFreshPush(repo, now);
    return <article className="catalog-repo">
        <div className="catalog-repo-heading"><h3><a href={repo.html_url} target="_blank" rel="noreferrer">{repo.name}<ArrowUpRight size={17} aria-hidden="true" /></a></h3>{fresh && <span className="catalog-fresh-dot" title={t('projectsPage.fresh')} />}</div>
        {repo.description && <p className="catalog-repo-description">{repo.description}</p>}
        <div className="catalog-repo-meta">{repo.language && <span>{repo.language}</span>}<span><GitBranch size={13} aria-hidden="true" />{repo.default_branch}</span><time dateTime={repo.pushed_at} title={new Date(repo.pushed_at).toLocaleString(i18n.resolvedLanguage)}>{t('projectsPage.pushed', { time: relativeTime(repo.pushed_at, i18n.resolvedLanguage, now) })}</time></div>
        <button type="button" className="catalog-commits-toggle" aria-expanded={expanded} aria-controls={`commits-${repo.id}`} onClick={() => setExpanded(value => !value)}><GitCommitHorizontal size={16} aria-hidden="true" />{t(`projectsPage.${expanded ? 'hideCommits' : 'commits'}`)}<ChevronDown size={14} aria-hidden="true" /></button>
        <div id={`commits-${repo.id}`} hidden={!expanded}>{expanded && <CommitList repo={repo.name} now={now} />}</div>
    </article>;
}

export default function RecentProjects({ data, loading, now }) {
    const { t } = useTranslation();
    const [onlyFresh, setOnlyFresh] = useState(false);
    const repos = (data?.repos || []).filter(repo => !repo.fork && !repo.archived && repo.size > 0).sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at));
    const fresh = repos.filter(repo => hasFreshPush(repo, now));
    const visible = onlyFresh ? fresh : repos;
    return <section className="catalog-recent" aria-labelledby="recent-heading">
        <header className="catalog-panel-heading"><div><h2 id="recent-heading">{t('projectsPage.recentTitle')}</h2><p>{t('projectsPage.recentHint')}</p></div></header>
        {fresh.length > 0 && <div className="catalog-fresh-banner"><span className="catalog-fresh-dot" /><div><strong>{t('projectsPage.fresh')}</strong><p>{t('projectsPage.freshHint')}</p></div><span>{fresh.length}</span></div>}
        <div className="catalog-activity-filters" role="group" aria-label={t('projectsPage.publicActivity')}><button type="button" aria-pressed={!onlyFresh} onClick={() => setOnlyFresh(false)}>{t('projectsPage.allActivity')}</button><button type="button" aria-pressed={onlyFresh} onClick={() => setOnlyFresh(true)}>{t('projectsPage.onlyFresh')}</button></div>
        {loading && !data ? <p className="catalog-loading" role="status">{t('projectsPage.loading')}</p> : visible.length ? <div className="catalog-repo-list">{visible.map(repo => <Repository key={repo.id} repo={repo} now={now} />)}</div> : data && <div className="catalog-empty"><h3>{t('projectsPage.noActivity')}</h3><p>{t('projectsPage.noActivityHint')}</p>{onlyFresh && <button type="button" onClick={() => setOnlyFresh(false)}>{t('projectsPage.allActivity')}</button>}</div>}
    </section>;
}
