-- Grant or check the admin role. Run in the Supabase SQL editor (it runs with the
-- service role). Replace the email address; do not commit real addresses here.

-- 1. See who has an account, and who is already an admin.
select email, created_at, last_sign_in_at, raw_app_meta_data ->> 'role' as role
from auth.users
order by created_at;

-- 2. Make one account an admin.
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role": "admin"}'::jsonb
where email = 'owner@example.com';

-- 3. Remove admin from an account (for example, one you do not recognise).
-- update auth.users
-- set raw_app_meta_data = raw_app_meta_data - 'role'
-- where email = 'someone@example.com';

-- The user must sign out and back in before the role is in their session token.
