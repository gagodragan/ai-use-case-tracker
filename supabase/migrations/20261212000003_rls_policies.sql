-- AI Use-Case Tracker: Row Level Security

alter table public.departments enable row level security;
alter table public.profiles    enable row level security;
alter table public.use_cases   enable row level security;

-- departments ---------------------------------------------------------------
-- Logged-in users can read departments. The anon role can read them too so the
-- sign-up form can show the department dropdown before the user has an account.
-- Department names are not sensitive. Nobody writes departments from the app.
create policy "departments readable by everyone"
  on public.departments for select
  to anon, authenticated
  using (true);

-- profiles ------------------------------------------------------------------
-- Users read their own profile; managers read all (to show authors' names).
create policy "profiles: read own or manager reads all"
  on public.profiles for select
  to authenticated
  using (id = (select auth.uid()) or (select public.is_manager()));

-- Users may update their own profile (full_name, department). Role changes are
-- blocked by the guard_profile_update trigger.
create policy "profiles: update own"
  on public.profiles for update
  to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- No insert policy: profiles are created only by the handle_new_user trigger.
-- No delete policy: profiles go away with the auth user (on delete cascade).

-- use_cases -----------------------------------------------------------------
create policy "use_cases: read own or manager reads all"
  on public.use_cases for select
  to authenticated
  using (user_id = (select auth.uid()) or (select public.is_manager()));

create policy "use_cases: insert own"
  on public.use_cases for insert
  to authenticated
  with check (user_id = (select auth.uid()));

-- Employees update their own rows; managers update any row. Which columns each
-- may change is enforced by the guard_use_case_update trigger.
create policy "use_cases: update own or manager"
  on public.use_cases for update
  to authenticated
  using (user_id = (select auth.uid()) or (select public.is_manager()))
  with check (user_id = (select auth.uid()) or (select public.is_manager()));

create policy "use_cases: delete own"
  on public.use_cases for delete
  to authenticated
  using (user_id = (select auth.uid()));

-- Lock down direct execution of trigger functions; is_manager is used inside policies.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
