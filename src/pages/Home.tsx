import { lazy, Suspense, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowDown, ArrowUpRight, Download, Sparkles } from 'lucide-react';
import { useContent } from '../lib/content';
import { useSEO } from '../lib/seo';
import { EASE, Reveal, SectionTitle, SplitHeading, useLowPower, useMotionOk } from '../components/motion';
import { Marquee, StackedProjects } from '../components/ProjectShowcase';

const Hero3D = lazy(() => import('../components/Hero3D'));

function useIsMobile() {
  const [m, setM] = useState(false);
  useEffect(() => {
    const q = window.matchMedia('(max-width: 767px)');
    const f = () => setM(q.matches);
    f();
    q.addEventListener('change', f);
    return () => q.removeEventListener('change', f);
  }, []);
  return m;
}

const MARQUEE = ['Civic Tech', 'AI Experiences', 'Education', 'Heritage Tourism', 'Business Solutions', 'Social Impact', 'Product Building'];

export default function Home() {
  const { content } = useContent();
  const { profile, projects, about } = content;
  useSEO('', `${profile.name} — ${profile.headline}. ${profile.heroDescription.slice(0, 120)}…`);
  const ok = useMotionOk();
  const low = useLowPower();
  const mobile = useIsMobile();
  const [mx, setMx] = useState({ x: 0, y: 0 });
  // Feature projects that have real screenshots first, so the homepage leads with visuals.
  const featured = [...projects.filter((p) => p.published)].sort((a, b) => Number(!!b.thumb) - Number(!!a.thumb)).slice(0, 3);
  const deployed = projects.filter((p) => p.published && p.status === 'deployed').length;

  return (
    <>
      <section className="relative flex min-h-[100svh] items-center pb-16 pt-28 sm:pt-32" onPointerMove={(e) => ok && !mobile && setMx({ x: e.clientX / innerWidth - 0.5, y: e.clientY / innerHeight - 0.5 })}>
        <div className="container-x grid items-center gap-12 lg:grid-cols-[1.2fr_0.95fr] lg:gap-12 xl:gap-16">
          <div className="relative z-10 lg:pr-4">
            <motion.p initial={ok ? { opacity: 0, y: 14 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE, delay: 0.1 }} className="eyebrow mb-5 flex items-center gap-3">
              <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal opacity-60" /><span className="relative inline-flex h-2 w-2 rounded-full bg-teal" /></span>
              {profile.headline}
            </motion.p>
            <motion.div initial={ok ? { opacity: 0, y: 20 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: EASE, delay: 0.15 }} aria-hidden className="font-display font-bold leading-none tracking-tighter text-grad" style={{ fontSize: 'clamp(3.2rem, 10.5vw, 8rem)' }}>
              {profile.name.toUpperCase()}
            </motion.div>
            <SplitHeading as="h1" text={profile.heroHeadline} delay={0.5} gradientFrom={99} className="mt-5 max-w-xl font-display text-2xl font-semibold leading-tight sm:text-3xl lg:text-4xl" />
            <motion.p initial={ok ? { opacity: 0, y: 16 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE, delay: 1.0 }} className="mt-6 max-w-lg text-base leading-relaxed text-mute sm:text-lg">
              {profile.heroDescription}
            </motion.p>
            <motion.div initial={ok ? { opacity: 0, y: 16 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE, delay: 1.15 }} className="mt-9 grid grid-cols-1 gap-3 sm:flex sm:flex-wrap sm:gap-2.5 lg:flex-nowrap">
              <Link to="/projects" className="btn-primary group w-full whitespace-nowrap !px-5 !text-[13px] sm:w-auto">
                Explore My Work <ArrowDown size={15} className="transition-transform duration-300 group-hover:translate-y-0.5" />
              </Link>
              <a href={profile.resumePdf} download className="btn-ghost group w-full whitespace-nowrap !px-5 !text-[13px] sm:w-auto">
                <Download size={15} className="transition-transform duration-300 group-hover:translate-y-0.5" /> Download Resume
              </a>
              <Link to="/contact" className="btn-ghost group w-full whitespace-nowrap !px-5 !text-[13px] sm:w-auto">
                Let&apos;s Connect <ArrowUpRight size={15} className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </motion.div>
          </div>

          <div className="relative mx-auto w-full max-w-[300px] sm:max-w-[380px] lg:max-w-[460px]">
            {!low && (
              <div aria-hidden className="pointer-events-none absolute -inset-[10%] z-0 overflow-hidden">
                <Suspense fallback={null}>
                  <Hero3D simple={mobile} />
                </Suspense>
              </div>
            )}
            <motion.div style={ok && !mobile ? { transform: `translate3d(${mx.x * -14}px, ${mx.y * -10}px, 0)` } : undefined} className="relative z-10 transition-transform duration-300 ease-out" initial={ok ? { opacity: 0, scale: 0.94 } : false} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1, ease: EASE, delay: 0.3 }}>
              <div aria-hidden className="portrait-glow absolute -inset-[3px] rounded-[2.15rem] opacity-80 blur-[6px]" />
              <div className="relative rounded-[2rem] p-[1px]" style={{ background: 'linear-gradient(140deg, rgba(59,130,246,.7), rgba(139,92,246,.5) 50%, rgba(34,211,238,.4))' }}>
                <div className="relative overflow-hidden rounded-[calc(2rem-1px)] bg-ink-900">
                  <img src={profile.photo} alt={`Portrait of ${profile.name}`} width={899} height={1124} fetchPriority="high" className="aspect-[4/5] w-full object-cover object-[50%_20%]" />
                  <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink-950/70 via-transparent to-transparent" />
                  <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
                    {['Python', 'Java'].map((t, i) => (
                      <motion.span key={t} className="glass rounded-full px-3.5 py-1.5 text-xs font-semibold tracking-wide text-fg shadow-lg" animate={ok ? { y: [0, -4, 0] } : undefined} transition={{ duration: 4.5 + i, repeat: Infinity, ease: 'easeInOut' }}>
                        {t}
                      </motion.span>
                    ))}
                  </div>
                  <div className="absolute inset-x-4 bottom-4 flex items-center justify-between rounded-2xl glass px-4 py-3">
                    <div>
                      <p className="font-display text-base font-semibold">{profile.name}</p>
                      <p className="text-xs text-mute">{about.branch} · {about.year}</p>
                    </div>
                    <Sparkles className="text-teal" size={18} />
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
        <div aria-hidden className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 text-xs uppercase tracking-[0.3em] text-mute lg:block">Scroll</div>
      </section>

      <Marquee items={MARQUEE} />

      <section className="container-x py-16 sm:py-24">
        <Reveal>
          <blockquote className="mx-auto max-w-4xl text-center font-display text-2xl font-medium leading-snug sm:text-4xl">
            “<span className="text-grad">{profile.philosophy}</span>”
          </blockquote>
        </Reveal>
        <div className="mx-auto mt-14 grid max-w-4xl grid-cols-3 gap-3 sm:gap-6">
          {[
            [String(deployed), 'Deployed projects'],
            [String(projects.filter((p) => p.published).length), 'Projects in portfolio'],
            ['Top 25', 'College-level SIH internal round'],
          ].map(([n, l], i) => (
            <Reveal key={l} delay={i * 0.1}>
              <div className="glass rounded-2xl p-4 text-center sm:p-6">
                <p className="font-display text-2xl font-bold text-grad sm:text-4xl">{n}</p>
                <p className="mt-1 text-[11px] leading-snug text-mute sm:text-sm">{l}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="container-x py-16 sm:py-20">
        <SectionTitle eyebrow="Selected work" title="Products built to solve real problems" sub="Live platforms across civic technology, business, heritage tourism and education." gradientFrom={3} />
        <StackedProjects projects={featured} />
        <Reveal className="mt-10 text-center">
          <Link to="/projects" className="btn-ghost group">
            View all projects <ArrowUpRight size={16} className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </Reveal>
      </section>

      <section className="container-x py-16 sm:py-20">
        <SectionTitle eyebrow="Focus" title="Where I'm heading" gradientFrom={2} />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {about.interests.slice(0, 4).map((t, i) => (
            <Reveal key={t} delay={i * 0.08}>
              <div className="glass group h-full rounded-2xl p-6 transition duration-300 hover:-translate-y-1 hover:border-electric/50">
                <span className="font-display text-sm font-semibold tabular-nums tracking-normal text-teal">0{i + 1}</span>
                <p className="mt-6 font-display text-xl font-semibold">{t}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
