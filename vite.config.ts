import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'

/**
 * In `vite dev`, serve /api/waitlist from api/waitlist.ts the way Vercel does in production,
 * so the tailnet preview can take real sign-ups.
 */
function devApi(): Plugin {
  return {
    name: 'dev-api',
    configureServer(server) {
      server.middlewares.use('/api/reminder', async (req, res) => {
        const mod = await server.ssrLoadModule('/src/reminder.ts')
        const out: Response = mod.reminderResponse(new URL(req.originalUrl ?? '/', `http://${req.headers.host}`))
        res.statusCode = out.status
        out.headers.forEach((v, k) => res.setHeader(k, v))
        res.end(await out.text())
      })
      server.middlewares.use('/api/waitlist', async (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405
          res.end()
          return
        }
        const chunks: Buffer[] = []
        for await (const c of req) chunks.push(c as Buffer)
        const mod = await server.ssrLoadModule('/api/waitlist.ts')
        const out: Response = await mod.POST(
          new Request('http://localhost/api/waitlist', { method: 'POST', body: Buffer.concat(chunks) }),
        )
        res.statusCode = out.status
        res.setHeader('Content-Type', 'application/json')
        res.end(await out.text())
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  // Server-side secrets (no VITE_ prefix) for the dev API; never sent to the browser bundle.
  Object.assign(process.env, loadEnv(mode, process.cwd(), 'SUPABASE_'))
  return {
    plugins: [react(), devApi()],
    test: {
      // Helper worktrees live under .claude/; their tests are not this checkout's.
      exclude: ['**/node_modules/**', '.claude/**'],
      // Vitest empties stylesheets by default; the mascot test reads Tuxie's colours from the real one.
      css: true,
    },
  }
})
