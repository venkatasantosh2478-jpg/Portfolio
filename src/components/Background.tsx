import { useEffect, useRef } from 'react';
import { useMotionOk, useLowPower } from './motion';

/** Ambient background: slow light + grid + (optional) light canvas particles. Pure decoration (aria-hidden). */
export default function Background() {
  const ref = useRef<HTMLCanvasElement>(null);
  const spot = useRef<HTMLDivElement>(null);
  const ok = useMotionOk();
  const low = useLowPower();

  // Soft spotlight that follows the cursor (fine pointers only; no React re-renders).
  useEffect(() => {
    if (!ok || !window.matchMedia('(pointer: fine)').matches) return;
    let raf = 0;
    const on = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        spot.current?.style.setProperty('--mx', `${e.clientX}px`);
        spot.current?.style.setProperty('--my', `${e.clientY}px`);
      });
    };
    window.addEventListener('pointermove', on, { passive: true });
    return () => { window.removeEventListener('pointermove', on); cancelAnimationFrame(raf); };
  }, [ok]);

  useEffect(() => {
    const c = ref.current;
    if (!c || !ok || low) return;
    const ctx = c.getContext('2d')!;
    let w = 0, h = 0, raf = 0, running = true;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const count = window.innerWidth < 768 ? 22 : 48;
    const pts = Array.from({ length: count }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 1.4 + 0.4, s: Math.random() * 0.00006 + 0.00002, p: Math.random() * 6 }));
    const resize = () => {
      w = c.clientWidth; h = c.clientHeight;
      c.width = w * dpr; c.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);
    const onVis = () => { running = !document.hidden; if (running) loop(); };
    document.addEventListener('visibilitychange', onVis);
    const loop = (t = 0) => {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);
      for (const p of pts) {
        p.y -= p.s * 16;
        if (p.y < -0.02) p.y = 1.02;
        const a = 0.25 + 0.25 * Math.sin(t * 0.0008 + p.p);
        ctx.fillStyle = `rgba(147,197,253,${a})`;
        ctx.beginPath();
        ctx.arc(p.x * w, p.y * h, p.r, 0, 6.283);
        ctx.fill();
      }
      raf = requestAnimationFrame(loop);
    };
    loop();
    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [ok, low]);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-ink-950">
      <div className="grid-bg absolute inset-0 opacity-60" />
      <div className="absolute -left-[10%] top-[-10%] h-[55vh] w-[55vw] animate-drift rounded-full bg-electric/[0.13] blur-[130px]" />
      <div className="absolute -right-[10%] top-[35%] h-[50vh] w-[45vw] animate-drift rounded-full bg-violet/[0.12] blur-[140px]" style={{ animationDelay: '-8s' }} />
      <div className="absolute bottom-[-15%] left-[25%] h-[40vh] w-[40vw] animate-drift rounded-full bg-teal/[0.07] blur-[140px]" style={{ animationDelay: '-4s' }} />
      <canvas ref={ref} className="absolute inset-0 h-full w-full" />
      <div ref={spot} className="cursor-spot absolute inset-0" />
      <div className="noise absolute inset-0 opacity-[0.035] mix-blend-overlay" />
    </div>
  );
}
