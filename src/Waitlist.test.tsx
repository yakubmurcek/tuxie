import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, expect, it, vi } from 'vitest'
import { forgetJoined, rememberJoined } from './signup'
import { Waitlist } from './Waitlist'

afterEach(() => vi.unstubAllGlobals())

it('asks for an email until the player has joined, then says so after every round', () => {
  const m = new Map<string, string>()
  vi.stubGlobal('localStorage', { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => m.set(k, v), removeItem: (k: string) => m.delete(k) })
  const page = () => renderToStaticMarkup(<Waitlist />)
  expect(page()).toContain('type="email"')
  expect(page()).toContain('For ages 16 and over')
  rememberJoined()
  expect(page()).not.toContain('type="email"')
  expect(page()).toContain('on the list')
  forgetJoined()
  expect(page()).toContain('type="email"')
})
