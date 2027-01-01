import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Check, ExternalLink, Clock, Maximize2 } from 'lucide-react';
import { useContent } from '../lib/content';
import { useSEO } from '../lib/seo';
import { Reveal, SplitHeading } from '../components/motion';
import ProjectVisual, { StatusBadge } from '../components/ProjectVisual';
import Lightbox from '../components/Lightbox';

const isPlaceholder = (s: string) => s.trim().startsWith('[');

function Block({ title, children, delay = 0 }: { title: string; children: React.ReactNode; delay?: number }) {
  return (
    <Reveal delay={delay}>
      <section className="grid gap-4 border-t hairline py-10 lg:grid-cols-[220px_1fr] lg:gap-12">
        <h2 className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-teal">{title}</h2>
        <div>{children}</div>
      </section>
    </Reveal>
  );
}

function Editable({ text }: { text: string }) {
  return isPlaceholder(text) ? (
    <p className="rounded-xl border border-dashed border-amber-400/40 bg-amber-400/5 p-4 text-sm text-amber-200/90">{text}</p>
  ) : (
    <p className="text-lg leading-relaxed text-mute">{text}</p>
  );
}

const KIND = { deployed: 'Deployed product', prototype: 'Prototype', concept: 'Concept', 'coming-soon': 'Coming soon' } as const;

export default function ProjectDetail() {
  const { slug } = useParams();
  const { content } = useContent();
  const list = content.projects.filter((p) => p.published);
  const idx = list.findIndex((p) => p.slug === slug);
  const p = list[idx];
  const [lb, setLb] = useState<number | null>(null);
  useSEO(p ? `${p.title} — Case Study` : 'Project', p?.description ?? '');
  if (!p) return <Navigate to="/projects" replace />;
  const next = list[(idx + 1) % list.length];
  const shots = p.screenshots;

  return (
    <article className="container-x pb-8 pt-32 sm:pt-40">
      <Link to="/projects" className="group inline-flex min-h-[44px] items-center gap-2 text-sm text-mute transition hover:text-fg">
        <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-1" /> Back to projects
      </Link>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <StatusBadge status={p.status} />
        <span className="text-sm text-mute">{KIND[p.status]}</span>
        {p.categories.map((c) => <span key={c} className="chip">{c}</span>)}
      </div>
      <SplitHeading as="h1" text={p.title} className="h-display mt-5 max-w-5xl" />
      <Reveal delay={0.2}><p className="mt-6 max-w-3xl text-xl text-teal">{p.tagline}</p></Reveal>
      <Reveal delay={0.3}>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          {p.liveUrl ? (
            <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className="btn-primary">Live Demo <ExternalLink size={16} /></a>
          ) : (
            <span className="btn-ghost cursor-default"><Clock size={16} /> Live link pending</span>
          )}
          <p className="text-sm text-mute">{p.statusNote}</p>
        </div>
      </Reveal>

      <Reveal delay={0.1} className="group mt-12">
        {shots.length ? (
          <button onClick={() => setLb(0)} className="relative block w-full overflow-hidden rounded-3xl border hairline text-left" aria-label="Open screenshot viewer">
            <ProjectVisual project={p} src={shots[0].src} alt={shots[0].caption} eager className="!rounded-3xl" />
            <span className="absolute bottom-4 right-4 inline-flex items-center gap-2 rounded-full bg-black/60 px-3 py-1.5 text-xs text-white backdrop-blur"><Maximize2 size={14} /> View</span>
          </button>
        ) : (
          <ProjectVisual project={p} src="" className="!rounded-3xl" />
        )}
      </Reveal>

      <div className="mt-16">
        <Block title="Overview"><p className="text-xl leading-relaxed sm:text-2xl">{p.overview}</p></Block>
        <Block title="Problem"><Editable text={p.problem} /></Block>
        <Block title="Proposed solution"><Editable text={p.solution} /></Block>
        <Block title="Main features">
          <ul className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
            {p.features.map((f) => (
              <li key={f} className="flex items-start gap-3 text-mute"><Check size={18} className="mt-0.5 shrink-0 text-teal" />{f}</li>
            ))}
          </ul>
        </Block>
        <Block title="User experience & workflows">
          <ol className="space-y-4">
            {p.workflows.map((w, i) => (
              <li key={i} className="flex gap-4">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border hairline font-display text-sm text-teal">{i + 1}</span>
                <p className="pt-1 text-mute">{w}</p>
              </li>
            ))}
          </ol>
        </Block>
        <Block title="My contribution"><Editable text={p.contribution} /></Block>
        <Block title="Technology stack"><Editable text={p.stack} /></Block>
        <Block title="Challenges & learning"><Editable text={p.challenges} /></Block>
        <Block title="Screenshots">
          {shots.length ? (
            <div className="grid gap-5 sm:grid-cols-2">
              {shots.map((s, i) => (
                <button key={s.src} onClick={() => setLb(i)} className="group text-left">
                  <div className="overflow-hidden rounded-2xl border hairline">
                    <ProjectVisual project={p} src={s.src} alt={s.caption} className="!rounded-none" />
                  </div>
                  <p className="mt-3 text-sm text-mute">{s.caption}</p>
                </button>
              ))}
            </div>
          ) : (
            <p className="rounded-xl border border-dashed border-amber-400/40 bg-amber-400/5 p-4 text-sm text-amber-200/90">No screenshots yet — upload some in Admin → Projects. (No live site is available to capture.)</p>
          )}
        </Block>
      </div>

      <Reveal>
        <Link to={`/projects/${next.slug}`} className="group glass mt-10 flex items-center justify-between rounded-3xl p-6 transition hover:border-electric/60 sm:p-8">
          <div>
            <p className="eyebrow !text-[10px]">Next project</p>
            <p className="mt-2 font-display text-2xl font-bold sm:text-3xl">{next.title}</p>
          </div>
          <ArrowUpRight className="transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1" />
        </Link>
      </Reveal>
      <Lightbox shots={shots} index={lb} onClose={() => setLb(null)} onIndex={setLb} />
    </article>
  );
}
