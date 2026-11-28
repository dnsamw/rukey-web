-- 012: restrict every write to admins.
--
-- Before this migration, the policies only checked auth.role() = 'authenticated', and
-- public sign-up was enabled, so anyone could create an account and edit the site.
-- Now an admin is a user whose app_metadata.role is 'admin'. app_metadata can be set
-- only with the service-role key (SQL editor or dashboard), never by the user.
--
-- ORDER MATTERS. Run these in this order:
--   1. Supabase dashboard → Authentication → Sign In / Providers: turn OFF "Allow new users to sign up".
--   2. supabase/scripts/grant-admin.sql for each real admin account.
--   3. Deploy the app (middleware and API routes check the same role; the public forms
--      now insert through the server, so they no longer need anon insert rights).
--   4. Admins sign out and back in, so their session token carries the role.
--   5. This migration.
-- Running it before the deploy breaks the old code's quote/contact forms, which insert
-- from the browser; running it before step 2 or 4 stops the admin panel saving.
--
-- Safe to re-run: it drops every existing policy on the listed tables (their names in the
-- live database are not recorded in this repo) and recreates the intended set.

create or replace function public.is_admin()
returns boolean
language sql
stable
set search_path = ''
as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false)
$$;

comment on function public.is_admin() is
  'True when the caller''s JWT has app_metadata.role = admin. Used by RLS policies.';

do $$
declare
  t text;
  p record;
  -- Site content: anyone may read, only admins may change.
  public_read text[] := array['hero_slides', 'services', 'testimonials', 'job_postings', 'banners', 'site_settings'];
  -- Visitor submissions: only admins may read or change. The public forms insert through
  -- the app's API routes with the service-role key, which bypasses RLS.
  admin_only text[] := array['quote_requests', 'contact_messages'];
begin
  foreach t in array public_read || admin_only loop
    if to_regclass(format('public.%I', t)) is null then
      raise notice 'skipping public.%: table does not exist', t;
      continue;
    end if;

    execute format('alter table public.%I enable row level security', t);

    for p in select policyname from pg_policies where schemaname = 'public' and tablename = t loop
      execute format('drop policy %I on public.%I', p.policyname, t);
    end loop;

    if t = any (public_read) then
      -- Tables with an is_active flag (services, hero_slides, testimonials) show the
      -- public only active rows, as before. Admins see every row through the policy below.
      if exists (
        select 1 from information_schema.columns
        where table_schema = 'public' and table_name = t and column_name = 'is_active'
      ) then
        execute format(
          'create policy %I on public.%I for select to anon, authenticated using (is_active)',
          'Public can read active ' || t, t
        );
      else
        execute format(
          'create policy %I on public.%I for select to anon, authenticated using (true)',
          'Public can read ' || t, t
        );
      end if;
    end if;

    execute format(
      'create policy %I on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())',
      'Admins manage ' || t, t
    );
  end loop;
end $$;

-- Storage: the admin panel uploads through /api/upload with the service-role key, so no
-- signed-in user needs direct write access to the media bucket. Drop write policies that
-- mention the bucket and allow admins only. Public URLs keep working: the bucket is public.
do $$
declare
  p record;
begin
  for p in
    select policyname
    from pg_policies
    where schemaname = 'storage'
      and tablename = 'objects'
      and cmd in ('INSERT', 'UPDATE', 'DELETE', 'ALL')
      and (coalesce(qual, '') || coalesce(with_check, '')) like '%media%'
  loop
    execute format('drop policy %I on storage.objects', p.policyname);
  end loop;

  drop policy if exists "Admins manage media" on storage.objects;
  create policy "Admins manage media" on storage.objects
    for all to authenticated
    using (bucket_id = 'media' and public.is_admin())
    with check (bucket_id = 'media' and public.is_admin());

  -- Anything left that lets signed-in users write to storage needs a human look.
  for p in
    select policyname, cmd
    from pg_policies
    where schemaname = 'storage'
      and tablename = 'objects'
      and cmd in ('INSERT', 'UPDATE', 'DELETE', 'ALL')
      and policyname <> 'Admins manage media'
  loop
    raise warning 'review storage policy "%" (%): it may still allow non-admin writes', p.policyname, p.cmd;
  end loop;
end $$;
