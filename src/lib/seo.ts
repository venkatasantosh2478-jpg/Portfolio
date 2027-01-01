import { useEffect } from 'react';

const BASE = 'Santosh';
export function useSEO(title: string, description: string) {
  useEffect(() => {
    document.title = title ? `${title} — ${BASE}` : `${BASE} — Student | Developer | Innovator`;
    const set = (sel: string, attr: string, v: string) => document.head.querySelector(sel)?.setAttribute(attr, v);
    set('meta[name="description"]', 'content', description);
    set('meta[property="og:title"]', 'content', document.title);
    set('meta[property="og:description"]', 'content', description);
  }, [title, description]);
}
