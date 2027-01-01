# Santosh — Portfolio

React + TypeScript + Vite + Tailwind + Framer Motion + React Three Fiber, with Supabase (Postgres, Auth, Storage) for content, contact messages and the hidden admin panel.

## Quick start

```bash
npm install
cp .env.example .env     # add your Supabase URL + anon key (optional for local preview)
npm run dev              # http://localhost:5173
npm run build            # type-check + production build into dist/
```

Without Supabase the site runs from `src/data/defaultContent.json` (the single source of truth for default content). The contact form and admin panel then show an honest "not connected" state.

## Connect Supabase (enables admin, contact form, uploads)

1. Create a Supabase project. In **Authentication → Providers → Email**, disable "Allow new users to sign up" after creating your one owner account.
2. Authentication → Users → **Add user** (your email + a strong password).
3. SQL editor → run [`supabase/schema.sql`](supabase/schema.sql). Then run the final commented `insert into public.admins …` statement to register yourself as the owner.
4. Put `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (the *anon/public* key only — never the service-role key) in `.env` / your host's environment variables.

Security model: the public key can only read *published* content (column privileges hide `draft`), insert rate-limited contact messages, and read public media. Every write, draft read, message read and file upload requires `is_admin()` — verified server-side via RLS on the `admins` table. The hidden shortcut/logo taps only navigate to `/admin`; they are not a security control.

## Admin panel

- Desktop: **Ctrl + Shift + K** (change with `VITE_ADMIN_SHORTCUT`, e.g. `ctrl+alt+p`).
- Mobile: tap the logo **5×** quickly (`VITE_ADMIN_LOGO_TAPS`).
- Each section has **Save draft**, **Preview draft** (side-by-side iframe) and **Publish**. Projects/experience/achievements also have a per-item `published` toggle. *Sections* controls navigation order and visibility.
- Uploads (photo, screenshots, certificates, resume PDF): JPG/PNG/WebP/PDF, max 8 MB, stored in the `media` bucket.

## Screenshots & resume

- `npm run screenshots [slug…]` re-captures the public pages of the live projects with your local Chrome (`public/projects/<slug>/*.webp`). Only pages reachable without login are captured.
- `npm run resume` regenerates `public/Santosh_Resume.pdf` and `resume/resume-source.md` from `src/data/defaultContent.json`. To change the downloadable PDF from the admin panel, upload a new PDF in **Profile → Resume Pdf**.

## Placeholders to fill in (nothing was invented)

Graduation year · Gemini ambassador dates and photos · SIH date/certificate · project contributions, tech stacks and challenges · Local Marts and EcoTriage URLs/screenshots · skills beyond Python and Java · sitemap domain (`public/sitemap.xml`).

## Testing

`node scripts/smoke-test.mjs` (after `npm run build`) visits every route on desktop and mobile, checks console errors, overflow, broken images, filters, detail pages, contact validation, the admin shortcut, the intro and reduced-motion behaviour, and writes screenshots to `test-output/`.
