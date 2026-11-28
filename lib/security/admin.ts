import type { User } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/server'
import { isAdminUser } from '@/lib/security/admin-role'

export { isAdminUser }

/** For route handlers: returns the admin user, or null when the caller is not an admin. */
export async function getAdminUser(): Promise<User | null> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  return isAdminUser(user) ? user : null
}
