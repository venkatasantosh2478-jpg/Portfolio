import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Download, ExternalLink, Mail, GraduationCap, Briefcase, Award, FolderGit2, Wrench } from 'lucide-react';
import { useContent } from '../lib/content';
import { useSEO } from '../lib/seo';
import { EASE, Reveal, SplitHeading, useMotionOk } from '../components/motion';
import { GitHubIcon, LinkedInIcon } from '../components/icons';
import { StatusBadge } from '../components/ProjectVisual';

function Panel({ icon: Icon, title, children }: { icon: any; title: string; children: React.ReactNode }) {
  return (
    <Reveal>
      <section className="glass rounded-3xl p-6 sm:p-8">
        <h2 className="mb-6 flex items-center gap-3 font-display text-xl font-semibold"><span className="grid h-10 w-10 place-items-center rounded-xl bg-electric/15 text-electric"><Icon size={20} /></span>{title}</h2>
        {children}
      </section>
    </Reveal>
  );
}

export default function Resume() {
  const { content } = useContent();
  const { profile, about, skills, experience, achievements, projects, resume } = content;
  useSEO('Resume', `Interactive resume of ${profile.name}: education, skills, projects, experience and achievements. Download the ATS-friendly PDF.`);
  const ok = useMotionOk();
  const confirmed = skills.flatMap((s) => s.items.map((i) => i.name));

  return (
    <div className="container-x pb-8 pt-36 sm:pt-44">
      <div className="flex flex-col items-start gap-8 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="eyebrow mb-4">Resume</p>
          <SplitHeading as="h1" text="Digital profile." className="h-display" gradientFrom={1} />
          <Reveal delay={0.2}><p className="mt-5 max-w-xl text-mute">The same facts as the ATS-friendly PDF — presented as an interactive page.</p></Reveal>
        </div>
        <Reveal delay={0.3}>
          <a href={profile.resumePdf} download className="btn-primary group !min-h-[52px] !px-8 text-base">
            <Download size={18} className="transition-transform duration-300 group-hover:translate-y-0.5" /> Download PDF
          </a>
        </Reveal>
      </div>

      {/* Identity card */}
      <motion.div initial={ok ? { opacity: 0, y: 30 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: EASE, delay: 0.3 }} className="glass mt-12 grid gap-8 rounded-[2rem] p-6 sm:p-10 md:grid-cols-[220px_1fr]">
        <img src={profile.photo} alt={`Portrait of ${profile.name}`} width={899} height={1124} className="mx-auto aspect-[4/5] w-48 rounded-2xl object-cover object-[50%_20%] md:w-full" />
        <div>
          <h2 className="font-display text-4xl font-bold sm:text-5xl">{profile.name}</h2>
          <p className="mt-2 text-teal">{profile.headline}</p>
          <p className="mt-5 text-lg leading-relaxed text-mute">{resume.summary}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={`mailto:${profile.email}`} className="btn-ghost !min-h-[42px]"><Mail size={16} /> Email</a>
            <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="btn-ghost !min-h-[42px]"><LinkedInIcon className="h-4 w-4" /> LinkedIn</a>
            <a href={profile.github} target="_blank" rel="noopener noreferrer" className="btn-ghost !min-h-[42px]"><GitHubIcon className="h-4 w-4" /> GitHub</a>
          </div>
        </div>
      </motion.div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel icon={GraduationCap} title="Education">
          <div className="relative border-l border-electric/40 pl-6">
            <span aria-hidden className="absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full bg-electric" />
            <p className="font-display text-lg font-semibold">Bachelor of Technology (B.Tech)</p>
            <p className="text-mute">{about.branch}</p>
            <p className="mt-1 text-mute">{about.institution}</p>
            <p className="mt-2 text-sm text-teal">Current year: {about.year}</p>
            <p className="mt-1 text-sm text-mute">{resume.educationNote}</p>
          </div>
        </Panel>

        <Panel icon={Wrench} title="Technical skills">
          <ul className="flex flex-wrap gap-2">{confirmed.map((s) => <li key={s} className="chip !text-sm !px-4 !py-2">{s}</li>)}</ul>
          <p className="mt-4 text-sm text-mute">Additional skills are added only after verification.</p>
        </Panel>

        <Panel icon={Briefcase} title="Experience">
          {experience.filter((e) => e.published).map((e) => (
            <div key={e.role} className="relative border-l border-electric/40 pl-6">
              <span aria-hidden className="absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full bg-electric" />
              <p className="font-display text-lg font-semibold">{e.role}</p>
              <p className="text-sm text-teal">{e.dates}</p>
              <p className="mt-2 text-mute">{e.description}</p>
            </div>
          ))}
        </Panel>

        <Panel icon={Award} title="Achievements">
          {achievements.filter((a) => a.published).map((a) => (
            <div key={a.title} className="relative border-l border-electric/40 pl-6">
              <span aria-hidden className="absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full bg-electric" />
              <p className="font-display text-lg font-semibold">{a.title}</p>
              <p className="mt-2 text-mute">{a.description}</p>
            </div>
          ))}
        </Panel>
      </div>

      <div className="mt-6">
        <Panel icon={FolderGit2} title="Project highlights">
          <ul className="grid gap-4 md:grid-cols-2">
            {projects.filter((p) => p.published).map((p) => (
              <li key={p.id} className="group rounded-2xl border hairline p-5 transition duration-300 hover:-translate-y-0.5 hover:border-electric/50">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-display text-lg font-semibold">{p.title}</h3>
                  <StatusBadge status={p.status} />
                </div>
                <p className="mt-2 text-sm leading-relaxed text-mute">{p.resumeBlurb || p.description}</p>
                <div className="mt-4 flex flex-wrap gap-4 text-sm">
                  <Link to={`/projects/${p.slug}`} className="text-teal hover:underline">Case study</Link>
                  {p.liveUrl ? <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-teal hover:underline">Live <ExternalLink size={13} /></a> : <span className="text-mute">Live link pending</span>}
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
