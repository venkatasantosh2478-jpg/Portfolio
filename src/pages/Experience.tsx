import { useRef, useState } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { Briefcase } from 'lucide-react';
import { useContent } from '../lib/content';
import { useSEO } from '../lib/seo';
import { Reveal, SplitHeading, useMotionOk } from '../components/motion';
import Lightbox from '../components/Lightbox';

export default function Experience() {
  const { content } = useContent();
  useSEO('Experience', 'Experience of Santosh, including the Google Gemini Student Ambassador role.');
  const items = content.experience.filter((e) => e.published);
  const ref = useRef<HTMLOListElement>(null);
  const ok = useMotionOk();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 80%', 'end 60%'] });
  const line = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });
  const [lb, setLb] = useState<{ i: number; photos: string[] } | null>(null);

  return (
    <div className="container-x pb-8 pt-36 sm:pt-44">
      <p className="eyebrow mb-4">Experience</p>
      <SplitHeading as="h1" text="Sharing AI with fellow students." className="h-display max-w-5xl" gradientFrom={2} />

      <ol ref={ref} className="relative mt-16 max-w-4xl pl-8 sm:pl-14">
        <span aria-hidden className="absolute bottom-0 left-[7px] top-0 w-px bg-fg/10 sm:left-[19px]" />
        <motion.span aria-hidden style={ok ? { scaleY: line } : undefined} className="absolute bottom-0 left-[7px] top-0 w-px origin-top bg-gradient-to-b from-electric via-violet to-teal sm:left-[19px]" />
        {items.map((e, i) => (
          <Reveal as="li" key={i} className="relative pb-12">
            <span aria-hidden className="absolute -left-8 top-6 grid h-4 w-4 place-items-center rounded-full bg-ink-950 ring-2 ring-electric sm:-left-14 sm:h-10 sm:w-10"><Briefcase size={16} className="hidden text-teal sm:block" /></span>
            <div className="glass border-glow rounded-3xl p-6 transition duration-300 hover:-translate-y-1 sm:p-8">
              <p className="text-sm font-medium text-teal">{e.dates}</p>
              <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">{e.role}</h2>
              <p className="mt-1 text-mute">{e.organization}</p>
              <p className="mt-5 text-lg leading-relaxed text-mute">{e.description}</p>
              {e.photos.length > 0 ? (
                <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {e.photos.map((ph, k) => (
                    <button key={ph} onClick={() => setLb({ i: k, photos: e.photos })} className="group overflow-hidden rounded-xl border hairline" aria-label={`Open event photo ${k + 1}`}>
                      <img src={ph} alt={`${e.role} event photo ${k + 1}`} loading="lazy" className="aspect-[4/3] w-full object-cover transition duration-500 group-hover:scale-105" />
                    </button>
                  ))}
                </div>
              ) : (
                <p className="mt-6 rounded-xl border border-dashed border-amber-400/40 bg-amber-400/5 p-4 text-sm text-amber-200/90">Event and workshop photographs can be added from Admin → Experience.</p>
              )}
            </div>
          </Reveal>
        ))}
      </ol>
      {lb && <Lightbox shots={lb.photos.map((s) => ({ src: s, caption: 'Event photograph' }))} index={lb.i} onClose={() => setLb(null)} onIndex={(i) => setLb({ ...lb, i })} />}
    </div>
  );
}
