// Weekly numbers from the anonymous events (Workers Analytics Engine, dataset tuxie_events).
// Run: npm run readout [-- --since 2027-01-04] [--launch 2027-01-04]. Needs CLOUDFLARE_API_TOKEN (Account Analytics
// read) and optionally CLOUDFLARE_ACCOUNT_ID (else the token's first account) and TUXIE_LAUNCH (launch day, = --launch).
// Team, friends and agent checks are left out. Line 1 is a headline: the weekly job posts it as the notice title.
const token = process.env.CLOUDFLARE_API_TOKEN
if (!token) throw new Error('CLOUDFLARE_API_TOKEN is not set (secrets get CLOUDFLARE_API_TOKEN)')
const api = 'https://api.cloudflare.com/client/v4'
const auth = { Authorization: `Bearer ${token}` }

const TARGET = 10
const TARGET_DAYS = 14
// --name yyyy-mm-dd or --name=yyyy-mm-dd; a missing or impossible date stops the run instead of being ignored.
function dateArg(name, fallback) {
  const args = process.argv.slice(2)
  const eq = args.find((a) => a.startsWith(`${name}=`))
  const i = args.indexOf(name)
  const v = eq ? eq.slice(name.length + 1) : i >= 0 ? args[i + 1] : fallback
  if (v === undefined && i >= 0) throw new Error(`${name} takes yyyy-mm-dd`)
  if (!v) return null
  const ok = /^\d{4}-\d{2}-\d{2}$/.test(v) && new Date(`${v}T00:00:00Z`).toISOString().slice(0, 10) === v
  if (!ok) throw new Error(`${name} takes a real date as yyyy-mm-dd, got ${v}`)
  return v
}
const since = dateArg('--since')
const launch = dateArg('--launch', process.env.TUXIE_LAUNCH)
const window = since ? `timestamp >= toDateTime('${since} 00:00:00')` : `timestamp > NOW() - INTERVAL '7' DAY`
const notUs = `blob2 NOT IN ('team', 'friends', 'deploycheck')`

let account = process.env.CLOUDFLARE_ACCOUNT_ID
if (!account) {
  const res = await fetch(`${api}/accounts`, { headers: auth })
  account = (await res.json()).result?.[0]?.id
  if (!account) throw new Error('No Cloudflare account visible to this token')
}

async function sql(query) {
  const res = await fetch(`${api}/accounts/${account}/analytics_engine/sql`, { method: 'POST', headers: auth, body: `${query} FORMAT JSON` })
  if (!res.ok) throw new Error(`Analytics Engine ${res.status}: ${await res.text()}`)
  return (await res.json()).data
}

const funnel = await sql(`SELECT blob2 AS source,
  sumIf(_sample_interval, blob1 = 'visit') AS visits,
  sumIf(_sample_interval, blob1 = 'round_start') AS started,
  sumIf(_sample_interval, blob1 = 'round_done') AS finished,
  sumIf(_sample_interval, blob1 = 'exam_done') AS part4_sets,
  sumIf(_sample_interval, blob1 = 'signup') AS signups,
  sumIf(_sample_interval, blob1 = 'comeback') AS comebacks
FROM tuxie_events WHERE ${window} AND ${notUs}
GROUP BY source ORDER BY visits DESC`)

const missed = await sql(`SELECT blob4 AS item,
  SUM(_sample_interval) AS answers,
  round(SUM(_sample_interval * (1 - double2)) / SUM(_sample_interval), 2) AS miss_share,
  quantileExactWeighted(0.5)(double4, _sample_interval) AS median_ms
FROM tuxie_events WHERE blob1 = 'answer' AND ${window} AND ${notUs}
GROUP BY item HAVING answers >= 10 ORDER BY miss_share DESC LIMIT 10`)

const reports = await sql(`SELECT blob4 AS item, blob5 AS reason, SUM(_sample_interval) AS reports
FROM tuxie_events WHERE blob1 = 'report' AND ${window} AND ${notUs}
GROUP BY item, reason ORDER BY reports DESC LIMIT 20`)

const felt = await sql(`SELECT blob2 AS source,
  sumIf(_sample_interval, blob4 = 'useful') AS useful,
  sumIf(_sample_interval, blob4 = 'easy') AS too_easy,
  sumIf(_sample_interval, blob4 = 'hard') AS too_hard,
  sumIf(_sample_interval, blob4 = 'no-exam') AS no_exam
FROM tuxie_events WHERE blob1 = 'felt' AND ${window} AND ${notUs}
GROUP BY source ORDER BY useful DESC`)

// The target counts from launch day for 14 days, whatever window the funnel uses.
let headline = `Tuxie: not launched yet, so no target count (set TUXIE_LAUNCH)`
if (launch) {
  const end = new Date(Date.parse(`${launch}T00:00:00Z`) + TARGET_DAYS * 86_400_000).toISOString().slice(0, 10)
  const [row] = await sql(`SELECT SUM(_sample_interval) AS comebacks FROM tuxie_events
WHERE blob1 = 'comeback' AND timestamp >= toDateTime('${launch} 00:00:00') AND timestamp < toDateTime('${end} 00:00:00') AND ${notUs}`)
  const n = Number(row?.comebacks ?? 0)
  const over = Date.now() >= Date.parse(`${end}T00:00:00Z`)
  headline = `Tuxie: ${n} of ${TARGET} strangers came back on a later day (14 days from ${launch}${over ? ', window closed' : ''})`
}
console.log(headline)
console.log(`\nStrangers only, ${since ? `since ${since}` : 'last 7 days'}.\n`)
console.log('Funnel per source (started, finished = rounds; part4_sets = Part 4 sets finished, not in those two; comebacks = practised on a later day):')
if (!funnel.length) console.log('  no visits yet')
else console.table(funnel.map((r) => ({ ...r, source: r.source || '(none)' })))
console.log('"Useful for your exam?" after the first round:')
if (felt.length) console.table(felt.map((r) => ({ ...r, source: r.source || '(none)' })))
else console.log('  no answers yet')
console.log('Most-missed sentences (at least 10 answers):')
if (missed.length) console.table(missed)
else console.log('  not enough answers yet')
if (reports.length) {
  console.log('Sentences players reported as wrong (read these first):')
  console.table(reports)
}
