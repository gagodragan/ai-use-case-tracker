-- AI Use-Case Tracker: helper functions and triggers
--
-- Why triggers: RLS decides which ROWS a user may touch, not which COLUMNS.
-- Column-level rules (employees can't set status/manager_comment, nobody can
-- change their own role) are enforced here in BEFORE triggers.
--
-- auth.uid() is NULL when SQL runs from the Supabase dashboard / SQL editor or
-- with the service_role key. Those contexts are trusted (that's how the manager
-- role is assigned and how seed data is loaded), so the guards skip them.

-- Is the current user a manager? SECURITY DEFINER so it can read profiles
-- without recursing through the profiles RLS policies.
create or replace function public.is_manager()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'manager'
  );
$$;

-- Create a profile for every new auth user, from the sign-up metadata.
-- Role is always 'employee'; whatever the client sends for role is ignored.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  dept_text text := new.raw_user_meta_data ->> 'department_id';
  dept_id   uuid;
begin
  if dept_text ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    select id into dept_id from public.departments where id = dept_text::uuid;
  end if;

  insert into public.profiles (id, full_name, department_id, role)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(new.email, '@', 1)),
    dept_id,
    'employee'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Profiles: users can never change role (their own or anyone's) from the app,
-- and the id can't be changed.
create or replace function public.guard_profile_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if auth.uid() is null then
    return new; -- dashboard / SQL editor / service role
  end if;
  if new.role is distinct from old.role then
    raise exception 'You are not allowed to change the role' using errcode = '42501';
  end if;
  if new.id is distinct from old.id then
    raise exception 'You are not allowed to change the profile id' using errcode = '42501';
  end if;
  return new;
end;
$$;

create trigger guard_profile_update
  before update on public.profiles
  for each row execute function public.guard_profile_update();

-- Use cases, INSERT: non-managers always start at status 'Idea' with no comment,
-- and always as themselves.
create or replace function public.guard_use_case_insert()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if auth.uid() is null then
    return new;
  end if;
  new.user_id := auth.uid();
  if not public.is_manager() then
    new.status := 'Idea';
    new.manager_comment := null;
  end if;
  return new;
end;
$$;

create trigger guard_use_case_insert
  before insert on public.use_cases
  for each row execute function public.guard_use_case_insert();

-- Use cases, UPDATE:
--  * nobody can move a use case to another author
--  * employees cannot change status or manager_comment (even on their own rows)
--  * managers editing someone else's use case can change only status and manager_comment
--  * updated_at is refreshed on every change
create or replace function public.guard_use_case_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();

  if auth.uid() is null then
    return new;
  end if;

  if new.user_id is distinct from old.user_id or new.id is distinct from old.id
     or new.created_at is distinct from old.created_at then
    raise exception 'You are not allowed to change the author, id or created_at' using errcode = '42501';
  end if;

  if not public.is_manager() then
    if new.status is distinct from old.status
       or new.manager_comment is distinct from old.manager_comment then
      raise exception 'Only a manager can change status or manager_comment' using errcode = '42501';
    end if;
  elsif old.user_id <> auth.uid() then
    if new.title is distinct from old.title
       or new.problem is distinct from old.problem
       or new.ai_tool is distinct from old.ai_tool
       or new.department_id is distinct from old.department_id
       or new.hours_saved_per_week is distinct from old.hours_saved_per_week then
      raise exception 'Managers can only change status and manager_comment on other users'' use cases' using errcode = '42501';
    end if;
  end if;

  return new;
end;
$$;

create trigger guard_use_case_update
  before update on public.use_cases
  for each row execute function public.guard_use_case_update();
