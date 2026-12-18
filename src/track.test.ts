import { describe, expect, it } from 'vitest'
import { isTeam } from './track'

const memory = () => {
  const m = new Map<string, string>()
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) }
}

describe('team flag', () => {
  it('sticks after one ?team=1 visit and clears with ?team=0', () => {
    const s = memory()
    expect(isTeam('', s)).toBe(false)
    expect(isTeam('?team=1', s)).toBe(true)
    expect(isTeam('?src=tiktok', s)).toBe(true)
    expect(isTeam('?team=0', s)).toBe(false)
  })
})
