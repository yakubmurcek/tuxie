# Tuxie

Fix the grammar slips that cost marks in Cambridge B2 First: 90-second rounds. Each round has 5 real-world sentences: three hold one mistake to tap and fix, one is already correct, and one is a choice between two correct sentences that mean different things (you send one, and the other person replies to what it really says). Every wrong pick gets its own reason, and a missed rule comes back later in a different sentence.

- Sentences are written and checked ahead of time (`src/items/bank/*.json`); the app never calls an AI model while someone plays.
- Progress stays on the device (`src/progress.ts`).
- The waitlist (`api/waitlist.ts`) stores emails in Supabase through one locked-down function (`supabase/2026-12-16-waitlist.sql`).

## Links into practice

| Link | Opens |
|---|---|
| `/?topic=conditional` | five sentences on one topic (ids: `src/items/types.ts`); for teachers and posts |
| `/?part4=1` | key word transformations (Use of English Part 4) |
| `/?set=sva-01.article-03…&by=4` | exactly these sentences, with a friend's score to beat (made by "Challenge a friend") |

Add `&src=<channel>` to any of them so visits are counted per channel (`npm run readout`).

## Run

```bash
npm install
npm run dev
npm run check   # types, lint, tests (incl. every bank item), build
```

Env for the waitlist API: `SUPABASE_URL`, `SUPABASE_ANON_KEY` (see `.env.example`).

## Adding sentences

Part 4 questions live in `src/items/transformations.json` (format: `src/transform.ts`); list every wording an examiner would accept.

Add items to a JSON file in `src/items/bank/` following `src/items/types.ts`. `npm run check` rejects any item whose fix does not rebuild the correct sentence, whose mistake is not whole words, or whose options repeat. A person still reads every new item: the check can't tell whether English is natural.

## How we ship

One branch, `main`, is production. Every change is a short branch and one pull request into `main` (squash merge, branch deleted); every push to `main` deploys.

| Stage      | Where                                                                                  | Who sees it           |
| ---------- | -------------------------------------------------------------------------------------- | --------------------- |
| Dev        | http://tuxie (Vite dev server on atlas, hot reload)                                    | Jakub, on the tailnet |
| Preview    | `npm run preview:friends` → https://friends-tuxie.jakubmurcek-com.workers.dev          | friends, testers      |
| Production | every push to `main` → https://tuxie.jakubmurcek.com                                   | everyone              |

Hosting is Cloudflare Workers (free, commercial use allowed; Vercel Hobby is not): `wrangler.jsonc` serves `dist/` as static assets and `worker/index.ts` answers `/api/waitlist`. Database config lives in Worker secrets `SUPABASE_URL`, `SUPABASE_ANON_KEY` (`wrangler secret put`).

**A change, start to finish**

1. A session works on a short branch off the current `main` (`git worktree add`), one finished task per PR, titled `type(scope): summary` in plain words; the body says what changes for players and how to roll back. `.github/workflows/check.yml` runs `npm run check` on the PR.
2. The session hands it over with `tasks ready <task> <pr>`. Beacon's merge gate merges it by itself when the rules in `.agent/automerge.json` hold: every required check green on an up-to-date branch, a fresh AI reviewer passes it against its task, at most 2 a day between 9:00 and 21:00. The ruleset on `main` blocks direct pushes, force-pushes and merges with red or stale checks.
3. The push to `main` runs `.github/workflows/deploy.yml`: `npm ci && npm run deploy` (PostHog key check, `npm run check`, `wrangler deploy`) with `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` from the GitHub environment `production`, which only `main` can use. A red deploy leaves the previous version live. Redeploy by hand: Actions → deploy → Run workflow.

**What still needs a human merge.** A PR touching CI (`.github/`), the gate rules (`.agent/`), `CLAUDE.md`, build or deploy config (`package.json`, lockfiles, `wrangler.jsonc`, `vite.config.*`, `scripts/`) or database SQL (`supabase/`, `*.sql`), or bigger than 400 lines or 30 files (the studied limit for one review), waits: the gate posts a "Needs you: merge?" card on its task. The rules file itself is read from `main` on GitHub, so a change to it only counts once a human has merged it.

**Roll back.** `npx wrangler rollback` puts the previous Worker version live at once; then a PR reverting the squash commit on `main`. One reverted merge stops the gate's auto-merges for Tuxie until Jakub allows them again.
