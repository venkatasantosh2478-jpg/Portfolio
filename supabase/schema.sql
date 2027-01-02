-- Santosh portfolio — Supabase schema. Run once in the Supabase SQL editor.
-- After creating your owner account (Authentication → Users), run the last statement with your user's email.

create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

-- One JSON document per content section, with separate draft and published copies.
create table if not exists public.site_content (
  key text primary key check (key in ('profile','about','projects','skills','experience','achievements','resume','sections')),
  draft jsonb,
  published jsonb,
  updated_at timestamptz not null default now()
);

alter table public.admins enable row level security;
alter table public.site_content enable row level security;

-- Public visitors may read rows, but the draft column is hidden from them by column privileges below.
drop policy if exists "public read" on public.site_content;
create policy "public read" on public.site_content for select to anon, authenticated using (true);
drop policy if exists "owner insert" on public.site_content;
drop policy if exists "owner update" on public.site_content;
drop policy if exists "owner delete" on public.site_content;
create policy "owner insert" on public.site_content for insert to authenticated with check (public.is_admin());
create policy "owner update" on public.site_content for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "owner delete" on public.site_content for delete to authenticated using (public.is_admin());

-- Column privileges: nobody except the owner's RPC can read `draft`.
revoke all on public.site_content from anon, authenticated;
grant select (key, published, updated_at) on public.site_content to anon, authenticated;
grant insert, update, delete on public.site_content to authenticated;

create or replace function public.admin_content() returns table (key text, draft jsonb, published jsonb)
language sql stable security definer set search_path = public as $$
  select key, draft, published from public.site_content where public.is_admin();
$$;
revoke all on function public.admin_content() from public;
grant execute on function public.admin_content() to authenticated;

create or replace function public.admin_save_content(p_key text, p_draft jsonb, p_publish boolean default false)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then
    raise exception 'not authorized';
  end if;
  insert into public.site_content (key, draft, published, updated_at)
  values (p_key, p_draft, case when p_publish then p_draft else null end, now())
  on conflict (key) do update set
    draft = excluded.draft,
    published = case when p_publish then excluded.draft else public.site_content.published end,
    updated_at = now();
end;
$$;
revoke all on function public.admin_save_content(text, jsonb, boolean) from public;
grant execute on function public.admin_save_content(text, jsonb, boolean) to authenticated;

-- Contact form: anyone may insert (validated + rate limited); only the owner reads.
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 200),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]{2,}$' and char_length(email) <= 254),
  subject text not null check (char_length(subject) between 3 and 200),
  message text not null check (char_length(message) between 10 and 3000),
  created_at timestamptz not null default now()
);
alter table public.contact_messages enable row level security;
drop policy if exists "anyone can send" on public.contact_messages;
drop policy if exists "owner reads" on public.contact_messages;
drop policy if exists "owner deletes" on public.contact_messages;
create policy "anyone can send" on public.contact_messages for insert to anon, authenticated with check (true);
drop policy if exists "owner reads" on public.contact_messages;
create policy "owner reads" on public.contact_messages for select to authenticated using (public.is_admin());
create policy "owner deletes" on public.contact_messages for delete to authenticated using (public.is_admin());
revoke all on public.contact_messages from anon, authenticated;
grant insert (name, email, subject, message) on public.contact_messages to anon, authenticated;
grant select, delete on public.contact_messages to authenticated;

-- Server-side spam guard: max 3 messages per email per hour and 40 per hour overall.
create or replace function public.contact_rate_limit() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from contact_messages where lower(email) = lower(new.email) and created_at > now() - interval '1 hour') >= 3
     or (select count(*) from contact_messages where created_at > now() - interval '1 hour') >= 40 then
    raise exception 'rate limit exceeded';
  end if;
  return new;
end $$;
drop trigger if exists contact_rate_limit on public.contact_messages;
create trigger contact_rate_limit before insert on public.contact_messages for each row execute function public.contact_rate_limit();

-- Storage: public-read bucket, owner-only writes, images + PDF only, 8 MB max.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 8388608, array['image/jpeg','image/png','image/webp','application/pdf'])
on conflict (id) do update set file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "media public read" on storage.objects;
create policy "media public read" on storage.objects for select using (bucket_id = 'media');
drop policy if exists "media owner insert" on storage.objects;
drop policy if exists "media owner update" on storage.objects;
drop policy if exists "media owner delete" on storage.objects;
create policy "media owner insert" on storage.objects for insert to authenticated with check (bucket_id = 'media' and public.is_admin());
create policy "media owner update" on storage.objects for update to authenticated using (bucket_id = 'media' and public.is_admin());
create policy "media owner delete" on storage.objects for delete to authenticated using (bucket_id = 'media' and public.is_admin());

-- LAST STEP: register yourself as the owner (replace the email with the account you created).
-- insert into public.admins (user_id) select id from auth.users where email = 'venkatasantosh2478@gmail.com';
