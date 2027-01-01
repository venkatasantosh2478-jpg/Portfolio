import { GraduationCap, Building2, BookOpen } from 'lucide-react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { useRef } from 'react';
import { useContent } from '../lib/content';
import { useSEO } from '../lib/seo';
import { Reveal, SectionTitle, SplitHeading, useMotionOk } from '../components/motion';

export default function About() {
  const { content } = useContent();
  const { about, profile } = content;
  useSEO('About', `About ${profile.name}: ${about.qualification} ${about.branch} student at ${about.institution}.`);
  const ref = useRef<HTMLOListElement>(null);
  const ok = useMotionOk();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 80%', 'end 60%'] });
  const line = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  return (
    <div className="container-x pb-8 pt-36 sm:pt-44">
      <p className="eyebrow mb-4">About me</p>
      <SplitHeading as="h1" text="Curious builder. Student. Problem solver." className="h-display max-w-5xl" gradientFrom={2} />

      <div className="mt-14 grid gap-10 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
        <Reveal>
          <div className="lg:sticky lg:top-28">
            <div className="overflow-hidden rounded-3xl border hairline">
              <img src={profile.photo} alt={`Portrait of ${profile.name}`} loading="lazy" width={899} height={1124} className="aspect-[4/5] w-full object-cover object-[50%_20%]" />
            </div>
            <dl className="glass mt-6 grid grid-cols-1 gap-5 rounded-3xl p-6 sm:grid-cols-2 lg:grid-cols-1">
              {[
                [GraduationCap, 'Qualification', about.qualification],
                [BookOpen, 'Branch', about.branch],
                [Building2, 'Institution', about.institution],
                [GraduationCap, 'Current year', about.year],
              ].map(([Icon, k, v]: any) => (
                <div key={k} className="flex gap-3">
                  <Icon size={18} className="mt-0.5 shrink-0 text-teal" />
                  <div>
                    <dt className="text-xs uppercase tracking-widest text-mute">{k}</dt>
                    <dd className="mt-0.5 font-medium">{v}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </div>
        </Reveal>

        <div className="space-y-6 text-lg leading-relaxed text-mute">
          {about.paragraphs.map((p, i) => (
            <Reveal key={i} delay={i * 0.05}>
              <p className={i === 0 ? 'text-xl text-fg sm:text-2xl' : ''}>{p}</p>
            </Reveal>
          ))}
          <Reveal>
            <h2 className="!mt-14 mb-5 font-display text-2xl font-semibold text-fg">Career direction</h2>
            <ul className="flex flex-wrap gap-2.5">
              {about.interests.map((t) => (
                <li key={t} className="chip !px-4 !py-2 !text-sm transition duration-300 hover:-translate-y-0.5 hover:border-electric/60 hover:text-fg">{t}</li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>

      <section className="mt-28">
        <SectionTitle eyebrow="Journey" title="My journey so far" gradientFrom={2} />
        <ol ref={ref} className="relative mx-auto max-w-3xl pl-8 sm:pl-12">
          <span aria-hidden className="absolute bottom-0 left-[7px] top-0 w-px bg-fg/10 sm:left-[15px]" />
          <motion.span aria-hidden style={ok ? { scaleY: line } : undefined} className="absolute bottom-0 left-[7px] top-0 w-px origin-top bg-gradient-to-b from-electric via-violet to-teal sm:left-[15px]" />
          {about.timeline.map((t, i) => (
            <Reveal as="li" key={i} delay={0.05} className="relative pb-12 last:pb-0">
              <span aria-hidden className="absolute -left-8 top-1.5 grid h-4 w-4 place-items-center rounded-full bg-ink-950 ring-2 ring-electric sm:-left-12 sm:h-8 sm:w-8">
                <span className="h-1.5 w-1.5 rounded-full bg-teal sm:h-2.5 sm:w-2.5" />
              </span>
              <p className="eyebrow !text-[10px]">{t.label}</p>
              <h3 className="mt-2 font-display text-xl font-semibold sm:text-2xl">{t.title}</h3>
              <p className="mt-2 text-mute">{t.text}</p>
            </Reveal>
          ))}
        </ol>
      </section>
    </div>
  );
}
