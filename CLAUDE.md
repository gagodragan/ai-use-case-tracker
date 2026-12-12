# CLAUDE.md

Guidance for Claude Code when working in this repository.

## Project

**AI Use-Case Tracker** (Brainster AI Implementers Academy homework). Employees log the ways they
use AI at work; a manager reviews them and sees a dashboard of hours saved per week by tool and
by department.

Roles:
- **employee**: every new sign-up. Creates, reads, edits and deletes only their own use cases.
  Sees status and manager comment but cannot change them.
- **manager**: set by hand in the Supabase dashboard, never chosen by the user. Sees all use
  cases, filters them, changes status, writes a comment, sees the dashboard.

## Stack

- Vite + React (JavaScript, no TypeScript) + React Router
- Tailwind CSS v4 via `@tailwindcss/vite` (no `tailwind.config.js`; styles start from
  `@import "tailwindcss"` in `src/index.css`)
- `@/` import alias = `src/` (vite.config.js + jsconfig.json), so 21st.dev/shadcn imports work.
  Components from 21st.dev are TypeScript; port them to plain JSX in `src/components/ui/`
  instead of adding TypeScript. Liquid metal shader: `@paper-design/shaders`; animations: `motion`;
  icons: `lucide-react`.
- Supabase: Auth (email + password), Postgres, Row Level Security, via `@supabase/supabase-js`
- GitHub (feature branches + pull requests into `main`)
- Netlify, auto-deploys from `main` (live: https://github-website-5ff06b.netlify.app/)
- Everything on free tiers

## Folder structure

```
CLAUDE.md                  this file
.claude/skills/            custom Claude Code skills (<skill-name>/SKILL.md)
public/_redirects          SPA fallback for Netlify: "/* /index.html 200"
supabase/migrations/       all SQL: schema, triggers, RLS policies, seed data (timestamped files)
src/
  main.jsx                 entry, wraps the app in BrowserRouter + AuthProvider
  App.jsx                  routes
  index.css                Tailwind import + theme tokens/keyframes for components/ui (use `@theme inline` when a value reads a per-element CSS variable)
  lib/supabase.js          the single Supabase client
  lib/constants.js         AI tools and statuses (keep in sync with the DB check constraints)
  lib/dashboard.js         pure functions that compute the dashboard numbers from use cases
  context/AuthContext.jsx  session + profile (role) state, signIn/signUp/signOut
  components/              shared UI (Layout, ProtectedRoute, AuthSplit for login/sign-up, ...)
  components/Theme.jsx     shared look for logged-in pages (PageHeader, Card, FadeIn, PillButton, Chip, ...)
  components/ui/           design components from 21st.dev/shadcn, ported to JSX (e.g. liquid-metal-button.jsx)
  lib/utils.js             cn() helper (clsx + tailwind-merge) used by components/ui
  pages/                   one file per route
```

## Database (names are fixed by the spec; columns may be added, never renamed)

- `departments` (id uuid pk, name text unique)
- `profiles` (id uuid pk → auth.users, full_name, department_id → departments,
  role text `employee|manager` default `employee`, created_at)
- `use_cases` (id uuid pk, user_id → profiles, title, problem,
  ai_tool `ChatGPT|Claude|Copilot|Gemini|Other`, department_id → departments,
  hours_saved_per_week numeric >= 0, status `Idea|Testing|In use|Rejected` default `Idea`,
  manager_comment, created_at, updated_at)

A profile row is created automatically by the `handle_new_user` trigger on `auth.users` from
the sign-up metadata (`full_name`, `department_id`). Role is always `employee` on insert.

## Commands

```bash
npm install          # install dependencies
cp .env.example .env # then fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
npm run dev          # local dev server on http://localhost:5173
npm run build        # production build into dist/
npm run preview      # serve the production build
npm run lint         # oxlint
```

Migrations are applied by pasting them in order into the Supabase SQL editor (or with the
Supabase CLI `supabase db push`). Never edit a migration that has already been applied; add a new
one instead.

## Rules for Claude Code

1. **Security lives in the database.** Every table has RLS on. Hiding a button is not security.
   Any new permission rule needs an RLS policy or trigger in a new migration.
2. Employees must never be able to change `status` or `manager_comment`, and no user may change
   their own `role`. These are enforced by triggers in `supabase/migrations/`; don't weaken them.
3. The frontend only ever uses the anon/publishable key (`VITE_SUPABASE_ANON_KEY`). The
   `service_role` key never goes in frontend code, the repo, or Netlify.
4. Never commit `.env`. Add any new variable name (no value) to `.env.example`.
5. Keep the AI tool and status lists in `src/lib/constants.js` in sync with the DB check
   constraints.
6. One feature per branch (`feature/<name>`), merged into `main` through a pull request.
   `main` must always build and deploy. Commit often with messages that say what changed.
7. Every route except `/login` and `/signup` goes through `ProtectedRoute`; manager-only routes
   use `ProtectedRoute requireRole="manager"`.
8. Run `npm run build` before opening a pull request.
9. Dashboard: hours saved count only status `In use`. New dashboard numbers follow the
   `new-dashboard-card` skill in `.claude/skills/`.
10. Update this file when the stack, structure, tables or rules change.
