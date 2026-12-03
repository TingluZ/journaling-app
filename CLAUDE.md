# Journaling app: rules for Claude

@AGENTS.md

## What this is
An aesthetic journaling web app: daily journal, simple schedule, later a
personal curriculum. Multi-user, each person sees only their own data.
The owner directs; Claude builds. Explain choices in plain language when asked.

## Stack (all hosted, nothing runs on the owner's laptop)
- Next.js 16 App Router + TypeScript + Tailwind CSS 4, deployed on Vercel.
- Supabase: Postgres database + email/password auth, via `@supabase/ssr`.
- Free tiers only unless the owner agrees to a cost.

## Rules
- **Next.js 16 differs from older versions.** `middleware.ts` is now
  `src/proxy.ts`. Check `node_modules/next/dist/docs/` before using an API.
- **Cache Components is off** (`next.config.ts`). Every page is per-user.
- **Supabase clients:** `@/lib/supabase/server` in server code (create one per
  request), `@/lib/supabase/client` in Client Components. Never use a
  service-role/secret key in app code.
- **Who is signed in:** call `getCurrentUser()` from `@/lib/user`. Use
  `auth.getClaims()`, never `getSession()`, to trust a user on the server.
- **Database changes only through migrations** in `supabase/migrations/`
  (`YYYYMMDDHHMMSS_name.sql`). Never edit a migration that is already on
  `main`; add a new one. Every table gets RLS on plus select/insert/update/
  delete policies scoped to `(select auth.uid()) = user_id`.
- **Dates:** journal and schedule rows are filed by calendar day (`date`) in the
  user's time zone (`profiles.time_zone`). Use helpers in `@/lib/dates`.
- **Styling:** use theme tokens only (`bg-surface`, `text-muted`,
  `border-line`, `bg-accent`, `font-serif`…) defined in `src/app/globals.css`.
  No raw hex colors in components, so the mood-board theme can swap them.
- **Pages:** signed-in pages live in `src/app/(app)/` and share its nav layout.
  Data reads go in `src/lib/<feature>.ts`; pure rules (validation, date math)
  go in `src/lib/<feature>-rules.ts` with tests next to them.
- **Journal:** one entry per user per day (unique `user_id, entry_date`); save
  with an upsert.
- **Mutations:** Server Actions (`"use server"`), validated on the server.
- **Small steps:** one feature per pull request, each ending in a working
  Vercel preview. Add or update a Vitest test for any logic you write.

## Checks (CI runs all of these on every PR)
`npm run lint` · `npm run typecheck` · `npm test` · `npm run build`
