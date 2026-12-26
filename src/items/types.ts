import type { PointId } from './points'

/**
 * One practice item. Items are written and checked offline (see scripts/validate-items.ts);
 * the app never calls an AI model while someone plays.
 */
export type PatternId =
  | 'sva' // subject-verb agreement
  | 'past-vs-perfect' // past simple vs present perfect
  | 'preposition' // dependent prepositions (depend on, interested in)
  | 'article' // a / an / the / no article
  | 'verb-pattern' // -ing vs to-infinitive vs bare infinitive
  | 'countable' // much/many, uncountable nouns (advice, information)
  | 'question-order' // do-support and word order in questions
  | 'comparative' // comparative and superlative forms
  | 'passive' // be + past participle, reporting passives
  | 'conditional' // if-sentences, wish and regret
  | 'relative' // who/which/that/whose, no repeated pronoun
  | 'phrasal-verb' // the right particle: call off, put off, take up

export interface ErrorItem {
  kind: 'error'
  id: string
  pattern: PatternId
  /** The one rule inside the pattern this sentence tests; a missed rule comes back in another sentence with the same point. */
  point: PointId
  /** Tests a form learners master at B2, not before (evidence per item: docs/b2-items-review.md). Players who are ready get these first. */
  b2?: true
  /** Where you'd see this sentence: "Slack message", "email to a landlord", "text to a friend". */
  context: string
  /** The sentence with exactly one mistake. */
  wrong: string
  /** The same sentence, fixed. Must equal `wrong` with `error` replaced by `fix`. */
  correct: string
  /** The exact wrong words inside `wrong` (whole words, occurs once). */
  error: string
  /** The replacement for `error`. */
  fix: string
  /**
   * Single words outside `error` that a player could change, drop or add to and also get a correct sentence
   * ("that documents": those documents, or that document). Tapping one counts as finding the mistake.
   */
  also?: string[]
  /** Two plausible but wrong replacements for `error`. */
  distractors: [string, string]
  /** Why each distractor is wrong here, in the same order: shown to the player who picked it. */
  why: [string, string]
  /** One plain-language sentence naming what triggers the rule. */
  rule: string
  /** A short contrasting pair, different from the item sentence. */
  example: { wrong: string; right: string }
}

export interface CleanItem {
  kind: 'clean'
  id: string
  pattern: PatternId
  point: PointId
  b2?: true
  context: string
  /** A fully correct sentence that tests the same pattern (the learner should tap "Looks good"). */
  sentence: string
  /** Why it is already correct, one sentence. */
  rule: string
}

/** One of the two things you could send: the sentence, what the other person answers, and what you really said. */
export interface Message {
  text: string
  reply: string
  means: string
}

/**
 * Two correct sentences that mean different things. The player knows what they want to say, sends one, and the
 * other person replies to what it really said.
 */
export interface MeaningItem {
  kind: 'meaning'
  id: string
  pattern: PatternId
  point: PointId
  b2?: true
  context: string
  /** What is going on and what the player wants to say; never quotes either sentence. */
  setup: string
  right: Message
  other: Message
  rule: string
}

export type Item = ErrorItem | CleanItem | MeaningItem
