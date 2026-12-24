import { garminSync, sendRun, reply, validDay } from './adapters.mjs'
import { morningPlan } from './coach.mjs'
export default {
  async scheduled(controller, env) {
    await scheduledMorning(env, controller.scheduledTime)
  },
  async fetch(request, env) {
    if (new URL(request.url).pathname === '/api/schedule')
      return scheduleAPI(request, env)
    return reply(404, { error: 'route' })
  },
}
// Private, single-owner schedule. Cloudflare D1 encrypts the database at rest.
// No public endpoint reads the stored configuration, credentials or activity records.

async function authorized(pin, expected) {
  if (typeof pin !== 'string' || !/^[a-z2-7]{24}$/.test(pin)) return false
  const digest = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(pin),
  )
  return (
    Array.from(new Uint8Array(digest), (b) =>
      b.toString(16).padStart(2, '0'),
    ).join('') === expected
  )
}
async function withSchedule(env, task) {
  const d = env.TEMPO
  if (!d) return reply(503, { error: 'binding' })
  const query = (sql, ...args) =>
    args.length ? d.prepare(sql).bind(...args) : d.prepare(sql)
  await query(
    'CREATE TABLE IF NOT EXISTS tempo_schedule (id INTEGER PRIMARY KEY, lease INTEGER DEFAULT 0, data TEXT)',
  ).run()
  await query('INSERT OR IGNORE INTO tempo_schedule (id) VALUES (1)').run()
  const now = Date.now(),
    lease = now + 120000
  const locked = await query(
    'UPDATE tempo_schedule SET lease=? WHERE id=1 AND lease<? RETURNING data',
    lease,
    now,
  ).first()
  if (!locked) return reply(409, { error: 'busy' })
  try {
    const record = JSON.parse(locked.data || '{}')
    const result = await task(record)
    if (result instanceof Response) return result
    const saved = await query(
      'UPDATE tempo_schedule SET data=?,lease=0 WHERE id=1 AND lease=?',
      result === null ? null : JSON.stringify(record),
      lease,
    ).run()
    if (saved.meta.changes !== 1) return reply(409, { error: 'busy' })
    return reply(200, result || { ok: true })
  } finally {
    await query(
      'UPDATE tempo_schedule SET lease=0 WHERE id=1 AND lease=?',
      lease,
    ).run()
  }
}
function localCalendar(zone, time) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: zone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
  }).formatToParts(time)
  const o = Object.fromEntries(parts.map((p) => [p.type, p.value]))
  return { day: o.year + '-' + o.month + '-' + o.day, hour: Number(o.hour) }
}
function cloudStatus(state) {
  return {
    ok: true,
    active: !!state.icu,
    checked: state.checked,
    scheduled: state.scheduled,
    note: state.note,
    issue: state.issue,
    changed: state.changed,
  }
}
async function applyIntent(state, intent) {
  if (typeof intent === 'string') {
    state.note = intent
    state.issue = ''
    return
  }
  const stamp = JSON.stringify(intent)
  if (stamp === state.stamp && !state.issue) {
    state.note = state.last
    return
  }
  const response = await sendRun(
    new Request('https://tempo.invalid/api/run', {
      method: 'POST',
      headers: {
        Origin: 'https://tempo.invalid',
        'X-Tempo': 'run-v1',
        Authorization: 'Basic ' + btoa('API_KEY:' + state.icu),
      },
      body: stamp,
    }),
  )
  const out = await response.json()
  if (!response.ok) {
    state.issue = requestError('Intervals.icu', response, out)
    return
  }
  state.last = state.note =
    intent.action === 'send'
      ? intent.name + ' · saved to Intervals.icu'
      : out.removed
        ? 'Today’s Tempo run removed'
        : 'No Tempo run scheduled today'
  state.stamp = stamp
  state.changed = Date.now()
  state.issue = out.pushError
    ? 'Intervals.icu reported a Garmin delivery issue. Check Connections.'
    : ''
}
async function scheduledMorning(env, time = Date.now()) {
  return withSchedule(env, async (state) => {
    if (!state.icu) return reply(200, { ok: true })
    const { day, hour } = localCalendar(state.zone, time)
    if (hour < 5 || hour >= 13 || time < (state.waitUntil || 0))
      return reply(200, { ok: true })
    state.scheduled = state.checked = Date.now()
    try {
      const getGarmin = (useCookie) =>
        garminSync(
          new Request('https://tempo.invalid/api/garmin', {
            method: 'POST',
            headers: {
              Origin: 'https://tempo.invalid',
              'X-Tempo': 'sync-v1',
              'X-Day': day,
              ...(useCookie
                ? { Cookie: state.session }
                : { Authorization: 'ApiKey ' + state.garmin }),
            },
          }),
        )
      const cached = state.session && time < state.renew
      let res = await getGarmin(cached)
      if (cached && res.status === 401) res = await getGarmin(false)
      const readings = await res.json()
      if (res.status === 429) state.waitUntil = time + 3600000
      if (!res.ok) {
        state.issue = requestError('Garmin', res, readings)
        return cloudStatus(state)
      }
      if (res.headers.get('Set-Cookie') && readings.session) {
        state.session = res.headers.get('Set-Cookie').split(';')[0]
        state.renew = time + 22 * 3600000
      }
      if (readings.missing.includes('activities')) {
        state.issue = 'Waiting for Garmin activity history'
        return cloudStatus(state)
      }
      const intent = morningPlan(day, state.plan, readings.days)
      await applyIntent(state, intent)
    } catch {
      state.issue =
        'Morning check failed. Will retry on the next scheduled check.'
    }
    return cloudStatus(state)
  })
}
async function scheduleAPI(req, env) {
  const u = new URL(req.url)
  if (
    req.method !== 'POST' ||
    u.search ||
    req.headers.get('Origin') !== u.origin ||
    req.headers.get('X-Tempo') !== 'cloud-v1' ||
    Number(req.headers.get('Content-Length')) > 48000
  )
    return reply(403, { error: 'origin' })
  try {
    const raw = await req.text()
    if (raw.length > 48000) return reply(413, { error: 'size' })
    const { pin, action, garmin, icu, zone, plan, intent } = JSON.parse(raw)
    if (!(await authorized(pin, env.OWNER_HASH)))
      return reply(401, { error: 'pair' })
    return await withSchedule(env, async (state) => {
      if (action === 'stop') return null
      if (action === 'status') return reply(200, cloudStatus(state))
      if (action === 'enable') {
        if (
          !/^[!-~]{8,4096}$/.test(garmin || '') ||
          !/^[!-~]{6,256}$/.test(icu || '')
        )
          return reply(400, { error: 'keys' })
        Object.assign(state, {
          garmin,
          icu,
          session: null,
          waitUntil: 0,
          stamp: null,
          issue: '',
          note: 'Ready for morning sync',
        })
      } else if (action !== 'update' || !state.icu)
        return reply(409, { error: 'off' })
      if (!plan || !validDay(plan.start) || typeof zone !== 'string')
        return reply(400, { error: 'plan' })
      const { day } = localCalendar(zone, Date.now())
      state.zone = zone
      state.plan = plan
      if (intent && typeof intent === 'object' && intent.date === day) {
        state.checked = Date.now()
        await applyIntent(state, intent)
      }
      return cloudStatus(state)
    })
  } catch {
    return reply(503, { error: 'storage' })
  }
}
function requestError(service, res, data) {
  const code = Number(data.status) || res.status
  const info =
    service +
    ' · ' +
    (data.stage === 'exchange'
      ? 'Sign-in'
      : data.stage === 'readings'
        ? 'Readings'
        : 'Sync') +
    ' · HTTP ' +
    code +
    '. '
  if (data.error === 'origin')
    return info + 'Reload the published app and try again.'
  if (res.status === 401)
    return (
      info +
      (service === 'Garmin'
        ? 'Check your Garmin personal key and expiry.'
        : 'Replace the Intervals.icu API key under Developer Settings.')
    )
  if (res.status === 429) return info + 'Rate limit reached. Retry in an hour.'
  if (data.error === 'token')
    return info + 'Unexpected sign-in response. Retry Garmin Connect.'
  if (data.error === 'date')
    return info + 'Check the date and time on this phone.'
  if (data.error === 'locked' || data.error === 'duplicates')
    return info + 'Calendar conflict. Review today in Intervals.icu.'
  if (data.error === 'readings')
    return (
      info +
      'No usable readings. Sync your watch first. ' +
      (data.codes || []).map(Number).join(' / ')
    )
  if (data.error === 'network' || data.error === 'timeout')
    return info + 'Service unreachable. Retry shortly.'
  if (service === 'Garmin')
    return info + 'Sync the watch in Garmin Connect and retry.'
  return info + 'Check the Intervals.icu calendar before retrying.'
}
