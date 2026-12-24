import test from 'node:test'
import assert from 'node:assert/strict'
import { morningPlan } from '../worker/coach.mjs'

const day = '2025-04-10' // Thursday, the speed session in week two
const profile = { start: '2025-03-31' }
const ready = { hours: 8, score: 90, battery: 85, hrv: 56, status: 'BALANCED' }
function decide(readings, today = {}, extra = {}) {
  return morningPlan(
    day,
    { ...profile, ...extra, [day]: today },
    { [day]: readings },
  )
}
test('Each missing reading defers automatic submission', () => {
  for (const name of ['hours', 'hrv', 'battery']) {
    const incomplete = { ...ready }
    delete incomplete[name]
    assert.match(decide(incomplete), /Waiting for/)
  }
})
test('A repeated decision produces the same dated payload', () => {
  const first = decide(ready)
  assert.equal(first.action, 'send')
  assert.equal(first.date, day)
  assert.deepEqual(first, decide(ready))
  assert(first.steps.some((step) => step.pace))
})
test('A lower wake battery replaces speed targets with an easy session', () => {
  const reduced = decide({ ...ready, battery: 22 })
  assert.equal(reduced.action, 'send')
  assert(!reduced.steps.some((step) => step.pace))
})
test('Low recovery or an explicit rest choice removes the planned session', () => {
  assert.equal(
    decide({ ...ready, hours: 3, score: 30, battery: 10 }).action,
    'remove',
  )
  assert.equal(decide(ready, { check: { feel: 'rest' } }).action, 'remove')
})
test('A started workout is protected even after a later rest request', () => {
  assert.match(
    decide(ready, { warm: true, check: { feel: 'rest' } }),
    /no changes/,
  )
})
test('Feedback on the previous interval session changes the next progression', () => {
  const previous = (result) =>
    decide(ready, {}, { '2025-04-03': { result, target: 2 } })
  assert.match(previous('done').name, /L4$/)
  assert.match(previous('hold').name, /L3$/)
  assert.match(previous('hard').name, /L2$/)
})
