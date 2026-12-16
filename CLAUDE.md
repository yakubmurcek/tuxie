# Tuxie

Phone web app: 90-second grammar rounds for people preparing for Cambridge B2 First. Vite + React + TypeScript, plain CSS (`src/index.css`). One check: `npm run check` (types, lint, tests, build); CI runs it on every push.

## Product rules
- One niche at a time: Cambridge B2 First candidates. Copy and Tuxie's lines tie every slip to passing the exam; honest nudges only, never promise a pass.
- Never call an AI model at play time. Sentences live in `src/items/bank/*.json`, are written offline (brief: `docs/sentence-agent-handoff.md`, exam notes: `docs/b2-first-notes.md`) and must pass `src/items/validate.ts` plus a human or fresh-reviewer read.
- Sentences are real-world texts (chats, work chat, emails, interview lines), like the exam's own texts.

## Design rules (Jakub's calls, 2026-12-16)
- Light mode only. Ice palette from the original waitlist: one primary (sky blue to cyan), slate ink, orange only for the main button, red/green only for wrong/right. Gradients only in a few hero spots.
- Tuxie the penguin is the guide, not a logo: big, varied poses and positions, short speech bubbles (1-2 lines) whose tail comes from his beak. His lines vary and never repeat back to back.
- No system emojis in the UI; custom SVG icons in one style. Show a theme visually, never as a label.
- Generous, consistent spacing; nothing touches an edge. Keep the segmented progress bar as it is.

## Working with Jakub
- He watches one Chrome tab while we talk. Every change must show up live in that same tab (point it at whatever runs the newest work, e.g. a helper's dev server); never open a second tab and never send screenshots as files instead.
- Propose a plan before redesigning something he raised; build on his go-ahead.
- Independent pieces of work run in parallel (helpers in worktrees).

## Where things run
- Dev: http://tuxie (Vite on atlas, hot reload; pull there after each push).
- Preview for friends: `npm run preview:friends`; production: `npm run deploy` (Cloudflare Workers, `wrangler.jsonc`, `worker/index.ts`). Flow and rollback: README "How we ship".
- Waitlist: `api/waitlist.ts` → Supabase table `tuxie.waitlist` via one locked function (`supabase/`). No spam protection yet: don't share links widely.
