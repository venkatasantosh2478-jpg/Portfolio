import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Background from './components/Background';
import Intro from './components/Intro';
import ScrollProgress from './components/ScrollProgress';
import { EASE, useMotionOk } from './components/motion';
import Home from './pages/Home';
import About from './pages/About';
import Projects from './pages/Projects';
import ProjectDetail from './pages/ProjectDetail';
import Skills from './pages/Skills';
import Experience from './pages/Experience';
import Achievements from './pages/Achievements';
import Resume from './pages/Resume';
import Contact from './pages/Contact';
import NotFound from './pages/NotFound';
import { ADMIN_SHORTCUT } from './lib/supabase';
import { startBgm } from './lib/audio';

const Admin = lazy(() => import('./admin/Admin'));

function matchShortcut(e: KeyboardEvent, combo: string) {
  const parts = combo.split('+').map((s) => s.trim());
  const key = parts[parts.length - 1];
  return e.ctrlKey === parts.includes('ctrl') && e.shiftKey === parts.includes('shift') && e.altKey === parts.includes('alt') && e.metaKey === parts.includes('meta') && e.key.toLowerCase() === key;
}

export default function App({ preview }: { preview: boolean }) {
  const loc = useLocation();
  const nav = useNavigate();
  const ok = useMotionOk();
  const [introDone, setIntroDone] = useState(false);
  const [replayKey, setReplayKey] = useState(0);
  const [theme, setTheme] = useState(() => document.documentElement.getAttribute('data-theme') || 'dark');
  const done = useCallback(() => setIntroDone(true), []);
  const onReplayIntro = useCallback(() => {
    // Calling startBgm() inside the click gesture lets browsers play audio immediately with sound on.
    startBgm(4.6, 0.78, 0.06);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    setReplayKey((k) => k + 1);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem('theme', theme); } catch {}
  }, [theme]);

  // Hidden desktop entry. NOT a security measure — /admin still requires a server-verified owner login.
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (matchShortcut(e, ADMIN_SHORTCUT)) { e.preventDefault(); nav('/admin'); }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [nav]);

  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior }); }, [loc.pathname]);

  const isAdmin = loc.pathname.startsWith('/admin');
  if (isAdmin) {
    return (
      <Suspense fallback={<div className="grid min-h-screen place-items-center text-mute">Loading…</div>}>
        <Admin />
      </Suspense>
    );
  }

  return (
    <>
      <Background />
      <ScrollProgress />
      {!preview && <Intro onDone={done} replayKey={replayKey} />}
      {preview && <span className="fixed left-3 top-20 z-[60] rounded-full bg-amber-400 px-3 py-1 text-xs font-bold text-black">DRAFT PREVIEW</span>}
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-black">Skip to content</a>
      <Navbar theme={theme} toggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))} />
      <AnimatePresence mode="wait" initial={false}>
        <motion.main
          id="main"
          key={loc.pathname}
          initial={ok ? { opacity: 0, y: 16 } : false}
          animate={{ opacity: 1, y: 0 }}
          exit={ok ? { opacity: 0, y: -10 } : undefined}
          transition={{ duration: 0.4, ease: EASE }}
          className="min-h-screen overflow-x-clip"
        >
          <Routes location={loc}>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/projects/:slug" element={<ProjectDetail />} />
            <Route path="/skills" element={<Skills />} />
            <Route path="/experience" element={<Experience />} />
            <Route path="/achievements" element={<Achievements />} />
            <Route path="/resume" element={<Resume />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
          <Footer onReplayIntro={onReplayIntro} />
        </motion.main>
      </AnimatePresence>
    </>
  );
}
