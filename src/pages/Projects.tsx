import { useMemo, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { useContent } from '../lib/content';
import { useSEO } from '../lib/seo';
import { SplitHeading, Reveal } from '../components/motion';
import ProjectCard from '../components/ProjectCard';

const FILTERS = ['All Projects', 'AI / Technology', 'Education', 'Government / Civic Tech', 'Business Solutions', 'Travel / Heritage', 'E-Commerce', 'Social Impact'];

export default function Projects() {
  const { content } = useContent();
  useSEO('Projects', 'Live platforms and concepts by Santosh across civic tech, business solutions, heritage tourism, education and e-commerce.');
  const [filter, setFilter] = useState(FILTERS[0]);
  const all = content.projects.filter((p) => p.published);
  const list = useMemo(() => (filter === FILTERS[0] ? all : all.filter((p) => p.categories.includes(filter))), [all, filter]);
  const count = (f: string) => (f === FILTERS[0] ? all.length : all.filter((p) => p.categories.includes(f)).length);

  return (
    <div className="container-x pb-8 pt-36 sm:pt-44">
      <p className="eyebrow mb-4">Projects</p>
      <SplitHeading as="h1" text="Products, platforms and concepts." className="h-display max-w-5xl" gradientFrom={2} />
      <Reveal delay={0.2}>
        <p className="mt-6 max-w-2xl text-lg text-mute">Each project links to a case study. Deployed products link to their live sites; items marked Coming Soon or Concept are shown without a live link until one is confirmed.</p>
      </Reveal>

      <div role="group" aria-label="Filter projects by category" className="-mx-5 mt-12 flex gap-2 overflow-x-auto px-5 pb-3 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
        <LayoutGroup>
          {FILTERS.map((f) => {
            const active = f === filter;
            return (
              <button key={f} onClick={() => setFilter(f)} aria-pressed={active} className={`relative min-h-[44px] shrink-0 rounded-full px-5 text-sm font-medium transition-colors ${active ? 'text-white' : 'text-mute hover:text-fg'}`} style={{ border: '1px solid rgb(var(--c-line))' }}>
                {active && <motion.span layoutId="filter-pill" className="absolute inset-0 -z-0 rounded-full" style={{ background: 'linear-gradient(110deg,#3b82f6,#7c3aed)' }} transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
                <span className="relative z-10">
                  {f} <span className="ml-1 text-xs opacity-70">{count(f)}</span>
                </span>
              </button>
            );
          })}
        </LayoutGroup>
      </div>

      <p className="sr-only" aria-live="polite">{list.length} projects shown</p>
      <motion.div layout className="mt-8 grid gap-6 md:grid-cols-2">
        <AnimatePresence mode="popLayout">
          {list.map((p, i) => (
            <ProjectCard key={p.id} project={p} index={i} />
          ))}
        </AnimatePresence>
      </motion.div>
      {list.length === 0 && <p className="mt-16 text-center text-mute">No projects in this category yet.</p>}
    </div>
  );
}
