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

Three stages, one branch each. Keep it this light until there are real users.

| Stage | Branch | Where | Who sees it |
|---|---|---|---|
| Dev | `dev` | http://tuxie (Vite dev server on atlas, hot reload) | Jakub, on the tailnet |
| Preview | `dev` | `npm run preview:friends` → https://friends-tuxie.jakubmurcek-com.workers.dev | friends, testers |
| Production | `main` | `npm run deploy` → https://tuxie.jakubmurcek-com.workers.dev (custom domain later) | everyone |

Hosting is Cloudflare Workers (free, commercial use allowed; Vercel Hobby is not): `wrangler.jsonc` serves `dist/` as static assets and `worker/index.ts` answers `/api/waitlist`. Both deploy scripts run `npm run check` first. Auth: `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` in the env (from `secrets`). Database config lives in Worker secrets `SUPABASE_URL`, `SUPABASE_ANON_KEY` (`wrangler secret put`). Roll back: `wrangler rollback`.

- All work lands on `dev` in small commits; each message says what changed for the player and why.
- `.github/workflows/check.yml` runs `npm run check` on every push and PR. Red means it does not go to `main`.
- `main` changes only through a reviewed PR from `dev`; the PR says how to roll it back (revert the merge commit).
- Bigger decisions and their reasons live in `docs/` (e.g. `docs/b2-first-notes.md`) and in the PR text.
