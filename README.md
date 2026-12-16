# Tuxie

Find the mistake: 90-second English grammar rounds for B1–B2 learners. Each round has 5 everyday sentences; four hold one mistake, one is already correct. Tap the mistake, pick the fix, read a two-line rule.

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
