# Tuxie data plan

Goal: find sentences that confuse people, see where players drop off, and learn which channel brings people who come back. Jakub, 2026-12-16: collect as much as is legal without hurting the funnel; track deep from the start, not after the fact.

Store: Workers Analytics Engine dataset `tuxie_events` (`worker/events.ts`), queried with the Analytics Engine SQL API. Raw rows are kept 3 months there; export them monthly to our own storage (to build).

## Tier 1: anonymous, no consent needed (no ID, no cookie, no IP)
Live now:
- `visit`, `return` (finished a round on an earlier day), `round_start` (answered sentence 1), `round_done`, `signup`; each with source (`?src=`) and country.
- `answer` per sentence: item id, outcome (found / missed / looks-good-wrong / clean-ok / clean-wrong), tapped word, picked option, right or wrong, ms to first tap, ms to answer.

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

## Success target (proposal, waiting for Jakub's OK)
**20 strangers who finish a round, then finish another round on a later day, within 14 days of launch** (launch: first week of January 2027, see `docs/launch-plan.md`).
- Stranger = a device never opened through a `?src=team` or `?src=friends` link. Friend previews (`wrangler versions upload`) write to the same `tuxie_events` dataset, and today the tag lives only in `sessionStorage`, so a tester who comes back by typing the address sends an empty source and would count. Step 3 keeps the tag in `localStorage` (a yes/no device flag, not an ID) and sends it with every event.
- Each tester opens our link once on every device before launch; devices that played before launch day don't count (the counter starts at launch, and a pre-launch `comeback` already fired).
- Counted per device, not per person: one person on a phone and a laptop counts twice, and clearing the browser resets them. Without an ID this is the closest honest count.
- Below 20 after 14 days: the round or the channel doesn't work yet. Read the funnel below to see which.

### Why today's events can't count it yet (fix in step 3, before launch)
- `return` fires on every page load once any earlier day has a finished round (`src/main.tsx`). Reloads and several visits on one day all count, and the person doesn't have to finish a round on the later day. It counts return *visits*, not people.
- Fix: a new anonymous `comeback` event, sent once per device: in `finishRound`, when `progress.days` goes from exactly 1 to 2 entries (not "2 or more and today is new", which would fire every new day). Days must be the player's local date; today `progress.ts` uses the UTC date, so a Czech round at 00:30 and another at 01:10 would count as two days. No backfill: devices already past 2 days when it ships never fire, which is fine before launch. It reuses the progress the app already keeps for the weekly goal, so it needs no ID, no new storage and no consent. The target = sum of `comeback` rows.
- `signup` is written by the worker with an empty source, so the funnel per source stops before sign-up. Fix: the client sends its source with the waitlist request.
- A returning player who types the address has no `?src=`, so `return` and `comeback` per source are mostly blank. Real per-channel return needs the tier-2 install ID; until then return is read in total, not per channel.

## Weekly readout (queries drafted, not run yet)
Analytics Engine SQL API: `POST https://api.cloudflare.com/client/v4/accounts/<account_id>/analytics_engine/sql`, body = the SQL, header `Authorization: Bearer <token>` (Account Analytics: Read). No such token is in `secrets` on atlas yet, so none of these has run against live data.
Columns (from `eventPoint` in `worker/events.ts`): `blob1` event, `blob2` source, `blob3` country; for `answer`: `blob4` item, `blob5` spot, `blob6` tapped word, `blob7` picked fix, `double2` ok (1/0), `double3` ms to first tap, `double4` ms to answer. Rows are sampled, so every count is `SUM(_sample_interval)`, never `count()`.

Funnel per source, last 7 days:
```sql
SELECT blob2 AS source,
  sumIf(_sample_interval, blob1 = 'visit') AS visits,
  sumIf(_sample_interval, blob1 = 'round_start') AS round_starts,
  sumIf(_sample_interval, blob1 = 'round_done') AS rounds_done,
  sumIf(_sample_interval, blob1 = 'signup') AS signups,
  sumIf(_sample_interval, blob1 = 'return') AS return_visits,
  sumIf(_sample_interval, blob1 = 'comeback') AS comebacks
FROM tuxie_events
WHERE timestamp > NOW() - INTERVAL '7' DAY AND blob2 NOT IN ('team', 'friends')
GROUP BY source
ORDER BY visits DESC
FORMAT JSON
```

Known gap: an answer is lost if the player reloads during the fix step (`RoundLook.tsx` restores the step but not the first tap), which hides some confusing sentences; fix in step 3.

The 10 most-missed sentences, last 7 days. Ranked by miss share, not raw misses, because sentence 1 of a round gets the most answers (people drop off later). At least 10 answers, so one confused player can't top the list:
```sql
SELECT blob4 AS item,
  SUM(_sample_interval) AS answers,
  SUM(_sample_interval * (1 - double2)) / SUM(_sample_interval) AS miss_share,
  quantileExactWeighted(0.5)(double4, _sample_interval) AS median_ms,
  topKWeighted(3)(blob6, _sample_interval) AS top_tapped
FROM tuxie_events
WHERE blob1 = 'answer' AND timestamp > NOW() - INTERVAL '7' DAY AND blob2 NOT IN ('team', 'friends')
GROUP BY item
HAVING answers >= 10
ORDER BY miss_share DESC
LIMIT 10
FORMAT JSON
```

Target counter, from launch day (fill in the date):
```sql
SELECT SUM(_sample_interval) AS comebacks
FROM tuxie_events
WHERE blob1 = 'comeback' AND timestamp >= toDateTime('2027-01-04 00:00:00')
  AND timestamp < toDateTime('2027-01-18 00:00:00') AND blob2 NOT IN ('team', 'friends')
FORMAT JSON
```

Step 3 (after the target is agreed): one command runs these and prints the tables; a weekly job on atlas posts the result to the Tuxie task on Beacon (systemd timer, listed in linux-setup `workflows/registry.toml`). Jakub makes the read-only Cloudflare token.

## Research is data too
Every source an agent opens while researching (TikToks, posts, threads, school pages, search queries) is logged with its URL, what was seen, the numbers shown and whether it was useful, in the research file itself (e.g. `docs/launch-channels.md` "Everything I opened"). Jakub checks that agents looked at the right things (2026-12-16).
