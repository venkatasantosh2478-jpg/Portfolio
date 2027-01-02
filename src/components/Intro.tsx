import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Volume2, VolumeX } from 'lucide-react';
import { useContent } from '../lib/content';
import { playIntroChime, startBgm, stopBgm } from '../lib/audio';
import { EASE } from './motion';

const KEY = 'intro-seen-v1';

/** ~4.8s cinematic opening with optional ambient Web Audio BGM. Skipped for reduced-motion users and returning visitors. */
export default function Intro({ onDone }: { onDone: () => void }) {
  const { content } = useContent();
  const [show, setShow] = useState(() => {
    try {
      if (localStorage.getItem(KEY)) return false;
    } catch {}
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [soundOn, setSoundOn] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);

  const finish = () => {
    stopBgm(1.4);
    try {
      localStorage.setItem(KEY, '1');
    } catch {}
    setShow(false);
  };

  const enableSound = async () => {
    if (soundOn) {
      stopBgm(0.6);
      setSoundOn(false);
      return;
    }
    const ok = await startBgm(0.8, 0.48);
    setSoundOn(ok);
    if (ok) playIntroChime();
  };

  useEffect(() => {
    if (!show) onDone();
  }, [show, onDone]);

  useEffect(() => {
    if (!show) return;
    // Try starting ambient BGM immediately; browsers may block until first click/tap.
    startBgm(1.0, 0.48).then((ok) => {
      setSoundOn(ok);
      if (ok) setTimeout(playIntroChime, 800);
    });
    const t = setTimeout(finish, 4800);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') finish();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      clearTimeout(t);
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [show]);

  // warp-star field
  useEffect(() => {
    const c = canvas.current;
    if (!show || !c) return;
    const ctx = c.getContext('2d')!;
    const w = (c.width = window.innerWidth);
    const h = (c.height = window.innerHeight);
    const stars = Array.from({ length: 160 }, () => ({
      x: (Math.random() - 0.5) * w,
      y: (Math.random() - 0.5) * h,
      z: Math.random() * w,
    }));
    let raf = 0;
    const start = performance.now();
    const loop = (t: number) => {
      const e = (t - start) / 1000;
      const speed = 0.7 + Math.min(e, 3.6) * 2.4;
      ctx.fillStyle = 'rgba(6,9,20,0.34)';
      ctx.fillRect(0, 0, w, h);
      for (const s of stars) {
        s.z -= speed;
        if (s.z < 1) {
          s.z = w;
          s.x = (Math.random() - 0.5) * w;
          s.y = (Math.random() - 0.5) * h;
        }
        const k = 160 / s.z;
        const x = w / 2 + s.x * k * 3;
        const y = h / 2 + s.y * k * 3;
        const r = Math.max(0.35, (1 - s.z / w) * 2.2);
        ctx.fillStyle = `rgba(165,196,255,${Math.min(1, 1 - s.z / w + 0.25)})`;
        ctx.fillRect(x, y, r, r);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [show]);

  const letters = content.profile.name.toUpperCase().split('');
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="intro"
          className="fixed inset-0 z-[100] grid place-items-center overflow-hidden bg-[#060914] text-white"
          exit={{ opacity: 0, scale: 1.07, filter: 'blur(8px)' }}
          transition={{ duration: 0.9, ease: EASE }}
          role="dialog"
          aria-label="Introduction"
        >
          <canvas ref={canvas} className="absolute inset-0 h-full w-full" aria-hidden />
          <div aria-hidden className="absolute h-[62vmin] w-[62vmin] animate-pulse rounded-full bg-electric/20 blur-[120px]" />
          <div aria-hidden className="absolute h-[42vmin] w-[42vmin] rounded-full bg-violet/20 blur-[100px]" />
          <motion.div
            aria-hidden
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1.35, opacity: [0, 0.35, 0] }}
            transition={{ duration: 3.4, delay: 0.4, ease: EASE }}
            className="pointer-events-none absolute h-[52vmin] w-[52vmin] rounded-full border border-cyan-300/30"
          />
          <div className="relative text-center">
            <motion.p
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25, duration: 1 }}
              className="mb-6 font-display text-xs uppercase tracking-[0.55em] text-cyan-300/85"
            >
              Portfolio
            </motion.p>
            <h1 className="font-display font-bold tracking-tight" style={{ fontSize: 'clamp(3rem, 14vw, 9rem)' }} aria-label={content.profile.name}>
              {letters.map((l, i) => (
                <motion.span
                  key={i}
                  aria-hidden
                  className="inline-block"
                  initial={{ opacity: 0, y: 42, filter: 'blur(12px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  transition={{ delay: 0.85 + i * 0.085, duration: 0.9, ease: EASE }}
                >
                  {l}
                </motion.span>
              ))}
            </h1>
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 1.95, duration: 1.1, ease: EASE }}
              className="mx-auto mt-5 h-px w-56 origin-center bg-gradient-to-r from-transparent via-electric to-transparent"
            />
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 2.35, duration: 0.9 }}
              className="mt-6 font-display text-sm tracking-[0.3em] text-slate-300 sm:text-base"
            >
              {content.profile.headline.toUpperCase()}
            </motion.p>
          </div>

          <div className="absolute bottom-8 inset-x-6 flex items-center justify-between sm:inset-x-10">
            <button
              onClick={enableSound}
              aria-label={soundOn ? 'Mute opening sound' : 'Enable opening sound'}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/20 bg-white/[0.04] px-4 text-sm text-white/85 backdrop-blur transition hover:border-cyan-300/60 hover:text-white"
            >
              {soundOn ? <Volume2 size={16} className="text-cyan-300" /> : <VolumeX size={16} />}
              <span className="hidden sm:inline">{soundOn ? 'Sound on' : 'Play BGM'}</span>
            </button>
            <button
              onClick={finish}
              className="min-h-[44px] rounded-full border border-white/20 bg-white/[0.04] px-5 text-sm text-white/85 backdrop-blur transition hover:border-white/60 hover:text-white"
            >
              Skip intro
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
