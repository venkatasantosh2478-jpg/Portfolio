import { useState } from 'react';
import type { Project, ProjectStatus } from '../types';

export const STATUS_META: Record<ProjectStatus, { label: string; cls: string; dot: string }> = {
  deployed: { label: 'Deployed', cls: 'text-emerald-300 border-emerald-400/30 bg-emerald-400/10', dot: 'bg-emerald-400' },
  prototype: { label: 'Prototype', cls: 'text-amber-300 border-amber-400/30 bg-amber-400/10', dot: 'bg-amber-400' },
  concept: { label: 'Concept', cls: 'text-violet-300 border-violet-400/30 bg-violet-400/10', dot: 'bg-violet-400' },
  'coming-soon': { label: 'Coming Soon', cls: 'text-sky-300 border-sky-400/30 bg-sky-400/10', dot: 'bg-sky-400' },
};

export function StatusBadge({ status }: { status: ProjectStatus }) {
  const m = STATUS_META[status];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider ${m.cls}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${m.dot} ${status === 'deployed' ? 'animate-pulse' : ''}`} />
      {m.label}
    </span>
  );
}

/** Fixed 16:10 frame. Uses the real screenshot when present; otherwise a clearly labelled, editable placeholder. */
export default function ProjectVisual({ project, src, alt, className = '', zoom = true, eager = false }: { project: Project; src?: string; alt?: string; className?: string; zoom?: boolean; eager?: boolean }) {
  const [failed, setFailed] = useState(false);
  const img = src ?? project.thumb;
  const showImg = img && !failed;
  return (
    <div className={`relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-ink-800 ${className}`}>
      {showImg ? (
        <img src={img} alt={alt ?? `${project.title} — screenshot of the live interface`} loading={eager ? 'eager' : 'lazy'} decoding="async" width={1600} height={1000} onError={() => setFailed(true)} className={`h-full w-full object-cover object-top ${zoom ? 'transition-transform duration-[900ms] ease-out group-hover:scale-[1.05]' : ''}`} />
      ) : (
        <div className="relative grid h-full w-full place-items-center overflow-hidden p-6 text-center" style={{ background: `radial-gradient(circle at 30% 20%, ${project.accent}55, transparent 60%), radial-gradient(circle at 80% 90%, #8b5cf644, transparent 55%), rgb(var(--c-bg2))` }}>
          <div aria-hidden className="grid-bg absolute inset-0 opacity-70" />
          <div aria-hidden className="absolute h-40 w-40 rounded-full blur-3xl" style={{ background: `${project.accent}55` }} />
          <div className="relative">
            <div aria-hidden="true" className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl border border-white/15 font-display text-2xl font-bold" style={{ background: `${project.accent}33` }}>
              {project.shortTitle.charAt(0)}
            </div>
            <p className="font-display text-lg font-semibold">{project.shortTitle}</p>
            <p className="mt-1 text-xs text-mute">
              {project.status === 'deployed' ? 'Live application · Preview behind login' : project.status === 'coming-soon' ? 'Preview coming soon' : 'Concept showcase'}
            </p>
          </div>
        </div>
      )}
      <div aria-hidden className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/10" />
    </div>
  );
}
