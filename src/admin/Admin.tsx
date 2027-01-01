import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowUp, Eye, EyeOff, Loader2, LogOut, Plus, Save, Send, Trash2, Upload, ChevronDown, ChevronRight } from 'lucide-react';
import type { Session } from '@supabase/supabase-js';
import defaults from '../data/defaultContent.json';
import { BUCKET, backendConfigured, supabase } from '../lib/supabase';

const DEFAULT = defaults as Record<string, any>;
const SECTIONS: { key: string; label: string }[] = [
  { key: 'profile', label: 'Profile & contact' },
  { key: 'about', label: 'About' },
  { key: 'projects', label: 'Projects' },
  { key: 'skills', label: 'Skills' },
  { key: 'experience', label: 'Experience' },
  { key: 'achievements', label: 'Achievements' },
  { key: 'resume', label: 'Resume text' },
  { key: 'sections', label: 'Sections (order / visibility)' },
];
const IMAGE_KEYS = new Set(['photo', 'image', 'thumb', 'src', 'photos']);
const FILE_KEYS = new Set(['resumePdf']);
const LONG_KEYS = new Set(['description', 'heroDescription', 'overview', 'problem', 'solution', 'contribution', 'stack', 'challenges', 'text', 'summary', 'blurb', 'statusNote', 'tagline']);
const CATEGORIES = ['AI / Technology', 'Education', 'Government / Civic Tech', 'Business Solutions', 'Travel / Heritage', 'E-Commerce', 'Social Impact'];
const MAX_MB = 8;

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));
const blankLike = (v: any): any => {
  if (Array.isArray(v)) return [];
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === 'published' || k === 'visible' ? false : blankLike(x)]));
  if (typeof v === 'boolean') return false;
  if (typeof v === 'number') return 0;
  return '';
};
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

/* ---------------- Upload ---------------- */
function Uploader({ folder, accept, onDone }: { folder: string; accept: string; onDone: (url: string) => void }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const ref = useRef<HTMLInputElement>(null);
  async function pick(file?: File) {
    if (!file || !supabase) return;
    setErr('');
    const okTypes = accept.split(',').map((s) => s.trim());
    if (!okTypes.includes(file.type)) return setErr(`Unsupported type (${file.type || 'unknown'}). Allowed: ${accept}`);
    if (file.size > MAX_MB * 1024 * 1024) return setErr(`File is larger than ${MAX_MB} MB.`);
    setBusy(true);
    const ext = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'bin';
    const path = `${folder}/${crypto.randomUUID()}.${ext}`;
    const { error } = await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type, upsert: false });
    setBusy(false);
    if (error) return setErr(error.message);
    onDone(supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl);
  }
  return (
    <div className="flex flex-col gap-1">
      <button type="button" disabled={busy || !backendConfigured} onClick={() => ref.current?.click()} className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-xs hover:bg-white/10 disabled:opacity-50" title={backendConfigured ? '' : 'Connect Supabase to upload'}>
        {busy ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />} Upload
      </button>
      <input ref={ref} type="file" accept={accept} hidden onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ''; }} />
      {err && <span className="text-xs text-rose-400">{err}</span>}
    </div>
  );
}

/* ---------------- Generic editor ---------------- */
const lbl = 'mb-1 block text-xs font-medium uppercase tracking-wider text-slate-400';
const inp = 'w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-blue-400';

function Field({ k, v, onChange, parentKey }: { k: string; v: any; onChange: (v: any) => void; parentKey?: string }) {
  const label = k.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase());
  const isImg = IMAGE_KEYS.has(k) || (parentKey && IMAGE_KEYS.has(parentKey) && typeof v === 'string');
  const isFile = FILE_KEYS.has(k);

  if (typeof v === 'boolean')
    return (
      <label className="flex items-center gap-3 py-1 text-sm text-white">
        <input type="checkbox" checked={v} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4" /> {label}
        <span className="text-xs text-slate-400">{k === 'published' ? (v ? '(live)' : '(hidden)') : ''}</span>
      </label>
    );

  if (typeof v === 'string') {
    if (k === 'status')
      return (
        <div><label className={lbl}>{label}</label>
          <select value={v} onChange={(e) => onChange(e.target.value)} className={inp}>
            {['deployed', 'prototype', 'concept', 'coming-soon'].map((s) => <option key={s} value={s} className="text-black">{s}</option>)}
          </select>
        </div>
      );
    const long = LONG_KEYS.has(k) || v.length > 90;
    return (
      <div>
        <label className={lbl}>{label}</label>
        <div className="flex items-start gap-2">
          {long ? <textarea value={v} rows={4} onChange={(e) => onChange(e.target.value)} className={inp} /> : <input value={v} onChange={(e) => onChange(e.target.value)} list={k === 'categories' || parentKey === 'categories' ? 'cats' : undefined} className={inp} />}
          {(isImg || isFile) && <Uploader folder={isFile ? 'resume' : 'images'} accept={isFile ? 'application/pdf' : 'image/jpeg,image/png,image/webp'} onDone={onChange} />}
        </div>
        {isImg && v && <img src={v} alt="" className="mt-2 h-20 rounded-lg border border-white/10 object-cover" />}
      </div>
    );
  }
  if (typeof v === 'number') return <div><label className={lbl}>{label}</label><input type="number" value={v} onChange={(e) => onChange(Number(e.target.value))} className={inp} /></div>;

  if (Array.isArray(v)) return <ArrayEditor label={label} k={k} v={v} onChange={onChange} />;
  if (v && typeof v === 'object')
    return (
      <fieldset className="space-y-4 rounded-xl border border-white/10 p-4">
        <legend className="px-2 text-sm font-semibold text-white">{label}</legend>
        {Object.keys(v).map((kk) => <Field key={kk} k={kk} v={v[kk]} parentKey={k} onChange={(nv) => onChange({ ...v, [kk]: nv })} />)}
      </fieldset>
    );
  return null;
}

function ArrayEditor({ label, k, v, onChange }: { label: string; k: string; v: any[]; onChange: (v: any[]) => void }) {
  const [open, setOpen] = useState<Record<number, boolean>>({});
  const primitive = v.length === 0 || typeof v[0] !== 'object';
  const defaultTemplate = useMemo(() => {
    const d = DEFAULT[k];
    return Array.isArray(d) && d.length ? d[0] : undefined;
  }, [k]);
  const move = (i: number, d: number) => { const n = [...v]; const j = i + d; if (j < 0 || j >= n.length) return; [n[i], n[j]] = [n[j], n[i]]; onChange(n); };
  const add = () => {
    if (primitive) return onChange([...v, '']);
    const tpl = v[0] ?? defaultTemplate ?? {};
    const item = blankLike(tpl);
    if ('slug' in item) { item.id = `p${Date.now()}`; item.status = 'concept'; item.accent = '#3b82f6'; item.categories = []; }
    onChange([...v, item]);
  };
  const title = (it: any, i: number) => (typeof it === 'object' ? it.title || it.role || it.category || it.label || it.name || `Item ${i + 1}` : it);
  return (
    <div>
      <div className="mb-2 flex items-center justify-between"><span className={lbl + ' !mb-0'}>{label} ({v.length})</span>
        <button type="button" onClick={add} className="inline-flex items-center gap-1 rounded-lg bg-blue-500/20 px-3 py-1.5 text-xs text-blue-200 hover:bg-blue-500/30"><Plus size={14} /> Add</button></div>
      <div className="space-y-2">
        {v.map((it, i) => (
          <div key={i} className="rounded-xl border border-white/10 bg-white/[0.02]">
            <div className="flex items-center gap-1 px-3 py-2">
              {!primitive && <button type="button" onClick={() => setOpen({ ...open, [i]: !open[i] })} className="mr-1 text-slate-300" aria-label="Toggle">{open[i] ? <ChevronDown size={16} /> : <ChevronRight size={16} />}</button>}
              {primitive ? <div className="flex-1"><Field k={k} parentKey={k} v={it} onChange={(nv) => { const n = [...v]; n[i] = nv; onChange(n); }} /></div> : <span className="flex-1 truncate text-sm font-medium text-white">{String(title(it, i))}{'published' in it && !it.published ? ' · (unpublished)' : ''}{'visible' in it && !it.visible ? ' · (hidden)' : ''}</span>}
              <button type="button" onClick={() => move(i, -1)} aria-label="Move up" className="p-1.5 text-slate-300 hover:text-white"><ArrowUp size={15} /></button>
              <button type="button" onClick={() => move(i, 1)} aria-label="Move down" className="p-1.5 text-slate-300 hover:text-white"><ArrowDown size={15} /></button>
              <button type="button" onClick={() => { if (confirm('Remove this item?')) onChange(v.filter((_, j) => j !== i)); }} aria-label="Remove" className="p-1.5 text-rose-300 hover:text-rose-200"><Trash2 size={15} /></button>
            </div>
            {!primitive && open[i] && (
              <div className="space-y-4 border-t border-white/10 p-4">
                {Object.keys(it).map((kk) => <Field key={kk} k={kk} v={it[kk]} parentKey={k} onChange={(nv) => { const n = [...v]; n[i] = { ...it, [kk]: nv }; if (kk === 'title' && 'slug' in it && !it.slug) n[i].slug = slugify(nv); onChange(n); }} />)}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------- Page ---------------- */
type Row = { key: string; draft: any; published: any };

function Panel({ session }: { session: Session }) {
  const [rows, setRows] = useState<Record<string, Row>>({});
  const [tab, setTab] = useState('profile');
  const [local, setLocal] = useState<Record<string, any>>({});
  const [msg, setMsg] = useState<{ t: 'ok' | 'err'; m: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [showPrev, setShowPrev] = useState(false);
  const [messages, setMessages] = useState<any[]>([]);
  const [prevKey, setPrevKey] = useState(0);

  const load = useCallback(async () => {
    if (!supabase) return;
    const { data, error } = await supabase.rpc('admin_content');
    if (error) return setMsg({ t: 'err', m: error.message });
    const r: Record<string, Row> = {};
    (data ?? []).forEach((x: any) => (r[x.key] = x));
    setRows(r);
    setLocal({});
  }, []);
  useEffect(() => { load(); }, [load]);

  const current = (key: string) => local[key] ?? rows[key]?.draft ?? clone(DEFAULT[key]);
  const dirty = (key: string) => key in local;
  const flash = (t: 'ok' | 'err', m: string) => { setMsg({ t, m }); setTimeout(() => setMsg(null), 5000); };

  async function saveDraft(key: string) {
    if (!supabase) return;
    setBusy(true);
    const { error } = await supabase.from('site_content').upsert({ key, draft: current(key), updated_at: new Date().toISOString() }, { onConflict: 'key' });
    setBusy(false);
    if (error) return flash('err', error.message);
    flash('ok', `Draft saved for “${key}”.`);
    await load();
    setPrevKey((k) => k + 1);
  }
  async function publish(key: string) {
    if (!supabase) return;
    if (!confirm(`Publish “${key}” to the public website?`)) return;
    setBusy(true);
    const body = current(key);
    const { error } = await supabase.from('site_content').upsert({ key, draft: body, published: body, updated_at: new Date().toISOString() }, { onConflict: 'key' });
    setBusy(false);
    if (error) return flash('err', error.message);
    flash('ok', `Published “${key}”. Public visitors will see it on next load.`);
    await load();
  }
  async function loadMessages() {
    if (!supabase) return;
    const { data, error } = await supabase.from('contact_messages').select('*').order('created_at', { ascending: false }).limit(100);
    if (error) return flash('err', error.message);
    setMessages(data ?? []);
  }
  useEffect(() => { if (tab === 'messages') loadMessages(); }, [tab]);

  const state = (key: string) => {
    const r = rows[key];
    if (!r?.published) return 'never published';
    return JSON.stringify(r.draft ?? null) === JSON.stringify(r.published) ? 'published' : 'draft differs from live';
  };

  return (
    <div className="min-h-screen bg-[#060914] text-white">
      <datalist id="cats">{CATEGORIES.map((c) => <option key={c} value={c} />)}</datalist>
      <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#0b1020]/95 px-4 py-3 backdrop-blur">
        <div><p className="font-display text-lg font-bold">Admin · Content Manager</p><p className="text-xs text-slate-400">{session.user.email}</p></div>
        <div className="flex gap-2">
          <button onClick={() => setShowPrev((s) => !s)} className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-sm hover:bg-white/10"><Eye size={16} /> {showPrev ? 'Hide preview' : 'Preview draft'}</button>
          <Link to="/" className="rounded-lg border border-white/15 px-3 py-2 text-sm hover:bg-white/10">View site</Link>
          <button onClick={() => supabase?.auth.signOut()} className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-sm hover:bg-white/10"><LogOut size={16} /> Sign out</button>
        </div>
      </header>

      <div className={`grid gap-6 p-4 ${showPrev ? 'xl:grid-cols-2' : 'lg:grid-cols-[240px_1fr]'}`}>
        <nav className={`${showPrev ? 'flex flex-wrap gap-2' : 'flex gap-2 overflow-x-auto lg:flex-col'}`} aria-label="Sections">
          {[...SECTIONS, { key: 'messages', label: 'Contact messages' }].map((s) => (
            <button key={s.key} onClick={() => setTab(s.key)} className={`shrink-0 rounded-lg px-3 py-2 text-left text-sm ${tab === s.key ? 'bg-blue-500/25 text-white' : 'text-slate-300 hover:bg-white/5'}`}>
              {s.label}{dirty(s.key) && <span className="ml-2 text-amber-300">●</span>}
            </button>
          ))}
        </nav>

        <div className="min-w-0 space-y-4">
          {msg && <p role="status" className={`rounded-lg border p-3 text-sm ${msg.t === 'ok' ? 'border-emerald-400/30 bg-emerald-400/10 text-emerald-200' : 'border-rose-400/30 bg-rose-400/10 text-rose-200'}`}>{msg.m}</p>}

          {tab === 'messages' ? (
            <div className="space-y-3">
              <h2 className="text-xl font-semibold">Contact messages</h2>
              {messages.length === 0 && <p className="text-slate-400">No messages yet.</p>}
              {messages.map((m) => (
                <article key={m.id} className="rounded-xl border border-white/10 p-4">
                  <p className="font-medium">{m.subject}</p>
                  <p className="text-sm text-slate-400">{m.name} · <a className="underline" href={`mailto:${m.email}`}>{m.email}</a> · {new Date(m.created_at).toLocaleString()}</p>
                  <p className="mt-2 whitespace-pre-wrap text-sm text-slate-200">{m.message}</p>
                </article>
              ))}
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div><h2 className="text-xl font-semibold">{SECTIONS.find((s) => s.key === tab)?.label}</h2><p className="text-xs text-slate-400">Status: {state(tab)}</p></div>
                <div className="flex gap-2">
                  <button disabled={busy || !dirty(tab)} onClick={() => saveDraft(tab)} className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-4 py-2 text-sm hover:bg-white/10 disabled:opacity-40"><Save size={16} /> Save draft</button>
                  <button disabled={busy} onClick={async () => { if (dirty(tab)) await saveDraft(tab); await publish(tab); }} className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-500 to-violet-600 px-4 py-2 text-sm font-semibold disabled:opacity-40"><Send size={16} /> Publish</button>
                </div>
              </div>
              <div className="space-y-5 rounded-2xl border border-white/10 p-4 sm:p-6">
                {(() => {
                  const val = current(tab);
                  const set = (nv: any) => setLocal({ ...local, [tab]: nv });
                  if (Array.isArray(val)) return <ArrayEditor label={tab} k={tab} v={val} onChange={set} />;
                  return Object.keys(val).map((kk) => <Field key={kk} k={kk} v={val[kk]} parentKey={tab} onChange={(nv) => set({ ...val, [kk]: nv })} />);
                })()}
              </div>
            </>
          )}
        </div>
        {showPrev && (
          <div className="sticky top-20 hidden h-[calc(100vh-6rem)] overflow-hidden rounded-2xl border border-white/10 xl:block">
            <iframe key={prevKey} title="Draft preview" src="/?__preview=1" className="h-full w-full bg-black" />
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------------- Auth gate ---------------- */
export default function Admin() {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [adminErr, setAdminErr] = useState('');
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    document.title = 'Admin';
    let m = document.querySelector('meta[name="robots"]');
    if (!m) { m = document.createElement('meta'); m.setAttribute('name', 'robots'); document.head.appendChild(m); }
    m.setAttribute('content', 'noindex,nofollow');
    if (!supabase) return setReady(true);
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true); });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  // Authorization is decided server-side (`is_admin()` checks the admins table by auth.uid()).
  useEffect(() => {
    if (!session || !supabase) {
      setIsAdmin(null);
      setAdminErr('');
      return;
    }
    supabase.rpc('is_admin').then(({ data, error }) => {
      if (error) {
        setIsAdmin(false);
        setAdminErr(error.message);
        return;
      }
      setAdminErr('');
      setIsAdmin(data === true);
    });
  }, [session]);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    setBusy(true); setErr('');
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: pw });
    setBusy(false);
    if (error) setErr(error.message || 'Sign-in failed. Check your email and password.');
  }

  const shell = (children: React.ReactNode) => (
    <div className="relative grid min-h-screen place-items-center overflow-hidden bg-[#060914] p-4 text-white">
      <div aria-hidden className="pointer-events-none absolute -top-32 left-1/4 h-96 w-96 rounded-full bg-electric/15 blur-[130px]" />
      <div aria-hidden className="pointer-events-none absolute -bottom-32 right-1/4 h-96 w-96 rounded-full bg-violet/15 blur-[130px]" />
      <div className="relative w-full max-w-lg rounded-3xl border border-white/10 bg-white/[0.04] p-8 shadow-2xl backdrop-blur-xl">{children}</div>
    </div>
  );

  if (!ready) return shell(<p className="text-center text-slate-400">Loading…</p>);
  if (!backendConfigured)
    return shell(
      <div className="space-y-5">
        <div>
          <p className="font-display text-xs font-semibold uppercase tracking-[0.28em] text-cyan-300">Setup required</p>
          <h1 className="mt-2 font-display text-2xl font-bold">Connect Supabase to unlock Admin</h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            For security, editing and file uploads require server-side authentication. Complete these one-time steps:
          </p>
        </div>
        <ol className="space-y-3 rounded-2xl border border-white/10 bg-black/25 p-4 text-sm text-slate-200">
          <li className="flex gap-3">
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-blue-500/20 text-xs font-bold text-blue-300">1</span>
            <span>Create a project at <span className="text-cyan-300">supabase.com</span> and add your owner user under <strong>Authentication → Users</strong>.</span>
          </li>
          <li className="flex gap-3">
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-blue-500/20 text-xs font-bold text-blue-300">2</span>
            <span>Run <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs">supabase/schema.sql</code> in the SQL Editor, then run the last commented <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs">insert into public.admins</code> line with your email.</span>
          </li>
          <li className="flex gap-3">
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-blue-500/20 text-xs font-bold text-blue-300">3</span>
            <span>Copy <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs">.env.example</code> to <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs">.env</code>, add your Project URL &amp; anon key, and restart the dev server.</span>
          </li>
        </ol>
        <p className="text-xs text-slate-400">
          Want to edit without Supabase right now? Update <code className="text-slate-200">src/data/defaultContent.json</code> and changes will appear immediately.
        </p>
        <div className="flex items-center gap-3 pt-1">
          <Link to="/" className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-blue-500 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-95">
            Back to site
          </Link>
        </div>
      </div>,
    );
  if (!session)
    return shell(
      <form onSubmit={login} className="space-y-4">
        <h1 className="font-display text-2xl font-bold">Owner sign-in</h1>
        <div><label htmlFor="em" className={lbl}>Email</label><input id="em" type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} className={inp} /></div>
        <div>
          <label htmlFor="pw" className={lbl}>Password</label>
          <div className="relative">
            <input id="pw" type={showPw ? 'text' : 'password'} required autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} className={inp + ' pr-10'} />
            <button type="button" onClick={() => setShowPw((s) => !s)} aria-label={showPw ? 'Hide password' : 'Show password'} className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white">
              {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>
        {err && <p role="alert" className="text-sm text-rose-400">{err}</p>}
        <button disabled={busy} className="w-full rounded-lg bg-gradient-to-r from-blue-500 to-violet-600 py-2.5 font-semibold disabled:opacity-50">{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>,
    );
  if (isAdmin === null) return shell(<p className="text-center text-slate-400">Verifying access…</p>);
  if (!isAdmin)
    return shell(
      <div className="space-y-4">
        <h1 className="font-display text-2xl font-bold">{adminErr ? 'Database setup incomplete' : 'Not authorized'}</h1>
        {adminErr ? (
          <p className="text-sm text-slate-300">
            You signed in as <strong>{session.user.email}</strong>, but the admin check failed: <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs text-rose-300">{adminErr}</code>. Run <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs">supabase/schema.sql</code> in your Supabase SQL Editor first.
          </p>
        ) : (
          <p className="text-sm text-slate-300">
            You signed in as <strong>{session.user.email}</strong>, but this account is not yet registered in <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs">public.admins</code>. Run the final <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs">insert into public.admins</code> SQL line in Supabase SQL Editor.
          </p>
        )}
        <button onClick={() => supabase?.auth.signOut()} className="rounded-lg border border-white/15 px-4 py-2 text-sm hover:bg-white/10">Sign out</button>
      </div>,
    );
  return <Panel session={session} />;
}
