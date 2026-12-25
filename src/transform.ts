import data from './items/transformations.json'

/**
 * Key word transformations, as in B2 First Reading and Use of English Part 4: rewrite a sentence with a
 * given word, using two to five words. Each answer has two halves worth a mark each, like the real paper.
 * All questions are our own, written and checked offline (src/transform.test.ts).
 */
export interface Transformation {
  id: string
  /** The sentence to rewrite. */
  lead: string
  /** The key word; it must appear unchanged in the answer. */
  key: string
  /** The second sentence around the gap. */
  before: string
  after: string
  /** Accepted wordings of each half; the first of each is the one we show. */
  first: string[]
  second: string[]
  rule: string
}

export const TRANSFORMATIONS = data as Transformation[]
export const PER_SET = 3
export const MARKS_EACH = 2

const CONTRACTIONS: [RegExp, string][] = [
  [/\bcan't\b/g, 'cannot'],
  [/\bcan not\b/g, 'cannot'],
  [/\bwon't\b/g, 'will not'],
  [/n't\b/g, ' not'],
  [/'ve\b/g, ' have'],
  [/'ll\b/g, ' will'],
  [/'re\b/g, ' are'],
  [/'m\b/g, ' am'],
  [/'d rather\b/g, ' would rather'],
  [/'d\b/g, ' had'],
]

const plain = (s: string) => s.toLowerCase().replace(/[’‘`´]/g, "'").replace(/[.,!?;:"]/g, ' ')

/** Lower case, straight apostrophes, contractions written out, no stray punctuation. */
export function normalize(s: string): string {
  let out = plain(s)
  for (const [from, to] of CONTRACTIONS) out = out.replace(from, to)
  return out.trim().replace(/\s+/g, ' ')
}

/** Words as the exam counts them: a contraction is two words, except can't (= cannot). */
export const countWords = (s: string) => normalize(s).split(' ').filter(Boolean).length

/** The key word as typed: "n't" doesn't count as NOT, since the word must stay unchanged. */
export const usesKey = (t: Transformation, s: string) => plain(s).split(/\s+/).includes(t.key.toLowerCase())

export const modelAnswer = (t: Transformation) => `${t.first[0]} ${t.second[0]}`

/** 2 for a full answer, 1 when one half is right, 0 otherwise or when the exam's rules are broken. */
export function markAnswer(t: Transformation, answer: string): 0 | 1 | 2 {
  const n = countWords(answer)
  if (n < 2 || n > 5 || !usesKey(t, answer)) return 0
  const firsts = t.first.map(normalize)
  const seconds = t.second.map(normalize)
  const mark = (a: string) => {
    if (firsts.some((f) => seconds.some((s) => a === `${f} ${s}`))) return 2
    return firsts.some((f) => a.startsWith(`${f} `)) || seconds.some((s) => a.endsWith(` ${s}`)) ? 1 : 0
  }
  // A leading 's belongs to the word before the gap (Ana's been …) and means is or has.
  const a = normalize(answer)
  return Math.max(...(a.startsWith("'s ") ? ['is', 'has'].map((v) => mark(v + a.slice(2))) : [mark(a)])) as 0 | 1 | 2
}

/** The next questions: unseen ones in order, then the ones answered longest ago (`seen` runs oldest to newest). */
export function pickSet(seen: string[], bank = TRANSFORMATIONS, size = PER_SET): Transformation[] {
  const fresh = bank.filter((t) => !seen.includes(t.id))
  return [...fresh, ...seen.flatMap((id) => bank.filter((t) => t.id === id))].slice(0, size)
}
