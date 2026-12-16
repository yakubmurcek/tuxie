import type { Item, PatternId } from './items/types'
import { pick } from './lines'

/**
 * Tuxie's coaching beyond the per-answer reaction: exam tips between sentences, a hint when the
 * player hesitates, a word after two misses in a row, a halfway beat, and the summary line that
 * ties the score to the exam. Pure: the round decides when to show them, this decides what and if.
 * He keeps the goal in view (passing B2 First) but never promises a pass.
 */

/** Seconds of no tap on the spot step before Tuxie offers a hint. */
export const HINT_DELAY_MS = 8000

export type InterludeKind = 'tip' | 'slump' | 'halfway'
export interface Interlude {
  kind: InterludeKind
  text: string
}

const TIPS: Record<PatternId, string[]> = {
  sva: [
    'Writing examiners notice a missing -s fast. Catching it keeps your Language mark up.',
    'He, she, it: add the -s. Small slip, but examiners mark it every time.',
  ],
  'past-vs-perfect': [
    'Tense contrasts count as complex grammar in Writing. Getting them right lifts your score.',
    'Use of English Part 2 tests verb forms like this one. Nice catch.',
  ],
  'verb-pattern': [
    '-ing or to? Key word transformations in Part 4 love this one.',
    'Verb patterns show range in Writing. Examiners reward that.',
  ],
  countable: [
    'Advice, information, news: examiners see these slips in Writing all the time.',
    'Much or many? Part 2 of Use of English likes to test it.',
  ],
  preposition: ['Prepositions are a favourite gap in Use of English Part 2.', 'Dependent prepositions turn up in Parts 1 and 2. Worth knowing cold.'],
  article: ['A, an, the: Use of English Part 2 tests them directly.', 'Missing articles are one of the most common Writing slips.'],
  'question-order': ['Questions come up all the time in the Speaking test. Nice catch.', 'Word order in questions: easy to slip on when you speak fast.'],
  comparative: ['Comparisons show up in Use of English Parts 2 and 4.', 'Comparatives help you argue in the essay. Get them clean.'],
}

const HINTS: Record<PatternId, string[]> = {
  sva: ["Look at the verb. Who's doing it?", 'Check each verb against its subject.'],
  'past-vs-perfect': ['Look for a time word. Finished time, or up to now?', 'When did it happen? The tense should match.'],
  'verb-pattern': ['Look at the verb that follows another verb. -ing or to?', 'Check what comes right after each verb.'],
  countable: ['Look at the nouns. Can you count them?', 'Check the words before the nouns: much, many, a, -s?'],
  preposition: ['Check the little linking words.', 'Which word usually goes after that verb or adjective?'],
  article: ['Check a, an and the.', 'Is every noun introduced the right way?'],
  'question-order': ['Is it a question? Check the word order.', 'Where does the helping verb go in a question?'],
  comparative: ['Something is being compared. Check that part.', 'Bigger, more, than: check the comparison.'],
}

const HALFWAY = [
  'Halfway. Two more, then your blind-spot map.',
  "Halfway there. B2 First opens doors: study, jobs, a certificate with no expiry date. Keep going.",
  'Half done. These are the slips that cost marks in Writing.',
]

const SLUMP = [
  "Two tricky ones. That's exactly the kind of slip that costs marks. Better here than on exam day.",
  "Two in a row. Totally normal at B2. Each one you see here sticks better for the exam.",
  "Tough pair. That's why we practise here, not in the exam room.",
]

/** Length of the run of the same answer at the end: [false, true, false, false] → 2 wrong. */
function trailingWrong(results: boolean[]) {
  let n = 0
  for (let i = results.length - 1; i >= 0 && !results[i]; i--) n++
  return n
}

/**
 * What Tuxie says between the sentence just answered and the next one, if anything.
 * `results` includes the answer just given; `lastKind` is the previous interlude in this round.
 */
export function interludeAfter(args: {
  item: Item
  results: boolean[]
  total: number
  lastKind?: InterludeKind | null
}): Interlude | null {
  const { item, results, total, lastKind } = args
  const n = results.length
  if (n === 0 || n >= total) return null
  const seed = `${item.id}:${n}`
  if (trailingWrong(results) === 2) return { kind: 'slump', text: pick('slump', SLUMP, seed) }
  if (n === Math.ceil(total / 2)) return { kind: 'halfway', text: pick('halfway', HALFWAY, seed) }
  if (results[n - 1] && item.kind === 'error' && lastKind !== 'tip')
    return { kind: 'tip', text: pick(`tip.${item.pattern}`, TIPS[item.pattern], seed) }
  return null
}

/** A nudge that points where to look, never at the answer. */
export function hintFor(item: Item): string {
  return pick(`hint.${item.pattern}`, HINTS[item.pattern], item.id)
}

/** The summary line that turns the score into exam terms. */
export function examLine(items: Item[], results: boolean[]): string {
  const caught = items.filter((it, i) => it.kind === 'error' && results[i]).length
  const errors = items.filter((it) => it.kind === 'error').length
  if (caught === 0) return 'No slips caught this time. Each one you saw is one you will know on exam day.'
  if (caught === errors && errors > 1) return `All ${caught} slips spotted that an examiner would have marked.`
  return `${caught} of ${errors} ${errors === 1 ? 'slip' : 'slips'} spotted that an examiner would have marked.`
}
