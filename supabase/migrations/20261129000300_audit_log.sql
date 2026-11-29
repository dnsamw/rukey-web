-- Audit log: who changed what, and when.
--
-- Every insert, update and delete on the site content tables records the signed-in user
-- (auth.uid() and the email in their token) and the changed columns' old and new values.
-- For the inbox tables (quote_requests, contact_messages) it records only status changes and
-- deletions, never the visitor's details, so deleting a submission really removes them.
-- New form submissions are not logged: they come from visitors, not admins.
-- Changes made with the service-role key or in the SQL editor have no user: actor_id is null.
--
-- Admins can read the log; nobody can change it through the API. Only the trigger writes.

create table if not exists public.audit_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  actor_id uuid,
  actor_email text,
  table_name text not null,
  row_id text,
  action text not null check (action in ('INSERT', 'UPDATE', 'DELETE')),
  changes jsonb
);

comment on table public.audit_log is
  'Who changed site content or inbox status, and when. Written only by public.audit_row_change().';

create index if not exists audit_log_at_idx on public.audit_log (at desc);
create index if not exists audit_log_row_idx on public.audit_log (table_name, row_id);
create index if not exists audit_log_actor_idx on public.audit_log (actor_id, at desc);

alter table public.audit_log enable row level security;

drop policy if exists "Admins read audit_log" on public.audit_log;
create policy "Admins read audit_log" on public.audit_log
  for select to authenticated using (public.is_admin());

revoke insert, update, delete, truncate on public.audit_log from anon, authenticated;

create or replace function public.audit_row_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  old_row jsonb := case when tg_op <> 'INSERT' then to_jsonb(old) end;
  new_row jsonb := case when tg_op <> 'DELETE' then to_jsonb(new) end;
  diff jsonb := '{}'::jsonb;
  col text;
begin
  if tg_argv[0] = 'inbox' then
    if tg_op = 'INSERT' then
      return null;
    elsif tg_op = 'UPDATE' then
      if new_row -> 'status' is not distinct from old_row -> 'status' then
        return null;
      end if;
      diff := jsonb_build_object('status', jsonb_build_object('old', old_row -> 'status', 'new', new_row -> 'status'));
    else
      diff := jsonb_build_object('status', old_row -> 'status');
    end if;
  elsif tg_op = 'UPDATE' then
    for col in select jsonb_object_keys(new_row) loop
      if col <> 'updated_at' and new_row -> col is distinct from old_row -> col then
        diff := diff || jsonb_build_object(col, jsonb_build_object('old', old_row -> col, 'new', new_row -> col));
      end if;
    end loop;
    if diff = '{}'::jsonb then
      return null;
    end if;
  else
    diff := coalesce(new_row, old_row);
  end if;

  insert into public.audit_log (actor_id, actor_email, table_name, row_id, action, changes)
  values (
    auth.uid(),
    auth.jwt() ->> 'email',
    tg_table_name,
    coalesce(new_row ->> 'id', old_row ->> 'id'),
    tg_op,
    diff
  );
  return null;
end;
$$;

revoke execute on function public.audit_row_change() from public, anon, authenticated;

do $$
declare
  t text;
begin
  foreach t in array array['banners', 'hero_slides', 'services', 'site_settings', 'testimonials', 'job_postings'] loop
    execute format('drop trigger if exists audit_row_change on public.%I', t);
    execute format(
      'create trigger audit_row_change after insert or update or delete on public.%I
         for each row execute function public.audit_row_change(%L)', t, 'content');
  end loop;
  foreach t in array array['quote_requests', 'contact_messages'] loop
    execute format('drop trigger if exists audit_row_change on public.%I', t);
    execute format(
      'create trigger audit_row_change after update or delete on public.%I
         for each row execute function public.audit_row_change(%L)', t, 'inbox');
  end loop;
end $$;
