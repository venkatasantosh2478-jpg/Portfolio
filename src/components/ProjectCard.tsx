import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { ArrowUpRight, ExternalLink, Clock } from 'lucide-react';
import type { Project } from '../types';
import ProjectVisual, { StatusBadge } from './ProjectVisual';
import { useMotionOk } from './motion';

/** Controlled 3D tilt (max ±5°) on fine pointers only. */
export default function ProjectCard({ project, index = 0 }: { project: Project; index?: number }) {
  const ref = useRef<HTMLElement>(null);
  const ok = useMotionOk();
  const mx = useMotionValue(0), my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [5, -5]), { stiffness: 200, damping: 20 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-5, 5]), { stiffness: 200, damping: 20 });
  const onMove = (e: React.PointerEvent) => {
    if (!ok || e.pointerType !== 'mouse' || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
    ref.current.style.setProperty('--lx', `${e.clientX - r.left}px`);
    ref.current.style.setProperty('--ly', `${e.clientY - r.top}px`);
  };
  const reset = () => { mx.set(0); my.set(0); };
  const detail = `/projects/${project.slug}`;

  return (
    <motion.article
      ref={ref}
      layout={ok}
      initial={ok ? { opacity: 0, y: 40, scale: 0.97 } : false}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={ok ? { opacity: 0, scale: 0.96 } : undefined}
      transition={{ duration: 0.6, delay: Math.min(index, 6) * 0.07, ease: [0.22, 1, 0.36, 1] }}
      onPointerMove={onMove}
      onPointerLeave={reset}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 1100 }}
      className="group border-glow glass relative flex flex-col overflow-hidden rounded-3xl p-3 transition-shadow duration-500 hover:shadow-[0_30px_80px_-30px_rgba(59,130,246,0.5)] sm:p-4"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100" style={{ background: 'radial-gradient(400px circle at var(--lx,50%) var(--ly,0%), rgb(99 102 241 / 0.16), transparent 60%)' }} />
      <Link to={detail} aria-label={`${project.title} — open case study`} className="relative block">
        <ProjectVisual project={project} />
        <div className="absolute left-3 top-3">
          <StatusBadge status={project.status} />
        </div>
        <span className="absolute bottom-3 right-3 grid h-11 w-11 translate-y-2 place-items-center rounded-full bg-white text-black opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <ArrowUpRight size={20} className="transition-transform duration-300 group-hover:rotate-12" />
        </span>
      </Link>

      <div className="relative flex flex-1 flex-col px-2 pb-2 pt-5 sm:px-3">
        <div className="mb-3 flex flex-wrap gap-2">
          {project.categories.map((c) => (
            <span key={c} className="chip">{c}</span>
          ))}
        </div>
        <h3 className="font-display text-2xl font-bold leading-tight">{project.title}</h3>
        <p className="mt-2 text-sm font-medium text-teal">{project.tagline}</p>
        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-mute">{project.description}</p>

        <ul className="mt-4 flex flex-wrap gap-1.5">
          {project.features.slice(0, 4).map((f) => (
            <li key={f} className="rounded-md bg-fg/5 px-2 py-1 text-[11px] text-mute">{f}</li>
          ))}
          {project.features.length > 4 && <li className="rounded-md px-2 py-1 text-[11px] text-mute">+{project.features.length - 4} more</li>}
        </ul>

        <div className="mt-auto flex flex-wrap items-center gap-3 pt-6">
          {project.liveUrl ? (
            <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="btn-primary !min-h-[42px] !px-5">
              Live Demo <ExternalLink size={15} />
            </a>
          ) : (
            <span className="btn-ghost !min-h-[42px] cursor-default !px-5 opacity-80" title="The live URL has not been supplied yet">
              <Clock size={15} /> Live link pending
            </span>
          )}
          <Link to={detail} className="btn-ghost group/b !min-h-[42px] !px-5">
            Case Study <ArrowUpRight size={15} className="transition-transform duration-300 group-hover/b:-translate-y-0.5 group-hover/b:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
