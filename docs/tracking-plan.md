# Tuxie data plan

Goal: find sentences that confuse people, see where players drop off, and learn which channel brings people who come back. Jakub, 2026-12-16: collect as much as is legal without hurting the funnel; track deep from the start, not after the fact.

Store: Workers Analytics Engine dataset `tuxie_events` (`worker/events.ts`), queried with the Analytics Engine SQL API. Raw rows are kept 3 months there; export them monthly to our own storage (to build).

## Tier 1: anonymous, no consent needed (no ID, no cookie, no IP)
Live now:
- `visit`, `round_start` (answered sentence 1), `round_done`, `comeback` (see the target below), `signup`; each with source (`?src=` or `?utm_source=`, read from the address, never stored) and country.
- `answer` per sentence: item id, outcome (found / missed / looks-good-wrong / clean-ok / clean-wrong, or meant / not-meant for a choice of meaning), tapped word, picked option, right or wrong, ms to first tap, ms to answer.
- `exam_done` (a Part 4 set finished), `share`, `reminder` (calendar reminder asked for), `report` per sentence: item id + one of three fixed reasons, never free text.
- `felt`: one tap after a player's very first round, "Useful for your exam?" (`useful`, `easy`, `hard`, `no-exam`), never free text. It shows whether the visitors are B2 First candidates at all, and whether those who are find it useful. The device keeps only that it was answered.
- `return` is still accepted by the worker but no longer sent (d9ba400); old rows count return visits, not people.

Planned (add to `answer` or new events when the redesign lands):
- every tap in order, not only the first; hint shown (idle 8 s) and whether it helped; time spent reading the rule before "Next".
- drop-off: last screen and step seen when the tab closes (`pagehide`).
- coach moments shown and skipped; waitlist form seen vs submitted; validation errors.
- device class (phone / desktop) and viewport width bucket; app version.

## Tier 2: PostHog EU, cookieless
Built (`src/posthog.ts`): cookieless PostHog for everyone, no device storage, no recordings. Team browsers and dev builds never load it. Details: `public/privacy.html`.

Recordings and the question before them were removed on 2027-01-02 (Jakub): the anonymous numbers show whether strangers finish and come back, and the question made a bad first impression. Session replay needs a yes first, so bringing it back means bringing the question back: revert the PR that removed it. Worth it if many players quit at one spot and the numbers can't say why.

## Never
- IPs, raw user agents, emails in events, fingerprinting, ad pixels; any device storage for measurement without the consent tap.

## Success target (agreed by Jakub, 2026-12-16)
**10 strangers who finish a round, then finish another round on a later day, within 14 days of launch** (Jakub cut it from the proposed 20; launch: 5 January 2027, the first post with a Tuxie link, see `docs/go-public.md`).
- Count = sum of `comeback` rows from strangers. `comeback` fires once per device, on the finished round or Part 4 set that adds the player's second local calendar day, at least 3 h after their first round (`isComeback` in `src/progress.ts`), so one sitting across midnight doesn't count. It reuses the weekly-goal progress the app already keeps: no ID, no new storage, no consent.
- Stranger = not a team browser and not a preview link. Opening the app once with `?team=1` sets a yes/no flag in `localStorage` on our own devices (our opt-out, not a player ID), and every later event from that browser is `team`; the worker tags every `*.workers.dev` host other than `tuxie.` as `friends`. Jakub sets `?team=1` once per browser on each of his devices; agents' scripted visits use it too.
- The counter starts at launch day: a comeback that fired before launch is left out, but a device that first played before launch and comes back after launch counts. So every tester opens the app with `?team=1` on each device before launch.
- Known gap: if the round that adds the second day comes less than 3 h after the first (Mon 23:30, Tue 00:30), `comeback` never fires for that device, even when they return later. A small undercount; 3 h keeps one sitting across midnight out and lets a late evening plus the next morning in.
- A reminder's link carries the first round's time and the number of days (`src/carry.ts`), so a player who started in Facebook's browser and comes back in Safari still counts, once. It is read only in a browser with no progress and never reaches a server when opened.
- Counted per device, not per person: one person on a phone and a laptop counts twice, and clearing the browser resets them. Without an ID this is the closest honest count.
- A returning player who types the address has no `?src=`, so comebacks per source are mostly blank; read the total, not per channel.
- Below 10 after 14 days: the round or the channel doesn't work yet. Read the funnel to see which.

## Readout
`npm run readout` (`scripts/readout.mjs`, the queries live there only) prints, for strangers only:
- line 1: comebacks since launch against the target of 10 (`TUXIE_LAUNCH=yyyy-mm-dd` or `--launch`; until then it says "not launched yet"),
- the funnel per source for the last 7 days (`--since yyyy-mm-dd` for another start): visits → started → finished → signups → comebacks; Part 4 sets finished have their own column, because a Part 4 link never starts a round,
- the 10 most-missed sentences (at least 10 answers each, ranked by miss share, not raw misses, because sentence 1 gets the most answers),
- the sentences players reported as wrong, if any.

It needs `CLOUDFLARE_API_TOKEN` (Account Analytics: Read; the vault's token can read it) and optionally `CLOUDFLARE_ACCOUNT_ID`. Rows are sampled, so every count is `SUM(_sample_interval)`. Columns (`eventPoint` in `worker/events.ts`): `blob1` event, `blob2` source, `blob3` country; for `answer`: `blob4` item, `blob5` spot, `blob6` tapped word, `blob7` picked fix, `double2` ok (1/0), `double3` ms to first tap, `double4` ms to answer.

Weekly (once linux-setup PR #690 is merged and installed): a job on atlas runs this from `origin/main` and posts it to Beacon's inbox every Monday 09:00 (workflow `tuxie-readout`). The launch day goes in `TUXIE_LAUNCH` in `/etc/default/tuxie-readout` on atlas.

## Research is data too
Every source an agent opens while researching (TikToks, posts, threads, school pages, search queries) is logged with its URL, what was seen, the numbers shown and whether it was useful, in the research file itself (e.g. `docs/launch-channels.md` "Everything I opened"). Jakub checks that agents looked at the right things (2026-12-16).
