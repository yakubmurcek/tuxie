# Tuxie

Fix the grammar slips that cost marks in Cambridge B2 First: 90-second rounds. Each round has 5 real-world sentences; four hold one mistake, one is already correct. Tap the mistake, pick the fix, read a two-line rule.

- Sentences are written and checked ahead of time (`src/items/bank/*.json`); the app never calls an AI model while someone plays.
- Progress stays on the device (`src/progress.ts`).
- The waitlist (`api/waitlist.ts`) stores emails in Supabase through one locked-down function (`supabase/2026-12-16-waitlist.sql`).

## Run

```bash
npm install
npm run dev
npm run check   # types, lint, tests (incl. every bank item), build
```

Env for the waitlist API: `SUPABASE_URL`, `SUPABASE_ANON_KEY` (see `.env.example`).

## Adding sentences

Add items to a JSON file in `src/items/bank/` following `src/items/types.ts`. `npm run check` rejects any item whose fix does not rebuild the correct sentence, whose mistake is not whole words, or whose options repeat. A person still reads every new item: the check can't tell whether English is natural.

## How we ship

Three stages, two long-lived branches. Keep it this light until there are real users.

| Stage | Branch | Where | Who sees it |
|---|---|---|---|
| Dev | `dev` | http://tuxie (Vite dev server on atlas, hot reload) | Jakub, on the tailnet |
| Preview | `dev` | `npm run preview:friends` → https://friends-tuxie.jakubmurcek-com.workers.dev | friends, testers |
| Production | `main` | every push to `main` deploys by itself → https://tuxie.jakubmurcek-com.workers.dev (custom domain later) | everyone |

Hosting is Cloudflare Workers (free, commercial use allowed; Vercel Hobby is not): `wrangler.jsonc` serves `dist/` as static assets and `worker/index.ts` answers `/api/waitlist`. Database config lives in Worker secrets `SUPABASE_URL`, `SUPABASE_ANON_KEY` (`wrangler secret put`).

**A release, start to finish**

1. All work lands on `dev` in small commits; each message says what changed for the player and why. `.github/workflows/check.yml` runs `npm run check` on every push and PR.
2. Ship small and often: when a session finishes a task on `dev`, it opens one PR `dev` → `main` (title in plain words, body says what changes for players and how to roll back) and hands it over with `tasks ready <task> <pr>`. A push to `dev` after that hand-off holds the release until it is handed over again.
3. Beacon's merge gate (on atlas, every minute) merges it by itself when the rules in `.agent/automerge.json` hold: both check runs green on the current `main`, a fresh AI reviewer passes it against its task, at most 2 releases a day between 9:00 and 21:00. It uses a **merge commit and keeps `dev`**. After each release `dev` is one merge commit behind `main`; the gate brings it up to date first, which is expected.
4. The push to `main` runs `.github/workflows/deploy.yml`: `npm ci && npm run deploy` (PostHog key check, `npm run check`, `wrangler deploy`) with the GitHub secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. A red deploy leaves the previous version live. Redeploy by hand: Actions → deploy → Run workflow.

**What still needs a human merge.** A release that touches `.github/`, `.agent/`, `CLAUDE.md` or database SQL (`supabase/`, `*.sql`), or is bigger than 400 lines or 30 files (the studied limit for one review), waits: the gate posts a "Needs you: merge?" card on its task. Merge it on GitHub with **Create a merge commit** (never squash) and **do not delete `dev`**. The rules file itself is read from `main` on GitHub, so a change to it only counts once a human has merged it.

**Roll back.** `npx wrangler rollback` puts the previous Worker version live at once; then `git revert -m 1 <merge commit>` on `main` and merge that into `dev`. One reverted release stops the gate's auto-merges for Tuxie until Jakub allows them again.

The repo is private on the free plan, so GitHub has no branch protection here: the gate's own checks (green runs, review, deny paths) are the only guard before `main`. Keep "Automatically delete head branches" off in the repo settings, or GitHub would delete `dev` on every release.
