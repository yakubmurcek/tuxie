// Weekly numbers from the anonymous events (Workers Analytics Engine, dataset tuxie_events).
// Run: npm run readout [-- --since 2027-01-04]. Needs CLOUDFLARE_API_TOKEN (Account Analytics read)
// and optionally CLOUDFLARE_ACCOUNT_ID (else the token's first account). Team, friends and agent checks are left out.
const token = process.env.CLOUDFLARE_API_TOKEN
if (!token) throw new Error('CLOUDFLARE_API_TOKEN is not set (secrets get CLOUDFLARE_API_TOKEN)')
const api = 'https://api.cloudflare.com/client/v4'
const auth = { Authorization: `Bearer ${token}` }

const sinceArg = process.argv.indexOf('--since')
const since = sinceArg > 0 ? process.argv[sinceArg + 1] : null
if (since && !/^\d{4}-\d{2}-\d{2}$/.test(since)) throw new Error('--since takes yyyy-mm-dd')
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

const comebacks = funnel.reduce((n, r) => n + Number(r.comebacks), 0)
console.log(`Tuxie numbers ${since ? `since ${since}` : 'for the last 7 days'} (strangers only)\n`)
console.log(`Came back on a later day: ${comebacks} of 10 (target)\n`)
console.log('Funnel per source (blank = no ?src=):')
if (!funnel.length) console.log('  no visits yet')
else console.table(funnel.map((r) => ({ ...r, source: r.source || '(none)' })))
console.log('Most-missed sentences (at least 10 answers):')
if (missed.length) console.table(missed)
else console.log('  not enough answers yet')
if (reports.length) {
  console.log('Sentences players reported as wrong (read these first):')
  console.table(reports)
}
