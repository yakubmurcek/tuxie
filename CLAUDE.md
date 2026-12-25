# Tuxie

Phone web app: 90-second grammar rounds for Cambridge B2 First candidates. Vite + React + TypeScript.

- Verify with `npm run check` (types, lint, tests, build) before every push; CI runs it too.
- Never call an AI model at play time. Sentence items are made offline and must pass `src/items/validate.ts` plus a human or fresh-reviewer read.
- Copy and Tuxie's lines serve the one niche (B2 First); honest nudges, never promise a pass.
- `main` is production and deploys on every push: work on a short branch off `main`, one task per PR (`type(scope): summary`), handed over with `tasks ready`; never push to `main`.

| Question | Read |
|---|---|
| How it ships (branch, preview, production, rollback) | README.md |
| Getting first users (dated steps, exact words) | docs/go-public.md |
| Design rules | docs/design.md |
| Writing sentence items | docs/sentence-agent-handoff.md, docs/b2-first-notes.md |
