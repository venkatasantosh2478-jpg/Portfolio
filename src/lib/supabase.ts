import { createClient } from '@supabase/supabase-js';

const clean = (v?: string) => (v || '').trim().replace(/^['"]|['"]$/g, '').split(/\s+/)[0] || '';
const url = clean(import.meta.env.VITE_SUPABASE_URL as string | undefined);
const anon = clean(import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined);

/** Only the public anon/publishable key is ever used in the browser. Row Level Security protects all data. */
export const supabase = url && anon ? createClient(url, anon) : null;
export const backendConfigured = Boolean(supabase);
export const BUCKET = 'media';

export const ADMIN_SHORTCUT = ((import.meta.env.VITE_ADMIN_SHORTCUT as string) || 'ctrl+shift+k').toLowerCase();
export const ADMIN_LOGO_TAPS = Number(import.meta.env.VITE_ADMIN_LOGO_TAPS || 5);
