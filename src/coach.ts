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
  sva: ['Writing examiners spot a missing -s fast.', 'He, she, it: add the -s. Examiners check.'],
  'past-vs-perfect': ['Tense contrasts lift your Writing score.', 'Use of English Part 2 tests verb forms.'],
  'verb-pattern': ['-ing or to? Part 4 loves this one.', 'Verb patterns show range in Writing.'],
  countable: ['Advice, information: classic Writing slips.', 'Much or many? Part 2 likes to test it.'],
  preposition: ['Prepositions: a Part 2 favourite.', 'Dependent prepositions show up in Parts 1 and 2.'],
  article: ['A, an, the: tested in Use of English Part 2.', 'Missing articles: a top Writing slip.'],
  'question-order': ['Questions come up a lot in Speaking.', 'Fast speech, wrong order. Watch it.'],
  comparative: ['Comparisons: Use of English Parts 2 and 4.', 'Clean comparatives help your essay.'],
  passive: ['Passives: a Part 4 regular.', 'A clean passive shows range in Writing.'],
  conditional: ['If and wish: Part 4 tests both.', 'Conditionals show range in Writing.'],
  relative: ['Who, which, that: Use of English Part 2.', 'Relative clauses make essays flow.'],
  'phrasal-verb': ['Phrasal verbs: look out in Part 1.', 'One small particle, one whole mark.'],
}

const HINTS: Record<PatternId, string[]> = {
  sva: ["Look at the verb. Who's doing it?", 'Check each verb against its subject.'],
  'past-vs-perfect': ['Find the time word. Finished, or up to now?', 'When did it happen?'],
  'verb-pattern': ['Look at the verb after a verb.', 'What comes right after each verb?'],
  countable: ['Look at the nouns. Can you count them?', 'Check the words before the nouns.'],
  preposition: ['Check the little linking words.', 'Which word goes after that verb?'],
  article: ['Check a, an and the.', 'Is every noun introduced right?'],
  'question-order': ['Is it a question? Check the order.', 'Where does the helping verb go?'],
  comparative: ['Something is compared. Check it.', 'Bigger, more, than: check that part.'],
  passive: ['Who does the action here?', 'Look at be and the verb after it.'],
  conditional: ['Real or imaginary? Check both verbs.', 'Look at the verb after if or wish.'],
  relative: ['Person or thing? Check the link word.', 'Look at the word joining the parts.'],
  'phrasal-verb': ['Verb plus small word: do they match?', 'Check the little word after the verb.'],
}

const HALFWAY = ['Two to go. Keep that focus.', 'B2 First opens doors. Two more.', 'Two more, then your blind-spot map.']

const SLUMP = [
  'These are the slips that cost marks.',
  'Better here than on exam day.',
  'Two tricky ones. Totally normal at B2.',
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

/** The keys that close Tuxie's word between two sentences, like a tap does. */
export const closesMoment = (key: string) => key === 'Enter' || key === ' ' || key === 'Escape'

/** A nudge that points where to look, never at the answer. */
export function hintFor(item: Item): string {
  return pick(`hint.${item.pattern}`, HINTS[item.pattern], item.id)
}

/** The summary line that turns the score into exam terms. */
export function examLine(items: Item[], results: boolean[]): string {
  const caught = items.filter((it, i) => it.kind === 'error' && results[i]).length
  const errors = items.filter((it) => it.kind === 'error').length
  if (caught === 0) return 'Better to meet these slips here than in the exam.'
  if (caught === errors && errors > 1) return `Caught ${caught === 2 ? 'both' : `all ${caught}`} slips an examiner would mark.`
  return `Caught ${caught} of ${errors} ${errors === 1 ? 'slip' : 'slips'} an examiner would mark.`
}
