const $ = (s) => document.getElementById(s),
  svg = (n) =>
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">' +
    icons[n] +
    '</svg>',
  esc = (x) =>
    String(x ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
const now = () => {
    let d = new Date()
    d.setHours(12, 0, 0, 0)
    return d
  },
  dateKey = (d) =>
    [
      d.getFullYear(),
      String(d.getMonth() + 1).padStart(2, '0'),
      String(d.getDate()).padStart(2, '0'),
    ].join('-'),
  plus = (d, n) => {
    let x = new Date(d)
    x.setDate(x.getDate() + n)
    return x
  },
  dow = (d) => (d.getDay() + 6) % 7,
  monday = (d) => plus(d, -dow(d)),
  fmt = (d) =>
    d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
let date = now(),
  tab = 0,
  db = {},
  id,
  i,
  mon,
  plan,
  r,
  w,
  x,
  s,
  m,
  total,
  phase,
  run,
  notice
const STORE = 'tempo.demo',
  mealTitles = ['Breakfast', 'Lunch', 'Snack', 'Dinner'],
  pages = ['Today', 'Train', 'Meals', 'Progress', 'More'],
  navIcons = ['House', 'Dumbbell', 'Utensils', 'ChartNoAxesCombined', 'Menu']
function started(day) {
  if (day?.result) return true
  return (
    Object.keys(day || {}).some(
      (k) => (/^s\d+$/.test(k) || k === 'warm') && day[k],
    ) || Object.values(day?.sets || {}).some(Boolean)
  )
}
function upgrade() {
  if (db.program2) return
  db.program2 = dateKey(now())
  for (const [k, v] of Object.entries(db)) {
    if (!/^20\d\d-/.test(k) || !v) continue
    if (started(v)) v.classicSession = true
    if (v.dishes || v.lamb || v.foodLog || [0, 1, 2, 3].some((n) => v['m' + n]))
      v.originalMeals = true
  }
}
function pacePanel() {
  panel(
    'Running pace',
    `<p>Enter your latest estimated lactate threshold pace from your watch in minutes per mile. This stays in this browser. Leave it blank to train by effort.</p>
 <label for="paceInput">Threshold · min/mi</label><input id="paceInput" type="text" placeholder="m:ss" maxlength="5" value="${db.thresholdSec ? formatPace(db.thresholdSec) : ''}">
 <p id="invalidPace" role="alert"></p><button class="dark wide" onclick="setPace()">Save pace</button><p class=muted>Flat-ground estimates only. Slow down for hills, heat or fatigue. Don’t chase a heart rate on short intervals.</p>${db.thresholdSec ? ['easy', 'tempo', 'quick'].map((type, n) => '<h3>' + ['Easy', 'Tempo', 'Short repeats · reference'][n] + '</h3><p>' + paceGuide(type) + '</p>').join('') : ''}`,
  )
}
function setPace() {
  const v = $('paceInput').value.trim(),
    parts = v.match(/^(\d{1,2}):([0-5]\d)$/)
  if (v && (!parts || +parts[1] < 3 || +parts[1] > 29)) {
    $('invalidPace').textContent = 'Use minutes and seconds, e.g. 9:05.'
    return
  }
  db.thresholdSec = parts ? 60 * Number(parts[1]) + Number(parts[2]) : null
  $('modal').close()
  render()
  toast('Pace guide updated')
}
function lastLift(key) {
  const prev = Object.keys(db)
    .filter((d) => /^20\d\d-/.test(d) && d < id && db[d]?.sets?.[key])
    .sort()
    .pop()
  return prev ? 'Last · ' + esc(db[prev].sets[key]) + ' · ' + prev.slice(5) : ''
}
function liftRecord(k) {
  return `<details class="liftRec"${r.sets?.[k] ? ' open' : ''}><summary>${k === 'wodScore' ? 'Log WOD score' : 'Log sets'} <span>${lastLift(k)}</span></summary><label>${k === 'wodScore' ? 'Rounds, reps or finish time' : 'Load in lb & reps or seconds'}<input maxlength=90 type=text placeholder="${k === 'wodScore' ? 'e.g. 4 rounds + 3 reps' : 'e.g. 95 lb × 6, 6, 5'}" value="${esc(r.sets?.[k])}" oninput="pinWorkout();r.sets??={};r.sets['${k}']=this.value;if(!started(r))delete r.lock;save()"></label></details>`
}
function liftHistory(d) {
  return Object.entries(d.sets || {})
    .filter(([k, v]) => work[k] && v)
    .map(([k, v]) => '<p class="muted">' + work[k][0] + ' · ' + esc(v) + '</p>')
    .join('')
}
function runningLog() {
  const rows = Object.keys(db)
    .filter((d) => /^20\d\d-/.test(d) && d <= id && runStats(db[d]))
    .sort()
    .reverse()
    .slice(0, 6)
  return (
    '<h3>Run pace · min/mi</h3>' +
    (rows.length
      ? rows
          .map(
            (d) =>
              '<div class="row paceLine"><span>' +
              d.slice(5) +
              ' · ' +
              runStats(db[d]).mi.toFixed(2) +
              ' mi</span><b>' +
              formatPace((60 * runStats(db[d]).min) / runStats(db[d]).mi) +
              '/mi</b></div>',
          )
          .join('')
      : '<p>Enter miles and minutes for the same run. Use 42.5 for 42 min 30 sec.</p>') +
    '<p class=muted>Compare similar routes at similar effort. The average includes recovery jogs.</p>'
  )
}
function programPanel() {
  panel(
    '12-week plan',
    trainingGuide() +
      '<button class=wide onclick="goalPanel()">10K progression</button>',
  )
  $('modal').scrollTop = 0
}
function alternatives() {
  if (started(r)) {
    toast('Finish this session or clear its sets and checks to switch.')
    return
  }
  panel(
    'Change workout',
    '<p>For ' +
      fmt(date) +
      ' only. Keep the main lift and choose a different combination.</p>' +
      strength[x / 2]
        .map(
          ([t, keys, fin], n) =>
            `<button class="wide dishChoice ${variant(r, w) === n ? 'current' : ''}" onclick="selectWorkout(${n})">${t}${variant(r, w) === n ? ' · Selected' : ''}<small>${keys
              .split(' ')
              .map((k) => work[k][0])
              .join(
                ' · ',
              )}</small>${w % 4 !== 0 && w > 1 ? '<small>' + fin + '</small>' : ''}</button>`,
        )
        .join(''),
  )
  $('modal').scrollTop = 0
}
function selectWorkout(n) {
  if (started(r)) return
  if (run) r.easyOnly = !r.easyOnly
  else r.variant = n
  $('modal').close()
  render()
}
const sequence = [
  [
    'Short pickups',
    '5 × 1 min',
    '90 sec easy jog',
    'Use relaxed, quick steps. Start slightly slower than goal pace.',
  ],
  ['400 m repeats', '4 × 400 m', '2 min easy jog', 'About 2:00 per 400 m.'],
  [
    'Longer repeats',
    '5 × 400 m',
    '90 sec easy jog',
    'About 2:00 per 400 m. Avoid a sprint finish.',
  ],
  [
    'Half-mile repeats',
    '3 × 800 m',
    '2½ min easy jog',
    'About 4:00 per 800 m.',
  ],
  [
    'Race rhythm',
    '4 × 800 m',
    '2 min easy jog',
    'About 4:00 per 800 m. Keep splits even.',
  ],
  [
    'Kilometer repeats',
    '3 × 1 km',
    '2 min easy jog',
    'Aim for 4:58–5:00 per km.',
  ],
  [
    '10K rehearsal',
    '4 × 1 km',
    '90 sec easy jog',
    'Aim for 4:58–5:00 per km. Keep the last rep controlled.',
  ],
]
function dayOf(d) {
  return db[dateKey(d)] || {}
}
function pastDays(d, n) {
  return Array.from({ length: n }, (_, j) => dayOf(plus(d, -1 - j)))
}
function activityList(day) {
  return day.watch?.activities || []
}
function runStats(day) {
  const a = activityList(day).filter((v) => v.kind === 'Run' && v.meters > 0)
  if (+day.miles > 0 && +day.minutes > 0)
    return { mi: +day.miles, min: +day.minutes }
  if (!a.length) return null
  return {
    mi: a.reduce((sum, v) => sum + v.meters, 0) / 1609.344,
    min: a.reduce((sum, v) => sum + v.seconds, 0) / 60,
  }
}
function hardDay(day) {
  return (
    day.result === 'hard' ||
    (day.result === 'done' && day.lock?.keyDay) ||
    activityList(day).some(
      (v) => v.aerobic >= 3.5 || v.anaerobic >= 2.5 || v.seconds >= 5400,
    )
  )
}
function totals(days) {
  const runs = days.map(runStats).filter(Boolean)
  return {
    count: runs.length,
    miles: runs.reduce((s, v) => s + v.mi, 0),
    minutes: days.reduce(
      (s, d) => s + activityList(d).reduce((a, v) => a + v.seconds / 60, 0),
      0,
    ),
  }
}
function trend(d) {
  const span = pastDays(d, 28),
    week = totals(span.slice(0, 7)),
    prev = totals(span.slice(7, 14)),
    month = totals(span)
  const prior = span.find((v) => v.target != null && v.result)
  const fallback = month.count >= 8 && month.miles >= 30 ? 1 : 0
  const level = prior
    ? Math.min(
        6,
        Math.max(
          0,
          prior.target +
            (prior.result === 'done' ? 1 : prior.result === 'hard' ? -1 : 0),
        ),
      )
    : fallback
  const surge =
    prev.count >= 2 &&
    week.miles > prev.miles * 1.3 &&
    week.miles - prev.miles > 3
  const gap = month.count > 0 && !week.count
  return { span, week, prev, month, level: gap ? 0 : level, surge, gap }
}
function readings(day) {
  const h = day.watch || {},
    manual = day.check || {}
  const hours = manual.hours ?? (+day.sleep || h.hours)
  return {
    hours,
    score: manual.hours != null ? null : h.score,
    battery: manual.battery ?? h.battery,
    hrv: manual.hrv ?? h.hrv,
    status: manual.status || h.status,
    feel: manual.feel,
    latest: h.latest,
    resting: h.resting,
  }
}
// On-device nearest-neighbor regression. Predict difficulty from comparable recent days.
// Training labels are explicit feedback. A next-morning HRV change is a lower-weight proxy.
const bound = (x, min, max) => Math.max(min, Math.min(max, x))
function personalModel(d, slot, t) {
  const rows = [dayOf(d), ...pastDays(d, 56)]
  const median = (values) => {
    const sorted = values.filter((v) => v > 0).sort((a, b) => a - b)
    return sorted.length ? sorted[Math.floor(sorted.length / 2)] : null
  }
  const history = rows.slice(1, 29).map(readings)
  const baseline = {
    hours: median(history.map((r) => r.hours)),
    hrv: median(history.map((r) => r.hrv)),
    battery: median(history.map((r) => r.battery)),
  }
  function features(n) {
    const a = readings(rows[n]),
      p = rows[n + 1],
      load = activityList(p).reduce((s, v) => s + (v.load ?? v.seconds / 60), 0)
    return [
      a.hours != null ? a.hours / 1.25 : null,
      a.hrv ? Math.log(a.hrv) * 6 : null,
      a.battery ? a.battery / 23 : null,
      a.score ? a.score / 20 : null,
      Math.min(3, load / 80) + (hardDay(p) ? 0.7 : 0),
    ]
  }
  const current = features(0),
    matches = []
  for (let n = 1; n <= 42; n++) {
    const old = rows[n],
      after = readings(rows[n - 1]),
      was = readings(old)
    const trained =
      activityList(old).some((a) => a.seconds >= 1200 && a.kind !== 'Walk') ||
      runStats(old) ||
      old.result
    if (!trained) continue
    let y = { done: 0, hold: 0.48, hard: 1 }[old.result],
      confidence = 1
    if (y == null) {
      if (!after.hrv || !was.hrv) continue
      y = bound(0.32 + 2 * (1 - after.hrv / was.hrv), 0, 1)
      confidence = 0.28
    }
    const f = features(n),
      diff = []
    for (let k = 0; k < 4; k++)
      if (f[k] != null && current[k] != null)
        diff.push(Math.min(9, (f[k] - current[k]) ** 2))
    if (!diff.length) continue
    const same = Boolean(runStats(old)) === Boolean(slot % 2)
    const distance =
      diff.reduce((a, b) => a + b, 0) / diff.length +
      0.35 * (current[4] - f[4]) ** 2 +
      (same ? 0 : 0.5) +
      0.22 * (4 - diff.length)
    matches.push({
      distance,
      weight: confidence * Math.exp(-distance / 2 - n / 55),
      y,
      explicit: confidence === 1,
    })
  }
  const near = matches.sort((a, b) => a.distance - b.distance).slice(0, 7)
  const support = near.reduce((a, b) => a + b.weight, 0)
  const predicted =
    near.length >= 3 && support > 0.25
      ? near.reduce((a, b) => a + b.y * b.weight, 0) / support
      : null
  return {
    predicted,
    baseline,
    neighbors: near.length,
    ratings: near.filter((m) => m.explicit).length,
    support,
    hrvCount: history.filter((a) => a.hrv).length,
  }
}
function evaluateDay(d, slot, week) {
  const day = dayOf(d),
    t = trend(d),
    v = readings(day),
    why = [],
    dateId = dateKey(d),
    future = dateId > dateKey(now())
  const model = personalModel(d, slot, t),
    base = model.baseline
  let risk = 0,
    stop = false
  const add = (txt, n) => {
    risk += n
    if (n >= 0.14) why.push(txt)
  }
  if (v.feel === 'rest') {
    stop = true
    why.push('You chose rest')
  }
  if (v.feel === 'tired') add('You feel tired', 0.56)
  const deficit =
    v.hours == null
      ? 0
      : Math.max(0, (bound(base.hours ?? 7.5, 7, 9) - v.hours) / 3.5)
  const sleepRisk = Math.max(
    deficit,
    v.score ? bound((75 - v.score) / 65, 0, 0.85) : 0,
  )
  add('Less restorative sleep', Math.min(0.95, sleepRisk))
  if (v.battery)
    add(
      'Low wake battery',
      bound(
        ((base.battery ? bound(base.battery, 55, 90) : 68) - v.battery) / 82,
        0,
        0.82,
      ),
    )
  let hrvLoss =
    v.hrv && model.hrvCount >= 7
      ? bound((1 - v.hrv / base.hrv) * 1.75, 0, 0.7)
      : 0
  if (['LOW', 'POOR', 'UNBALANCED'].includes(v.status))
    hrvLoss = Math.max(hrvLoss, v.status === 'UNBALANCED' ? 0.29 : 0.54)
  add('HRV below usual or out of range', hrvLoss)
  if (hardDay(t.span[0])) add('Hard session yesterday', 0.55)
  if (t.surge) add('Recent mileage jumped', 0.55)
  if (t.gap) add('Returning from a running break', 0.52)
  if (
    t.span
      .slice(0, 6)
      .every(
        (day) =>
          day.result === 'done' ||
          day.result === 'hard' ||
          activityList(day).some((v) => v.kind !== 'Walk' && v.seconds >= 1200),
      )
  ) {
    why.push('Six training days in a row')
    stop = true
  }
  if (
    activityList(day).some(
      (a) => !['Walk', 'Other'].includes(a.kind) && a.seconds >= 900,
    ) ||
    runStats(day)?.mi >= 1
  ) {
    why.push('Workout already recorded today')
    stop = true
  }
  if (slot === 6) {
    why.push('Scheduled rest')
    stop = true
  }
  if (model.predicted != null) {
    const shift =
      (model.predicted - 0.32) * Math.min(0.95, model.support * 0.36)
    risk += Math.max(-0.12, shift)
    if (shift > 0.12) why.push('Similar sessions were demanding')
  }
  const missing = []
  if (v.hours == null) missing.push('sleep')
  if (!v.battery) missing.push('wake battery')
  if (!v.hrv) missing.push('HRV')
  if (db.garminOn && dateId === dateKey(now()) && db.syncDate !== dateId)
    missing.push('fresh sync')
  const waiting =
    !v.feel && (missing.length > 0 || (!v.status && model.hrvCount < 7))
  const mode =
    stop || risk >= 1.12
      ? 'rest'
      : risk >= 0.48 || v.feel === 'tired' || hardDay(t.span[0]) || t.gap
        ? 'light'
        : future
          ? 'preview'
          : waiting
            ? 'pending'
            : 'normal'
  if (!why.length && mode === 'light')
    why.push('Several small recovery changes')
  return { mode, why, missing, v, t, future, model, risk }
}
function explanation() {
  const { model: m } = coach
  return `<h3>On-device learning</h3><p>${m.predicted == null ? 'Learning your baseline. At least three comparable prior sessions are needed.' : 'Compared ' + m.neighbors + ' nearby sessions, including ' + m.ratings + ' effort ratings. Similar days suggest ' + (m.predicted > 0.6 ? 'more strain' : m.predicted < 0.28 ? 'lower strain' : 'moderate strain') + '.'}</p>
 <p>Tempo compares recent sleep, overnight HRV, wake battery and previous load. It weights your feedback more heavily than next-day HRV changes. Your 28-day medians are ${m.baseline.hours == null ? '—' : m.baseline.hours.toFixed(1) + ' h'} sleep, ${m.baseline.hrv || '—'} ms HRV and ${m.baseline.battery || '—'} wake battery.</p>
 <p>Short sleep, low battery, an unusual HRV trend, a hard session or a rise in mileage can lower the dose. Bigger changes together favor rest. Planned rest, six active days in a row or feeling unwell take priority. Missing values stay unknown. Use your morning check-in if needed.</p>
 <p>These are coaching estimates, independent of Garmin Training Readiness. Stop for pain, dizziness or illness. A started checklist stays fixed.</p>`
}
const crossDays = [
  [
    'Hang & row',
    'hang',
    'Hang power clean',
    '6 × 2',
    'Deadlift to standing. Hinge to above the knees. Drive through the floor, extend the hips and catch high with fast elbows. Stand before resetting.',
    'EMOM · 9 min',
    'Three cycles. Minute 1, 3 light hang power cleans. Minute 2, row 35 sec. Minute 3, 6–10 push-ups. Rest the balance of each minute.',
    '3 kettlebell deadlifts instead of cleans.',
    'row push',
  ],
  [
    'Press ladder',
    'barpress',
    'Barbell push press',
    '5 × 3',
    'Start in a steady front rack. Dip straight down, drive through both feet and press to a controlled lockout with no second dip.',
    'AMRAP · 8 min',
    'Repeat 4 light push presses, 8 alternating reverse lunges and 100 m on the rower. Take breaks before your form changes. Score complete rounds plus extra reps.',
    'Use one light dumbbell, 2 per arm, or 4 incline push-ups.',
    'reverse row',
  ],
  [
    'Clean singles',
    'power',
    'Power clean',
    '6 × 2 singles',
    'Start from the floor with full-height plates. Keep the bar close, extend at the hips and receive above parallel. Stand fully. Set the bar down and reset for each rep.',
    'Every 2 min · 10 min',
    'Five rounds. Start each 2 min with 2 separate light power cleans, 6 air squats and 100 m of rowing. Rest at least 30 sec. Reduce reps or distance if needed.',
    'Replace cleans with 4 kettlebell deadlifts.',
    'squat row',
  ],
  [
    'Thruster triplet',
    'thruster',
    'Barbell thruster',
    '4 × 3',
    'Hold a front rack, squat to comfortable depth and drive up in one smooth motion into an overhead press. Brace and lower under control.',
    'For time · 9 min cap',
    'Three rounds of 5 light thrusters, 8 alternating step-back lunges and 150 m of rowing. Stop at 9 min even if unfinished. Record rounds and elapsed time.',
    'Use 5 goblet squats or empty-hand squat-to-reaches.',
    'lunge row',
  ],
]
function chosenWod(day, week) {
  return day.wod ?? [0, 1, 2, 0, 3, 0, 1, 0, 2, 3, 0, 0][week - 1]
}
function isWod(slot, day, week) {
  return slot === 0 && week % 4 !== 0 && !day.strengthOnly
}
function barbellDay(day, week) {
  const [name, key, lift, sets, cue, title, details, scale, extra] =
    crossDays[chosenWod(day, week)]
  const count = week === 1 ? 2 : 3
  const accessories =
    chosenWod(day, week) % 2 === 0
      ? ['split', 'arm', 'floor']
      : ['rdl', 'arm', 'push']
  return [
    [
      'Warm-up complete',
      'Rehearse the front rack, squat and press path unloaded. Start with a light implement.',
    ],
    [
      lift + ' · technique',
      sets + '. ' + cue + ' Rest 90–120 sec. ' + scale,
      key,
      key,
    ],
    ...accessories.map((k) => [
      work[k][0],
      count + ' × ' + work[k][1] + '. ' + work[k][2],
      work[k][3],
      k,
    ]),
    [
      title,
      details +
        ' ' +
        scale +
        ' Keep effort around 6–7/10. Cut reps by half when returning. Stop on any missed catch or unstable rep.',
      extra,
      'wodScore',
    ],
    [
      'Cool down · 4 min',
      'Walk for 2 min. Stretch calves, hips and forearms for 20–30 sec each.',
    ],
  ]
}
function suggestedPace(level) {
  return Math.max(
    level === 0 ? 490 : 480,
    db.thresholdSec ? db.thresholdSec - 10 : 0,
  )
}
function goalSession(level) {
  const [label, rep, rest, tip] = sequence[level],
    threshold = db.thresholdSec
  const target = suggestedPace(level)
  const pace =
    'Aim near ' +
    formatPace(target) +
    '/mi (' +
    (3600 / target).toFixed(1) +
    ' mph) if controlled.'
  const split = target > 480 ? 'Build toward 8:00/mi gradually.' : tip
  return [
    [
      'Warm up · 12–15 min',
      'Jog easily, then do 3 relaxed 15 sec strides with 45 sec easy after each. Include these in your total.',
    ],
    [
      rep + ' · ' + label,
      rest +
        ' between efforts. ' +
        pace +
        ' ' +
        split +
        ' Keep effort at 7–8/10. If form fades, slow down or stop the repeats.',
    ],
    [
      'Cool down · 8–10 min',
      'Jog or walk easily. Keep the whole session around 5 miles. Mark how the repeats went so Tempo can adjust your next session.',
    ],
  ]
}
function buildCoach(date, slot, w, r) {
  const info = evaluateDay(date, slot, w)
  let mode = info.mode,
    level = info.t.level,
    locked = started(r) && r.lock
  if (locked) {
    mode = locked.mode
    level = locked.level
  } else if ((started(r) && !r.watchRated) || r.classicSession) mode = 'legacy'
  const rest = mode === 'rest',
    light = mode === 'light',
    preview = mode === 'preview' || mode === 'pending'
  const race =
    slot === 3 &&
    !r.easyOnly &&
    w % 4 !== 0 &&
    !rest &&
    !light &&
    mode !== 'legacy'
  const wod = isWod(slot, r, w) && !rest && !light && mode !== 'legacy'
  const label = r.classicSession ? names[slot] : trainingName(slot, w, r)
  let title = rest
    ? slot === 6
      ? 'Rest & reset'
      : 'Recovery day'
    : light
      ? slot % 2
        ? 'Easy jog or walk'
        : 'Light strength'
      : wod
        ? crossDays[chosenWod(r, w)][0]
        : race
          ? sequence[level][0]
          : label
  const x = rest ? 6 : slot,
    run = x % 2 === 1
  let steps
  if (rest)
    steps =
      slot === 6
        ? classicSession(6, w)
        : [
            [
              'Rest from training',
              'Skip lifting, intervals and conditioning today. No catch-up sessions.',
            ],
            [
              'Reset',
              'If comfortable, take an easy walk or do gentle mobility. Stop if unwell or in pain. Check in again tomorrow.',
            ],
          ]
  else if (light && run)
    steps = [
      ['Start with a walk', '5 min relaxed walking after mobility.'],
      [
        'Easy effort · 15–25 min',
        'Walk or jog gently. Full sentences, no pace target. Stop if you feel worse.',
      ],
      ['Finish · 5 min', 'Walk easily and reassess. Skip faster work today.'],
    ]
  else if (light)
    steps = session(x, 4, r)
      .filter((v) => v[3] !== 'optional')
      .slice(0, 4)
      .map(([t, b, c, k]) => [t, k ? b.replace(/^2 ×/, '1–2 ×') : b, c, k])
      .concat([
        [
          'Cool down · 4 min',
          'Walk gently. Leave 4 or more reps in reserve and skip conditioning.',
        ],
      ])
  else if (wod) steps = barbellDay(r, w)
  else if (race) steps = goalSession(level)
  else steps = session(x, w, r)
  if (
    run &&
    !light &&
    !race &&
    mode !== 'legacy' &&
    w % 4 &&
    (!info.t.month.count || info.t.month.count < 6) &&
    !locked
  ) {
    steps[1][0] = slot === 5 ? '4–5 miles total' : '3–4 miles total'
    steps[1][1] =
      paceGuide('easy') +
      '. Stay conversational while establishing your recent mileage.'
  }
  if (
    run &&
    slot === 5 &&
    !light &&
    !locked &&
    w % 4 &&
    info.t.month.count >= 6
  ) {
    const longest = Math.max(
      0,
      ...info.t.span.slice(0, 14).map((d) => runStats(d)?.mi || 0),
    )
    const miles = bound(Math.floor((longest + 0.5) * 2) / 2, 4, 6.25)
    steps[1][0] = (miles > 6 ? '6.2' : miles) + ' miles total'
    steps[1][1] =
      paceGuide('easy') +
      '. Based on your recent longest run. Shorten if your stride changes.'
  }
  if (!run && x !== 6 && mode !== 'legacy' && !light && !locked && w % 4) {
    const previous = info.t.span.find(
      (d) =>
        d.result &&
        d.sets &&
        Object.keys(d.sets).some((k) => steps.some((row) => row[3] === k)),
    )
    if (previous?.result === 'hard' || info.model.predicted > 0.65) {
      steps = steps.map(([t, b, c, k]) =>
        k && work[k] && k !== 'wodScore'
          ? [
              t,
              b.replace(/^([2-6]) ×/, (v, n) => n - 1 + ' ×') +
                ' Reduced by one set based on recent effort.',
              c,
              k,
            ]
          : [t, b, c, k],
      )
      info.why.push('Reduced strength volume after demanding sessions')
    }
  }
  if (locked?.steps) {
    steps = locked.steps
    title = locked.title
  }
  return {
    ...info,
    mode,
    level,
    rest,
    light,
    preview,
    wod,
    race,
    title,
    steps,
    locked,
  }
}
let coach
function pinWorkout() {
  if (!r.lock && coach.mode !== 'legacy')
    r.lock = {
      mode: coach.mode,
      level: coach.level,
      pace: suggestedPace(coach.level),
      keyDay: coach.wod || coach.race,
      steps: coach.steps,
      title: coach.title,
    }
}
function finishResult(value) {
  if (coach.race) r.target = coach.level
  else delete r.target
  if (value) {
    pinWorkout()
    r.result = value
  } else {
    delete r.result
    delete r.target
    if (!started(r)) delete r.lock
  }
  render()
  toast(value ? 'Effort saved · plan updated' : 'Effort cleared')
}
const noteTitles = {
  rest: 'Rest today',
  light: 'Reduce the effort',
  normal: 'As planned',
  pending: 'Check in before training',
  preview: 'Provisional plan',
  legacy: 'Previously started',
}
function recoveryBox() {
  const { mode, t, v, why, missing, future, locked } = coach
  const n = plus(date, 1),
    next = (db['plan' + dateKey(monday(n))] || [0, 1, 2, 3, 4, 5, 6])[dow(n)]
  const summary = why.length
    ? why.join(' · ')
    : mode === 'pending'
      ? 'Confirm how you feel before a hard session.'
      : mode === 'preview'
        ? 'Recheck after sleep.'
        : 'No reductions from the available readings.'
  const today = id === dateKey(now())
  const forecast = today ? evaluateDay(n, next, w) : null
  const tomorrowName = !today
    ? ''
    : forecast.mode === 'rest'
      ? 'Rest'
      : forecast.mode === 'light'
        ? next % 2
          ? 'Easy walk or jog'
          : 'Light lift'
        : [
            'Lift or WOD',
            'Easy miles',
            'Upper body',
            w % 4 ? '10K intervals' : 'Recovery run',
            'Squat & hinge',
            'Endurance run',
            'Rest',
          ][next]
  const metrics = [
    [
      'Sleep',
      v.hours != null
        ? Math.floor(Math.round(v.hours * 60) / 60) +
          'h ' +
          (Math.round(v.hours * 60) % 60) +
          'm'
        : '—',
    ],
    ['HRV', v.hrv ? v.hrv + ' ms' : '—'],
    ['Wake battery', v.battery != null ? v.battery + '/100' : '—'],
  ]
  const decision =
    locked && coach.why.length
      ? 'Session saved. If tired or unwell, stop. ' + summary
      : summary
  return `<article class="readiness ${mode}"><div class=row><small>Daily plan</small><small>Simulation</small></div>
 <h2>${locked ? 'Session saved' : future ? 'Tomorrow or later · preview' : noteTitles[mode]}</h2>
 <div class=pulse>${metrics.map(([k, value]) => '<div><b>' + esc(value) + '</b><span>' + k + '</span></div>').join('')}</div>
 <p>${esc(decision)}</p>
 ${missing.length && !future ? '<p class=muted>Missing · ' + missing.join(', ') + '</p>' : ''}
 <div class=actions>${!future ? '<button class=dark onclick="checkIn()">Morning check-in</button>' : ''}<button onclick="planWhy()">Why this plan?</button></div>
 ${today ? '<div class=tomorrow>Tomorrow · ' + esc(tomorrowName) + ' · reassess on waking</div>' : ''}</article>`
}
function checkIn() {
  const c = r.check || {},
    h = r.watch || {}
  const field = (k, label, value, min, max, step) =>
    `<label>${label}<input type=number id="morning_${k}" inputmode=decimal min="${min}" max="${max}" step="${step}" value="${esc(c[k] ?? '')}" placeholder="${esc(value || 'Optional')}"></label>`
  panel(
    'Morning check-in',
    `<p>${fmt(date)} · Leave fields blank to use Garmin or your sleep log. Enter values to override them for this day.</p>
 <form id=morningForm onsubmit="event.preventDefault();saveMorning()">
 <div class=form>${field('hours', 'Last night · hours', r.sleep || h.hours, 0, 24, 'any')}${field('hrv', 'Overnight HRV · ms', h.hrv, 1, 500, 1)}${field('battery', 'Wake battery · 1–100', h.battery, 1, 100, 1)}</div>
 <label>Garmin HRV status<select id=hrvState>${['', 'BALANCED', 'UNBALANCED', 'LOW', 'POOR'].map((v) => '<option value="' + v + '" ' + (v === c.status ? 'selected' : '') + '>' + (v || 'Automatic') + '</option>').join('')}</select></label>
 <label>How do you feel?<select id=mood>${[
   ['', 'Use readings'],
   ['ready', 'Rested and ready'],
   ['tired', 'Tired or sore'],
   ['rest', 'Rest · unwell or in pain'],
 ]
   .map(
     ([v, l]) =>
       '<option value="' +
       v +
       '" ' +
       (v === c.feel ? 'selected' : '') +
       '>' +
       l +
       '</option>',
   )
   .join('')}</select></label>
 <p class=muted>${started(r) ? 'An existing session keeps its checklist. Stop if you feel unwell.' : 'A check-in can scale back a workout. Rested never overrides low recovery signals.'}</p><button class="dark wide">Update day</button></form>`,
  )
}
function saveMorning() {
  const c = { status: $('hrvState').value, feel: $('mood').value }
  for (const k of ['hours', 'hrv', 'battery'])
    if ($('morning_' + k).value !== '') c[k] = +$('morning_' + k).value
  r.check = c
  $('modal').close()
  render()
}
function planWhy() {
  const { v, t } = coach
  const activity = activityList(r)
  panel(
    'How Tempo adjusts',
    `<h3>${esc(coach.title)}</h3><p>${esc(coach.why.join(' · ') || 'No warning signals recorded. Missing data is not scored as good recovery.')}</p>
 <p>${esc([v.score ? 'Sleep score ' + v.score : null, v.status ? 'HRV ' + v.status.toLowerCase() : null, v.resting ? 'Resting pulse ' + v.resting + ' bpm' : null, v.latest ? 'Latest battery ' + v.latest : null].filter(Boolean).join(' · ') || 'Check in on waking or connect Garmin.')}</p>
 <h3>Training before this date</h3><p>${t.week.count} running days · ${t.week.miles.toFixed(1)} mi in 7 days · ${Math.round(t.week.minutes)} Garmin workout minutes. Previous 7 days · ${t.prev.miles.toFixed(1)} mi.</p>
 ${activity.map((a) => '<p>' + esc(a.kind) + ' · ' + Math.round(a.seconds / 60) + ' min</p>').join('')}
 ${explanation()}<button class="dark wide" onclick="goalPanel()">10K progression</button>`,
  )
  $('modal').scrollTop = 0
}
function goalPanel() {
  const { t, level } = coach
  panel(
    '10K in 50 minutes',
    `<div class=goalStrip><small>Goal pace</small><h2>8:03/mi · 5:00/km</h2><p>Practice at 8:00/mi · 7.5 mph</p></div>
 <p>Keep easy days conversational. Use one quality session per build week. Weeks 4, 8 and 12 are lighter. Your last 28 days contain ${t.month.count} running days and ${t.month.miles.toFixed(1)} miles.</p>
 <p>Start with pickups or 400 m if you have at least eight running days and 30 miles in 28 days. Mark a controlled session to advance, repeat an uneven one, or step back if too hard. After a week off, ease back in.</p>
 ${sequence.map(([a, b, c], j) => '<div class="paceLine ' + (j === level ? 'here' : '') + '"><b>' + (j === level ? 'Current · ' : '') + b + '</b><p>' + a + ' · ' + c + ' between</p></div>').join('')}
 <h3>Race check</h3><p>After controlled 1 km repeats and a comfortable 6.2 mi easy run, use a rested week for a 10K attempt in place of intervals. Start the first 2 km near 5:03/km. Settle near 5:00/km, then use the final 2 km to pick up a few seconds if strong.</p>
 <button class="wide" onclick="pacePanel()">Set threshold pace</button><button class=wide onclick="programPanel()">Strength progression</button>`,
  )
  $('modal').scrollTop = 0
}
function chooseWod() {
  panel(
    'Barbell WOD',
    `<p>Used on your deadlift day. Select one workout in place of that lift. Technique comes first. Stay light, use collars, check headroom and keep the floor clear.</p>` +
      crossDays
        .map(
          ([n, k, l, s, c, title, b], idx) =>
            `<button class="wide dishChoice" onclick="switchWod(${idx})">${n} · ${title}<small>${l} · ${s}</small><small>${b}</small></button>`,
        )
        .join('') +
      '<button class=wide onclick="switchWod(-1)">Classic deadlift & circuit</button>',
  )
  $('modal').scrollTop = 0
}
function switchWod(n) {
  if (started(r)) return
  r.strengthOnly = n < 0
  if (n >= 0) r.wod = n
  $('modal').close()
  render()
}
function goalBar() {
  return `<div class=coach><div class=row><b>10K · 50:00</b><button class=link onclick="goalPanel()">Goal & splits</button></div>
 <div class=actions>${run && !r.classicSession && coach.mode !== 'legacy' ? '<button class=dark onclick="watchPanel()">Preview FIT</button>' : ''}${run ? '<button onclick="pacePanel()">' + (db.thresholdSec ? 'Threshold · ' + formatPace(db.thresholdSec) + '/mi' : 'Set pace') + '</button>' : ''}
 ${!started(r) && !r.classicSession && !coach.rest && !coach.light ? (!run ? (x === 0 && w % 4 ? '<button class=dark onclick="chooseWod()">Choose WOD</button>' : '') + (!coach.wod ? '<button onclick="alternatives()">Change workout</button>' : '') : x === 3 && w % 4 ? '<button onclick="selectWorkout()">' + (r.easyOnly ? 'Use speed plan' : 'Run easy instead') + '</button>' : '') : ''}</div>
 ${coach.preview ? '<p>Preview only. Check recovery before hard work. If unsure, stay easy or rest.</p>' : ''}
 ${coach.wod ? '<p>Only use lifts you already perform confidently. Use a light bar you can safely clean to the front rack and lower under control. No rack or dropping needed. Check overhead clearance. Scale immediately if technique slips.</p>' : ''}
 ${run ? '<p class=muted>Use effort first. Slow down on hills or in heat. For bad weather use the treadmill, or substitute an easy row.</p>' : ''}</div>`
}
function ratingButtons() {
  return (
    '<div class="actions shopSwitch">' +
    [
      ['done', 'Controlled'],
      ['hold', 'Repeat'],
      ['hard', 'Too hard'],
    ]
      .map(
        ([k, t]) =>
          '<button aria-pressed="' +
          (r.result === k) +
          '" onclick="rateWatch(this)" data-result="' +
          k +
          '">' +
          t +
          '</button>',
      )
      .join('') +
    '</div>'
  )
}
function rateWatch(el) {
  const value = el.dataset.result
  if (r.result === value) {
    delete r.result
    delete r.target
  } else {
    r.result = value
    if (plan[i] === 3 && w % 4 && runStats(r) && $('wasReps')?.checked)
      r.target = coach.level
    else delete r.target
  }
  r.watchRated = true
  render()
}
function resultBar() {
  if (coach.future) return ''
  if (coach.rest && !activityList(r).length && !runStats(r)) return ''
  if (coach.rest)
    return (
      '<h3>Rate your recorded workout</h3><p>Use this effort as feedback for future sessions.</p>' +
      (plan[i] === 3 && w % 4 && runStats(r)
        ? '<label class=task><input type=checkbox id=wasReps ' +
          (r.target != null ? 'checked' : '') +
          '>I completed the planned intervals</label>'
        : '') +
      ratingButtons()
    )
  return `<h3>How did it go?</h3><p>${coach.race ? 'Rate the repetitions, not the average pace with recoveries.' : 'Record effort for your next recovery check.'}</p><div class="actions shopSwitch">${[
    ['done', 'Controlled'],
    ['hold', 'Repeat'],
    ['hard', 'Too hard'],
  ]
    .map(
      ([k, t]) =>
        '<button aria-pressed="' +
        (r.result === k) +
        '" onclick="finishResult(\'' +
        (r.result === k ? '' : k) +
        '\')">' +
        t +
        '</button>',
    )
    .join('')}</div>`
}
function garminHistory() {
  const recent = Object.keys(db)
    .filter((k) => /^20\d\d-/.test(k) && k <= id && activityList(db[k]).length)
    .sort()
    .reverse()
    .slice(0, 10)
  return (
    '<h3>Simulated activities</h3>' +
    (recent.length
      ? recent
          .map((k) =>
            activityList(db[k])
              .map(
                (a) =>
                  '<div class=paceLine><b>' +
                  k.slice(5) +
                  ' · ' +
                  esc(a.kind) +
                  '</b><p>' +
                  Math.round(a.seconds / 60) +
                  ' min' +
                  (a.meters
                    ? ' · ' + (a.meters / 1609.344).toFixed(2) + ' mi'
                    : '') +
                  (a.hr ? ' · ' + a.hr + ' bpm' : '') +
                  (a.load ? ' · Load ' + Math.round(a.load) : '') +
                  '</p></div>',
              )
              .join(''),
          )
          .join('')
      : '<p>No activities synced yet.</p>')
  )
}
function watchSteps(current = coach, s = current.steps) {
  const coach = current
  const a = [],
    time = (name, seconds, intensity, pace) =>
      a.push({ name, seconds, intensity, pace }),
    dist = (name, meters, intensity, pace) =>
      a.push({ name, meters, intensity, pace })
  if (coach.light) {
    time('Walk', 300, 2)
    time('Easy walk or jog', 1200, 0)
    time('Walk', 300, 3)
    return a
  }
  if (!coach.race) {
    const miles = parseFloat(s[1][0]) || 3
    dist('Start easy', 805, 2)
    dist('Easy run', Math.round(1609.344 * miles) - 1610, 0)
    dist('Cool down', 805, 3)
    return a
  }
  time('Warm up', 600, 2)
  for (let n = 0; n < 3; n++) {
    time('Stride', 15, 0)
    time('Jog', 45, 4)
  }
  const [count, meters, rest] = [
    [5, 0, 90],
    [4, 400, 120],
    [5, 400, 90],
    [3, 800, 150],
    [4, 800, 120],
    [3, 1000, 120],
    [4, 1000, 90],
  ][coach.level]
  const pace = coach.locked?.pace ?? suggestedPace(coach.level)
  for (let j = 1; j <= count; j++) {
    const title = 'Rep ' + j + ' of ' + count
    if (meters) dist(title, meters, 0, pace)
    else time(title, 60, 0, pace)
    if (j < count) time('Easy jog', rest, 4)
  }
  time('Cool down', 480, 3)
  return a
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
function watchName(current = coach, id = dateKey(date)) {
  const coach = current
  return (
    'Tempo ' +
    id.slice(5) +
    ' ' +
    (coach.light
      ? 'Recovery'
      : coach.race
        ? '10K L' + (coach.level + 1)
        : 'Easy')
  )
}
function getFit() {
  const file = new Blob([fitFile(watchSteps(), watchName())], {
    type: 'application/octet-stream',
  })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(file)
  a.download = 'Tempo-' + id + '.fit'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 3000)
}
function watchPanel() {
  if (!run || coach.rest) return
  const a = watchSteps()
  panel(
    'Preview structured run',
    `<h3>${watchName()} · ${fmt(date)}</h3><p>${coach.preview ? 'Provisional. Recheck recovery before sending. ' : ''}This example downloads a structured FIT workout locally.</p>
 <details><summary>Review ${a.length} steps</summary>${a.map((v) => '<div class=paceLine>' + v.name + ' · ' + (v.meters ? v.meters + ' m' : formatPace(v.seconds)) + (v.pace ? ' at ' + formatPace(v.pace) + '/mi ±10 sec' : '') + '</div>').join('')}</details>
 <button class="wide dark" onclick="getFit()">Download workout (.fit)</button>
 `,
  )
  $('modal').scrollTop = 0
}
function drawStep([t, b, clip, k], j) {
  if (r.lock) {
    t = esc(t)
    b = esc(b)
  }

  const content = clip
    ? clip === 'none'
      ? ''
      : clip.split(' ').map(video).join('')
    : demos(t)
  if (k === 'optional') return extraStep(t, b, content)
  if (k === 'wodScore')
    return (
      task('s' + j, t, b) +
      content +
      '<button class="wide dark" onclick="finisherClock(' +
      Number(t.match(/(\d+) min/)[1]) * 60 +
      ')">Open WOD timer</button>' +
      liftRecord(k)
    )
  return task('s' + j, t, b) + content + (k ? liftRecord(k) : '')
}
function scheduleTip() {
  const prev = (n) =>
    db['plan' + dateKey(plus(mon, n))] || [0, 1, 2, 3, 4, 5, 6]
  const list = [prev(-7)[6], ...plan, prev(7)[0]]
  const danger = new Set()
  for (let n = 1; n < list.length; n++) {
    const a = list[n - 1],
      b = list[n]
    if ([0, 2, 4].includes(a) && [0, 2, 4].includes(b))
      danger.add('Separate lifts with an easier day when possible.')
    if (w % 4 && [0, 4].includes(a) && b === 3)
      danger.add(
        'Leg work before intervals. Swap days or use an easy run if tired.',
      )
  }
  if ([0, 4].includes(x) && list[i] === 3 && w % 4)
    danger.add(
      'After a speed day, keep leg work lighter. Drop one set per leg exercise or move this lift if sore.',
    )
  return danger.size ? '<p class=tip>' + [...danger].join(' ') + '</p>' : ''
}

db.start ??= dateKey(date)
upgrade()
// An ephemeral sandbox, reset on page reload.
function save() {}
function toast(t) {
  $('toast').textContent = t
  clearTimeout(notice)
  notice = setTimeout(() => ($('toast').textContent = ''), 2300)
}
function go(n) {
  if (n === 0) date = now()
  tab = n
  render()
  scrollTo(0, 0)
}
function move(n) {
  date = n === null ? now() : plus(date, n)
  render()
  scrollTo(0, 0)
}
function mark(k, v) {
  const workout = /^s\d+$/.test(k) || k === 'warm'
  if (workout && v) pinWorkout()
  r[k] = v
  if (workout && !started(r)) delete r.lock
  if (workout) {
    render()
    return
  }
  save()
  update()
}
function task(k, title, sub = '', label = '', pic = '') {
  return `<label class=task>${pic}<div><small>${label}</small><b>${title}</b>${sub ? '<span class=sub>' + sub + '</span>' : ''}</div><input type=checkbox onchange="mark('${k}',this.checked)" ${r[k] ? 'checked' : ''}></label>`
}
function panel(t, body) {
  $('modal').innerHTML =
    `<div class=row><h2>${t}</h2><button onclick="modal.close()">Close</button></div>${body}`
  $('modal').showModal()
}
function update() {
  let count = s.filter((step) => step[3] !== 'optional').length,
    done = s.filter((step, j) => step[3] !== 'optional' && r['s' + j]).length
  const logged = $('stats') ? updateMeals() : 0
  if ($('dayCount')) {
    const inputs = [
      ...$('app').querySelectorAll('input[type=checkbox]'),
    ].filter((el) => !el.closest('.mealSlot'))
    const complete = inputs.filter((el) => el.checked).length + logged
    $('dayCount').textContent = complete + ' / ' + (inputs.length + 4) + ' done'
    $('dayMeter').max = inputs.length + 4
    $('dayMeter').value = complete
  }
  if ($('done'))
    $('done').textContent =
      done === count
        ? 'Session complete'
        : done
          ? 'Continue · ' + done + '/' + count
          : x === 6
            ? 'View recovery'
            : 'View workout'
  if ($('steps'))
    $('steps').textContent =
      done +
      Number(run && !!r.warm) +
      ' of ' +
      (count + Number(run)) +
      ' complete'
}
function render() {
  id = dateKey(date)
  mon = monday(date)
  i = dow(date)
  r = db[id] ??= {}
  plan = db['plan' + dateKey(mon)] ??= [0, 1, 2, 3, 4, 5, 6]
  x = plan[i]
  run = x % 2 === 1
  w =
    1 +
    (Math.max(
      0,
      Math.round((mon - monday(new Date(db.start + 'T12:00:00'))) / 604800000),
    ) %
      12)
  phase = phaseName(w)
  coach = buildCoach(date, plan[i], w, r)
  x = coach.rest ? 6 : plan[i]
  run = x % 2 === 1
  s = coach.steps
  m = menuFor(date).map((j) => meals[j])
  total = (j) => m.reduce((a, b) => a + b[j], 0)
  $('decision').textContent =
    coach.title +
    ' · ' +
    (coach.rest
      ? 'No scheduled run'
      : coach.light
        ? 'Reduce effort'
        : coach.preview
          ? 'Preview'
          : 'Planned session')
  $('calendar').innerHTML =
    tab === 4
      ? ''
      : `<div class=row><div class=date>${fmt(date)}</div><div class=actions style="margin:0"><button class=link onclick="move(-7)" aria-label="Previous week">${svg('ChevronLeft')}</button><button class=link onclick="move(null)">Today</button><button class=link onclick="move(7)" aria-label="Next week">${svg('ChevronRight')}</button></div></div><div class=week>${days.map((d, j) => `<button aria-label="${d} ${fmt(plus(mon, j))} · ${db[dateKey(plus(mon, j))]?.classicSession ? names[plan[j]] : trainingName(plan[j], w, db[dateKey(plus(mon, j))])}" class="${j === i ? 'active' : ''}" onclick="move(${j - i})">${d}<b>${plus(mon, j).getDate()}</b><i class="${plan[j] % 2 ? 'run' : ''}" style="${plan[j] === 6 ? 'background:#b6bbb6' : ''}"></i></button>`).join('')}</div>`
  document.querySelector('nav').innerHTML = pages
    .map(
      (t, j) =>
        `<button class="${tab === j ? 'active' : ''}" onclick="go(${j})">${svg(navIcons[j])}${t}</button>`,
    )
    .join('')
  $('app').innerHTML = [home, train, food, progress, more][tab]()
  update()
  save()
}
const stats = '<article class=stats id=stats></article>'
const slots = [...mealTitles, 'Extras']
function entry(j, day = r) {
  return day.foodLog?.[slots[j]] || {}
}
function foodEditor(j) {
  const f = entry(j),
    extra = j === 4
  return `<div class="foodEditor">
 <div class="row"><label for="ate${j}">${extra ? 'Extra snacks & drinks' : 'What I actually ate'}</label>
 ${extra ? '' : `<button type="button" class="link" id="skip${j}" onclick="toggleSkip(${j})"></button>`}</div>
 <textarea id="ate${j}" rows="2" aria-label="${slots[j]} · What I actually ate" oninput="foodInput(${j},this)" placeholder="${['e.g. 2 eggs, toast and tea', 'e.g. Chicken biryani, 1½ cups', 'e.g. An apple and 10 almonds', 'e.g. Salmon, rice and broccoli', 'e.g. Latte, 2 cookies'][j]}">${esc(f.text)}</textarea>
 <div id="numbers${j}" hidden><div class="form">${['kcal', 'protein'].map((key, k) => `<label>${k ? 'Protein (g)' : 'Calories (kcal)'}<input type="number" min="0" step="any" inputmode="decimal" placeholder="Optional" id="${key}${j}" value="${esc(f[key])}" oninput="nutritionInput(${j},'${key}',this)"></label>`).join('')}</div>
 <span class="muted">${extra ? 'Add totals for all extras.' : 'Replaces the suggested meal.'} Blank values stay unknown.</span></div>
 </div>`
}
function mealRows(full) {
  const picks = menuFor(date)
  return (
    '<p class="muted">Tap View recipe for the steps, or swap before logging. Check what you ate or type your own meal below.</p>' +
    m
      .map(([t, b, k, p], j) => {
        const [prep, cook] = methodFor(picks[j])
        const label = mealTitles[j] + ' · ' + k + ' kcal · ' + p + ' g protein'
        const icon = full
          ? ''
          : '<span class="pic c' +
            j +
            '">' +
            svg(['Sunrise', 'Salad', 'GlassWater', 'Utensils'][j]) +
            '</span>'
        return `<section class="mealSlot" id="slot${j}">
  ${task('m' + j, t, prep + cook + (picks[j] === 0 ? ' min + soak · ' : ' min · ') + dishType(picks[j]), label, icon)}
  <div class="mealTools">
   <button class="recipeOpen" onclick="showRecipe(${j})">View recipe</button>
   <button class="changeDish" id="change${j}" onclick="chooseDish(${j})">${j === 2 ? 'Change shake' : 'Swap meal'}</button>
  </div>
  ${foodEditor(j)}</section>`
      })
      .join('') +
    foodEditor(mealTitles.length)
  )
}
function foodInput(j, el) {
  const f = entry(j)
  r.foodLog ??= {}
  if (el.value.trim()) {
    r.foodLog[slots[j]] = { ...f, text: el.value }
    if (j < 4) r['m' + j] = false
  } else {
    delete r.foodLog[slots[j]]
    $('kcal' + j).value = $('protein' + j).value = ''
  }
  save()
  update()
}
function nutritionInput(j, k, el) {
  const f = entry(j)
  if (el.value !== '' && el.validity.valid && Number.isFinite(el.valueAsNumber))
    f[k] = el.valueAsNumber
  else delete f[k]
  save()
  update()
}
function toggleSkip(j) {
  r.foodLog ??= {}
  if (entry(j).skipped) delete r.foodLog[slots[j]]
  else {
    r.foodLog[slots[j]] = { skipped: true }
    r['m' + j] = false
  }
  save()
  update()
}
function updateMeals() {
  let calories = 0,
    protein = 0,
    logged = 0,
    missingK = false,
    missingP = false
  for (let j = 0; j < 5; j++) {
    const f = entry(j),
      custom = !!f.text?.trim(),
      skipped = !!f.skipped
    $('numbers' + j).hidden = !custom
    if (j < 4) {
      const box = $('slot' + j).querySelector('input[type=checkbox]')
      box.disabled = custom || skipped
      box.hidden = box.disabled
      box.checked = !box.disabled && !!r['m' + j]
      $('change' + j).hidden = box.checked || custom || skipped
      $('slot' + j).classList.toggle('replaced', box.disabled)
      $('skip' + j).hidden = custom
      $('skip' + j).textContent = skipped ? 'Undo skip' : 'Skip'
      $('ate' + j).hidden = skipped
      $('slot' + j).querySelector('.foodEditor label').textContent = skipped
        ? 'Skipped'
        : custom
          ? 'Logged instead'
          : 'What I actually ate'
      if (skipped || custom || box.checked) logged++
      if (box.checked) {
        calories += m[j][2]
        protein += m[j][3]
      }
    }
    if (custom) {
      if (f.kcal == null) missingK = true
      else calories += f.kcal
      if (f.protein == null) missingP = true
      else protein += f.protein
    }
  }
  const num = (n) => n.toLocaleString('en-US', { maximumFractionDigits: 1 })
  $('stats').innerHTML =
    `<div><b>${num(calories)}${missingK ? '*' : ''}</b><span>of ${total(2)} kcal</span></div><div><b>${num(protein)} g${missingP ? '*' : ''}</b><span>of ${total(3)} g protein</span></div><div><b>${logged} / 4</b><span>Meals logged</span></div>${missingK || missingP ? '<p class="partial">* Partial total. Only known values are included.</p>' : ''}`
  return logged
}
function foodHistory(day) {
  return slots
    .map((title, j) => {
      const f = entry(j, day)
      if (!f.skipped && !f.text) return ''
      const info = [
        f.kcal != null ? esc(f.kcal) + ' kcal' : '',
        f.protein != null ? esc(f.protein) + ' g protein' : '',
      ]
        .filter(Boolean)
        .join(' · ')
      return (
        '<p class="note"><b>' +
        title +
        '</b> · ' +
        (f.skipped ? 'Skipped' : esc(f.text)) +
        (info ? '<br>' + info : '') +
        '</p>'
      )
    })
    .join('')
}
function recovery() {
  return `<article><h2>Recovery</h2>${task('water', 'Hydrate', 'Drink to thirst, especially around training.', '', '<span class="pic c3">' + svg('Droplets') + '</span>') + task('sleepGoal', 'Wind down', 'Allow 7–9 hours for sleep.', '', '<span class="pic c2">' + svg('Moon') + '</span>')}</article>`
}
function checklist() {
  const warm = run
    ? task(
        'warm',
        'Dynamic warm-up',
        'Brisk walk, ankle rocks, leg swings, marching and calf raises · 5–6 min',
      )
    : ''
  return (
    warm +
    s
      .map(([t, b, c, k], j) => {
        if (r.lock) {
          t = esc(t)
          b = esc(b)
        }
        if (k === 'optional')
          return (
            '<button class="wide extraBtn" onclick="go(1);document.getElementById(&quot;optional&quot;).open=true;document.getElementById(&quot;optional&quot;).scrollIntoView({block:&quot;center&quot;})">' +
            t +
            ' →</button>'
          )
        if ((run && !r.classicSession) || k === 'wodScore')
          return task('s' + j, t, b)

        if (!run && x !== 6 && !j)
          return task(
            's0',
            'Dynamic warm-up',
            'Easy row, mobility and practice sets · 7–9 min',
          )
        let brief = b.split('. ')[0]
        if (t.startsWith('Optional')) brief = 'Row, air squats and dead bugs'
        if (t.includes('Cool down')) brief = 'Walk and stretch calves and hips'
        if (t.includes('Finish'))
          brief = 'Slow to a walk, then stretch calves and thighs'
        return task('s' + j, t, brief)
      })
      .join('')
  )
}
function home() {
  const today = id === dateKey(now())
  const dayTitle = today
    ? 'Today’s checklist'
    : date.toLocaleDateString('en-US', { weekday: 'long' }) + '’s checklist'
  return `<section class="hero focus">
 <small>Week ${w} of 12 · ${phase}</small><h1>${dayTitle}</h1>
 <div class=meter><progress id=dayMeter></progress><b id=dayCount aria-live=polite></b></div></section>
 ${recoveryBox()}<button class=basketBar onclick="groceries()"><span class="pic c1">${svg('ShoppingBasket')}</span><span>Grocery list<small>Day or full week</small></span><span id=shopCount>${basketCount()}</span></button>
 <div class=grid><div>
 <article class=check><div class=row><h2>${esc(coach.title)}</h2><button class=link onclick="go(1)">${x === 6 ? 'Details' : 'Full workout'}</button></div>
 ${checklist()}
 <div class=row><button class=link onclick="swapPanel()">${svg('RefreshCw')} Swap day</button><button class=link onclick="go(3)">${svg('NotebookPen')} Log progress</button></div></article>
 </div><div><article class=check><div class=row><h2>Meals</h2><button class=link onclick="go(2)">Recipes &amp; swaps</button></div>${mealRows(false)}<div class=stats id=stats></div></article>${recovery()}</div></div>`
}
function train() {
  return `<div class=row><small>Week ${w} · ${phase}</small><button onclick="swapPanel()">${svg('RefreshCw')} Swap day</button></div><h1>${esc(coach.title)}</h1><p id=steps></p>${recoveryBox()}${goalBar()}${coach.rest || coach.light ? '' : scheduleTip()}<div class=grid><div>${x === 6 ? recovery() : prep(x)}${!run && x !== 6 ? '<p class=tip>Rest 2–3 minutes between barbell sets and 60–90 seconds otherwise. ' + (coach.light ? 'Keep weights light and leave 4 reps in reserve.' : w % 4 === 0 ? 'Reduce loads by 10–15%.' : w === 1 ? 'Leave 3–4 reps in reserve.' : 'Keep 2 reps in reserve. Add a little weight when all sets reach the top of the range.') + '</p>' : ''}</div><div><article><h2>Session checklist</h2>${run ? task('warm', 'Dynamic warm-up', 'Complete the four movements above.') : ''}${s.map(drawStep).join('')}${resultBar()}<button class="wide dark" onclick="go(3)">Record session</button></article>${library()}</div></div>`
}
function food() {
  return `<div class=row><h1>Meals</h1><button onclick="groceries()">${svg('ShoppingBasket')} Groceries</button></div>${stats}<p>Swap before logging. Weigh meat, fish, rice and pasta cooked, and oats and instant couscous dry. Times assume cooked grains, beans and chicken. Calories and protein are estimates.</p><div class=grid><article><h2>Recipes for one</h2>${mealRows(true)}</article><div><article><h2>Training fuel</h2><p>${run ? 'If hungry before a run, move some fruit or toast from breakfast to before your run. Add a banana and toast after harder runs if needed.' : 'Your shake is included in the daily total. Have it after training or between meals.'} Check your Ascent label for serving size.</p><button class=wide onclick="sendText(dayMeals())">Share planned meals</button></article>${recovery()}</div></div>`
}
function swapPanel() {
  panel(
    'Swap ' + days[i],
    '<p>Swap training only. Your meals and notes stay on their dates. Choose two days without checks or saved sets.</p>' +
      plan
        .map((v, j) =>
          j === i
            ? ''
            : `<button class=wide onclick="swap(${j})">${days[j]} · ${trainingName(v, w, db[dateKey(plus(mon, j))])}</button>`,
        )
        .join('') +
      '<p id=reason></p>',
  )
}
function swap(j) {
  let busy = (n) => started(db[dateKey(plus(mon, n))])
  if (busy(i) || busy(j)) {
    $('reason').textContent =
      'A session has checks or saved sets. Choose two unstarted days.'
    return
  }
  const other = (db[dateKey(plus(mon, j))] ??= {})
  for (const key of [
    'variant',
    'easyOnly',
    'classicSession',
    'circuit',
    'wod',
    'strengthOnly',
  ])
    [r[key], other[key]] = [other[key], r[key]]
  ;[plan[i], plan[j]] = [plan[j], plan[i]]
  $('modal').close()
  render()
  toast('Swapped with ' + days[j])
}
const fields = {
  lbs: 'Weight · lb',
  waist: 'Waist · in',
  sleep: 'Sleep · h',
  waterOz: 'Water · oz',
  miles: 'Run · mi',
  minutes: 'Run · min',
  rowM: 'Row · m',
  ruck: 'Ruck · mi',
}
function chart(rows, k) {
  let vals = rows
    .filter((d) => +db[d][k] > 0)
    .slice(0, 12)
    .reverse()
    .map((d) => +db[d][k])
  if (!vals.length) return ''
  let min = Math.min(...vals),
    max = Math.max(...vals),
    points = vals.map((v, j) => [
      8 + (284 * j) / (vals.length - 1 || 1),
      70 - (60 * (v - min)) / (max - min || 1),
    ])
  return `<h3>${fields[k]}</h3><p>${vals[0]} first · ${vals.at(-1)} latest</p>${vals.length < 2 ? '<p>Add a second reading to see a trend.</p>' : `<svg class=chart viewBox="0 0 300 80"><polyline points="${points.join(' ')}" stroke="#24765a" stroke-width="3" fill="none"/>${points.map(([a, b]) => `<circle cx="${a}" cy="${b}" r="4" fill="#164739"/>`).join('')}</svg>`}`
}
function historyRows() {
  let rows = Object.keys(db)
    .filter(
      (d) =>
        /^20\d\d-/.test(d) &&
        d <= id &&
        (db[d].note ||
          Object.values(db[d].sets || {}).some(Boolean) ||
          Object.keys(db[d].foodLog || {}).length ||
          Object.keys(fields).some((k) => db[d][k])),
    )
    .sort()
    .reverse()
  return (
    '<h2>Progress</h2>' +
    runningLog() +
    garminHistory() +
    chart(rows, 'lbs') +
    chart(rows, 'waist') +
    '<h3>Weekly weight averages</h3>' +
    [0, -7, -14]
      .map((n) => {
        let start = plus(mon, n),
          vals = days
            .map((_, j) => +db[dateKey(plus(start, j))]?.lbs)
            .filter((v) => v > 0)
        return (
          '<p>' +
          fmt(start) +
          ' · ' +
          (vals.length
            ? (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1) + ' lb'
            : 'No readings') +
          '</p>'
        )
      })
      .join('') +
    '<h3>Recent logs</h3>' +
    rows
      .slice(0, 10)
      .map(
        (d) =>
          '<b>' +
          d +
          '</b><p class=note>' +
          Object.entries(fields)
            .filter(([k]) => db[d][k])
            .map(
              ([k, t]) =>
                t.split(' · ')[0] +
                ' ' +
                esc(db[d][k]) +
                ' ' +
                t.split(' · ')[1],
            )
            .join(' · ') +
          '<br>' +
          esc(db[d].note) +
          '</p>' +
          liftHistory(db[d]) +
          foodHistory(db[d]),
      )
      .join('')
  )
}
function progress() {
  return `<div class=grid><article><div class=row><h2>Daily log</h2><button onclick="pacePanel()">Set pace</button></div><p>Weigh in before breakfast. Measure your waist weekly with the tape level, just above your hip bones.</p><div class=form>${Object.entries(
    fields,
  )
    .map(
      ([k, t]) =>
        `<label>${t}<input type=number inputmode=decimal min=0 step=any value="${esc(r[k])}" oninput="record('${k}',this)"></label>`,
    )
    .join(
      '',
    )}</div><label>Workout & energy<textarea rows=4 placeholder="Deadlift 3 × 5, weight, run pace, how you felt…" oninput="record('note',this)">${esc(r.note)}</textarea></label><p class=muted>Automatically saved on this device only.</p></article><article id=historyList>${historyRows()}</article></div>`
}
function record(k, el) {
  if (el.validity.valid) {
    r[k] = el.value
    save()
    $('historyList').innerHTML = historyRows()
  }
}
function more() {
  return `<h1>More</h1><button class=wide onclick="goalPanel()">10K goal & progress</button><button class="wide dark" onclick="pacePanel()">Set running pace</button><div class=actions><button class=dark onclick="groceries()">${svg('ShoppingBasket')} Groceries</button><button onclick="sharing()">${svg('Share')} Share plan</button></div>${library()}<details><summary>My data & privacy</summary><p>Demo entries reset when you reload. Use example data only.</p><div class=actions><button onclick="backup()">Export data</button><button onclick="erase()">Reset demo</button></div></details><div class=grid>${guide().replace(library(), '')}</div>`
}
function erase() {
  location.reload()
}
function backup() {
  let a = document.createElement('a')
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' }),
  )
  a.download = 'tempo-' + dateKey(now()) + '.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}
const dayMeals = () =>
  'Tempo · ' +
  fmt(date) +
  ' · One serving per dish, cooked weights except oats and instant couscous\n\n' +
  m.map(([t, b], j) => mealTitles[j] + ' · ' + t + '\n' + b).join('\n\n')
function workoutText() {
  let d = document.createElement('div')
  d.innerHTML = prep(x)
  return (
    'Tempo · ' +
    fmt(date) +
    ' · ' +
    coach.title +
    '\n' +
    (x === 6
      ? ''
      : 'Warm up\n' +
        Array.from(d.querySelectorAll('li'))
          .map(
            (l) => l.firstChild.textContent + ' — ' + l.lastChild.textContent,
          )
          .join('\n') +
        '\n\n') +
    s.map(([t, b]) => t + '\n' + b).join('\n\n')
  )
}
function sharing() {
  panel(
    'Share plan',
    '<p>Send a copy as text. Your logs and measurements stay private.</p><button class=wide onclick="sendText(dayMeals())">Planned meals · ' +
      fmt(date) +
      '</button><button class=wide onclick="sendText(workoutText())">Workout · ' +
      fmt(date) +
      '</button><button class=wide onclick="sendText(listText())">Weekly groceries</button>',
  )
}
async function sendText(text) {
  try {
    if (navigator.share) {
      await navigator.share({ title: 'Tempo', text })
      return
    }
  } catch (e) {
    if (e.name === 'AbortError') return
  }
  try {
    await navigator.clipboard.writeText(text)
    $('modal').close()
    toast('Copied to clipboard')
  } catch {
    panel(
      'Copy plan',
      '<textarea rows=12 readonly>' + esc(text) + '</textarea>',
    )
    $('modal').querySelector('textarea').select()
  }
}
let remaining = 90,
  deadline = 0,
  clockLength = 90
function clockPanel() {
  panel(
    'Workout timer',
    '<h1 class=clock id=clock></h1><div class=actions>' +
      [60, 90, 120, 180, 360]
        .map(
          (n) =>
            '<button onclick="setTime(' +
            n +
            ')">' +
            (n % 60 ? n + ' s' : n / 60 + ' min') +
            '</button>',
        )
        .join('') +
      '</div><div class=actions><button class=dark id=toggle onclick="toggleClock()"></button><button onclick="setTime(clockLength)">Reset</button></div><p>Keep the app open for the end signal.</p>',
  )
  tick()
}
function setTime(n) {
  clockLength = n
  remaining = n
  deadline = 0
  tick()
}
function toggleClock() {
  if (deadline) {
    deadline = 0
  } else {
    remaining = remaining || clockLength
    deadline = Date.now() + remaining * 1000
  }
  tick()
}
function tick() {
  if (deadline) {
    remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000))
    if (!remaining) {
      deadline = 0
      toast('Time’s up')
      navigator.vibrate?.(250)
    }
  }
  let t =
    Math.floor(remaining / 60) + ':' + String(remaining % 60).padStart(2, '0')
  $('time').innerHTML = svg('Timer') + (deadline ? t : 'Timer')
  if ($('clock')) {
    $('clock').textContent = t
    $('toggle').textContent = deadline ? 'Pause' : 'Start'
  }
}
$('share').innerHTML = svg('Share')
tick()
setInterval(() => {
  if (deadline) tick()
}, 500)
// Keep the same training slot across weekdays so reviewers can compare decisions.
function scenario(n) {
  const day = now(),
    key = dateKey(day),
    wk = 'plan' + dateKey(monday(day)),
    idx = dow(day)
  const values = [
    [8.2, 58, 92, 89],
    [6.1, 53, 38, 67],
    [4.3, 35, 14, 43],
  ]
  const [hours, hrv, battery, score] = values[n]
  const route = [0, 1, 2, 3, 4, 5, 6]
  ;[route[3], route[idx]] = [route[idx], route[3]]
  db = {
    start: dateKey(plus(day, -7)),
    program2: key,
    [wk]: route,
    [key]: {
      watch: {
        hours,
        hrv,
        battery,
        score,
        status: n === 2 ? 'LOW' : 'BALANCED',
      },
    },
  }
  for (let j = 1; j <= 28; j++) {
    const watch = {
      hours: 7.8 + (j % 4) / 10,
      hrv: 55 + (j % 6),
      battery: 77 + (j % 10),
      score: 80 + (j % 7),
    }
    const row = { watch }
    if (j % 7 === 2 || j % 7 === 4 || j % 7 === 6) {
      watch.activities = [
        { kind: 'Run', meters: 7200, seconds: 2590 + j * 4, load: 78, hr: 143 },
      ]
      row.result = j % 3 === 0 ? 'hold' : 'done'
    }
    db[dateKey(plus(day, -j))] = row
  }
  date = day
  tab = 1
  render()
  document
    .querySelectorAll('.scenarios button')
    .forEach((b, k) => b.setAttribute('aria-pressed', String(n === k)))
}
scenario(0)
let lastDay = dateKey(now())
function refreshDay() {
  const current = dateKey(now())
  if (current === lastDay) return
  lastDay = current
  if ($('modal').open) $('modal').close()
  go(0)
}
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    refreshDay()
  }
})
window.addEventListener('pageshow', (event) => {
  if (event.persisted) refreshDay()
})
setInterval(() => {
  refreshDay()
}, 60000)
// On a fresh return to the installed app, reset a day preview to today.
document.addEventListener('visibilitychange', () => {
  if (
    !document.hidden &&
    id !== dateKey(now()) &&
    !$('modal').open &&
    !deadline &&
    !document.activeElement.matches('textarea,input')
  )
    go(0)
})
