-- AI Use-Case Tracker: departments
insert into public.departments (name) values
  ('Sales'), ('Marketing'), ('Finance'), ('HR'), ('IT')
on conflict (name) do nothing;
