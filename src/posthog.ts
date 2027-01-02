import type { PostHog } from 'posthog-js'

/**
 * PostHog in two layers (docs/tracking-plan.md):
 * - everyone: cookieless mode, nothing stored on the device, no consent needed; funnels, drop-off, device, referrer.
 * - after the player's one "yes" (ConsentAsk): a second instance with device storage and session replay, so one
 *   player's rounds link across days and we can watch where people get stuck. Inputs are always masked.
 * Not loaded in dev, without a key, or on team browsers (?team=1). Loaded after the app, so it never slows the
 * first sentence; events before it loads are queued.
 */
const KEY = import.meta.env.VITE_POSTHOG_KEY as string | undefined
const HOST = 'https://eu.i.posthog.com'
const CONSENT_KEY = 'tuxie.consent'
/**
 * What a yes is saved as. It includes the age the button states, because under 16 a yes may need a parent
 * (GDPR Art. 8; each country picks 13 to 16, Czechia 15). A plain 'yes' from before the age was asked no longer
 * counts, so those players are asked again.
 */
const YES = 'yes-16'

export type Consent = 'yes' | 'no' | null

export function loadConsent(): Consent {
  try {
    const v = localStorage.getItem(CONSENT_KEY)
    return v === YES ? 'yes' : v === 'no' ? 'no' : null
  } catch {
    return null
  }
}

let lib: PostHog | null = null
let active: PostHog | null = null
const queue: [string, Record<string, unknown>][] = []

function initFull() {
  active = lib!.init(KEY!, {
    api_host: HOST,
    persistence: 'localStorage',
    person_profiles: 'always',
    capture_pageview: false,
    capture_pageleave: true,
    autocapture: true,
    disable_session_recording: false,
    session_recording: { maskAllInputs: true },
  }, 'full') ?? null
}

/** Called once at startup. */
export async function startAnalytics(team: boolean) {
  if (import.meta.env.DEV || !KEY || team) return
  lib = (await import('posthog-js')).default
  if (loadConsent() === 'yes') {
    initFull()
    active?.capture('$pageview')
  } else {
    lib.init(KEY, {
    api_host: HOST,
    cookieless_mode: 'always',
    persistence: 'memory',
    capture_pageview: true,
    capture_pageleave: true,
    autocapture: true,
    disable_session_recording: true,
    })
    active = lib
  }
  for (const [e, p] of queue.splice(0)) active?.capture(e, p)
}

/** The player's answer to the one-tap ask. A yes switches to the full layer for the rest of this visit too. */
export function setConsent(answer: 'yes' | 'no') {
  try {
    localStorage.setItem(CONSENT_KEY, answer === 'yes' ? YES : 'no')
  } catch {
    // Storage off: we just ask again next visit.
  }
  active?.capture('consent_answer', { answer })
  if (answer === 'no' && active && active !== lib) {
    // Withdrawn: stop recording, forget the device ID, send nothing more from the full layer.
    active.stopSessionRecording()
    active.reset()
    active.opt_out_capturing()
    active = null
    return
  }
  if (answer !== 'yes' || !lib || active !== lib) return
  lib.set_config({ capture_pageleave: false, autocapture: false })
  initFull()
  active?.capture('consent_given')
}

/** Mirrors our own anonymous events into PostHog. */
export function phCapture(event: string, props: Record<string, unknown> = {}) {
  if (active) active.capture(event, props)
  else if (!import.meta.env.DEV && KEY && queue.length < 50) queue.push([event, props])
}
