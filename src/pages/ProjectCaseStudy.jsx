import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { PROJECTS_DATA, getProjectBySlug, groupTechnologies } from '../data/projectsData';
import { isExternalProjectUrl, projectPath } from '../utils/projectUrls';
import { useLocale } from '../hooks/useLocale';
import { trackEvent } from '../utils/analytics';
import ProjectHero from '../components/projects/ProjectHero';
import ProjectMetadata from '../components/projects/ProjectMetadata';
import ProjectSection from '../components/projects/ProjectSection';
import ProjectGallery from '../components/projects/ProjectGallery';
import ProjectActions from '../components/projects/ProjectActions';
import CaseImage from '../components/projects/CaseImage';
import Icon from '../components/common/Icon';
import NotFound from './NotFound';
import '../styles/ProjectCaseStudy.css';

function CaseStudy({ project }) {
    const { t } = useTranslation();
    const { lang, lpath } = useLocale();
    const content = t(`caseStudy.items.${project.slug}`, { returnObjects: true });
    const index = PROJECTS_DATA.findIndex(item => item.slug === project.slug);
    const previous = PROJECTS_DATA[(index - 1 + PROJECTS_DATA.length) % PROJECTS_DATA.length];
    const next = PROJECTS_DATA[(index + 1) % PROJECTS_DATA.length];
    const sections = [
        ['problem', 'problem', content.problem], ['solution', 'solution', content.solution],
        ['features', 'highlights', content.highlights?.length], ['decisions', 'decisions', content.technicalDecisions?.length],
        ['stack', 'stack', project.technologies?.length], ['telegram', 'telegram', project.telegram && content.telegram],
        ['gallery', 'gallery', project.gallery?.length], ['results', 'results', content.results]
    ].filter(([, , present]) => present);

    useEffect(() => {
        trackEvent('view_project', { project_slug: project.slug, project_name: project.name, language: lang });
    }, [project.slug, project.name, lang]);

    return <article className="case-page">
        <nav className="case-topline" aria-label={t('caseStudy.back')}>
            <Link to={lpath('/proyectos')} className="case-back"><ArrowLeft size={18} aria-hidden="true" />{t('caseStudy.back')}</Link>
            <span className="case-author">Jhosep Argomedo</span>
        </nav>
        <div className="case-layout">
            <div className="case-reading">
                <ProjectHero project={project} content={content} />
                <ProjectMetadata metadata={project.metadata} />
                {content.problem && <ProjectSection id="problem" title={t('caseStudy.problem')}><p>{content.problem}</p></ProjectSection>}
                {content.objectives?.length > 0 && <ProjectSection id="objectives" title={t('caseStudy.objectives')}>
                    <ul className="case-objectives">{content.objectives.map(item => <li key={item}>{item}</li>)}</ul>
                </ProjectSection>}
                {content.solution && <ProjectSection id="solution" title={t('caseStudy.solution')}><p>{content.solution}</p></ProjectSection>}
                {content.highlights?.length > 0 && <ProjectSection id="features" title={t('caseStudy.highlights')}>
                    <dl className="case-features">{content.highlights.map(item => <div key={item.title}><dt>{item.title}</dt><dd>{item.text}</dd></div>)}</dl>
                </ProjectSection>}
                {content.technicalDecisions?.length > 0 && <ProjectSection id="decisions" title={t('caseStudy.decisions')}>
                    <div className="case-decisions">{content.technicalDecisions.map(item => <div key={item.title}><h3>{item.title}</h3><p>{item.text}</p></div>)}</div>
                </ProjectSection>}
                {['architecture', 'challenges', 'learnings', 'future'].map(key => content[key] && <ProjectSection key={key} id={key} title={t(`caseStudy.${key}`)}>
                    {Array.isArray(content[key]) ? <ul className="case-objectives">{content[key].map(text => <li key={text}>{text}</li>)}</ul> : <p>{content[key]}</p>}
                </ProjectSection>)}
            </div>
            <aside className="case-visual" aria-label={t('caseStudy.preview')}>
                <div className="case-visual-sticky">
                    <CaseImage key={project.image} src={project.image} small={project.imageWidth > 480 ? project.imageSmall : undefined}
                        large={project.imageLarge} largeWidth={project.imageLargeWidth} largeHeight={project.imageLargeHeight}
                        alt={t('caseStudy.previewAlt', { name: project.name })} width={project.imageWidth} height={project.imageHeight} priority />
                    <p className="case-visual-caption">{content.tagline}</p>
                    <nav className="case-contents" aria-label={t('caseStudy.contents')}>
                        {sections.map(([id, label]) => <a key={id} href={`#${id}`}>{id === 'telegram' ? content.telegram.title : t(`caseStudy.${label}`)}</a>)}
                    </nav>
                </div>
            </aside>
        </div>
        {project.technologies?.length > 0 && <ProjectSection id="stack" title={t('caseStudy.stack')} className="case-stack-section">
            <dl className="case-stack">{groupTechnologies(project.technologies).map(group => (
                <div key={group.key}><dt>{t(`caseStudy.groups.${group.key}`)}</dt><dd>{group.items.map(tech => <span key={tech.name}>{tech.name}</span>)}</dd></div>
            ))}</dl>
        </ProjectSection>}
        {project.telegram && content.telegram && <ProjectSection id="telegram" title={<><Icon icon="simple-icons:telegram" /><span>{content.telegram.title}</span></>}>
            <div className="case-integration-grid">
                <div className="case-integration-copy">
                    <p>{content.telegram.intro}</p>
                    <dl className="case-features">{content.telegram.features.map(item => <div key={item.title}>
                        <dt>{item.title}</dt><dd>{item.text}</dd>
                    </div>)}</dl>
                    <div><h3>{content.telegram.deploymentTitle}</h3><p>{content.telegram.deployment}</p></div>
                    {isExternalProjectUrl(project.telegram.url) && <a className="case-source" href={project.telegram.url} target="_blank" rel="noopener noreferrer">
                        {content.telegram.linkLabel}<ArrowUpRight size={18} aria-hidden="true" />
                    </a>}
                </div>
                <CaseImage src={project.telegram.image} small={project.telegram.imageSmall}
                    width={project.telegram.width} height={project.telegram.height}
                    large={project.telegram.imageOriginal} largeWidth={project.telegram.originalWidth} largeHeight={project.telegram.originalHeight}
                    alt={content.telegram.imageAlt} caption={content.telegram.caption} />
            </div>
        </ProjectSection>}
        <ProjectGallery images={project.gallery}
            variant={project.slug === 'biovision-suite' ? 'atlas' : undefined}
            intro={content.galleryIntro || (project.slug === 'biovision-suite' ? t('caseStudy.biovisionGalleryIntro') : undefined)} />
        {content.results && <ProjectSection id="results" title={t('caseStudy.results')} className="case-results">
            <div><p>{content.results}</p>
                {isExternalProjectUrl(project.github) && <a className="case-source" href={`${project.github.replace(/\/$/, '')}#readme`} target="_blank" rel="noopener noreferrer">{t('caseStudy.source')}<ArrowUpRight size={16} aria-hidden="true" /></a>}
            </div>
            <ProjectActions github={project.github} live={project.live} release={project.release} projectTitle={project.name} projectSlug={project.slug} />
        </ProjectSection>}
        <nav className="case-related" aria-labelledby="related-title">
            <h2 id="related-title">{t('caseStudy.moreProjects')}</h2>
            <div className="case-related-grid">
                {[previous, next].map((item, index) => {
                    const isPrevious = index === 0;
                    return (
                        <Link key={item.slug} to={lpath(projectPath(item.slug))} className={`case-related-card ${isPrevious ? 'case-related-card--previous' : 'case-related-card--next'}`}>
                            <span className="case-related-direction">
                                {isPrevious && <ArrowLeft size={16} aria-hidden="true" />}
                                {t(isPrevious ? 'caseStudy.previous' : 'caseStudy.next')}
                                {!isPrevious && <ArrowRight size={16} aria-hidden="true" />}
                            </span>
                            <img src={item.imageSmall || item.image} alt={t('caseStudy.previewAlt', { name: item.name })} width={item.imageWidth} height={item.imageHeight} loading="lazy" decoding="async" />
                            <span className="case-related-copy">
                                <strong>{item.name}</strong>
                                <span>{t(`projectsPage.items.${item.labelTranslate}.description`, { defaultValue: t(`caseStudy.types.${item.metadata.type}`) })}</span>
                            </span>
                        </Link>
                    );
                })}
            </div>
        </nav>
        <footer className="case-footer"><Link to={lpath('/proyectos')}>{t('caseStudy.catalog')}</Link><Link to={`${lpath('/')}#contact`}>{t('caseStudy.contact')}<ArrowUpRight size={18} aria-hidden="true" /></Link></footer>
    </article>;
}

export default function ProjectCaseStudy() {
    const { slug } = useParams();
    const project = getProjectBySlug(slug);
    return project ? <CaseStudy key={project.slug} project={project} /> : <NotFound />;
}
