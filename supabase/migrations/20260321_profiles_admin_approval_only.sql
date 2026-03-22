-- Enforce admin-panel-only approval flow for profiles.
-- New profile rows are created by trigger on auth.users.

DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;

-- Optional explicit admin insert policy (useful for manual admin seeding/imports).
DROP POLICY IF EXISTS "Admins can insert profiles" ON public.profiles;
CREATE POLICY "Admins can insert profiles"
ON public.profiles
FOR INSERT
WITH CHECK (public.is_admin());
