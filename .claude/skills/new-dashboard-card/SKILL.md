---
name: new-dashboard-card
description: Add a new number, table or breakdown to the manager Dashboard following this project's conventions. Use when asked to show a new metric on the dashboard (for example "use cases per category" or "hours by tool").
---

# Add a dashboard card

The manager Dashboard (`src/pages/Dashboard.jsx`) loads **all use cases with one Supabase query**
and computes every number in the browser with pure functions from `src/lib/dashboard.js`.
A new card follows the same pattern. Do not add a second query per card.

## Steps

1. **Decide the rule in words first.** Write down which rows count and how.
   - Hours saved only ever count use cases with status `In use` (spec rule). Use the `IN_USE`
     constant, never the string literal.
   - Counts (how many use cases) include every status unless the request says otherwise.
   - If the request is ambiguous, pick the most likely reading and say which one in the PR.

2. **Check the data is selected.** The query in `Dashboard.jsx` selects
   `status, ai_tool, hours_saved_per_week, department:departments(name)`. If the card needs
   another column (for example a new `category` column), add it to that `select(...)`.
   A new column needs its own migration in `supabase/migrations/` first (never edit an applied
   migration) and, if it has fixed values, a constant list in `src/lib/constants.js` that matches
   the DB check constraint.

3. **Add a pure function to `src/lib/dashboard.js`.**
   - Input: the use case array. Output: a number, or an array of plain rows.
   - Breakdowns return one object per group, sorted biggest first, with ties broken by name.
   - When the groups come from a fixed list (statuses, tools), iterate that list from
     `constants.js` so the order is stable; keep zero rows for statuses, drop them for tools.
   - Round hours with the existing `round1` helper.
   - Add a one-line comment above the function stating the rule from step 1.

4. **Render it in `Dashboard.jsx`.**
   - A single number: a `<StatCard label=... value=... hint=... />` in the top grid.
   - A breakdown: a `<Panel title=...>` containing a `<BreakdownTable>` with a label column and
     number columns (right-aligned), plus an inline bar for the main number so the size is easy to
     compare. Charts are optional in the spec; tables are enough.
   - Show an empty state ("No data yet") when the array is empty.
   - Compute the value once with `useMemo` next to the other derived values.

5. **Check it.**
   - `npm run build` and `npm run lint` pass.
   - Work the number out by hand from the sample data in
     `supabase/migrations/*_sample_use_cases.sql` and compare it with the card. The spec's
     acceptance test is "the dashboard shows numbers that match the data".

6. **Document it.** If the rule is not obvious, add it to the "Dashboard rules" list at the top of
   `Dashboard.jsx`, and mention the card in the PR description.
