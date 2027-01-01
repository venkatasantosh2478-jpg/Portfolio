import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Loader2, Mail, Send } from 'lucide-react';
import { useContent } from '../lib/content';
import { useSEO } from '../lib/seo';
import { backendConfigured, supabase } from '../lib/supabase';
import { Reveal, SplitHeading } from '../components/motion';
import { GitHubIcon, LinkedInIcon } from '../components/icons';

type State = { kind: 'idle' } | { kind: 'sending' } | { kind: 'success' } | { kind: 'error'; msg: string } | { kind: 'unconfigured' };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function Contact() {
  const { content } = useContent();
  const { profile } = content;
  useSEO('Contact', `Get in touch with ${profile.name} — email, LinkedIn, GitHub or the contact form.`);
  const [state, setState] = useState<State>({ kind: 'idle' });
  const [errs, setErrs] = useState<Record<string, string>>({});
  const opened = useRef(Date.now());
  const last = useRef(0);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const v = { name: String(f.get('name') || '').trim(), email: String(f.get('email') || '').trim(), subject: String(f.get('subject') || '').trim(), message: String(f.get('message') || '').trim() };
    const er: Record<string, string> = {};
    if (v.name.length < 2) er.name = 'Please enter your name.';
    if (!EMAIL_RE.test(v.email)) er.email = 'Please enter a valid email address.';
    if (v.subject.length < 3) er.subject = 'Please add a short subject.';
    if (v.message.length < 10) er.message = 'Message should be at least 10 characters.';
    if (v.message.length > 3000) er.message = 'Message is too long (max 3000 characters).';
    setErrs(er);
    if (Object.keys(er).length) return;

    // Spam protection: honeypot + minimum fill time + client cooldown (server enforces its own rate limit).
    if (f.get('website') || Date.now() - opened.current < 3000) {
      setState({ kind: 'error', msg: 'Submission blocked. Please try again in a moment.' });
      return;
    }
    if (Date.now() - last.current < 30000) {
      setState({ kind: 'error', msg: 'Please wait a little before sending another message.' });
      return;
    }
    if (!supabase) {
      setState({ kind: 'unconfigured' });
      return;
    }
    setState({ kind: 'sending' });
    const { error } = await supabase.from('contact_messages').insert(v);
    if (error) {
      setState({ kind: 'error', msg: error.message.includes('rate') ? 'Too many messages from this address. Please try again later.' : 'Your message could not be sent. Please email me directly instead.' });
      return;
    }
    last.current = Date.now();
    (e.target as HTMLFormElement).reset();
    setState({ kind: 'success' });
  }

  const mailto = `mailto:${profile.email}`;
  const field = (id: string, label: string, props: any = {}) => (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-medium">{label}</label>
      {props.as === 'textarea' ? (
        <textarea id={id} name={id} rows={6} maxLength={3000} aria-invalid={!!errs[id]} aria-describedby={errs[id] ? `${id}-e` : undefined} className="input resize-y" />
      ) : (
        <input id={id} name={id} maxLength={200} aria-invalid={!!errs[id]} aria-describedby={errs[id] ? `${id}-e` : undefined} className="input" {...props} />
      )}
      {errs[id] && <p id={`${id}-e`} role="alert" className="mt-1.5 text-sm text-rose-400">{errs[id]}</p>}
    </div>
  );

  return (
    <div className="container-x pb-8 pt-36 sm:pt-44">
      <p className="eyebrow mb-4">Contact</p>
      <SplitHeading as="h1" text="Let's build something meaningful." className="h-display max-w-5xl" gradientFrom={2} />

      <div className="mt-14 grid gap-8 lg:grid-cols-[1fr_1.3fr]">
        <Reveal>
          <div className="space-y-4">
            {[
              { icon: <Mail size={20} />, label: 'Email', value: profile.email, href: mailto },
              { icon: <LinkedInIcon className="h-5 w-5" />, label: 'LinkedIn', value: 'santosh-pennam', href: profile.linkedin },
              { icon: <GitHubIcon className="h-5 w-5" />, label: 'GitHub', value: 'venkatasantosh2478-jpg', href: profile.github },
            ].map((c) => (
              <a key={c.label} href={c.href} {...(c.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="glass group flex items-center gap-4 rounded-2xl p-5 transition duration-300 hover:-translate-y-1 hover:border-electric/60">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-electric/15 text-electric transition group-hover:scale-110">{c.icon}</span>
                <span className="min-w-0">
                  <span className="block text-xs uppercase tracking-widest text-mute">{c.label}</span>
                  <span className="block truncate font-medium">{c.value}</span>
                </span>
              </a>
            ))}
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <form onSubmit={submit} noValidate className="glass space-y-5 rounded-3xl p-6 sm:p-8" aria-label="Contact form">
            <div className="grid gap-5 sm:grid-cols-2">
              {field('name', 'Name', { autoComplete: 'name' })}
              {field('email', 'Email', { type: 'email', autoComplete: 'email' })}
            </div>
            {field('subject', 'Subject')}
            {field('message', 'Message', { as: 'textarea' })}
            <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-0 w-0 opacity-0" />
            <button type="submit" disabled={state.kind === 'sending'} className="btn-primary w-full sm:w-auto">
              {state.kind === 'sending' ? <><Loader2 size={16} className="animate-spin" /> Sending…</> : <>Send message <Send size={16} /></>}
            </button>
            <div aria-live="polite">
              <AnimatePresence mode="wait">
                {state.kind === 'success' && (
                  <motion.p key="s" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex items-start gap-2 rounded-xl border border-emerald-400/30 bg-emerald-400/10 p-4 text-sm text-emerald-300"><CheckCircle2 size={18} className="mt-0.5 shrink-0" /> Message sent — thank you! I'll get back to you soon.</motion.p>
                )}
                {state.kind === 'error' && (
                  <motion.p key="e" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} role="alert" className="flex items-start gap-2 rounded-xl border border-rose-400/30 bg-rose-400/10 p-4 text-sm text-rose-300"><AlertTriangle size={18} className="mt-0.5 shrink-0" /> {state.msg}</motion.p>
                )}
                {state.kind === 'unconfigured' && (
                  <motion.p key="u" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} role="alert" className="flex items-start gap-2 rounded-xl border border-amber-400/30 bg-amber-400/10 p-4 text-sm text-amber-200"><AlertTriangle size={18} className="mt-0.5 shrink-0" /> The contact form backend isn&apos;t connected yet, so nothing was sent. Please email me directly at <a className="underline" href={mailto}>{profile.email}</a>.</motion.p>
                )}
              </AnimatePresence>
            </div>
            {!backendConfigured && state.kind === 'idle' && <p className="text-xs text-mute">Backend not connected in this build — submissions will not be delivered until Supabase is configured.</p>}
          </form>
        </Reveal>
      </div>
    </div>
  );
}
