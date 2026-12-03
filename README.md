# Journaling app

A calm place for your journal and your day. Built with Next.js on Vercel and
Supabase (database + login). Everything runs in the cloud.

## How it's deployed

| Piece | Where | Cost |
| --- | --- | --- |
| Website and server code | Vercel (Hobby plan) | Free |
| Database and login | Supabase (Free plan) | Free |
| Code, checks, database updates | GitHub + GitHub Actions | Free |

- Every pull request gets its own **Vercel preview link**; merging to `main`
  updates the live site.
- Every pull request runs **checks** (lint, types, tests, build) in GitHub Actions.
- When a merge to `main` adds a file in `supabase/migrations/`, GitHub Actions
  **applies it to the Supabase database**.

Note: a free Supabase project pauses after 7 days with no activity. Open the
Supabase dashboard and click "Restore" if the app stops loading data.

## One-time setup

### 1. Supabase project
1. In [Supabase](https://supabase.com/dashboard) click **New project**. Pick a
   region near you and save the **database password** somewhere safe.
2. **Project Settings → General**: copy the **Project ID** (the "ref").
3. **Project Settings → API Keys**: copy the **publishable key**.
   Your project URL is `https://<project-ref>.supabase.co`.

### 2. GitHub secrets (lets GitHub update the database)
In the GitHub repo: **Settings → Secrets and variables → Actions → New
repository secret**, add:
- `SUPABASE_PROJECT_REF`: the Project ID from above
- `SUPABASE_DB_PASSWORD`: the database password
- `SUPABASE_ACCESS_TOKEN`: create one at
  [supabase.com/dashboard/account/tokens](https://supabase.com/dashboard/account/tokens)

Then run **Actions → Apply database migrations → Run workflow** once.

### 3. Vercel project
1. In [Vercel](https://vercel.com/new), import this GitHub repo. Keep the
   detected Next.js settings.
2. Before deploying, add **Environment Variables** (see `.env.example`):
   `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
3. Deploy, and copy your site's URL (e.g. `https://journaling-app-xyz.vercel.app`).

### 4. Point Supabase login at your site
Supabase **Authentication → URL Configuration**:
- **Site URL**: your Vercel URL
- **Redirect URLs**: add `https://<your-site>/auth/callback` and
  `https://*-<your-vercel-team>.vercel.app/auth/callback` (for previews)

Supabase's free email sender only allows a few emails per hour. That's fine for
now; add your own email provider (e.g. Resend) before inviting other people.

## Project layout

```
src/app/            pages (Today at /, /login, /auth/callback)
src/lib/supabase/   Supabase clients for server, browser and proxy
src/lib/            shared helpers (dates, current user)
src/proxy.ts        refreshes login and protects pages
supabase/migrations database schema changes, applied in order
CLAUDE.md           rules every Claude session follows in this repo
```
