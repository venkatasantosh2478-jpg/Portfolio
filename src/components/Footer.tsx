import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUp, ArrowUpRight, Mail, RotateCcw } from 'lucide-react';
import { useContent } from '../lib/content';
import { GitHubIcon, LinkedInIcon, BrandMark } from './icons';
import { EASE, useMotionOk } from './motion';

import { useNavItems } from '../lib/nav';

function Social({ href, label, children }: { href: string; label: string; children: React.ReactNode }) {
  const ext = href.startsWith('http');
  return (
    <a href={href} aria-label={label} title={label} {...(ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="grid h-11 w-11 place-items-center rounded-full border hairline text-mute transition-all duration-300 hover:-translate-y-1 hover:border-electric hover:bg-electric/15 hover:text-fg">
      {children}
    </a>
  );
}

export default function Footer({ onReplayIntro }: { onReplayIntro?: () => void }) {
  const { content } = useContent();
  const { profile, projects } = content;
  const ok = useMotionOk();
  const NAV = useNavItems().map((n) => [n.label, n.to]);
  const featured = projects.filter((p) => p.published);
  const year = new Date().getFullYear();

  return (
    <footer className="relative mt-32 overflow-hidden border-t hairline bg-ink-900">
      <div aria-hidden className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[60rem] -translate-x-1/2 rounded-full bg-electric/15 blur-[120px]" />
      <div aria-hidden className="pointer-events-none absolute -bottom-32 right-0 h-72 w-[30rem] rounded-full bg-violet/15 blur-[120px]" />
      <motion.div className="container-x relative pt-16" initial={ok ? { opacity: 0, y: 40 } : false} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-10%' }} transition={{ duration: 0.9, ease: EASE }}>
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1.2fr_1.2fr]">
          <div>
            <Link to="/" className="inline-flex items-center gap-2.5">
              <BrandMark />
              <span className="font-display text-xl font-bold tracking-tight">{profile.name.toUpperCase()}</span>
            </Link>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-mute">{profile.footerTagline}</p>
            <div className="mt-6 flex gap-3">
              <Social href={profile.linkedin} label="LinkedIn">
                <LinkedInIcon className="h-[18px] w-[18px]" />
              </Social>
              <Social href={profile.github} label="GitHub">
                <GitHubIcon className="h-[18px] w-[18px]" />
              </Social>
              <Social href={`mailto:${profile.email}`} label="Email">
                <Mail size={18} />
              </Social>
            </div>
          </div>

          <nav aria-label="Footer">
            <h3 className="mb-5 font-display text-sm font-semibold uppercase tracking-[0.2em] text-fg">Navigate</h3>
            <ul className="space-y-1.5 text-sm">
              {NAV.map(([l, to]) => (
                <li key={to}>
                  <Link to={to} className="inline-block py-1 text-mute transition-all duration-300 hover:pl-1.5 hover:text-fg">
                    {l}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h3 className="mb-5 font-display text-sm font-semibold uppercase tracking-[0.2em] text-fg">Featured Projects</h3>
            <ul className="space-y-1.5 text-sm">
              {featured.map((p) => (
                <li key={p.slug}>
                  <Link to={`/projects/${p.slug}`} className="inline-block py-1 text-mute transition-all duration-300 hover:pl-1.5 hover:text-fg">
                    {p.shortTitle}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-5 font-display text-sm font-semibold uppercase tracking-[0.2em] text-fg">Connect</h3>
            <ul className="space-y-3 text-sm text-mute">
              <li>
                <a href={`mailto:${profile.email}`} className="break-all transition hover:text-fg">
                  {profile.email}
                </a>
              </li>
              <li>
                <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="transition hover:text-fg">
                  LinkedIn
                </a>
              </li>
              <li>
                <a href={profile.github} target="_blank" rel="noopener noreferrer" className="transition hover:text-fg">
                  GitHub
                </a>
              </li>
            </ul>
            <Link to="/contact" className="btn-primary group mt-6">
              Let&apos;s Connect <ArrowUpRight size={16} className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>

        <div aria-hidden className="select-none pt-16 text-center font-display font-bold leading-none tracking-tighter" style={{ fontSize: 'clamp(4rem, 19vw, 17rem)', background: 'linear-gradient(180deg, rgb(var(--c-fg)/0.14), transparent 85%)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>
          SANTOSH
        </div>

        <div className="flex flex-col items-center justify-between gap-4 border-t hairline py-6 text-sm text-mute sm:flex-row">
          <p>© {year} Santosh. All Rights Reserved.</p>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {onReplayIntro && (
              <button
                onClick={onReplayIntro}
                className="group inline-flex min-h-[44px] items-center gap-2 rounded-full border hairline px-4 transition hover:border-electric hover:text-fg"
              >
                <RotateCcw size={15} className="transition-transform duration-500 group-hover:-rotate-180" /> Replay intro
              </button>
            )}
            <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="group inline-flex min-h-[44px] items-center gap-2 rounded-full border hairline px-4 transition hover:border-electric hover:text-fg">
              Back to top <ArrowUp size={16} className="transition-transform group-hover:-translate-y-1" />
            </button>
          </div>
        </div>
      </motion.div>
    </footer>
  );
}
