import { POINTS } from './points'
import type { ErrorItem, Item } from './types'

const PATTERNS = new Set([
  'sva',
  'past-vs-perfect',
  'preposition',
  'article',
  'verb-pattern',
  'countable',
  'question-order',
  'comparative',
  'passive',
  'conditional',
  'relative',
  'phrasal-verb',
])

/** Split a sentence into word tokens the learner can tap (punctuation stays attached to its word). */
export function tokenize(sentence: string): string[] {
  return sentence.split(/\s+/).filter(Boolean)
}

/** Start/end word index of `phrase` inside `sentence`, or null if it is not whole words. */
export function spanOf(sentence: string, phrase: string): [number, number] | null {
  const start = sentence.indexOf(phrase)
  if (start < 0) return null
  const before = sentence[start - 1]
  const after = sentence[start + phrase.length]
  const boundary = (c: string | undefined) => c === undefined || /[\s.,!?;:"')]/.test(c)
  if (!(before === undefined || /[\s"(]/.test(before)) || !boundary(after)) return null
  const firstWord = tokenize(sentence.slice(0, start)).length
  const words = tokenize(phrase).length
  return [firstWord, firstWord + words - 1]
}

const norm = (s: string) => s.trim().replace(/\s+/g, ' ')

/** Does tapping word `i` count as finding the mistake: the marked words, or another word that repairs the sentence too. */
export function findsMistake(item: ErrorItem, i: number): boolean {
  return [item.error, ...(item.also ?? [])].some((phrase) => {
    const at = spanOf(item.wrong, phrase)
    return !!at && i >= at[0] && i <= at[1]
  })
}

/** Every problem with one item; an empty list means the item may ship. */
export function problems(item: Item): string[] {
  const out: string[] = []
  if (!item.id) out.push('missing id')
  if (!PATTERNS.has(item.pattern)) out.push(`unknown pattern ${item.pattern}`)
  if (!Object.hasOwn(POINTS, item.point)) out.push(`unknown point ${item.point}`)
  if (!item.context?.trim()) out.push('missing context')
  if (!item.rule?.trim()) out.push('missing rule')
  if (item.rule && item.rule.length > 180) out.push('rule longer than 180 chars')

  if (item.kind === 'clean') {
    if (!item.sentence?.trim()) out.push('missing sentence')
    return out
  }

  if (item.kind === 'meaning') {
    const { setup, right, other } = item
    if (!setup?.trim()) out.push('missing setup')
    if (setup?.length > 120) out.push('setup longer than 120 chars')
    for (const m of [right, other]) {
      if (!m?.text?.trim() || !m.reply?.trim() || !m.means?.trim()) return [...out, 'each message needs text, reply and means']
      if (m.text.length > 60) out.push('message longer than 60 chars')
      if (setup?.toLowerCase().includes(m.text.toLowerCase())) out.push('setup gives a sentence away')
    }
    if (norm(right.text) === norm(other.text)) out.push('both messages are the same')
    if (right.reply === other.reply) out.push('both replies are the same')
    return out
  }

  const { wrong, correct, error, fix, distractors, why, example } = item
  if (!wrong || !correct || !error || !fix) return [...out, 'missing wrong/correct/error/fix']
  if (wrong.split(error).length !== 2) out.push(`error "${error}" must occur exactly once in wrong`)
  if (!spanOf(wrong, error)) out.push(`error "${error}" is not whole words`)
  if (norm(wrong.replace(error, fix)) !== norm(correct))
    out.push(`applying fix gives "${norm(wrong.replace(error, fix))}", not correct`)
  const errorAt = spanOf(wrong, error)
  for (const a of item.also ?? []) {
    const at = wrong.split(a).length === 2 ? spanOf(wrong, a) : null
    if (!at || at[0] !== at[1]) out.push(`also "${a}" must be one whole word that occurs once in wrong`)
    else if (errorAt && at[0] >= errorAt[0] && at[0] <= errorAt[1]) out.push(`also "${a}" is already part of the error`)
  }
  if (norm(wrong) === norm(correct)) out.push('wrong equals correct')
  const options = [fix, ...(distractors ?? [])].map((o) => o.toLowerCase().trim())
  if (distractors?.length !== 2) out.push('need exactly 2 distractors')
  if (why?.length !== 2 || why.some((w) => !w?.trim())) out.push('each distractor needs its reason')
  if (why?.some((w) => w.length > 120)) out.push('reason longer than 120 chars')
  if (new Set(options).size !== 3) out.push('fix and distractors must be 3 distinct options')
  if (options.includes(error.toLowerCase().trim())) out.push('a distractor repeats the error itself')
  if (!example?.wrong?.trim() || !example?.right?.trim()) out.push('missing example pair')
  if (example && norm(example.right) === norm(correct)) out.push('example repeats the item sentence')
  return out
}

/** The correct sentence an item teaches. */
export const sentenceOf = (item: Item) =>
  item.kind === 'error' ? item.correct : item.kind === 'clean' ? item.sentence : item.right.text

/** Problems across a whole bank, including duplicate ids and sentences. */
export function bankProblems(items: Item[]): string[] {
  const out: string[] = []
  const ids = new Set<string>()
  const sentences = new Set<string>()
  for (const item of items) {
    for (const p of problems(item)) out.push(`${item.id}: ${p}`)
    if (ids.has(item.id)) out.push(`${item.id}: duplicate id`)
    ids.add(item.id)
    const s = sentenceOf(item).toLowerCase()
    if (sentences.has(s)) out.push(`${item.id}: duplicate sentence`)
    sentences.add(s)
  }
  return out
}
