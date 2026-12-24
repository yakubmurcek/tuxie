// Fails a production deploy that would ship without analytics: Vite drops PostHog when VITE_POSTHOG_KEY is
// missing at build time, silently. Reads the env and .env.production / .env.local like Vite does (simplified).
import { existsSync, readFileSync } from 'node:fs'
const fromFiles = ['.env.production.local', '.env.local', '.env.production', '.env']
  .filter(existsSync)
  .some((f) => /^VITE_POSTHOG_KEY=\S+/m.test(readFileSync(f, 'utf8')))
if (!process.env.VITE_POSTHOG_KEY && !fromFiles) {
  console.error('VITE_POSTHOG_KEY is not set: the build would ship without PostHog. Set it (see .env.example).')
  process.exit(1)
}
