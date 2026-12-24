import i18n from 'i18next';
import {initReactI18next} from 'react-i18next';
import esTranslation from './locales/es.json';
import enTranslation from './locales/en.json';
import {getLangFromPath} from '../seo/config';

// The URL is the single source of truth for language:
//   /...     -> Spanish (default, no prefix)
//   /en/...  -> English
// This keeps canonical, hreflang and rendered content consistent.
const initialLanguage = typeof window !== 'undefined'
    ? getLangFromPath(window.location.pathname)
    : 'es';

i18n
    .use(initReactI18next)
    .init({
        resources: {
            es: {translation: esTranslation},
            en: {translation: enTranslation},
        },
        lng: initialLanguage,
        fallbackLng: 'es',
        supportedLngs: ['es', 'en'],
        load: 'languageOnly',
        interpolation: {escapeValue: false},
        react: {useSuspense: false},
        initAsync: false,
    });

export const setI18nLanguage = (language) => {
    const next = language === 'en' ? 'en' : 'es';
    return i18n.language === next ? Promise.resolve(i18n) : i18n.changeLanguage(next);
};

export default i18n;
