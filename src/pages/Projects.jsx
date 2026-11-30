import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, LayoutGrid, Activity, ChartNoAxesCombined, Github, RefreshCw, Search, X, ChevronDown } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { usePageMetadata } from '../hooks/usePageMetadata';
import { useGitHub } from '../hooks/useGitHub';
import { PROJECTS_DATA } from '../data/projectsData';
import { GITHUB_PROFILE, relativeTime } from '../utils/github';
import RecentProjects from '../components/projects/RecentProjects';
import ProjectStatistics from '../components/projects/ProjectStatistics';
import ProjectStatus from '../components/projects/ProjectStatus';
import TechnologyLabel from '../components/projects/TechnologyLabel';
import '../styles/ProjectsPage.css';

const VIEWS = [['all', <LayoutGrid key="all" size={18} aria-hidden="true" />], ['recent', <Activity key="recent" size={18} aria-hidden="true" />], ['stats', <ChartNoAxesCombined key="stats" size={18} aria-hidden="true" />]];
const TOPICS = ['all', 'web', 'mobile', 'desktop', 'other'];
const TECHNOLOGIES = [...new Set(PROJECTS_DATA.flatMap(project => project.technologies.map(tech => tech.name)))].sort();
const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export default function Projects() {
    const { t, i18n } = useTranslation();
    const [params, setParams] = useSearchParams();
    const view = VIEWS.some(([key]) => key === params.get('view')) ? params.get('view') : 'all';
    const query = params.get('q') || '';
    const topic = TOPICS.includes(params.get('topic')) ? params.get('topic') : 'all';
    const selectedTech = params.getAll('tech').filter(tech => TECHNOLOGIES.includes(tech));
    const sort = params.get('sort') === 'name' ? 'name' : 'curated';
    const searchRef = useRef(null);
    const github = useGitHub();
    const [now, setNow] = useState(Date.now);
    const language = i18n.resolvedLanguage || 'es';
    const title = t(`projectsPage.views.${view}`);

    usePageMetadata({ title: `${title} | Jhosep Argomedo`, description: t(`projectsPage.subtitles.${view}`), language });
    useEffect(() => {
        const interval = setInterval(() => setNow(Date.now()), 30000);
        return () => clearInterval(interval);
    }, []);
    useEffect(() => {
        const onKey = event => {
            if (event.key === '/' && view === 'all' && !event.ctrlKey && !event.metaKey && !event.altKey && !event.target.closest('input, textarea, select, [contenteditable="true"]')) {
                event.preventDefault(); searchRef.current?.focus();
            }
        };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [view]);

    const updateParam = (key, value) => {
        setParams(previous => {
            const next = new URLSearchParams(previous);
            next.delete(key);
            if (Array.isArray(value)) value.forEach(item => next.append(key, item));
            else if (value) next.set(key, value);
            return next;
        }, { replace: true, preventScrollReset: true });
    };
    const clearFilters = () => setParams(previous => {
        const next = new URLSearchParams(previous);
        ['q', 'topic', 'tech'].forEach(key => next.delete(key));
        return next;
    }, { replace: true, preventScrollReset: true });
    const words = normalize(query).trim().split(/\s+/).filter(Boolean);
    const filtered = PROJECTS_DATA.filter(project => {
        const text = normalize([project.name, t(`projects.items.${project.labelTranslate}.description`), ...project.technologies.map(tech => tech.name)].join(' '));
        return (topic === 'all' || project.category === topic) && words.every(word => text.includes(word)) &&
            selectedTech.every(tech => project.technologies.some(item => item.name === tech));
    }).sort((a, b) => sort === 'name' ? a.name.localeCompare(b.name, language) : 0);
    const hasFilters = query || topic !== 'all' || selectedTech.length > 0;

    return <section className="catalog-page" aria-labelledby="catalog-title">
        <nav className="catalog-topline" aria-label={t('projectsPage.back')}>
            <Link to="/#projects" className="catalog-back"><ArrowLeft size={16} aria-hidden="true" />{t('projectsPage.back')}</Link>
            <span className="catalog-count">{t('projectsPage.count', { count: PROJECTS_DATA.length })}</span>
        </nav>
        <header className="catalog-header">
            <h1 id="catalog-title" data-page-title>{title}</h1>
            <p>{t(`projectsPage.subtitles.${view}`)}</p>
        </header>
        <div className="catalog-layout">
            <aside className="catalog-sidebar">
                <nav className="catalog-nav" aria-label={t('projectsPage.navigation')}>
                    {VIEWS.map(([key, icon]) => <Link key={key}
                        to={{ pathname: '/proyectos', search: (() => { const next = new URLSearchParams(params); next.set('view', key); return `?${next}`; })() }}
                        preventScrollReset aria-current={view === key ? 'page' : undefined}>
                        {icon}<span>{t(`projectsPage.views.${key}`)}</span>
                    </Link>)}
                </nav>
                <div className="catalog-github">
                    <div className="catalog-github-heading"><Github size={18} aria-hidden="true" /><a href={GITHUB_PROFILE} target="_blank" rel="noreferrer">JhosepAC<ArrowUpRight size={14} aria-hidden="true" /></a></div>
                    <p>{t('projectsPage.publicActivity')}</p>
                    <span className="catalog-sync" role="status">{github.loading ? t('projectsPage.loading') : github.data ? t('projectsPage.updated', { time: relativeTime(github.data.updatedAt, language, now) }) : t('projectsPage.source')}</span>
                    <button type="button" className="catalog-refresh" onClick={() => github.refresh()} disabled={github.loading}><RefreshCw size={14} aria-hidden="true" />{t('projectsPage.refresh')}</button>
                </div>
                <p className="catalog-scope">{t('projectsPage.catalogScope', { count: PROJECTS_DATA.length })}<br />{t('projectsPage.technologyScope', { count: TECHNOLOGIES.length })}</p>
            </aside>
            <div className="catalog-content">
                {view !== 'all' && <div className="catalog-mobile-sync"><span role="status">{github.loading ? t('projectsPage.loading') : github.data ? t('projectsPage.updated', { time: relativeTime(github.data.updatedAt, language, now) }) : t('projectsPage.source')}</span><button type="button" onClick={() => github.refresh()} disabled={github.loading} aria-label={t('projectsPage.refresh')}><RefreshCw size={16} aria-hidden="true" /></button></div>}
                {view === 'all' ? <>
                    <div className="catalog-filters">
                        <div className="catalog-search"><Search size={18} aria-hidden="true" />
                            <input ref={searchRef} type="search" value={query} onChange={event => updateParam('q', event.target.value)} aria-label={t('projectsPage.search')} placeholder={t('projectsPage.searchPlaceholder')} />
                            {query ? <button type="button" onClick={() => updateParam('q', '')} aria-label={t('projectsPage.clear')}><X size={16} /></button> : <kbd aria-hidden="true">/</kbd>}
                        </div>
                        <div className="catalog-topics" role="group" aria-label={t('projectsPage.topics')}>
                            {TOPICS.map(key => <button key={key} type="button" aria-pressed={topic === key} onClick={() => updateParam('topic', key === 'all' ? '' : key)}>{t(`projectsPage.categories.${key}`)}</button>)}
                        </div>
                        <details className="catalog-tech-filter">
                            <summary>{t('projectsPage.technologies')}<span>{selectedTech.length ? selectedTech.length : t('projectsPage.allTechnologies')}</span><ChevronDown size={14} aria-hidden="true" /></summary>
                            <p>{t('projectsPage.technologyHint')}</p>
                            <div className="catalog-tech-options" role="group" aria-label={t('projectsPage.technologies')}>
                                {TECHNOLOGIES.map(tech => <button key={tech} type="button" aria-pressed={selectedTech.includes(tech)} onClick={() => updateParam('tech', selectedTech.includes(tech) ? selectedTech.filter(item => item !== tech) : [...selectedTech, tech])}>{tech}</button>)}
                            </div>
                        </details>
                    </div>
                    <div className="catalog-result-bar">
                        <p role="status">{t('projectsPage.results', { count: filtered.length, total: PROJECTS_DATA.length })}</p>
                        {hasFilters && <button type="button" onClick={clearFilters}>{t('projectsPage.clear')}<X size={12} aria-hidden="true" /></button>}
                        <label className="catalog-sort"><span className="catalog-sr-only">{t('projectsPage.sort')}</span><select value={sort} onChange={event => updateParam('sort', event.target.value)}><option value="curated">{t('projectsPage.curated')}</option><option value="name">{t('projectsPage.alphabetical')}</option></select><ChevronDown size={14} aria-hidden="true" /></label>
                    </div>
                    {filtered.length ? <div className="catalog-grid">{filtered.map(project => <article key={project.id} className="catalog-project">
                        <Link to={`/proyectos/${project.slug}`} className="catalog-project-image" aria-label={`${t('projectsPage.viewProject')}: ${project.name}`}>
                            <img src={project.image} srcSet={[project.imageSmaller && `${project.imageSmaller} 360w`, project.imageSmall && `${project.imageSmall} 480w`, `${project.image} ${project.imageWidth}w`].filter(Boolean).join(', ')} sizes="(max-width: 650px) calc(100vw - 40px), (max-width: 1100px) calc((100vw - 80px) / 2), (max-width: 1440px) calc((100vw - 384px) / 2), 528px" width={project.imageWidth} height={project.imageHeight} alt={t('caseStudy.previewAlt', { name: project.name })} loading="lazy" decoding="async" />
                        </Link>
                        <div className="catalog-project-body">
                            <div className="catalog-project-context"><span>{t(`projectsPage.categories.${project.category}`)}</span><ProjectStatus status={project.statusKey} text={t(`caseStudy.status.${project.statusKey}`)} /></div>
                            <h2><Link to={`/proyectos/${project.slug}`}>{project.name}<ArrowUpRight size={18} aria-hidden="true" /></Link></h2>
                            <p>{t(`projects.items.${project.labelTranslate}.description`)}</p>
                            <ul className="catalog-project-tech" aria-label={t('projectsPage.technologies')}>{project.technologies.slice(0, 4).map(tech => <li key={tech.name}><TechnologyLabel name={tech.name} /></li>)}{project.technologies.length > 4 && <li title={project.technologies.slice(4).map(tech => tech.name).join(', ')}>+{project.technologies.length - 4}</li>}</ul>
                        </div>
                    </article>)}</div> : <div className="catalog-empty"><Search size={24} aria-hidden="true" /><h2>{t('projectsPage.empty')}</h2><p>{t('projectsPage.emptyHint')}</p><button type="button" onClick={clearFilters}>{t('projectsPage.clear')}</button></div>}
                </> : <>
                    {github.error && <div className="catalog-notice" role="status"><p>{t(`projectsPage.${github.error}`)} {github.data && t('projectsPage.stale')}</p><button type="button" onClick={() => github.refresh()} disabled={github.loading}>{t('projectsPage.retry')}</button></div>}
                    {view === 'recent' ? <RecentProjects data={github.data} loading={github.loading} now={now} /> : <ProjectStatistics data={github.data} loading={github.loading} />}
                </>}
            </div>
        </div>
    </section>;
}
