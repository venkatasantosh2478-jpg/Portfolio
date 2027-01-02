import { motion, useReducedMotion, type Variants } from 'framer-motion';
import { useEffect, useState, type ReactNode } from 'react';

export const EASE = [0.22, 1, 0.36, 1] as const;

export function useMotionOk() {
  const reduced = useReducedMotion();
  return !reduced;
}

/** Low-power heuristic: skip heavy 3D on weak hardware / data saver. */
export function useLowPower() {
  const [low, setLow] = useState(false);
  useEffect(() => {
    const nav = navigator as any;
    const weak = (nav.hardwareConcurrency && nav.hardwareConcurrency <= 2) || (nav.deviceMemory && nav.deviceMemory <= 2) || nav.connection?.saveData;
    setLow(Boolean(weak));
  }, []);
  return low;
}

export function useMediaQuery(query: string) {
  const [m, setM] = useState(false);
  useEffect(() => {
    const q = window.matchMedia(query);
    const f = () => setM(q.matches);
    f();
    q.addEventListener('change', f);
    return () => q.removeEventListener('change', f);
  }, [query]);
  return m;
}

export function Reveal({ children, delay = 0, y = 28, className = '', as = 'div' }: { children: ReactNode; delay?: number; y?: number; className?: string; as?: 'div' | 'li' | 'section' | 'article' }) {
  const ok = useMotionOk();
  const M = (motion as any)[as];
  if (!ok) return <M className={className}>{children}</M>;
  return (
    <M className={className} initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-8% 0px' }} transition={{ duration: 0.8, delay, ease: EASE }}>
      {children}
    </M>
  );
}

const wordV: Variants = { hidden: { opacity: 0, y: '0.6em', rotateX: -40 }, show: { opacity: 1, y: 0, rotateX: 0 } };

/** Word-by-word heading reveal. Accessible: full text is exposed via aria-label. */
export function SplitHeading({ text, className = '', as: Tag = 'h2', delay = 0, gradientFrom }: { text: string; className?: string; as?: 'h1' | 'h2' | 'h3'; delay?: number; gradientFrom?: number }) {
  const ok = useMotionOk();
  const words = text.split(' ');
  const Comp = (motion as any)[Tag];
  return (
    <Comp
      className={className}
      aria-label={text}
      initial={ok ? 'hidden' : false}
      whileInView="show"
      viewport={{ once: true, margin: '-10% 0px' }}
      transition={{ staggerChildren: 0.06, delayChildren: delay }}
    >
      {words.map((w, i) => (
        <span key={i} aria-hidden className="inline-block overflow-hidden pb-[0.08em] align-bottom" style={{ perspective: 600 }}>
          <motion.span variants={wordV} transition={{ duration: 0.7, ease: EASE }} className={`inline-block ${gradientFrom !== undefined && i >= gradientFrom ? 'text-grad' : ''}`}>
            {w}
            {i < words.length - 1 ? '\u00A0' : ''}
          </motion.span>
        </span>
      ))}
    </Comp>
  );
}

export function SectionTitle({ eyebrow, title, sub, gradientFrom }: { eyebrow: string; title: string; sub?: string; gradientFrom?: number }) {
  return (
    <div className="mb-10 max-w-3xl sm:mb-14">
      <Reveal>
        <p className="eyebrow mb-4 flex items-center gap-3">
          <span className="h-px w-8 bg-teal" /> {eyebrow}
        </p>
      </Reveal>
      <SplitHeading text={title} className="h-section" gradientFrom={gradientFrom} />
      {sub && (
        <Reveal delay={0.15}>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-mute sm:text-lg">{sub}</p>
        </Reveal>
      )}
    </div>
  );
}
