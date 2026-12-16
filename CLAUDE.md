# Tuxie

Web app (Vite + React + TypeScript, Vercel functions in `api/`). One check: `npm run check`.

- Never call an AI model at play time; items are made offline and must pass `src/items/validate.ts` plus a human or fresh-reviewer read.
- `public/privacy.html` has `__CONTACT_EMAIL__` / `__CONTROLLER__` placeholders: fill them before any public launch.
- Research behind the design: Direction 1 "Precision Proofreader" (Jakub's research PDF, 2026-12-16).
