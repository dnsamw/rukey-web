import type { User } from '@supabase/supabase-js'

/**
 * A user is an admin only when `app_metadata.role` is `admin`.
 * `app_metadata` can be written only with the service-role key, so a user who
 * signs up through the public auth API can never grant it to themselves.
 * The database checks the same claim in `public.is_admin()` (migration 012).
 *
 * Kept free of server-only imports so middleware and client components can use it.
 */
export function isAdminUser(user: Pick<User, 'app_metadata'> | null | undefined): boolean {
  return user?.app_metadata?.role === 'admin'
}
