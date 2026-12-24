import { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { LazyMotion, domAnimation, MotionConfig, m } from 'motion/react';
import { useTranslation } from 'react-i18next';
import Navbar from './components/common/nav-bar/Navbar';
import Home from './pages/Home';
import Projects from './pages/Projects';
import ProjectCaseStudy from './pages/ProjectCaseStudy';
import NotFound from './pages/NotFound';
import GlobalParticles from './components/common/particles/GlobalParticles';
import GlobalGrid from './components/common/grid/GlobalGrid';
import { AppReadyContext } from './context/AppReadyContext';
import { ThemeProvider } from './context/ThemeContext';
import './App.css';
import { EASE } from './utils/motionVariants';
import RouteEffects from './components/common/RouteEffects';
import { useRouteSeo } from './hooks/useRouteSeo';
import { appPathFromLocation } from './seo/config';

function PageRoutes() {
    const location = useLocation();
    const appPath = appPathFromLocation(location.pathname);
    return <>
        <RouteEffects />
        <div key={location.pathname} className="route-content">
            <Routes location={{ pathname: appPath, search: location.search, hash: location.hash }}>
                <Route path="/" element={<Home />} />
                <Route path="/proyectos" element={<Projects />} />
                <Route path="/proyectos/:slug" element={<ProjectCaseStudy />} />
                <Route path="*" element={<NotFound />} />
            </Routes>
        </div>
    </>;
}

function App() {
    const { t } = useTranslation();
    useRouteSeo();

    useEffect(() => {
        if ('scrollRestoration' in history) {
            history.scrollRestoration = 'manual';
        }
    }, []);

    return (
        <ThemeProvider>
            <LazyMotion features={domAnimation} strict>
                <MotionConfig reducedMotion="user" transition={{duration: 0.24, ease: EASE}}>
                    <div className="App">
                        <GlobalGrid />
                        <GlobalParticles />
                        <a className="skip-link" href="#main-content">{t('a11y.skipToContent')}</a>
                        <AppReadyContext.Provider value={true}>
                            <Navbar />
                            <m.main
                                id="main-content"
                                tabIndex={-1}
                                className="app-content"
                                initial={false}
                                animate={{opacity: 1}}
                                transition={{duration: 0.24, ease: 'easeOut'}}
                            >
                                <PageRoutes />
                            </m.main>
                        </AppReadyContext.Provider>
                    </div>
                </MotionConfig>
            </LazyMotion>
        </ThemeProvider>
    );
}

export default App;
