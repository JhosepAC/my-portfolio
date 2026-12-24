import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { m, useReducedMotion } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { ArrowUp, ArrowUpRight, Check, Copy, Download } from 'lucide-react';
import { CONTACT_DATA, NAV_LINKS, SOCIAL_ICONS, SOCIAL_LINKS, getLocalizedCv } from '../../utils/constants';
import { reveal } from '../../utils/motionVariants';
import { useLocale } from '../../hooks/useLocale';
import { trackEvent } from '../../utils/analytics';
import logo from '../../assets/logo/logo-dark.svg';
import './Footer.css';

const email = CONTACT_DATA.find(item => item.id === 'email');
const phone = CONTACT_DATA.find(item => item.id === 'phone');
const profiles = SOCIAL_LINKS.filter(item => item.id !== 'email');

export default function Footer() {
    const { t, i18n } = useTranslation();
    const { lang, lpath } = useLocale();
    const reduceMotion = useReducedMotion();
    const cv = getLocalizedCv(i18n.language);
    const homePath = lpath('/');
    const [copyStatus, setCopyStatus] = useState('');
    const copyTimer = useRef(null);
    useEffect(() => () => clearTimeout(copyTimer.current), []);

    const copyEmail = async () => {
        clearTimeout(copyTimer.current);
        try {
            await navigator.clipboard.writeText(email.value);
            setCopyStatus('copied');
            trackEvent('copy_contact', { method: 'email', source: 'footer' });
        } catch {
            setCopyStatus('copyFailed');
        }
        copyTimer.current = setTimeout(() => setCopyStatus(''), 3000);
    };

    return <footer className="footer">
        <div className="footer-container">
            <div className="footer-main">
                <m.div className="footer-signature" {...reveal(reduceMotion, { distance: 12 })}>
                    <Link to={`${homePath}#home`} className="footer-brand-link">
                        <img src={logo} width="32" height="32" alt="" loading="lazy" />
                        <span>Jhosep Argomedo</span>
                    </Link>
                    <p className="footer-role">{t('footer.role')}</p>
                    <p className="footer-location">{t('footer.location')}</p>
                    <p className="footer-availability">{t('footer.available')}</p>
                </m.div>

                <m.div className="footer-direct" {...reveal(reduceMotion, { distance: 12, delay: 0.055 })}>
                    <h2 className="footer-heading">{t('footer.directContact')}</h2>
                    <div className="footer-email-row">
                        <a className="footer-email" href={email.href} onClick={() => trackEvent('contact_click', { method: 'email', source: 'footer' })}>{email.value}</a>
                        <button type="button" className="footer-copy" onClick={copyEmail}
                            aria-label={t('footer.copyEmail')} title={t('footer.copyEmail')}>
                            {copyStatus === 'copied' ? <Check size={17} aria-hidden="true" /> : <Copy size={17} aria-hidden="true" />}
                        </button>
                    </div>
                    <a className="footer-phone" href={phone.href} onClick={() => trackEvent('contact_click', { method: 'phone', source: 'footer' })}>{phone.value}</a>
                    <p className="footer-copy-status" role="status">{copyStatus ? t('footer.' + copyStatus) : ''}</p>
                </m.div>

                <m.div className="footer-resources" {...reveal(reduceMotion, { distance: 12, delay: 0.11 })}>
                    <h2 className="footer-heading">{t('footer.resume')}</h2>
                    <a className="footer-cv" href={cv.path} download={cv.name}
                        onClick={() => trackEvent('cv_download', { language: lang, source: 'footer' })}>
                        <span>{t('footer.downloadCv')} <span className="footer-cv-format">PDF / {lang === 'es' ? 'ES' : 'EN'}</span></span>
                        <Download size={19} aria-hidden="true" />
                    </a>
                    <div className="footer-text-resources">
                        <a href="/cv.md" target="_blank" rel="noopener noreferrer">CV Markdown <ArrowUpRight size={14} aria-hidden="true" /></a>
                        <a href="/llms.txt" target="_blank" rel="noopener noreferrer">llms.txt <ArrowUpRight size={14} aria-hidden="true" /></a>
                    </div>
                </m.div>
            </div>

            <m.div className="footer-navigation-row" {...reveal(reduceMotion, { distance: 8 })}>
                <nav className="footer-navigation" aria-label={t('footer.navigationLabel')}>
                    {NAV_LINKS.map(link => <Link key={link.id} to={`${homePath}#${link.id}`} onClick={() => trackEvent('nav_click', { section: link.id, source: 'footer' })}>{t(link.key)}</Link>)}
                </nav>
                <button type="button" className="footer-back-top" onClick={() => window.scrollTo({ top: 0, behavior: reduceMotion ? 'instant' : 'smooth' })}>
                    {t('footer.backToTop')} <ArrowUp size={16} aria-hidden="true" />
                </button>
            </m.div>
            <m.div className="footer-bottom" {...reveal(reduceMotion, { distance: 0 })}>
                <p className="footer-copyright">© {new Date().getFullYear()} Jhosep Argomedo</p>
                <nav className="footer-profiles" aria-label={t('footer.profilesLabel')}>
                    {profiles.map(profile => <a key={profile.id} href={profile.url} target="_blank" rel="noopener noreferrer"
                        onClick={() => trackEvent('social_click', { network: profile.id, source: 'footer' })}
                        aria-label={profile.handle ? `${profile.name}: ${profile.handle}` : profile.name}
                        title={profile.handle ? `${profile.name}: ${profile.handle}` : profile.name}>
                        <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true" focusable="false">
                            <path d={SOCIAL_ICONS[profile.id]} />
                        </svg>
                    </a>)}
                </nav>
            </m.div>
            <m.p className="footer-analytics" {...reveal(reduceMotion, { distance: 0 })}>
                {t('footer.analyticsNotice')} (<a href="https://www.microsoft.com/en-us/privacy/privacystatement" target="_blank" rel="noopener noreferrer">Microsoft Clarity</a>) {t('footer.analyticsSuffix')}
            </m.p>
        </div>
    </footer>;
}
