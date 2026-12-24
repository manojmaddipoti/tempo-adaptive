// Reserved .invalid hosts prevent connections to real accounts in this example.
// Private, same-origin relay. No server-side user store, arbitrary URLs, or request logging.
const garminRoot = 'https://recovery.example.invalid'
const sessionCookie = '__Host-tempoSession'
export function reply(status, data, token, lifetime = 82800) {
  const headers = new Headers({
    'Content-Type': 'application/json',
    'Cache-Control': 'private, no-store',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'Cross-Origin-Resource-Policy': 'same-origin',
    'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
  })
  if (token !== undefined)
    headers.set(
      'Set-Cookie',
      sessionCookie +
        '=' +
        encodeURIComponent(token) +
        '; Path=/; Max-Age=' +
        (token ? lifetime : 0) +
        '; Secure; HttpOnly; SameSite=Strict',
    )
  return new Response(JSON.stringify(data), { status, headers })
}
const num = (v, min = 0, max = 1e8) =>
  typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max ? v : null
export const validDay = (d) =>
  /^\d{4}-\d\d-\d\d$/.test(d) &&
  Number.isFinite(Date.parse(d)) &&
  new Date(d).toISOString().slice(0, 10) === d
function activity(a) {
  const key = a.activityType?.typeKey || ''
  const kind = /running|^run$/.test(key)
    ? 'Run'
    : /strength|weight_training/.test(key)
      ? 'Strength'
      : /hiit|crossfit|functional|fitness_equipment|cardio/.test(key)
        ? 'Conditioning'
        : /rowing/.test(key)
          ? 'Row'
          : /hiking|walking/.test(key)
            ? 'Walk'
            : /cycling/.test(key)
              ? 'Ride'
              : 'Other'
  const date = a.startTimeLocal?.slice(0, 10)
  const seconds = num(a.duration, 1)
  if (a.activityId == null || !validDay(date) || !seconds) return null
  return {
    date,
    kind,
    seconds,
    meters: num(a.distance),
    hr: num(a.averageHR, 25, 240),
    load: num(a.activityTrainingLoad),
    aerobic: num(a.aerobicTrainingEffect, 0, 5),
    anaerobic: num(a.anaerobicTrainingEffect, 0, 5),
  }
}
function normalize(values, today, first) {
  const [acts, sleep, hrv, summary] = values
  const days = {},
    missing = [],
    seen = new Set()
  const day = (d) => (days[d] ??= {})
  const within = (d) => validDay(d) && d >= first && d <= today
  if (!Array.isArray(acts)) missing.push('activities')
  else
    for (const a of acts) {
      if (!a || seen.has(a.activityId)) continue
      const v = activity(a)
      if (!v || !within(v.date)) continue
      seen.add(a.activityId)
      const { date, ...detail } = v
      ;(day(date).activities ??= []).push(detail)
    }
  if (!Array.isArray(sleep)) missing.push('sleep')
  else
    for (const v of sleep)
      if (within(v?.calendarDate)) {
        const secs = num(v.sleepTimeSeconds, 1, 86400)
        if (secs) day(v.calendarDate).hours = Math.round(secs / 36) / 100
        const score = num(v.sleepScores?.overall?.value, 1, 100)
        if (score) day(v.calendarDate).score = score
      }
  const hrvs = hrv?.hrvSummaries ?? hrv
  if (!Array.isArray(hrvs)) missing.push('HRV')
  else
    for (const v of hrvs)
      if (within(v?.calendarDate)) {
        const o = day(v.calendarDate)
        o.hrv = num(v.lastNightAvg, 1, 500)
        o.weekly = num(v.weeklyAvg, 1, 500)
        o.floor = num(v.baseline?.balancedLow, 1, 500)
        o.status = ['BALANCED', 'UNBALANCED', 'LOW', 'POOR'].includes(v.status)
          ? v.status
          : null
      }
  if (summary?.calendarDate === today) {
    const o = day(today)
    o.battery = num(summary.bodyBatteryAtWakeTime, 1, 100)
    o.latest = num(summary.bodyBatteryMostRecentValue, 1, 100)
    o.resting = num(summary.restingHeartRate, 20, 180)
  } else missing.push('wake battery')
  return { days, missing, today, first, limited: acts?.length >= 99 }
}
// Work across Worker compatibility dates, including runtimes without AbortSignal.timeout.
async function upstream(url, options, ms = 15000) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), ms)
  try {
    // The deployed Worker predates fetch_redirect_error. Reject redirects without forwarding secrets.
    const res = await fetch(url, {
      ...options,
      redirect: 'manual',
      signal: controller.signal,
    })
    if (res.status >= 300 && res.status < 400) {
      await res.body?.cancel()
      return { ok: false, status: res.status }
    }
    const text = await res.text()
    let data
    try {
      data = JSON.parse(text)
    } catch {
      data = text.trim()
    }
    return { ok: res.ok, status: res.status, data }
  } finally {
    clearTimeout(timer)
  }
}
function fail(status, stage) {
  const error =
    status === 429
      ? 'throttle'
      : [400, 401, 403].includes(status) && stage === 'exchange'
        ? 'exchange'
        : [401, 403].includes(status)
          ? 'expired'
          : stage
  return reply(
    error === 'throttle'
      ? 429
      : ['exchange', 'expired'].includes(error)
        ? 401
        : 502,
    { error, stage, status },
  )
}
export async function garminSync(request) {
  const url = new URL(request.url)
  if (
    request.method !== 'POST' ||
    request.headers.get('Origin') !== url.origin ||
    request.headers.get('X-Tempo') !== 'sync-v1' ||
    url.search ||
    !['/api/garmin', '/api/disconnect'].includes(url.pathname)
  )
    return reply(403, { error: 'origin' })
  if (url.pathname === '/api/disconnect') return reply(200, { ok: true }, '')
  const today = request.headers.get('X-Day')
  if (
    !validDay(today) ||
    Math.abs(Date.parse(today) - Date.now()) > 2 * 86400000
  )
    return reply(400, { error: 'date' })
  const first = new Date(Date.parse(today) - 27 * 86400000)
    .toISOString()
    .slice(0, 10)
  const range = '?startDate=' + first + '&endDate=' + today
  const auth = request.headers.get('Authorization')
  const raw = request.headers
    .get('Cookie')
    ?.split(';')
    .map((s) => s.trim())
    .find((s) => s.startsWith(sessionCookie + '='))
  let token = '',
    lifetime = 82800,
    stage = 'exchange'
  try {
    if (auth) {
      if (!/^ApiKey [!-~]{8,4096}$/.test(auth))
        return reply(400, { error: 'key' })
      const res = await upstream(
        garminRoot +
          '/personalapitoken-service/personal-api/personal-api-key/token',
        {
          method: 'POST',
          headers: {
            Authorization: auth,
            Accept: '*/*',
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: '',
        },
        12000,
      )
      if (!res.ok) return fail(res.status, stage)
      const payload = res.data
      token =
        typeof payload === 'string'
          ? payload.replace(/^Bearer +/i, '')
          : payload?.access_token || payload?.accessToken || payload?.token
      if (!token) return reply(502, { error: 'token' })
      lifetime = Math.min(
        lifetime,
        Number(payload?.expires_in || payload?.expiresIn) || 82800,
      )
    } else if (raw)
      token = decodeURIComponent(raw.slice(sessionCookie.length + 1))
    if (!token) return reply(401, { error: 'login' }, '')
    if (
      typeof token !== 'string' ||
      !/^[A-Za-z0-9_~+./=-]{8,12000}$/.test(token)
    )
      return reply(502, { error: 'token' })
    stage = 'readings'
    const paths = [
      '/activitylist-service/activities/search/activities' +
        range +
        '&start=0&limit=99&excludeChildren=true',
      '/sleep-service/sleep/dailySleepSummariesByDate' + range,
      '/hrv-service/hrv/daily/' + first + '/' + today,
      '/usersummary-service/usersummary/daily?calendarDate=' + today,
    ]
    const parts = await Promise.all(
      paths.map(async (path) => {
        try {
          const response = await upstream(garminRoot + path, {
            headers: {
              Authorization: 'Bearer ' + token,
              Accept: 'application/json',
            },
          })
          return {
            status: response.status,
            data: response.ok ? response.data : null,
          }
        } catch (e) {
          return { status: e.name === 'AbortError' ? 504 : 502 }
        }
      }),
    )
    if (parts.some((p) => p.status === 429)) return fail(429, stage)
    if (parts.every((p) => [401, 403].includes(p.status)))
      return fail(401, stage)
    const result = normalize(
      parts.map((p) => p.data),
      today,
      first,
    )
    result.codes = parts.map((p) => p.status)
    if (result.missing.length === 4)
      return reply(502, { error: stage, codes: result.codes })
    // Large Garmin tokens cannot fit a browser cookie. Use the device key next time.
    result.session = token.length <= 3700
    return reply(
      200,
      result,
      auth ? (result.session ? token : '') : undefined,
      lifetime,
    )
  } catch (e) {
    return reply(502, {
      error: e.name === 'AbortError' ? 'timeout' : 'network',
      stage,
    })
  }
}
export async function sendRun(req) {
  const url = new URL(req.url)
  const auth = req.headers.get('Authorization') || ''
  if (
    req.method !== 'POST' ||
    req.headers.get('Origin') !== url.origin ||
    url.search ||
    req.headers.get('X-Tempo') !== 'run-v1' ||
    !/^Basic [A-Za-z0-9+/=]{8,400}$/.test(auth) ||
    Number(req.headers.get('Content-Length') || 0) > 8192
  )
    return reply(403, { error: 'origin' })
  const root = 'https://calendar.example.invalid/api/v1/athlete/0/events'
  const call = (suffix, method = 'GET', data) =>
    upstream(
      root + suffix,
      {
        method,
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: auth,
        },
        body: data ? JSON.stringify(data) : undefined,
      },
      14000,
    )
  const failed = (res) => fail(res.status, 'calendar')
  try {
    const raw = await req.text()
    if (raw.length > 8192) return reply(413, { error: 'size' })
    const { date, steps, name, action = 'send' } = JSON.parse(raw)
    if (!validDay(date)) return reply(400, { error: 'date' })
    const external_id = 'tempo-fitness-run-' + date
    if (['check', 'remove'].includes(action)) {
      // Look up only this date. Never delete by date, by workout title, or by a client-supplied id.
      const found = await call(
        '?oldest=' + date + '&newest=' + date + '&category=WORKOUT',
      )
      if (!found.ok) return failed(found)
      if (!Array.isArray(found.data)) return reply(502, { error: 'calendar' })
      const matches = found.data.filter(
        (e) =>
          e.external_id === external_id &&
          e.type === 'Run' &&
          e.category === 'WORKOUT' &&
          e.start_date_local?.slice(0, 10) === date,
      )
      if (matches.length > 1) return reply(409, { error: 'duplicates' })
      const event = matches[0]
      if (action === 'check' || !event)
        return reply(200, { ok: true, exists: !!event, removed: false })
      if (
        !Number.isSafeInteger(event.id) ||
        event.id <= 0 ||
        event.entered === true ||
        event.paired_activity_id ||
        event.completed === true
      )
        return reply(409, { error: 'locked' })
      const result = await call('/bulk-delete', 'PUT', [{ id: event.id }])
      if (!result.ok) return failed(result)
      return result.data?.eventsDeleted === 1
        ? reply(200, { ok: true, removed: true })
        : reply(502, { error: 'unconfirmed' })
    }
    if (
      action !== 'send' ||
      !Array.isArray(steps) ||
      steps.length < 2 ||
      steps.length > 40 ||
      !/^Tempo [a-zA-Z0-9 -]{1,16}$/.test(name) ||
      steps.some(
        (s) =>
          !s ||
          !/^[- A-Za-z0-9]{1,19}$/.test(s.name) ||
          !Number.isInteger(s.seconds || s.meters) ||
          !num(s.seconds || s.meters, 1, 40000) ||
          ![0, 2, 3, 4].includes(s.intensity) ||
          (s.pace != null && !num(s.pace, 150, 2000)),
      )
    )
      return reply(400, { error: 'steps' })
    const file = fitFile(steps, name)
    const event = {
      name,
      type: 'Run',
      category: 'WORKOUT',
      start_date_local: date + 'T00:00:00',
      external_id,
      filename: 'tempo.fit',
      file_contents_base64: btoa(String.fromCharCode(...file)),
    }
    const res = await call(
      '/bulk?upsert=true&upsertOnUid=false&updatePlanApplied=false',
      'POST',
      [event],
    )
    if (!res.ok) return failed(res)
    const saved = res.data?.[0]
    if (!saved?.id) return reply(502, { error: 'unconfirmed' })
    const pushError =
      !!saved.push_errors && Object.keys(saved.push_errors).length > 0
    return reply(200, { ok: true, pushError })
  } catch (e) {
    return reply(502, {
      error: e.name === 'AbortError' ? 'timeout' : 'network',
      stage: 'calendar',
    })
  }
}

function fitFile(steps, name, stamp = Date.now()) {
  const bytes = [],
    u16 = (n) => [n & 255, (n >>> 8) & 255],
    u32 = (n) => [...u16(n), ...u16(n >>> 16)],
    ascii = (s, n) =>
      Array.from({ length: n }, (_, j) =>
        j < n - 1 ? s.charCodeAt(j) || 0 : 0,
      )
  function define(local, global, fields) {
    bytes.push(
      64 + local,
      0,
      0,
      ...u16(global),
      fields.length,
      ...fields.flat(),
    )
  }
  define(0, 0, [
    [0, 1, 0],
    [1, 2, 132],
    [2, 2, 132],
    [3, 4, 140],
    [4, 4, 134],
  ])
  bytes.push(
    0,
    5,
    ...u16(255),
    ...u16(1),
    ...u32(1),
    ...u32(Math.floor(stamp / 1000) - 631065600),
  )
  define(1, 26, [
    [4, 1, 0],
    [6, 2, 132],
    [8, 24, 7],
  ])
  bytes.push(1, 1, ...u16(steps.length), ...ascii(name, 24))
  define(2, 27, [
    [254, 2, 132],
    [0, 20, 7],
    [1, 1, 0],
    [2, 4, 134],
    [3, 1, 0],
    [4, 4, 134],
    [5, 4, 134],
    [6, 4, 134],
    [7, 1, 0],
  ])
  steps.forEach(({ name, seconds, meters, pace, intensity }, idx) => {
    const speed = (p) => Math.round(1609344 / p)
    bytes.push(
      2,
      ...u16(idx),
      ...ascii(name, 20),
      meters ? 1 : 0,
      ...u32(meters ? meters * 100 : seconds * 1000),
      pace ? 0 : 2,
      ...u32(0),
      ...u32(pace ? speed(pace + 10) : 0xffffffff),
      ...u32(pace ? speed(pace - 10) : 0xffffffff),
      intensity,
    )
  })
  function crc(data) {
    let c = 0
    for (const b of data) {
      c ^= b
      for (let n = 0; n < 8; n++) c = c & 1 ? (c >>> 1) ^ 0xa001 : c >>> 1
    }
    return u16(c)
  }
  const h = [14, 32, ...u16(21223), ...u32(bytes.length), 46, 70, 73, 84]
  return Uint8Array.from([...h, ...crc(h), ...bytes, ...crc(bytes)])
}
// Private, single-owner schedule. Cloudflare D1 encrypts the database at rest.
// No public endpoint reads the stored configuration, credentials or activity records.
