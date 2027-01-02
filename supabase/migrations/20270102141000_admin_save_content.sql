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
