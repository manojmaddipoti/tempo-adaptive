import { DatabaseSync } from 'node:sqlite'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import worker from '../worker/index.mjs'
const database = new DatabaseSync(':memory:')
const env = {
  TEMPO: {
    prepare(sql) {
      const statement = database.prepare(sql)
      let params = []
      return {
        bind(...p) {
          params = p
          return this
        },
        run() {
          return { meta: statement.run(...params) }
        },
        first() {
          return statement.get(...params)
        },
      }
    },
  },
}
const pin = 'a'.repeat(24)
env.OWNER_HASH = createHash('sha256').update(pin).digest('hex')
const local = 'https://example.test'
const send = async (body) =>
  worker.fetch(
    new Request(local + '/api/schedule', {
      method: 'POST',
      headers: { Origin: local, 'X-Tempo': 'cloud-v1' },
      body: JSON.stringify({ pin, ...body }),
    }),
    env,
  )
assert.equal((await send({ action: 'status', pin: 'abc' })).status, 401)
const day = new Date().toISOString().slice(0, 10),
  mid = new Date(day + 'T08:00:00Z')
const mon = new Date(mid),
  j = (mon.getUTCDay() + 6) % 7
mon.setUTCDate(mon.getUTCDate() - j)
const plan = { start: day },
  slot = 'plan' + mon.toISOString().slice(0, 10)
plan[slot] = [0, 1, 2, 3, 4, 5, 6]
plan[slot][j] = 3
const config = {
  action: 'enable',
  garmin: 'mock-only-1',
  icu: 'mock-only-2',
  zone: 'UTC',
  plan,
}
let battery = null,
  hours = 8,
  activities = [],
  queue = [],
  events = [
    {
      category: 'WORKOUT',
      type: 'Run',
      id: 99,
      external_id: 'other',
      start_date_local: day + 'T00:00:00',
    },
  ]
global.fetch = async (url, o) => {
  assert(new URL(url).hostname.endsWith('.invalid'))
  if (url.includes('calendar.example.invalid')) {
    if (o.method === 'GET') return Response.json(events)
    const [v] = JSON.parse(o.body)
    if (o.method === 'PUT') {
      assert.equal(v.id, 10)
      events.splice(1)
      queue.push('remove')
      return Response.json({ eventsDeleted: 1 })
    }
    assert.equal(v.external_id, 'tempo-fitness-run-' + day)
    events[1] = { ...v, id: 10 }
    queue.push(v.name)
    return Response.json([events[1]])
  }
  if (url.endsWith('/token')) return new Response('mock.access.token')
  if (url.includes('/activities')) return Response.json(activities)
  if (url.includes('/sleep'))
    return Response.json([
      { calendarDate: day, sleepTimeSeconds: hours * 3600 },
    ])
  if (url.includes('/hrv'))
    return Response.json({
      hrvSummaries: [
        { calendarDate: day, lastNightAvg: 55, status: 'BALANCED' },
      ],
    })
  if (url.includes('/usersummary'))
    return Response.json({ calendarDate: day, bodyBatteryAtWakeTime: battery })
  throw Error()
}
const check = async () => {
  await worker.scheduled({ scheduledTime: +mid }, env)
  const status = await (await send({ action: 'status' })).json()
  assert(!status.issue, status.issue)
  assert(!JSON.stringify(status).includes('mock'))
}
assert((await (await send(config)).json()).active)
await check()
assert(!queue.length)
battery = 97
await check()
await check()
assert.equal(queue.length, 1)
assert(queue[0].includes('10K'))
battery = 20
await check()
assert(queue[1].includes('Recovery'))
hours = 3
await check()
assert.equal(queue[2], 'remove')
assert.equal(events[0].id, 99)
hours = 8
battery = 92
await check()
assert.equal(queue.length, 4)
activities = [
  {
    activityType: { typeKey: 'running' },
    activityId: 10,
    startTimeLocal: day + 'T06:20:00',
    distance: 5000,
    duration: 1500,
  },
]
await check()
assert.equal(queue.length, 4)
activities = []
for (const n of [0, 1, 2, 3, 4, 5, 6]) {
  plan[slot][j] = n
  await send({ action: 'update', plan, zone: 'UTC' })
  await check()
}
await send({ action: 'stop' })
assert.equal((await (await send({ action: 'status' })).json()).active, false)
assert.equal(
  database.prepare('select data from tempo_schedule').get().data,
  null,
)
console.log(
  'Scheduled Worker passed · owner check, SQLite, incomplete data, send, dedup, light, rest, other events, completed run, seven slots, removal',
)
