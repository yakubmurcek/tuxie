# Tuxie launch plan

> **The steps to follow are in [go-public.md](go-public.md) (2026-12-23).** It replaces the channel order, dates and target below: the big FCE groups turned out to be inactive, so teachers come first. This page stays for the money plan and the background.

Drafted 2026-12-16. Evidence: `docs/launch-channels.md` (sources), ai-brain `knowledge/reference/launching.md` (Jakub's past launches), marketing playbook. Task: Beacon "Tuxie: launch plan with channels and only Jakub's steps".

## What we know
- Jakub has no audience, and friends are not the target. Every channel has to borrow someone else's audience (launching.md rules 0–2).
- B2 First candidates are already watching "spot the mistake" and Use of English short videos. Creators with 15K–364K followers post exactly Tuxie's format, and none of them is Czech.
- Czech 2027 B2 First sessions (British Council CZ, launch-channels §4a): Prague computer-based 16/01, 22/01, 13/02, 19/02, 12/03, 09/04, 24/04, 14/05, 12/06; Brno paper 12/03, 29/05, 19/06; plus Ostrava, Pardubice, Zlín and others. Candidates revise all spring, so **launch the first week of January** and catch the Feb/Mar sittings.
- Generic outreach gets about 0% replies, because vibe coders flood DMs. Every message is personal, short, true, and asks before it pitches (The Mom Test).
- The true story: Jakub passed C1 at 17 and still misses subtle slips. Don't invent a retake.

## Before anything goes out (agent work)
1. A trustworthy link (Beacon "trustworthy domain") with `?src=` tags per channel, so every visit is counted by source. Counting is live already.
2. The success target is agreed (Beacon "success target"): 20 strangers who finish a round and come back on a later day, within 14 days.
3. Every team browser is excluded on the domain strangers get: open it once with `?team=1` on Jakub's Mac Chrome, iPhone and hal3000, and in every agent browser profile. The flag is per domain, so a new custom domain needs this again.
4. PostHog (EU, free plan, 1 project shared with KhaZix watch; filter Tuxie by host): cookieless tracking switched on 2026-12-17; session replay removed from the app 2027-01-02, old recordings kept 30 days; events 1 year (free plan); client IP not discarded project-wide because KhaZix uses geo. Key in `.env.production`; `npm run deploy` refuses a build without it.
5. The waitlist is for players aged 16 or over (2027-01-02). 16 is the highest age any EU country can set for consenting alone (GDPR Art. 8; Czechia 15, law 110/2019 §7), so one line covers every country. It relies on the player's word, which the EU guidelines (EDPB 05/2020 ¶135) accept for low-risk uses only.
6. The offer text matches reality. The daily drill email is either built or no longer promised.

## Channels, in order of expected strangers per hour of Jakub's time

### 1. Short videos ("spot the mistake")
- Why: TikTok and Reels push posts to strangers without followers. The format is proven on B2 First accounts (launch-channels §2, §5).
- ⏸️ Not now (Jakub 2026-12-16): no finished videos or assets while the app's design still changes; at most a rough wireframe of the clip format. Later: 🤖 agents render 15 vertical 10-second clips straight from bank sentences: the sentence appears, then a pause with "spot the slip", then the reveal and Tuxie. Each comes with a caption, B2 First hashtags (#b2first #fce #cambridgeexams #useofenglish) and a link-in-bio `?src=tiktok`.
- 👤 Jakub: create the TikTok and Instagram accounts (his login), then post 1 a day for 14 days. Agents prepare everything, so posting is a 1-minute job.
- A series, not one post (rule 3). Measure visits from `src=tiktok`.

### 2. Creators who already have the audience
- Targets (launch-channels §2): @b2.first.c1.advan (15.5K, Use of English drills, closest format), @englishbysteph (76.4K, FCE), @robinlingoelevator (17.4K, Cambridge quizzes), @learningenglishwithmax (364K, FCE trainer).
- 🤖 Per creator: watch their last 10 videos and note one specific video Jakub genuinely liked and why, then draft a 3-line message. Example: "Your key-word-transformation series is the clearest I've seen. I built a free 90-second slip-spotting game for B2 First; would your students find it useful? Happy to make a version with your examples." No ask for a post in the first message.
- 👤 Jakub: read, tweak, send from his account (4 messages, about 10 minutes).

### 3. Teachers and schools in Czechia
- One teacher reaches a whole class. London Institute starts its winter FCE course on 11 Jan 2027, so timing fits.
- 🤖 Shortlist the schools that confirm FCE prep, with a business contact, and draft a Czech email in Mom Test style. Ask first how students practise Use of English between lessons, then offer Tuxie free for their class, with class-specific `?src=`. Check the Czech rules on unsolicited email first (cold-email skill: 480/2004 §7).
- 👤 Jakub: send 5 personalised emails a day (Czech, his voice).

### 4. Communities (Facebook groups first, Reddit weak)
- Found (launch-channels §1a–1c): the real FCE crowd is in private Facebook groups (20K, 14K, 12K members; posting needs admin approval). In Czechia: maturita groups (4.7K, 1.1K) and "Učitelé angličtiny" (3.8K, public, teachers). Reddit is weak: r/EnglishLearning 740K but 1 FCE post in 500, and link posts are likely removed; r/IELTS, r/TEFL, r/ENGLISH ban promotion; no exam subreddit. Czech forums barely discuss FCE.
- 🤖 Ask group admins first (Mom Test style), never post cold.
- 🤖 Draft a finding-first post (rule 4), for example: "I tracked which B2 First slips people miss most in 500 answers: here are the top 5". This needs real answer data first, so it comes after channels 1–3 bring traffic. Check account karma and rules before writing (rule 9).
- 👤 Jakub: post from his accounts; agents answer comments with him.

### 5. Search pages (slow, compounding)
- 🤖 2–3 pages such as "Most common B2 First grammar mistakes (with practice)", built from bank sentences and answer data. Later, not week 1.

## Jakub's steps only (the cards he'll get)
1. Agree the success target (one tap).
2. Pick the link domain (one tap; a subdomain is free).
3. Create TikTok and Instagram accounts for Tuxie (about 10 minutes).
4. Post one prepared clip a day (1 minute a day, 14 days).
5. Send 4 prepared creator messages (10 minutes).
6. Send 5 prepared school emails a day for a week (10 minutes a day).

## Money (Jakub OK 2026-12-16: ~€9 one-time exam pass, only after the success target is met)
Jakub's goal: earn something, not a big business. Nothing paid until the success target is met (20 returning strangers), because his last four launches got 0–3 strangers and a paywall would test nothing.
- Model: a one-time "exam pass" (all topics until your exam date), not a subscription, because candidates leave after the exam. Free: the first topics or one round a day.
- Price anchor (App Store snapshots, 2026-12-16, unverified per region): Cambridge's own self-study tool US$7 for 1 month; "English B2 FCE" lifetime $10–25; "Cambridge B2 First Practice" one-time $20–23; "Use of English PRO" lifetime $40. Pick: about €9 (Jakub OK).
- Needs first: more content (80 sentences in 4 topics today; Beacon "8 new grammar topics") and a checkout through a seller that handles EU VAT.
- Second line: a class pack for teachers from channel 3, priced after the first teacher uses it.
- Rough math: €500 a month ≈ 55 passes ≈ 1,100–2,750 players a month at a 2–5 % buy rate (typical freemium range, not measured for Tuxie).

## Not doing
- Messaging friends as the launch. Paid ads before the funnel converts (rule 15). Mass DMs. Invented stories.
