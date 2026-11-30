import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { PROJECTS_DATA } from '../../data/projectsData';
import { fetchContributions, GITHUB_PROFILE } from '../../utils/github';

const TECH_COUNTS = Object.entries(PROJECTS_DATA.reduce((counts, project) => {
    project.technologies.forEach(tech => { counts[tech.name] = (counts[tech.name] || 0) + 1; });
    return counts;
}, {})).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 6);
const point = (index, radius) => {
    const angle = index * Math.PI / 3 - Math.PI / 2;
    return [160 + Math.cos(angle) * radius, 143 + Math.sin(angle) * radius];
};
const polygon = radius => TECH_COUNTS.map((_, index) => point(index, radius).join(',')).join(' ');
let calendarCache = null;

function Contributions() {
    const { t, i18n } = useTranslation();
    const [days, setDays] = useState(calendarCache);
    const [error, setError] = useState(false);
    const [attempt, setAttempt] = useState(0);
    useEffect(() => {
        if (calendarCache && !attempt) return;
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort('timeout'), 15000);
        fetchContributions(controller.signal).then(result => {
            if (!controller.signal.aborted) { calendarCache = result; setDays(result); }
        }).catch(() => {
            if (!controller.signal.aborted || controller.signal.reason === 'timeout') setError(true);
        }).finally(() => clearTimeout(timeout));
        return () => { controller.abort(); clearTimeout(timeout); };
    }, [attempt]);
    const sorted = days ? [...days].sort((a, b) => a.date.localeCompare(b.date)) : [];
    const offset = sorted.length ? new Date(`${sorted[0].date}T00:00:00Z`).getUTCDay() : 0;
    const total = sorted.reduce((sum, day) => sum + day.count, 0);
    const max = Math.max(1, ...sorted.map(day => day.count));
    const monthLabels = sorted.map((day, index) => {
        const date = new Date(`${day.date}T00:00:00Z`);
        return date.getUTCDate() === 1 ? { label: date.toLocaleDateString(i18n.resolvedLanguage, { month: 'short', timeZone: 'UTC' }), column: Math.floor((index + offset) / 7) + 1 } : null;
    }).filter(Boolean);
    const columns = Math.ceil((sorted.length + offset) / 7);
    return <section className="catalog-panel catalog-contributions" aria-labelledby="contributions-title">
        <header className="catalog-panel-heading"><div><h2 id="contributions-title">{t('projectsPage.contributions')}</h2><p>{days ? t('projectsPage.contributionTotal', { count: total }) : t(`projectsPage.${error ? 'source' : 'loading'}`)}</p></div><a href={`${GITHUB_PROFILE}?tab=overview`} target="_blank" rel="noreferrer">GitHub</a></header>
        {error ? <div className="catalog-chart-error" role="status"><p>{t('projectsPage.contributionUnavailable')}</p><button type="button" onClick={() => { setError(false); setAttempt(value => value + 1); }}>{t('projectsPage.retry')}</button></div> : days ? <>
            <div className="catalog-heatmap-scroll" tabIndex="0" role="region" aria-label={t('projectsPage.contributions')}>
                <div className="catalog-heatmap-months" style={{ '--weeks': columns }}>{monthLabels.map(month => <span key={month.column} style={{ gridColumn: `${month.column} / span 3` }}>{month.label}</span>)}</div>
                <div className="catalog-heatmap" style={{ '--weeks': columns }}>
                    {sorted.map((day, index) => <span key={day.date} className={`catalog-heatmap-cell level-${day.count === 0 ? 0 : Math.max(1, Math.ceil(day.count / max * 4))}`} style={{ gridColumn: Math.floor((index + offset) / 7) + 1, gridRow: (index + offset) % 7 + 1 }} title={t('projectsPage.contributionDay', { count: day.count, date: new Date(`${day.date}T00:00:00Z`).toLocaleDateString(i18n.resolvedLanguage, { timeZone: 'UTC' }) })} />)}
                </div>
            </div>
            <div className="catalog-heatmap-footer"><a href="https://github.com/grubersjoe/github-contributions-api" target="_blank" rel="noreferrer">{t('projectsPage.contributionSource')}</a><span>{t('projectsPage.less')}{[0, 1, 2, 3, 4].map(level => <i key={level} className={`catalog-heatmap-cell level-${level}`} aria-hidden="true" />)}{t('projectsPage.more')}</span></div>
        </> : !error && <div className="catalog-loading" role="status">{t('projectsPage.loading')}</div>}
    </section>;
}

export default function ProjectStatistics({ data, loading }) {
    const { t } = useTranslation();
    const repos = data?.repos || [];
    const own = repos.filter(repo => !repo.fork);
    const languageCounts = Object.entries(own.filter(repo => !repo.archived && repo.language).reduce((counts, repo) => {
        counts[repo.language] = (counts[repo.language] || 0) + 1;
        return counts;
    }, {})).sort((a, b) => b[1] - a[1]);
    const languageTotal = languageCounts.reduce((sum, [, count]) => sum + count, 0);
    const metrics = [
        ['repositories', repos.length], ['originalRepos', own.length],
        ['stars', own.reduce((sum, repo) => sum + repo.stargazers_count, 0)],
        ['forks', own.reduce((sum, repo) => sum + repo.forks_count, 0)],
    ];
    return <div className="catalog-statistics">
        <dl className="catalog-metrics">{metrics.map(([key, value]) => <div key={key}><dt>{t(`projectsPage.${key}`)}</dt><dd>{data ? value : '—'}</dd></div>)}</dl>
        <Contributions />
        <div className="catalog-stat-columns">
            <section className="catalog-panel catalog-radar-panel" aria-labelledby="radar-title"><header className="catalog-panel-heading"><div><h2 id="radar-title">{t('projectsPage.radar')}</h2><p>{t('projectsPage.radarHint', { count: PROJECTS_DATA.length })}</p></div></header>
                <svg className="catalog-radar" viewBox="0 0 320 286" role="img" aria-labelledby="radar-svg-title radar-svg-desc">
                    <title id="radar-svg-title">{t('projectsPage.radar')}</title><desc id="radar-svg-desc">{TECH_COUNTS.map(([name, count]) => `${name}: ${count}/${PROJECTS_DATA.length}`).join('; ')}</desc>
                    {[25, 50, 75, 100].map(radius => <polygon key={radius} points={polygon(radius)} className="catalog-radar-grid" />)}
                    {TECH_COUNTS.map(([name], index) => <line key={name} x1="160" y1="143" x2={point(index, 100)[0]} y2={point(index, 100)[1]} className="catalog-radar-grid" />)}
                    <polygon className="catalog-radar-data" points={TECH_COUNTS.map(([, count], index) => point(index, count / PROJECTS_DATA.length * 100).join(',')).join(' ')} />
                    {TECH_COUNTS.map(([name, count], index) => <g key={name}><circle cx={point(index, count / PROJECTS_DATA.length * 100)[0]} cy={point(index, count / PROJECTS_DATA.length * 100)[1]} r="3" className="catalog-radar-dot" /><text x={point(index, 125)[0]} y={point(index, 125)[1]} textAnchor="middle" dominantBaseline="middle">{name}</text></g>)}
                </svg>
                <ul className="catalog-tech-ranking">{TECH_COUNTS.map(([name, count]) => <li key={name}><span>{name}</span><span>{t('projectsPage.technologyCount', { count, total: PROJECTS_DATA.length })}</span></li>)}</ul>
            </section>
            <section className="catalog-panel" aria-labelledby="languages-title"><header className="catalog-panel-heading"><div><h2 id="languages-title">{t('projectsPage.languageTitle')}</h2><p>{t('projectsPage.languageHint')}</p></div></header>
                {!data ? <p className="catalog-loading">{loading ? t('projectsPage.loading') : '—'}</p> : languageCounts.length ? <ul className="catalog-language-list">{languageCounts.map(([name, count]) => <li key={name}><div><span>{name}</span><span>{count}<small>{Math.round(count / languageTotal * 100)}%</small></span></div><div className="catalog-language-track"><div style={{ width: `${count / languageTotal * 100}%` }} /></div></li>)}</ul> : <p>{t('projectsPage.noLanguages')}</p>}
            </section>
        </div>
    </div>;
}
