import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import defaults from '../data/defaultContent.json';
import type { Content } from '../types';
import { supabase } from './supabase';

const DEFAULT = defaults as unknown as Content;
const KEYS = Object.keys(DEFAULT) as (keyof Content)[];

interface Ctx {
  content: Content;
  source: 'default' | 'supabase';
  reload: () => void;
}
const ContentCtx = createContext<Ctx>({ content: DEFAULT, source: 'default', reload: () => {} });
export const useContent = () => useContext(ContentCtx);

/** Merge helper: remote rows override defaults per top-level key. */
export function mergeContent(rows: { key: string; value: unknown }[]): Content {
  const out: any = { ...DEFAULT };
  for (const r of rows) if (KEYS.includes(r.key as keyof Content) && r.value != null) out[r.key] = r.value;
  return out as Content;
}

export function ContentProvider({ children, preview = false }: { children: ReactNode; preview?: boolean }) {
  const [content, setContent] = useState<Content>(DEFAULT);
  const [source, setSource] = useState<'default' | 'supabase'>('default');
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!supabase) return;
    let alive = true;
    (async () => {
      // Public visitors read only `published`. Preview mode (owner session) reads drafts via the owner-only RPC.
      let data: any[] | null = null;
      if (preview) {
        const r = await supabase.rpc('admin_content');
        data = r.error ? null : ((r.data as any[]) ?? []).map((x) => ({ key: x.key, value: x.draft ?? x.published }));
      } else {
        const r = await supabase.from('site_content').select('key, value:published');
        data = r.error ? null : (r.data as any[]);
      }
      if (!alive || !data) return;
      const rows = (data as any[]).filter((r) => r.value != null);
      if (rows.length) {
        setContent(mergeContent(rows));
        setSource('supabase');
      }
    })();
    return () => {
      alive = false;
    };
  }, [preview, tick]);

  const value = useMemo(() => ({ content, source, reload: () => setTick((t) => t + 1) }), [content, source]);
  return <ContentCtx.Provider value={value}>{children}</ContentCtx.Provider>;
}

export const publicUrl = (s: string) => s;
