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
  /** Two plausible but wrong replacements for `error`. */
  distractors: [string, string]
  /** One plain-language sentence naming what triggers the rule. */
  rule: string
  /** A short contrasting pair, different from the item sentence. */
  example: { wrong: string; right: string }
}

export interface CleanItem {
  kind: 'clean'
  id: string
  pattern: PatternId
  context: string
  /** A fully correct sentence that tests the same pattern (the learner should tap "Looks good"). */
  sentence: string
  /** Why it is already correct, one sentence. */
  rule: string
}

export type Item = ErrorItem | CleanItem
