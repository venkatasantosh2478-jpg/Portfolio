import { motion } from 'framer-motion';
import { Code2, Coffee, Globe, Brain, Wrench, Rocket, Users, Plus } from 'lucide-react';
import { useContent } from '../lib/content';
import { useSEO } from '../lib/seo';
import { Reveal, SectionTitle, SplitHeading, useMotionOk } from '../components/motion';

const ICONS = [Code2, Globe, Brain, Wrench, Rocket, Users];

function Constellation() {
  const { content } = useContent();
  const ok = useMotionOk();
  const confirmed = content.skills.flatMap((c) => c.items.map((i) => i.name));
  const interests = content.about.interests.slice(0, 7);
  const cx = 300, cy = 300;
  return (
    <div className="glass relative mx-auto aspect-square w-full max-w-[640px] overflow-hidden rounded-full sm:rounded-[3rem]">
      <svg viewBox="-90 -10 780 620" className="h-full w-full" role="img" aria-label={`Technology constellation. Confirmed skills: ${confirmed.join(', ')}. Surrounding nodes show areas of interest.`}>
        <defs>
          <radialGradient id="core"><stop offset="0" stopColor="#3b82f6" /><stop offset="1" stopColor="#8b5cf6" /></radialGradient>
        </defs>
        {[110, 190, 260].map((r, i) => (
          <circle key={r} cx={cx} cy={cy} r={r} fill="none" stroke="currentColor" className="text-mute" opacity={0.18} strokeDasharray={i === 2 ? '2 6' : undefined} />
        ))}
        {/* interests: outer ring, rotating */}
        <motion.g animate={ok ? { rotate: 360 } : undefined} transition={{ duration: 120, repeat: Infinity, ease: 'linear' }} style={{ transformOrigin: '300px 300px' }}>
          {interests.map((t, i) => {
            const a = (i / interests.length) * Math.PI * 2;
            const x = cx + Math.cos(a) * 240, y = cy + Math.sin(a) * 240;
            return (
              <g key={t}>
                <line x1={cx} y1={cy} x2={x} y2={y} stroke="#22d3ee" opacity="0.08" />
                <circle cx={x} cy={y} r="5" fill="#22d3ee" opacity="0.7" />
              </g>
            );
          })}
        </motion.g>
        {interests.map((t, i) => {
          const a = (i / interests.length) * Math.PI * 2;
          const x = cx + Math.cos(a) * 262, y = cy + Math.sin(a) * 262;
          const anchor = Math.cos(a) > 0.3 ? 'start' : Math.cos(a) < -0.3 ? 'end' : 'middle';
          return <text key={t} x={Math.max(10, Math.min(590, x))} y={y + (Math.sin(a) > 0.5 ? 16 : Math.sin(a) < -0.5 ? -8 : 4)} textAnchor={anchor} fontSize="11" fill="currentColor" className="text-mute" opacity="0.8">{t.length > 22 ? t.slice(0, 21) + '…' : t}</text>;
        })}
        {/* confirmed skills */}
        <motion.g animate={ok ? { rotate: -360 } : undefined} transition={{ duration: 60, repeat: Infinity, ease: 'linear' }} style={{ transformOrigin: '300px 300px' }}>
          {confirmed.map((t, i) => {
            const a = (i / Math.max(confirmed.length, 1)) * Math.PI * 2 + 0.6;
            const x = cx + Math.cos(a) * 110, y = cy + Math.sin(a) * 110;
            return (
              <g key={t}>
                <line x1={cx} y1={cy} x2={x} y2={y} stroke="#3b82f6" opacity="0.5" />
                <circle cx={x} cy={y} r="26" fill="rgb(22 27 42)" stroke="#3b82f6" strokeWidth="1.5" />
                <g style={{ transformOrigin: `${x}px ${y}px`, transform: 'rotate(0deg)' }}>
                  <text x={x} y={y + 4} textAnchor="middle" fontSize="11" fontWeight="600" fill="#fff">{t}</text>
                </g>
              </g>
            );
          })}
        </motion.g>
        <circle cx={cx} cy={cy} r="42" fill="url(#core)" />
        <text x={cx} y={cy + 5} textAnchor="middle" fontSize="13" fontWeight="700" fill="#fff">SANTOSH</text>
      </svg>
    </div>
  );
}

export default function Skills() {
  const { content } = useContent();
  useSEO('Skills', 'Confirmed technical skills of Santosh, organised by category, with areas of interest in AI, product development and emerging technologies.');
  return (
    <div className="container-x pb-8 pt-36 sm:pt-44">
      <p className="eyebrow mb-4">Skills</p>
      <SplitHeading as="h1" text="Tools I build with. Fields I'm exploring." className="h-display max-w-5xl" gradientFrom={4} />
      <Reveal delay={0.2}>
        <p className="mt-6 max-w-2xl text-lg text-mute">Only confirmed skills are listed — no made-up percentages. Categories without confirmed entries are ready to be filled in from the admin panel.</p>
      </Reveal>

      <div className="mt-14 grid items-center gap-12 lg:grid-cols-[1fr_1.1fr]">
        <Reveal>
          <Constellation />
          <p className="mt-4 text-center text-xs text-mute"><span className="mr-1 inline-block h-2 w-2 rounded-full border border-electric bg-ink-800" /> Confirmed skills (inner ring) · <span className="mr-1 inline-block h-2 w-2 rounded-full bg-teal" /> Areas of interest (outer ring)</p>
        </Reveal>
        <div className="grid gap-4 sm:grid-cols-2">
          {content.skills.slice(0, 2).map((c, i) => (
            <SkillCard key={c.category} c={c} i={i} />
          ))}
        </div>
      </div>

      <section className="mt-24">
        <SectionTitle eyebrow="Skill groups" title="Organised by what they're for" gradientFrom={3} />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {content.skills.map((c, i) => (
            <SkillCard key={c.category} c={c} i={i} />
          ))}
        </div>
      </section>
    </div>
  );
}

function SkillCard({ c, i }: { c: { category: string; blurb: string; items: { name: string; note: string }[] }; i: number }) {
  const Icon = ICONS[i % ICONS.length] ?? Coffee;
  return (
    <Reveal delay={(i % 3) * 0.08}>
      <div className="glass border-glow group h-full rounded-3xl p-6 transition duration-300 hover:-translate-y-1">
        <div className="mb-5 grid h-12 w-12 place-items-center rounded-2xl bg-electric/15 text-electric transition duration-300 group-hover:scale-110 group-hover:rotate-3"><Icon size={22} /></div>
        <h3 className="font-display text-xl font-semibold">{c.category}</h3>
        {c.items.length ? (
          <ul className="mt-4 flex flex-wrap gap-2">
            {c.items.map((s) => <li key={s.name} className="chip !text-sm"><span className="h-1.5 w-1.5 rounded-full bg-teal" />{s.name}</li>)}
          </ul>
        ) : (
          <p className="mt-3 flex items-start gap-2 text-sm text-mute"><Plus size={16} className="mt-0.5 shrink-0" />{c.blurb}</p>
        )}
      </div>
    </Reveal>
  );
}
