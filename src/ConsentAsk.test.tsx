import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { ConsentAsk } from './ConsentAsk'
import { loadConsent, setConsent } from './posthog'

let saved: Map<string, string>
beforeEach(() => {
  saved = new Map()
  vi.stubGlobal('location', { search: '' })
  vi.stubGlobal('localStorage', { getItem: (k: string) => saved.get(k) ?? null, setItem: (k: string, v: string) => saved.set(k, v), removeItem: (k: string) => saved.delete(k) })
})
afterEach(() => vi.unstubAllGlobals())
const page = () => renderToStaticMarkup(<ConsentAsk />)

it('the yes button states the age, so a yes is never given without it', () => {
  expect(page()).toContain('Sure, I&#x27;m 16+')
  setConsent('yes')
  expect(loadConsent()).toBe('yes')
  expect(page()).toContain('Stop')
})

it('a yes from before the age was asked does not count, and the player is asked again', () => {
  saved.set('tuxie.consent', 'yes')
  expect(loadConsent()).toBeNull()
  expect(page()).toContain('Can I watch how you play?')
})

it('a no stays a no and is not asked again', () => {
  setConsent('no')
  expect(loadConsent()).toBe('no')
  expect(page()).toBe('')
})
