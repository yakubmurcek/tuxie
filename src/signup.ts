/** Sending one waitlist sign-up, and remembering on this device that it worked. */

const TIMEOUT_MS = 15_000
const JOINED_KEY = 'tuxie.joined'
const FAILED = 'Something went wrong. Please try again.'

interface Signup {
  email: string
  noticeVersion: string
  source: string
  channel: string
}

/** Null when the sign-up is stored, else what to tell the player. Never throws and never waits for ever. */
export async function sendSignup(signup: Signup, send: typeof fetch = fetch, timeoutMs = TIMEOUT_MS): Promise<string | null> {
  try {
    const res = await send('/api/waitlist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(signup),
      signal: AbortSignal.timeout(timeoutMs),
    })
    if (res.ok) return null
    const body = (await res.json().catch(() => null)) as { error?: string } | null
    return body?.error || FAILED
  } catch {
    // The browser's own words ("Failed to fetch", "Load failed") mean nothing to a player.
    return "That didn't go through. Check your connection and try again."
  }
}

/** So the form doesn't ask again after every round, as if the sign-up had been lost. */
export function hasJoined(): boolean {
  try {
    return localStorage.getItem(JOINED_KEY) === '1'
  } catch {
    return false
  }
}

export function rememberJoined() {
  try {
    localStorage.setItem(JOINED_KEY, '1')
  } catch {
    // Storage off: the form just shows again next round.
  }
}

export function forgetJoined() {
  try {
    localStorage.removeItem(JOINED_KEY)
  } catch {
    // ignore
  }
}
