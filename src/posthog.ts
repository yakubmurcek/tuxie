import type { PostHog } from 'posthog-js'

/**
 * PostHog in cookieless mode for everyone (docs/tracking-plan.md): nothing stored on the device and no recordings,
 * so no consent is needed; funnels, drop-off, device, referrer.
 * Not loaded in dev, without a key, or on team browsers (?team=1). Loaded after the app, so it never slows the
 * first sentence; events before it loads are queued.
 */
const KEY = import.meta.env.VITE_POSTHOG_KEY as string | undefined
const HOST = 'https://eu.i.posthog.com'

let active: PostHog | null = null
const queue: [string, Record<string, unknown>][] = []

/**
 * Until 2 January 2027 a player could agree to be recorded, which saved their answer and a PostHog ID on the device.
 * Recording is gone, so both are deleted on the next visit. Only this site's own keys are visible here.
 */
export function forgetRecording(stores: Storage[]) {
  for (const s of stores)
    for (const key of Object.keys(s)) if (key === 'tuxie.consent' || key.startsWith('ph_') || key.startsWith('__ph_')) s.removeItem(key)
}

/** Called once at startup. */
export async function startAnalytics(team: boolean) {
  try {
    forgetRecording([localStorage, sessionStorage])
  } catch {
    // Storage off: nothing was ever saved.
  }
  if (import.meta.env.DEV || !KEY || team) return
  const lib = (await import('posthog-js')).default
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
  for (const [e, p] of queue.splice(0)) active.capture(e, p)
}

/** Mirrors our own anonymous events into PostHog. */
export function phCapture(event: string, props: Record<string, unknown> = {}) {
  if (active) active.capture(event, props)
  else if (!import.meta.env.DEV && KEY && queue.length < 50) queue.push([event, props])
}
