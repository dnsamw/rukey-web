# Legacy migrations (history only)

These are the original migrations, 001 to 012. They are kept for history and are **not run** by the
Supabase CLI. The live database drifted from them: column names differ, `contact_messages` was never
in them, and `job_postings` (004) was never applied in production.

On 2026-11-29 they were replaced by `supabase/migrations/20261129000000_baseline.sql`, a dump of
production after 012 had been applied. New schema changes go in `supabase/migrations/` as
`<YYYYMMDDHHMMSS>_<name>.sql` and are applied with the CLI, on DEV first and then production.
See ADR 0008.
