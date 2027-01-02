import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { ArrowUpRight, Clock, ExternalLink } from 'lucide-react';
import type { Project } from '../types';
import ProjectVisual, { StatusBadge } from './ProjectVisual';
import { EASE, useMediaQuery, useMotionOk } from './motion';

/* ---------- Browser-window mockup around a screenshot ---------- */
export function BrowserFrame({ project, src, eager }: { project: Project; src?: string; eager?: boolean }) {
  const host = project.liveUrl ? project.liveUrl.replace(/^https?:\/\//, '').replace(/\/$/, '') : `${project.slug} · link pending`;
  return (
    <div className="overflow-hidden rounded-2xl border hairline bg-ink-900 shadow-[0_40px_120px_-45px_rgba(59,130,246,0.55)]">
      <div className="flex items-center gap-1.5 border-b hairline bg-ink-800/90 px-3 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        <span className="ml-3 min-w-0 flex-1 truncate rounded-md bg-fg/5 px-3 py-1 text-center text-[11px] text-mute">{host}</span>
      </div>
      <ProjectVisual project={project} src={src} eager={eager} className="!rounded-none" />
    </div>
  );
}

function Actions({ p }: { p: Project }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {p.liveUrl ? (
        <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className="btn-primary !min-h-[44px] !px-5">
          Live Demo <ExternalLink size={15} />
        </a>
      ) : (
        <span className="btn-ghost !min-h-[44px] cursor-default !px-5 opacity-80" title="The live URL has not been supplied yet">
          <Clock size={15} /> Live link pending
        </span>
      )}
      <Link to={`/projects/${p.slug}`} className="btn-ghost group/b !min-h-[44px] !px-5">
        Case Study <ArrowUpRight size={15} className="transition-transform duration-300 group-hover/b:-translate-y-0.5 group-hover/b:translate-x-0.5" />
      </Link>
    </div>
  );
}

/* ---------- Projects page: alternating cinematic rows with scroll parallax ---------- */
export function ShowcaseRow({ project: p, index }: { project: Project; index: number }) {
  const ref = useRef<HTMLElement>(null);
  const ok = useMotionOk();
  const desktop = useMediaQuery('(min-width: 1024px)');
  const fx = ok && desktop;
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [70, -70]);
  const flip = index % 2 === 1;
  const rotate = useTransform(scrollYProgress, [0, 0.5, 1], [flip ? -4 : 4, 0, flip ? 2 : -2]);
  const phoneY = useTransform(scrollYProgress, [0, 1], [140, -90]);
  const numY = useTransform(scrollYProgress, [0, 1], [40, -40]);
  const mobileShot = p.screenshots.find((s) => s.src.includes('mobile'));

  return (
    <motion.article
      ref={ref}
      layout={ok}
      initial={ok ? { opacity: 0 } : false}
      animate={{ opacity: 1 }}
      exit={ok ? { opacity: 0, scale: 0.97 } : undefined}
      transition={{ duration: 0.5, ease: EASE }}
      className="relative grid grid-cols-1 items-center gap-8 py-12 sm:gap-10 lg:grid-cols-12 lg:gap-14 lg:py-24"
    >
      <motion.div style={fx ? { y, rotate } : undefined} className={`group relative min-w-0 lg:col-span-7 ${flip ? 'lg:order-2' : ''}`}>
        <div aria-hidden className="absolute -inset-4 -z-10 rounded-[2.5rem] opacity-70 blur-3xl sm:-inset-8" style={{ background: `radial-gradient(60% 60% at 50% 50%, ${p.accent}66, transparent 70%)` }} />
        <Link to={`/projects/${p.slug}`} aria-label={`${p.title} — open case study`} className="block">
          <motion.div
            initial={ok ? { clipPath: 'inset(10% 10% 10% 10% round 28px)', opacity: 0, scale: 1.04 } : false}
            whileInView={{ clipPath: 'inset(0% 0% 0% 0% round 16px)', opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: '-12% 0px' }}
            transition={{ duration: 1.1, ease: EASE }}
            className="transition-transform duration-500 ease-out group-hover:-translate-y-1.5"
          >
            <BrowserFrame project={p} />
          </motion.div>
        </Link>
        {mobileShot && (
          <motion.div style={fx ? { y: phoneY } : undefined} className={`absolute -bottom-8 hidden w-[22%] sm:block ${flip ? '-left-4 lg:-left-8' : '-right-4 lg:-right-8'}`}>
            <div className="overflow-hidden rounded-[1.3rem] border-[5px] border-ink-800 bg-ink-900 shadow-2xl ring-1 ring-white/10">
              <img src={mobileShot.src} alt={`${p.title} — mobile layout`} loading="lazy" className="aspect-[390/844] w-full object-cover object-top" />
            </div>
          </motion.div>
        )}
      </motion.div>

      <div className={`relative min-w-0 lg:col-span-5 ${flip ? 'lg:order-1' : ''}`}>
        <motion.span
          aria-hidden
          style={fx ? { y: numY, WebkitTextStroke: '1px rgb(var(--c-fg) / 0.14)' } : { WebkitTextStroke: '1px rgb(var(--c-fg) / 0.14)' }}
          className="pointer-events-none absolute -top-12 right-0 select-none font-display text-[6rem] font-bold leading-none text-transparent sm:-top-16 sm:text-[8rem] lg:left-0 lg:right-auto"
        >
          {String(index + 1).padStart(2, '0')}
        </motion.span>
        <motion.div
          initial={ok ? { opacity: 0, y: 30 } : false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-12% 0px' }}
          transition={{ duration: 0.8, ease: EASE, delay: 0.15 }}
          className="relative"
        >
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <StatusBadge status={p.status} />
            {p.categories.slice(0, 2).map((c) => (
              <span key={c} className="chip">{c}</span>
            ))}
          </div>
          <h2 className="font-display text-3xl font-bold leading-[1.05] tracking-tight sm:text-4xl">{p.title}</h2>
          <p className="mt-3 text-base font-medium text-teal">{p.tagline}</p>
          <p className="mt-4 leading-relaxed text-mute">{p.description}</p>
          <ul className="mt-5 flex flex-wrap gap-1.5">
            {p.features.slice(0, 5).map((f) => (
              <li key={f} className="rounded-md bg-fg/5 px-2.5 py-1 text-xs text-mute">{f}</li>
            ))}
            {p.features.length > 5 && <li className="px-2 py-1 text-xs text-mute">+{p.features.length - 5} more</li>}
          </ul>
          <div className="mt-7">
            <Actions p={p} />
          </div>
        </motion.div>
      </div>
    </motion.article>
  );
}

/* ---------- Home page: sticky stacking cards that scale back as the next one arrives ---------- */
function StackCard({ p, i, n, progress, ok }: { p: Project; i: number; n: number; progress: MotionValue<number>; ok: boolean }) {
  const target = 1 - (n - 1 - i) * 0.05;
  const scale = useTransform(progress, [i / n, 1], [1, target]);
  const dim = useTransform(progress, [i / n, 1], [0, (n - 1 - i) * 0.18]);
  return (
    <div className="sticky flex min-h-[78vh] items-start justify-center sm:min-h-[82vh]" style={{ top: `calc(5.5rem + ${i * 18}px)` }}>
      <motion.div style={ok ? { scale, transformOrigin: 'top center' } : undefined} className="glass relative w-full overflow-hidden rounded-[1.75rem] p-3 sm:rounded-[2rem] sm:p-4">
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-60" style={{ background: `radial-gradient(70% 80% at 0% 0%, ${p.accent}33, transparent 60%)` }} />
        <div className="relative grid grid-cols-1 items-center gap-5 md:grid-cols-[1.3fr_1fr] md:gap-8">
          <Link to={`/projects/${p.slug}`} className="group block min-w-0" aria-label={`${p.title} — open case study`}>
            <BrowserFrame project={p} />
          </Link>
          <div className="min-w-0 px-2 pb-3 md:px-2 md:pb-0 md:pr-6">
            <div className="mb-3 flex items-center gap-3">
              <span className="font-display text-sm font-semibold tabular-nums text-teal">{String(i + 1).padStart(2, '0')}</span>
              <StatusBadge status={p.status} />
            </div>
            <h3 className="font-display text-2xl font-bold leading-tight sm:text-3xl">{p.title}</h3>
            <p className="mt-2 text-sm font-medium text-teal sm:text-base">{p.tagline}</p>
            <p className="mt-3 hidden text-sm leading-relaxed text-mute md:block">{p.description}</p>
            <div className="mt-5">
              <Actions p={p} />
            </div>
          </div>
        </div>
        {ok && <motion.div aria-hidden style={{ opacity: dim }} className="pointer-events-none absolute inset-0 bg-ink-950" />}
      </motion.div>
    </div>
  );
}

export function StackedProjects({ projects }: { projects: Project[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const ok = useMotionOk();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  return (
    <div ref={ref} className="relative">
      {projects.map((p, i) => (
        <StackCard key={p.id} p={p} i={i} n={projects.length} progress={scrollYProgress} ok={ok} />
      ))}
    </div>
  );
}

/* ---------- Infinite marquee ---------- */
export function Marquee({ items }: { items: string[] }) {
  const row = [...items, ...items];
  return (
    <div className="relative overflow-hidden border-y hairline py-5 [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]" aria-hidden>
      <div className="flex w-max animate-marquee">
        {row.map((t, i) => (
          <span key={i} className="flex items-center gap-8 pr-8 font-display text-lg font-semibold text-mute sm:text-2xl">
            {t}
            <span className="text-teal">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}
