-- AI Use-Case Tracker: table privileges for the Data API roles
--
-- Newer Supabase projects no longer grant SELECT/INSERT/UPDATE/DELETE on new public
-- tables to anon/authenticated automatically. Without these grants every request fails
-- with "permission denied for table ..." (42501) before RLS is even checked.
--
-- Grants only open the door; RLS policies (000003) and guard triggers (000002) still
-- decide which rows and columns each user may touch. Only the operations that have a
-- policy are granted.

-- departments: public list for the sign-up dropdown
grant select on public.departments to anon, authenticated;

-- profiles: read own (manager reads all), update own (role guarded by trigger).
-- Inserts happen only through the handle_new_user trigger (security definer).
grant select, update on public.profiles to authenticated;

-- use_cases: employees manage their own rows, managers read all and review
grant select, insert, update, delete on public.use_cases to authenticated;
