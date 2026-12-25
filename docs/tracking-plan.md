# Tuxie data plan

Goal: find sentences that confuse people, see where players drop off, and learn which channel brings people who come back. Jakub, 2026-12-16: collect as much as is legal without hurting the funnel; track deep from the start, not after the fact.

Store: Workers Analytics Engine dataset `tuxie_events` (`worker/events.ts`), queried with the Analytics Engine SQL API. Raw rows are kept 3 months there; export them monthly to our own storage (to build).

## Tier 1: anonymous, no consent needed (no ID, no cookie, no IP)
Live now:
- `visit`, `return` (finished a round on an earlier day), `round_start` (answered sentence 1), `round_done`, `signup`; each with source (`?src=`) and country.
- `answer` per sentence: item id, outcome (found / missed / looks-good-wrong / clean-ok / clean-wrong, or meant / not-meant for a choice of meaning), tapped word, picked option, right or wrong, ms to first tap, ms to answer.

- `exam_done` (a Part 4 set finished), `share`, `reminder` (calendar reminder asked for), `report` per sentence: item id + one of three fixed reasons, never free text.

Planned (add to `answer` or new events when the redesign lands):
- every tap in order, not only the first; hint shown (idle 8 s) and whether it helped; time spent reading the rule before "Next".
- drop-off: last screen and step seen when the tab closes (`pagehide`).
- coach moments shown and skipped; waitlist form seen vs submitted; validation errors.
- device class (phone / desktop) and viewport width bucket; app version.

## Tier 2: needs a consent tap (one short question, after round 1)
- A random install ID in local storage, to link one person's answers: learning curve per topic, day-2 / day-7 return per channel, sessions per week.
- Tuxie's "by the way" answers (goal, exam date), see Beacon idea "mid-play questions".
Ask once, after the first round, one line, Accept / No; measure the accept rate before relying on it.

## Never
- IPs, raw user agents, emails in events, fingerprinting, third-party trackers or ad pixels without consent.

## Questions the data must answer
| Question | Query on `tuxie_events` |
|---|---|
| Which sentences confuse? | `answer` grouped by item: share wrong, median msTotal, top tapped words |
| Where do people quit? | visit → round_start → round_done → signup, per source |
| Which channel brings people who return? | `return` per source / `visit` per source (tier 2 makes it per person) |

## Research is data too
Every source an agent opens while researching (TikToks, posts, threads, school pages, search queries) is logged with its URL, what was seen, the numbers shown and whether it was useful, in the research file itself (e.g. `docs/launch-channels.md` "Everything I opened"). Jakub checks that agents looked at the right things (2026-12-16).
