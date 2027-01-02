import { useEffect, useRef, useState } from 'react';
import { NavLink, Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Moon, Sun, Volume2, VolumeX, X, ArrowUpRight } from 'lucide-react';
import { useContent } from '../lib/content';
import { useNavItems } from '../lib/nav';
import { isBgmPlaying, toggleBgm } from '../lib/audio';
import { ADMIN_LOGO_TAPS } from '../lib/supabase';
import { BrandMark } from './icons';

export default function Navbar({ theme, toggleTheme }: { theme: string; toggleTheme: () => void }) {
  const { content } = useContent();
  const LINKS = useNavItems();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [bgmOn, setBgmOn] = useState(false);
  const loc = useLocation();
  const nav = useNavigate();
  const taps = useRef<number[]>([]);

  useEffect(() => setOpen(false), [loc.pathname]);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener('scroll', on, { passive: true });
    const sync = setInterval(() => setBgmOn(isBgmPlaying()), 1000);
    return () => {
      window.removeEventListener('scroll', on);
      clearInterval(sync);
    };
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  // Hidden mobile entry: repeated quick taps on the logo. (Not a security boundary; the admin panel enforces server-side auth.)
  const onLogo = () => {
    const now = Date.now();
    taps.current = [...taps.current.filter((t) => now - t < 2500), now];
    if (taps.current.length >= ADMIN_LOGO_TAPS) {
      taps.current = [];
      nav('/admin');
    }
  };

  const onToggleBgm = async () => {
    const next = await toggleBgm();
    setBgmOn(next);
  };

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${scrolled || open ? 'py-2' : 'py-4'}`}>
      <div className="container-x">
        <nav
          aria-label="Primary"
          className={`flex items-center justify-between rounded-full px-3 py-2 pl-4 transition-all duration-500 ${
            scrolled || open ? 'glass shadow-[0_18px_50px_-24px_rgba(0,0,0,0.65)] ring-1 ring-white/5' : 'border border-transparent'
          }`}
        >
          <Link to="/" onClick={onLogo} className="flex items-center gap-2.5" aria-label="Santosh — home">
            <BrandMark />
            <span className="font-display text-lg font-bold tracking-tight">{content.profile.name.toUpperCase()}</span>
          </Link>

          <ul className="hidden items-center gap-1 xl:flex">
            {LINKS.map((l) => (
              <li key={l.to}>
                <NavLink
                  to={l.to}
                  end={l.to === '/'}
                  className={({ isActive }) =>
                    `group relative block rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${isActive ? 'text-fg' : 'text-mute hover:text-fg'}`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <motion.span
                          layoutId="nav-pill"
                          className="absolute inset-0 -z-10 rounded-full bg-fg/10 ring-1 ring-white/10"
                          transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        />
                      )}
                      {l.label}
                      <span className={`absolute bottom-1 left-1/2 h-px -translate-x-1/2 bg-teal transition-all duration-300 ${isActive ? 'w-4' : 'w-0 group-hover:w-4'}`} />
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>

          <div className="flex shrink-0 items-center gap-2">
            <button
              onClick={onToggleBgm}
              aria-label={bgmOn ? 'Mute ambient sound' : 'Play ambient sound'}
              title={bgmOn ? 'Mute ambient BGM' : 'Play ambient BGM'}
              className={`grid h-10 w-10 place-items-center rounded-full transition hover:bg-fg/10 ${bgmOn ? 'text-teal' : 'text-mute hover:text-fg'}`}
            >
              {bgmOn ? <Volume2 size={18} /> : <VolumeX size={18} />}
            </button>
            <button
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              className="grid h-10 w-10 place-items-center rounded-full text-mute transition hover:bg-fg/10 hover:text-fg"
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <Link to="/contact" className="btn-primary group hidden !min-h-[40px] !px-5 sm:inline-flex">
              Let&apos;s Connect <ArrowUpRight size={16} className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
            <button
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? 'Close menu' : 'Open menu'}
              className="relative z-10 grid h-10 w-10 place-items-center rounded-full bg-ink-900/60 hover:bg-fg/10 xl:hidden"
            >
              {open ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </nav>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 -z-10 overflow-y-auto bg-ink-950/95 pt-24 backdrop-blur-xl xl:hidden"
          >
            <ul className="container-x flex flex-col gap-1 pb-10">
              {LINKS.map((l, i) => (
                <motion.li
                  key={l.to}
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 + i * 0.045, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                >
                  <NavLink
                    to={l.to}
                    end={l.to === '/'}
                    className={({ isActive }) =>
                      `flex items-center justify-between border-b hairline py-4 font-display text-3xl font-semibold ${isActive ? 'text-grad' : 'text-fg'}`
                    }
                  >
                    {l.label}
                    <ArrowUpRight size={20} className="text-mute" />
                  </NavLink>
                </motion.li>
              ))}
              <li className="pt-6">
                <Link to="/contact" className="btn-primary w-full">
                  Let&apos;s Connect
                </Link>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
