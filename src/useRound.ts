import { useEffect, useMemo, useState } from 'react'
import type { CleanItem, ErrorItem } from './items/types'
import { findsMistake, spanOf, tokenize } from './items/validate'
import { clearStep, loadStep, saveStep } from './session'

/** A short buzz on phones that support it: one tap for right, two for wrong. */
export function buzz(ok: boolean) {
  try {
    navigator.vibrate?.(ok ? 25 : [40, 60, 40])
  } catch {
    // Not supported or blocked: no buzz.
  }
}

export type Phase =
  | { step: 'spot' }
  | { step: 'fix'; foundIt: boolean } // error item: choose the repair
  | { step: 'reveal'; ok: boolean; picked?: string; foundIt?: boolean }

/** Same order every time for the same sentence, so a reload doesn't move the options around. */
export function stableShuffle<T>(xs: T[], seed: string): T[] {
  let h = 2166136261
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  const a = [...xs]
  for (let i = a.length - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 13), 0x5bd1e995)
    const j = (h >>> 0) % (i + 1)
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/**
 * One sentence's answer flow (spot → fix → reveal), shared by every look. The step is saved per
 * sentence so a reload lands on the same spot.
 */
export function useRound(item: ErrorItem | CleanItem) {
  const [phase, setPhase] = useState<Phase>(() => loadStep(item.id, { step: 'spot' } as Phase))
  const [tapped, setTapped] = useState<number | null>(() => loadStep<number | null>(`${item.id}.tap`, null))
  useEffect(() => saveStep(item.id, phase), [item.id, phase])
  useEffect(() => saveStep(`${item.id}.tap`, tapped), [item.id, tapped])

  const sentence = item.kind === 'error' ? item.wrong : item.sentence
  const words = tokenize(sentence)
  const span = item.kind === 'error' ? spanOf(item.wrong, item.error) : null
  const inSpan = (i: number) => !!span && i >= span[0] && i <= span[1]
  const finds = (i: number) => item.kind === 'error' && findsMistake(item, i)
  const options = useMemo(
    () => (item.kind === 'error' ? stableShuffle([item.fix, ...item.distractors], item.id) : []),
    [item],
  )

  const tapWord = (i: number) => {
    if (phase.step !== 'spot') return
    setTapped(i)
    if (item.kind === 'clean') {
      buzz(false)
      setPhase({ step: 'reveal', ok: false })
    } else setPhase({ step: 'fix', foundIt: finds(i) })
  }

  const looksGood = () => {
    if (phase.step !== 'spot') return
    if (item.kind === 'clean') {
      buzz(true)
      setPhase({ step: 'reveal', ok: true })
    } else setPhase({ step: 'fix', foundIt: false })
  }

  const pick = (option: string) => {
    if (phase.step !== 'fix' || item.kind !== 'error') return
    const ok = phase.foundIt && option === item.fix
    buzz(ok)
    setPhase({ step: 'reveal', ok, picked: option, foundIt: phase.foundIt })
  }

  /** Forget this sentence's saved step once the player moves on. */
  const clear = () => {
    clearStep(item.id)
    clearStep(`${item.id}.tap`)
  }

  return { phase, tapped, words, inSpan, finds, options, tapWord, looksGood, pick, clear }
}
