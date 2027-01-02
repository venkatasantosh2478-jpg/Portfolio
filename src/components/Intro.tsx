import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Volume2, VolumeX } from 'lucide-react';
import { useContent } from '../lib/content';
import { startBgm, stopBgm } from '../lib/audio';
import { EASE } from './motion';

const KEY = 'intro-seen-v1';
const DURATION_MS = 5600;

/**
 * ~5.6s cinematic opening with the uploaded BGM playing by default during the intro ONLY.
 * Audio fades out cleanly as soon as the intro ends or is skipped.
 * Skipped automatically for returning visitors and prefers-reduced-motion users.
 */
export default function Intro({ onDone, replayKey = 0 }: { onDone: () => void; replayKey?: number }) {
  const { content } = useContent();
  const [show, setShow] = useState(() => {
    try {
      if (localStorage.getItem(KEY)) return false;
    } catch {}
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [soundOn, setSoundOn] = useState(false);
  const [needsGesture, setNeedsGesture] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const finishedRef = useRef(false);

  // Triggered when the user clicks "Replay intro" in the footer.
  useEffect(() => {
    if (replayKey === 0) return;
    finishedRef.current = false;
    setShow(true);
  }, [replayKey]);

  const finish = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    stopBgm(0.9);
    try {
      localStorage.setItem(KEY, '1');
    } catch {}
    setShow(false);
  }, []);

  const toggleSound = async (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (soundOn) {
      stopBgm(0.45);
      setSoundOn(false);
      setNeedsGesture(false);
      return;
    }
    const ok = await startBgm(4.6, 0.78, 0.06);
    setSoundOn(ok);
    setNeedsGesture(!ok);
  };

  useEffect(() => {
    if (!show) onDone();
  }, [show, onDone]);

  useEffect(() => {
    if (!show) return;
    let alive = true;

    // Default listen: start gently from 0:00 and gradually build volume across the intro.
    startBgm(4.6, 0.78, 0.06).then((ok) => {
      if (!alive) return;
      setSoundOn(ok);
      setNeedsGesture(!ok);
    });

    // If the browser blocks autoplay, unlock BGM on the very first interaction anywhere on the intro.
    const unlock = () => {
      if (finishedRef.current) return;
      startBgm(4.2, 0.78, 0.08).then((ok) => {
        if (!alive) return;
        if (ok) {
          setSoundOn(true);
          setNeedsGesture(false);
        }
      });
    };
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('touchstart', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });

    const t = window.setTimeout(finish, DURATION_MS);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') finish();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';

    return () => {
      alive = false;
      clearTimeout(t);
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('touchstart', unlock);
      window.removeEventListener('keydown', unlock);
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      // Always guarantee BGM stops after the intro closes.
      stopBgm(0.8);
    };
  }, [show, replayKey, finish]);

  // Cinematic warp-streak starfield
  useEffect(() => {
    const c = canvas.current;
    if (!show || !c) return;
    const ctx = c.getContext('2d')!;
    let w = (c.width = window.innerWidth);
    let h = (c.height = window.innerHeight);
    const onResize = () => {
      w = c.width = window.innerWidth;
      h = c.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize);

    const count = w < 640 ? 70 : 110;
    const stars = Array.from({ length: count }, () => ({
      x: (Math.random() - 0.5) * w,
      y: (Math.random() - 0.5) * h,
      z: Math.random() * w,
      pz: w,
    }));
    let raf = 0;
    const start = performance.now();

    const loop = (t: number) => {
      const e = (t - start) / 1000;
      const speed = 1.2 + Math.pow(Math.min(e, 4.6), 1.45) * 3.1;
      ctx.fillStyle = 'rgba(6, 9, 20, 0.36)';
      ctx.fillRect(0, 0, w, h);

      for (const s of stars) {
        s.pz = s.z;
        s.z -= speed;
        if (s.z < 1) {
          s.z = w;
          s.pz = w;
          s.x = (Math.random() - 0.5) * w;
          s.y = (Math.random() - 0.5) * h;
        }
        const k = 220 / s.z;
        const pk = 220 / s.pz;
        const x = w / 2 + s.x * k * 2.2;
        const y = h / 2 + s.y * k * 2.2;
        const px = w / 2 + s.x * pk * 2.2;
        const py = h / 2 + s.y * pk * 2.2;
        const alpha = Math.min(1, (1 - s.z / w) * 1.15);
        ctx.strokeStyle = `rgba(165, 205, 255, ${alpha})`;
        ctx.lineWidth = Math.max(0.5, (1 - s.z / w) * 2.2);
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(x, y);
        ctx.stroke();
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
    };
  }, [show]);

  const letters = content.profile.name.toUpperCase().split('');

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="intro"
          className="fixed inset-0 z-[100] grid place-items-center overflow-hidden bg-[#060914] text-white"
          exit={{ opacity: 0, scale: 1.08 }}
          transition={{ duration: 0.75, ease: EASE }}
          role="dialog"
          aria-label="Introduction"
        >
          {/* Starfield streaks */}
          <canvas ref={canvas} className="absolute inset-0 h-full w-full" aria-hidden />

          {/* Nebula depth glows */}
          <div
            aria-hidden
            className="pointer-events-none absolute h-[72vmin] w-[72vmin] rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(59,130,246,0.28) 0%, transparent 66%)' }}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute h-[52vmin] w-[52vmin] translate-x-[10vmin] translate-y-[6vmin] rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.26) 0%, transparent 66%)' }}
          />

          {/* Orbiting cinematic rings */}
          <motion.div
            aria-hidden
            initial={{ opacity: 0, scale: 0.65, rotate: -40 }}
            animate={{ opacity: 0.4, scale: 1, rotate: 140 }}
            transition={{ duration: 5.2, ease: EASE }}
            className="pointer-events-none absolute h-[58vmin] w-[58vmin] rounded-full border border-cyan-300/20 border-t-cyan-300/80"
          />
          <motion.div
            aria-hidden
            initial={{ opacity: 0, scale: 0.85, rotate: 30 }}
            animate={{ opacity: 0.28, scale: 1.08, rotate: -110 }}
            transition={{ duration: 5.5, ease: EASE }}
            className="pointer-events-none absolute h-[44vmin] w-[44vmin] rounded-full border border-violet-300/15 border-b-violet-300/75"
          />
          <motion.div
            aria-hidden
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1.55, opacity: [0, 0.45, 0] }}
            transition={{ duration: 3.1, delay: 0.35, ease: EASE }}
            className="pointer-events-none absolute h-[46vmin] w-[46vmin] rounded-full border border-white/25"
          />

          {/* Centerpiece typography */}
          <div className="relative px-6 text-center">
            <motion.p
              initial={{ opacity: 0, y: -10, letterSpacing: '0.75em' }}
              animate={{ opacity: 1, y: 0, letterSpacing: '0.52em' }}
              transition={{ delay: 0.2, duration: 1.1, ease: EASE }}
              className="mb-5 font-display text-[11px] uppercase text-cyan-300/90 sm:text-xs"
            >
              Portfolio
            </motion.p>

            <h1
              className="relative font-display font-bold leading-none tracking-tight"
              style={{ fontSize: 'clamp(3.1rem, 14vw, 9.2rem)' }}
              aria-label={content.profile.name}
            >
              {letters.map((l, i) => (
                <motion.span
                  key={i}
                  aria-hidden
                  className="inline-block bg-gradient-to-b from-white via-white to-blue-200/80 bg-clip-text text-transparent drop-shadow-[0_0_28px_rgba(96,165,250,0.35)]"
                  initial={{ opacity: 0, y: 42, scale: 0.92 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ delay: 0.7 + i * 0.08, duration: 0.8, ease: EASE }}
                >
                  {l}
                </motion.span>
              ))}
            </h1>

            {/* Light-flare divider */}
            <div className="relative mx-auto mt-6 h-px w-60 overflow-hidden sm:w-72">
              <motion.div
                initial={{ scaleX: 0, opacity: 0 }}
                animate={{ scaleX: 1, opacity: 1 }}
                transition={{ delay: 1.85, duration: 1.1, ease: EASE }}
                className="h-full w-full origin-center bg-gradient-to-r from-transparent via-cyan-300 to-transparent"
              />
            </div>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 2.25, duration: 0.9, ease: EASE }}
              className="mt-6 font-display text-xs tracking-[0.34em] text-slate-200/90 sm:text-sm"
            >
              {content.profile.headline.toUpperCase()}
            </motion.p>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.75 }}
              transition={{ delay: 2.9, duration: 0.9 }}
              className="mx-auto mt-4 max-w-md text-xs italic text-slate-400 sm:text-sm"
            >
              “{content.profile.philosophy}”
            </motion.p>
          </div>

          {/* Controls */}
          <div className="absolute inset-x-5 bottom-8 flex items-center justify-between gap-3 sm:inset-x-10">
            <button
              onClick={toggleSound}
              aria-label={soundOn ? 'Mute intro audio' : 'Enable intro audio'}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 text-xs font-medium backdrop-blur transition sm:text-sm ${
                soundOn
                  ? 'border-cyan-300/50 bg-cyan-400/10 text-cyan-200'
                  : needsGesture
                    ? 'animate-pulse border-white/40 bg-white/10 text-white'
                    : 'border-white/20 bg-white/[0.04] text-white/80 hover:border-white/50 hover:text-white'
              }`}
            >
              {soundOn ? <Volume2 size={16} className="text-cyan-300" /> : <VolumeX size={16} />}
              <span>{soundOn ? 'Sound on' : needsGesture ? 'Tap for sound' : 'Sound off'}</span>
            </button>

            <button
              onClick={finish}
              className="min-h-[44px] rounded-full border border-white/20 bg-white/[0.04] px-5 text-xs font-medium text-white/85 backdrop-blur transition hover:border-white/60 hover:text-white sm:text-sm"
            >
              Skip intro
            </button>
          </div>

          {/* Intro progress bar */}
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-[2px] bg-white/10">
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: DURATION_MS / 1000, ease: 'linear' }}
              className="h-full origin-left bg-gradient-to-r from-electric via-violet to-cyan-300"
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
