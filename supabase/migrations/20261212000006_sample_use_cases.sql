-- AI Use-Case Tracker: sample data (13 use cases across 5 departments)
--
-- The spec asks for at least 10 sample use cases across at least 3 departments so
-- the dashboard shows real numbers. Use cases need an author (use_cases.user_id ->
-- profiles.id -> auth.users.id), so this creates five sample employees first.
--
-- * Sample employees get a random password nobody knows, so they cannot be used to
--   log in. They exist only as authors.
-- * The handle_new_user trigger creates their profiles (role = employee) from
--   raw_user_meta_data, exactly like a normal sign-up.
-- * Run from the SQL editor / migrations (auth.uid() is null), so the guard
--   triggers let us set status and manager_comment directly.
-- * Fixed ids + "on conflict do nothing" make it safe to run twice.
--
-- Expected dashboard numbers with only this data:
--   Hours saved per week (In use): 19.5
--   Per status: Idea 2, Testing 3, In use 6, Rejected 2
--   Hours by department (In use): Marketing 6.5, IT 6, Sales 3, Finance 2, HR 2
--   Use cases per tool: ChatGPT 4, Claude 4, Copilot 3, Gemini 1, Other 1

-- 1. Sample employees -------------------------------------------------------
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
)
select
  '00000000-0000-0000-0000-000000000000',
  u.id::uuid,
  'authenticated',
  'authenticated',
  u.email,
  extensions.crypt(gen_random_uuid()::text, extensions.gen_salt('bf')),
  now(),
  '{"provider":"email","providers":["email"]}'::jsonb,
  jsonb_build_object(
    'full_name', u.full_name,
    'department_id', (select d.id::text from public.departments d where d.name = u.department)
  ),
  now(), now(), '', '', '', ''
from (values
  ('5a000000-0000-4000-8000-000000000001', 'ana.petrova@sample.demo',     'Ana Petrova',      'Sales'),
  ('5a000000-0000-4000-8000-000000000002', 'marko.ilievski@sample.demo',  'Marko Ilievski',   'Marketing'),
  ('5a000000-0000-4000-8000-000000000003', 'elena.stojanova@sample.demo', 'Elena Stojanova',  'Finance'),
  ('5a000000-0000-4000-8000-000000000004', 'ivana.trajkovska@sample.demo','Ivana Trajkovska', 'HR'),
  ('5a000000-0000-4000-8000-000000000005', 'stefan.nikolov@sample.demo',  'Stefan Nikolov',   'IT')
) as u(id, email, full_name, department)
on conflict (id) do nothing;

-- 2. Sample use cases -------------------------------------------------------
insert into public.use_cases (
  id, user_id, title, problem, ai_tool, department_id, hours_saved_per_week,
  status, manager_comment, created_at, updated_at
)
select
  c.id::uuid,
  c.user_id::uuid,
  c.title,
  c.problem,
  c.ai_tool,
  (select d.id from public.departments d where d.name = c.department),
  c.hours,
  c.status,
  c.comment,
  now() - make_interval(days => c.days_ago),
  now() - make_interval(days => c.days_ago)
from (values
  -- Sales (Ana)
  ('5c000000-0000-4000-8000-000000000001', '5a000000-0000-4000-8000-000000000001', 'Sales',
   'Draft follow-up emails after client calls',
   'Writing a personal follow-up after every call took 10-15 minutes. I paste my call notes and get a draft to edit.',
   'ChatGPT', 3.0, 'In use', 'Great result. Please share your prompt with the rest of the sales team.', 20),
  ('5c000000-0000-4000-8000-000000000002', '5a000000-0000-4000-8000-000000000001', 'Sales',
   'Summarise CRM history before client meetings',
   'Reading the full CRM history of a client before a meeting is slow. Copilot summarises the last 6 months in bullet points.',
   'Copilot', 1.5, 'Testing', null, 9),
  -- Marketing (Marko)
  ('5c000000-0000-4000-8000-000000000003', '5a000000-0000-4000-8000-000000000002', 'Marketing',
   'Social media post variations',
   'We need 5 versions of every post for different channels. Claude writes the variations from one approved text.',
   'Claude', 4.0, 'In use', 'Keep a human check on tone before publishing.', 25),
  ('5c000000-0000-4000-8000-000000000004', '5a000000-0000-4000-8000-000000000002', 'Marketing',
   'Blog outlines from keywords',
   'Planning blog articles from an SEO keyword list took a lot of back and forth. ChatGPT proposes outlines we refine.',
   'ChatGPT', 2.5, 'In use', null, 18),
  ('5c000000-0000-4000-8000-000000000005', '5a000000-0000-4000-8000-000000000002', 'Marketing',
   'AI images for ad mockups',
   'Designers spend time on rough mockups that get thrown away. Generate quick concept images for early ad reviews.',
   'Gemini', 1.0, 'Idea', null, 3),
  -- Finance (Elena)
  ('5c000000-0000-4000-8000-000000000006', '5a000000-0000-4000-8000-000000000003', 'Finance',
   'Explain variances in the monthly report',
   'Writing the commentary for budget vs actual variances is repetitive. Claude drafts explanations from the numbers.',
   'Claude', 2.0, 'In use', null, 30),
  ('5c000000-0000-4000-8000-000000000007', '5a000000-0000-4000-8000-000000000003', 'Finance',
   'Categorise expense receipts',
   'Expense receipts are categorised by hand. Copilot in Excel suggests the category for each line.',
   'Copilot', 3.0, 'Testing', 'Check accuracy on one full month before we roll it out.', 12),
  ('5c000000-0000-4000-8000-000000000008', '5a000000-0000-4000-8000-000000000003', 'Finance',
   'Auto-reply to supplier invoice questions',
   'Suppliers email the same questions about invoice status. A chatbot could answer them automatically.',
   'ChatGPT', 1.0, 'Rejected', 'Invoice data must not go to a public chatbot. Revisit with an approved internal tool.', 15),
  -- HR (Ivana)
  ('5c000000-0000-4000-8000-000000000009', '5a000000-0000-4000-8000-000000000004', 'HR',
   'Write job descriptions',
   'Each new job ad started from a blank page. ChatGPT drafts it from the role requirements and our template.',
   'ChatGPT', 2.0, 'In use', null, 22),
  ('5c000000-0000-4000-8000-000000000010', '5a000000-0000-4000-8000-000000000004', 'HR',
   'Screen CVs against job requirements',
   'We get 100+ CVs per opening. An AI tool could rank them against the requirements.',
   'Other', 5.0, 'Rejected', 'Too much risk of bias and personal data issues. Not approved.', 14),
  ('5c000000-0000-4000-8000-000000000011', '5a000000-0000-4000-8000-000000000004', 'HR',
   'Onboarding FAQ assistant',
   'New hires ask HR the same questions in their first weeks. An assistant trained on our handbook could answer them.',
   'Claude', 3.0, 'Idea', null, 2),
  -- IT (Stefan)
  ('5c000000-0000-4000-8000-000000000012', '5a000000-0000-4000-8000-000000000005', 'IT',
   'Generate SQL queries and scripts',
   'Writing reporting queries and small automation scripts. Copilot suggests the code, I review and test it.',
   'Copilot', 6.0, 'In use', 'Biggest time saver so far. Good work.', 28),
  ('5c000000-0000-4000-8000-000000000013', '5a000000-0000-4000-8000-000000000005', 'IT',
   'First-line answers for helpdesk tickets',
   'Many helpdesk tickets are password and VPN questions. Claude drafts the reply from our knowledge base.',
   'Claude', 4.0, 'Testing', null, 7)
) as c(id, user_id, department, title, problem, ai_tool, hours, status, comment, days_ago)
on conflict (id) do nothing;
