-- Careers roles. The table the admin careers page and getJobPostings() use. It was defined in
-- legacy migration 004 but never created in production, so the careers page always had no roles.
-- Columns match legacy 004 and the JobPosting type in lib/data/fetchers.ts.

create table if not exists public.job_postings (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  location text not null,
  employment_type text,
  salary_min numeric(10, 2),
  salary_max numeric(10, 2),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint job_postings_salary_range check (salary_min is null or salary_max is null or salary_min <= salary_max)
);

create index if not exists job_postings_active_created_idx on public.job_postings (is_active, created_at desc);

alter table public.job_postings enable row level security;

drop policy if exists "Public can read active job_postings" on public.job_postings;
create policy "Public can read active job_postings" on public.job_postings
  for select to anon, authenticated using (is_active);

drop policy if exists "Admins manage job_postings" on public.job_postings;
create policy "Admins manage job_postings" on public.job_postings
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
