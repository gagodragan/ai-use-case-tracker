# AI Use-Case Tracker

Brainster AI Implementers Academy homework. Employees log the ways they use AI at work and a
manager reviews them; a dashboard shows how many hours per week AI saves, by tool and by department.

Stack: Vite + React + Tailwind + Supabase (Auth, Postgres, RLS), deployed on Netlify.

## Run locally

```bash
npm install
cp .env.example .env   # fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
npm run dev
```

## Database

Run the files in `supabase/migrations/` in order in the Supabase SQL editor.
Then set a user's role to `manager` by hand in the `profiles` table.

See [CLAUDE.md](CLAUDE.md) for structure and project rules.
