import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Activity, Flame, GitFork, Github, Layers3, Star, TrendingUp, GitCommitHorizontal } from 'lucide-react';
import { PROJECTS_DATA } from '../../data/projectsData';
import { fetchRepositoryActivity, GITHUB_PROFILE } from '../../utils/github';
import { contributionStats, commitBreakdown, COMMIT_TYPES, recentRepositories } from '../../utils/githubStats';
import { useContributionCalendar } from '../../hooks/useContributionCalendar';
import TechnologyLabel from './TechnologyLabel';
import { technologyColor } from '../../utils/technology';

const TECH_COUNTS = Object.entries(PROJECTS_DATA.reduce((counts, project) => {
    project.technologies.forEach(tech => { counts[tech.name] = (counts[tech.name] || 0) + 1; });
    return counts;
}, {})).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
const RADAR = TECH_COUNTS.slice(0, 6);
const point = (index, radius) => {
    const angle = index * Math.PI / 3 - Math.PI / 2;
    return [170 + Math.cos(angle) * radius, 146 + Math.sin(angle) * radius];
};
const polygon = radius => RADAR.map((_, index) => point(index, radius).join(',')).join(' ');

function ContributionCalendar({ calendar, period, setPeriod, year }) {
    const { t, i18n } = useTranslation();
    const { days, error, retry } = calendar;
    const sorted = days ? [...days].sort((a, b) => a.date.localeCompare(b.date)) : [];
    const offset = sorted.length ? new Date(`${sorted[0].date}T00:00:00Z`).getUTCDay() : 0;
    const total = sorted.reduce((sum, day) => sum + day.count, 0);
    const columns = Math.max(1, Math.ceil((sorted.length + offset) / 7));
    const monthLabels = sorted.map((day, index) => {
        const date = new Date(`${day.date}T00:00:00Z`);
        return date.getUTCDate() === 1 ? { label: date.toLocaleDateString(i18n.resolvedLanguage, { month: 'short', timeZone: 'UTC' }), column: Math.floor((index + offset) / 7) + 1 } : null;
    }).filter(Boolean);
    return <section className="catalog-panel catalog-contributions" aria-labelledby="contributions-title">
        <header className="catalog-panel-heading"><div><h2 id="contributions-title">{t('projectsPage.contributions')}</h2><p>{days ? (period === 'last' ? t('projectsPage.contributionTotal', { count: total }) : t('projectsPage.yearContributions', { count: total, year: period })) : t(`projectsPage.${error ? 'contributionUnavailable' : 'loading'}`)}</p></div>
            <div className="catalog-periods" role="group" aria-label={t('projectsPage.contributionPeriod')}>{['last', String(year), String(year - 1)].map(value => <button key={value} type="button" aria-pressed={period === value} onClick={() => setPeriod(value)}>{value === 'last' ? t('projectsPage.lastYear') : value}</button>)}</div>
        </header>
        {error ? <div className="catalog-chart-error" role="status"><p>{t('projectsPage.contributionUnavailable')}</p><button type="button" onClick={retry}>{t('projectsPage.retry')}</button></div> : days ? <>
            <div className="catalog-heatmap-layout"><div className="catalog-weekdays" aria-hidden="true">{[1, 3, 5].map(day => <span key={day} style={{ gridRow: day + 1 }}>{new Date(Date.UTC(2026, 0, 4 + day)).toLocaleDateString(i18n.resolvedLanguage, { weekday: 'short', timeZone: 'UTC' })}</span>)}</div>
                <div className="catalog-heatmap-scroll" tabIndex="0" role="region" aria-label={t('projectsPage.contributions')}>
                    <div className="catalog-heatmap-months" style={{ '--weeks': columns }}>{monthLabels.map(month => <span key={month.column} style={{ gridColumn: `${month.column} / span ${Math.min(3, columns - month.column + 1)}` }}>{month.label}</span>)}</div>
                    <div className="catalog-heatmap" style={{ '--weeks': columns }}>
                        {sorted.map((day, index) => <span key={day.date} className={`catalog-heatmap-cell level-${Number.isInteger(day.level) && day.level >= 0 && day.level <= 4 ? day.level : day.count > 0 ? 1 : 0}`} style={{ gridColumn: Math.floor((index + offset) / 7) + 1, gridRow: (index + offset) % 7 + 1 }} title={t('projectsPage.contributionDay', { count: day.count, date: new Date(`${day.date}T00:00:00Z`).toLocaleDateString(i18n.resolvedLanguage, { timeZone: 'UTC' }) })} />)}
                    </div>
                </div>
            </div>
            <div className="catalog-heatmap-footer"><a href="https://github.com/grubersjoe/github-contributions-api" target="_blank" rel="noopener noreferrer">{t('projectsPage.contributionSource')}</a><span>{t('projectsPage.less')}{[0, 1, 2, 3, 4].map(level => <i key={level} className={`catalog-heatmap-cell level-${level}`} aria-hidden="true" />)}{t('projectsPage.more')}</span></div>
        </> : <div className="catalog-loading" role="status">{t('projectsPage.loading')}</div>}
    </section>;
}

function CommitDistribution({ repos }) {
    const { t } = useTranslation();
    const [sample, setSample] = useState(null);
    const [attempt, setAttempt] = useState(0);
    const names = recentRepositories(repos).slice(0, 6).map(repo => repo.name).join(',');
    useEffect(() => {
        if (!names) return;
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort('timeout'), 15000);
        Promise.allSettled(names.split(',').map(name => fetchRepositoryActivity(name, controller.signal))).then(results => {
            if (!controller.signal.aborted || controller.signal.reason === 'timeout') {
                const available = results.filter(result => result.status === 'fulfilled');
                setSample({ names, ...commitBreakdown(available.flatMap(result => result.value)), repositories: available.length, failed: results.length - available.length });
            }
        }).finally(() => clearTimeout(timeout));
        return () => { controller.abort(); clearTimeout(timeout); };
    }, [names, attempt]);
    const current = sample?.names === names ? sample : null;
    return <section className="catalog-panel catalog-commit-distribution" aria-labelledby="commit-types-title">
        <header className="catalog-panel-heading"><div><h2 id="commit-types-title">Conventional Commits</h2><p>{current ? t('projectsPage.commitSampleScope', { count: current.total, repositories: current.repositories }) : t('projectsPage.commitSampleHint')}</p></div><GitCommitHorizontal size={18} aria-hidden="true" /></header>
        {current && current.total > 0 ? <ul className="catalog-commit-types">{COMMIT_TYPES.map(type => <li key={type}><div><span><b className={`commit-${type}`}>{t(`projectsPage.commitTypes.${type}.label`)}</b><span>{t(`projectsPage.commitTypes.${type}.description`)}</span></span><strong>{Math.round(current.counts[type] / current.total * 100)}%</strong></div><div className="catalog-breakdown-track"><span className={`commit-fill-${type}`} style={{ width: `${current.counts[type] / current.total * 100}%` }} /></div></li>)}</ul> : <p className="catalog-loading">{current || !names ? t('projectsPage.noCommitSample') : t('projectsPage.loading')}</p>}
        {current && current.total > 0 && <p className="catalog-sample-note">{t('projectsPage.commitSampleHint')}</p>}
        {current?.failed > 0 && <div className="catalog-sample-error"><p>{t('projectsPage.partialSample')}</p><button type="button" onClick={() => setAttempt(value => value + 1)}>{t('projectsPage.retry')}</button></div>}
    </section>;
}

export default function ProjectStatistics({ data, loading }) {
    const { t, i18n } = useTranslation();
    const lastYear = useContributionCalendar();
    const [period, setPeriod] = useState('last');
    const selectedCalendar = useContributionCalendar(period, period !== 'last');
    const [selectedTech, setSelectedTech] = useState(0);
    const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Lima', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
    const year = Number(today.slice(0, 4));
    const stats = lastYear.days ? contributionStats(lastYear.days, today) : null;
    const repos = data?.repos || [];
    const own = repos.filter(repo => !repo.fork);
    const languageCounts = Object.entries(own.filter(repo => !repo.archived && repo.language).reduce((counts, repo) => { counts[repo.language] = (counts[repo.language] || 0) + 1; return counts; }, {})).sort((a, b) => b[1] - a[1]);
    const languageTotal = languageCounts.reduce((sum, [, count]) => sum + count, 0);
    const number = value => value == null ? '—' : value.toLocaleString(i18n.resolvedLanguage);
    const [technology, frequency] = RADAR[selectedTech];
    return <div className="catalog-statistics">
        <dl className="catalog-metrics">
            <div><dt>{t('projectsPage.contributions')}<TrendingUp className="metric-green" size={17} aria-hidden="true" /></dt><dd>{number(stats?.total)}</dd><span>{t('projectsPage.last12Months')}</span></div>
            <div><dt>{t('projectsPage.repositories')}<Github size={17} aria-hidden="true" /></dt><dd>{number(data ? repos.length : null)}</dd><span>{data ? t('projectsPage.ownRepoCount', { count: own.length }) : t('projectsPage.loading')}</span></div>
            <div><dt>{t('projectsPage.streak')}<Flame className="metric-amber" size={17} aria-hidden="true" /></dt><dd>{number(stats?.current)}{stats && <small>{t('projectsPage.daysUnit')}</small>}</dd><span>{stats ? t('projectsPage.longestStreak', { count: stats.longest }) : t('projectsPage.last12Months')}</span></div>
            <div><dt>{t('projectsPage.activeStack')}<Layers3 className="metric-cyan" size={17} aria-hidden="true" /></dt><dd>{TECH_COUNTS.length}<small>tech</small></dd><span>{t('projectsPage.catalogScope', { count: PROJECTS_DATA.length })}</span></div>
        </dl>
        <ContributionCalendar calendar={period === 'last' ? lastYear : selectedCalendar} period={period} setPeriod={setPeriod} year={year} />
        <div className="catalog-stat-columns">
            <section className="catalog-panel catalog-radar-panel" aria-labelledby="radar-title"><header className="catalog-panel-heading"><div><h2 id="radar-title">{t('projectsPage.radar')}</h2><p>{t('projectsPage.radarHint', { count: PROJECTS_DATA.length })}</p></div></header>
                <svg className="catalog-radar" viewBox="0 0 340 292" role="img" aria-labelledby="radar-svg-title radar-svg-desc">
                    <title id="radar-svg-title">{t('projectsPage.radar')}</title><desc id="radar-svg-desc">{RADAR.map(([name, count]) => `${name}: ${count}/${PROJECTS_DATA.length}`).join('; ')}</desc>
                    {[20, 40, 60, 80, 100].map(radius => <polygon key={radius} points={polygon(radius)} className="catalog-radar-grid" />)}
                    {RADAR.map(([name], index) => <line key={name} x1="170" y1="146" x2={point(index, 100)[0]} y2={point(index, 100)[1]} className="catalog-radar-grid" />)}
                    <polygon className="catalog-radar-data" points={RADAR.map(([, count], index) => point(index, count / PROJECTS_DATA.length * 100).join(',')).join(' ')} />
                    {RADAR.map(([name, count], index) => <g key={name}><circle cx={point(index, count / PROJECTS_DATA.length * 100)[0]} cy={point(index, count / PROJECTS_DATA.length * 100)[1]} r={selectedTech === index ? 5 : 3.5} className="catalog-radar-dot" /><text x={point(index, 128)[0]} y={point(index, 128)[1]} textAnchor="middle" dominantBaseline="middle">{name}</text></g>)}
                </svg>
                <ul className="catalog-tech-ranking">{RADAR.map(([name, count], index) => <li key={name}><button type="button" aria-pressed={index === selectedTech} onClick={() => setSelectedTech(index)}><TechnologyLabel name={name} /><span>{count}/{PROJECTS_DATA.length}</span></button></li>)}</ul>
                <div className="catalog-radar-detail" role="status"><TechnologyLabel name={technology} /><span>{t('projectsPage.technologyCount', { count: frequency, total: PROJECTS_DATA.length })}</span></div>
            </section>
            <div className="catalog-stat-right">
                <section className="catalog-panel catalog-languages-panel" aria-labelledby="languages-title"><header className="catalog-panel-heading"><div><h2 id="languages-title">{t('projectsPage.languageTitle')}</h2><p>{t('projectsPage.languageHint')}</p></div></header>
                    {!data ? <p className="catalog-loading">{loading ? t('projectsPage.loading') : '—'}</p> : languageCounts.length ? <>
                        <div className="catalog-language-segments" aria-hidden="true">{languageCounts.map(([name, count]) => <span key={name} style={{ width: `${count / languageTotal * 100}%`, background: technologyColor(name) }} />)}</div>
                        <ul className="catalog-language-list">{languageCounts.map(([name, count]) => <li key={name}><div><TechnologyLabel name={name} /><span>{count}<small>{Math.round(count / languageTotal * 100)}%</small></span></div></li>)}</ul>
                    </> : <p>{t('projectsPage.noLanguages')}</p>}
                </section>
                <CommitDistribution repos={repos} />
            </div>
        </div>
        <dl className="catalog-extra-metrics">
            <div><dt><Activity size={15} aria-hidden="true" />{t('projectsPage.activeDays')}</dt><dd>{number(stats?.activeDays)}<small>{t('projectsPage.last12Months')}</small></dd></div>
            <div><dt><TrendingUp size={15} aria-hidden="true" />{t('projectsPage.bestDay')}</dt><dd>{number(stats?.best)}<small>{t('projectsPage.contributionsShort')}</small></dd></div>
            <div><dt><Star size={15} aria-hidden="true" />{t('projectsPage.stars')}</dt><dd>{number(data ? own.reduce((sum, repo) => sum + repo.stargazers_count, 0) : null)}<small>{t('projectsPage.originalRepos')}</small></dd></div>
            <div><dt><GitFork size={15} aria-hidden="true" />{t('projectsPage.forks')}</dt><dd>{number(data ? own.reduce((sum, repo) => sum + repo.forks_count, 0) : null)}<small>{t('projectsPage.originalRepos')}</small></dd></div>
        </dl>
        <a className="catalog-profile-link" href={GITHUB_PROFILE} target="_blank" rel="noopener noreferrer"><Github size={16} aria-hidden="true" />{t('projectsPage.githubProfile')}</a>
    </div>;
}
