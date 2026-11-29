#!/usr/bin/env bash
# Copy the production site content into the DEV Supabase project.
#
# Copies: the public schema (tables, constraints, RLS policies, grants, triggers), the rows of the
# content tables and production's migration history. Does NOT copy visitor submissions
# (quote_requests, contact_messages), the audit log, user accounts or storage files: copied
# content keeps pointing at production's public image URLs.
#
# It only ever READS production and only ever WRITES to the dev project (refs hard-coded below).
# Every run resets dev's public schema, so dev-only changes there are lost.
#
# Needs PostgreSQL client tools (pg_dump/psql 17 or newer) and rukey-web/.env.db with:
#   PROD_DB_URL=postgresql://postgres:PASSWORD@db.<prod-ref>.supabase.co:5432/postgres
#   DEV_DB_URL=postgresql://postgres:PASSWORD@db.<dev-ref>.supabase.co:5432/postgres
# The direct db.* hosts are IPv6-only on the free plan, so this script connects through the
# session pooler using the password from those URLs. Passwords may contain '@'.
#
# Afterwards dev matches production exactly, including which migrations are applied. Apply
# migrations that are not in production yet with: bash supabase/scripts/db.sh dev db push
#
# Usage: bash supabase/scripts/copy-prod-to-dev.sh
set -euo pipefail

PROD_REF=vdoixgjyzhloezcxxejd
DEV_REF=uawzebttvmibyvabcdhq
POOLER=aws-1-ap-southeast-1.pooler.supabase.com
CONTENT_TABLES=(banners hero_slides services site_settings testimonials job_postings)

cd "$(dirname "$0")/../.."
[ -f .env.db ] || { echo ".env.db not found in $(pwd)" >&2; exit 1; }
for tool in pg_dump psql; do command -v "$tool" >/dev/null || { echo "$tool not on PATH" >&2; exit 1; }; done

# Set libpq variables for one project from its URL in .env.db, without the URL ever
# reaching a command line (a password with '@' breaks URL parsing in psql).
use() {
  local var=$1 ref=$2 url rest
  url=$(grep "^$var=" .env.db | cut -d= -f2- | tr -d '\r"'"'")
  [ -n "$url" ] || { echo "$var missing from .env.db" >&2; exit 1; }
  [[ $url == *"$ref"* ]] || { echo "$var does not point at project $ref: refusing" >&2; exit 1; }
  rest=${url#*://}; rest=${rest%@*}
  export PGPASSWORD=${rest#*:} PGUSER="postgres.$ref" PGHOST=$POOLER PGPORT=5432 PGDATABASE=postgres
  export PGSSLMODE=require PGCONNECT_TIMEOUT=15
}

work=$(mktemp -d); trap 'rm -rf "$work"' EXIT

echo "Reading production ($PROD_REF)..."
use PROD_DB_URL "$PROD_REF"
pg_dump --schema=public --schema-only --no-owner -f "$work/schema.raw.sql"
pg_dump --data-only --no-owner "${CONTENT_TABLES[@]/#/--table=public.}" -f "$work/data.sql"
pg_dump --data-only --no-owner --table=supabase_migrations.schema_migrations -f "$work/history.sql"
psql -XAt -c "select format('insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values (%L, %L, %L, %L, %L) on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;', id, name, public, file_size_limit, allowed_mime_types) from storage.buckets" > "$work/buckets.sql"

# pg_dump does not reproduce privileges that were revoked from Supabase's default grants (e.g.
# audit_log is read-only for anon/authenticated), so copy the API roles' table privileges as
# they are in production: revoke all, then grant exactly what production grants.
psql -XAt -c "
  select format('revoke all on table public.%I from anon, authenticated, service_role;', c.relname)
  from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind = 'r'
  union all
  select format('grant %s on table public.%I to %I;', string_agg(privilege_type, ', '), table_name, grantee)
  from information_schema.role_table_grants
  where table_schema = 'public' and grantee in ('anon', 'authenticated', 'service_role')
  group by table_name, grantee" > "$work/grants.sql"

# Storage policies live outside the public schema, and dropping is_admin() removes those that
# use it, so recreate production's storage.objects policies exactly. An empty search_path makes
# the policy expressions come out schema-qualified (public.is_admin()).
psql -XAtq -c "set search_path = ''" -c "
  select format('drop policy if exists %I on storage.objects;', policyname) from pg_policies
  where schemaname = 'storage' and tablename = 'objects'
  union all
  select format('create policy %I on storage.objects as %s for %s to %s%s%s;',
    policyname, permissive, cmd, array_to_string(roles, ', '),
    case when qual is not null then ' using (' || qual || ')' else '' end,
    case when with_check is not null then ' with check (' || with_check || ')' else '' end)
  from pg_policies where schemaname = 'storage' and tablename = 'objects'" > "$work/storage-policies.sql"

# The public schema already exists in dev, and postgres may not set supabase_admin's defaults.
grep -vE '^(CREATE SCHEMA public;|COMMENT ON SCHEMA public |ALTER DEFAULT PRIVILEGES )' "$work/schema.raw.sql" > "$work/schema.sql"

echo "Writing dev ($DEV_REF)..."
use DEV_DB_URL "$DEV_REF"
cat > "$work/reset.sql" <<'SQL'
-- Empty dev's public schema (tables, then functions such as is_admin and audit_row_change).
do $$
declare r record;
begin
  for r in select tablename from pg_tables where schemaname = 'public' loop
    execute format('drop table public.%I cascade', r.tablename);
  end loop;
  for r in select p.oid::regprocedure as fn from pg_proc p where p.pronamespace = 'public'::regnamespace loop
    execute format('drop function %s cascade', r.fn);
  end loop;
end $$;
-- Dev's migration history is replaced by production's.
create schema if not exists supabase_migrations;
create table if not exists supabase_migrations.schema_migrations (version text primary key, statements text[], name text);
truncate supabase_migrations.schema_migrations;
SQL

# Loading the content fires the audit triggers; the copy is not an admin action, so the
# audit log is emptied afterwards. All of it is one transaction: any error leaves dev as it was.
psql -X -q -v ON_ERROR_STOP=1 --single-transaction \
  -f "$work/reset.sql" \
  -f "$work/schema.sql" \
  -f "$work/data.sql" \
  -c "truncate public.audit_log restart identity" \
  -f "$work/grants.sql" \
  -f "$work/storage-policies.sql" \
  -f "$work/history.sql" \
  -f "$work/buckets.sql"

echo "Done. Dev tables:"
psql -XAt -c "select tablename from pg_tables where schemaname = 'public' order by 1"
echo "Dev now matches production. Apply newer local migrations with: bash supabase/scripts/db.sh dev db push"
