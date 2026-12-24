export function morningPlan(day, profile, history) {
  const db = { ...profile, garminOn: true, syncDate: day, syncedAt: Date.now() }
  for (const [k, v] of Object.entries(history)) {
    const prior = profile[k]?.watch
    const watch = { ...v }
    if (k !== day && prior?.battery) watch.battery = prior.battery
    db[k] = { ...profile[k], watch }
  }
  const now = () => new Date(day + 'T12:00:00')
  const dateKey = (d) =>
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
  function started(day) {
    if (day?.result) return true
    return (
      Object.keys(day || {}).some(
        (k) => (/^s\d+$/.test(k) || k === 'warm') && day[k],
      ) || Object.values(day?.sets || {}).some(Boolean)
    )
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
        load = activityList(p).reduce(
          (s, v) => s + (v.load ?? v.seconds / 60),
          0,
        )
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
            activityList(day).some(
              (v) => v.kind !== 'Walk' && v.seconds >= 1200,
            ),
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
    } else if ((started(r) && !r.watchRated) || r.classicSession)
      mode = 'legacy'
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
  const names = [
    'Deadlift & push',
    'Easy miles',
    'Squat & press',
    'Steady miles',
    'Full body',
    'Distance run',
    'Rest & reset',
  ]
  function classicSession(i, w) {
    let light = w <= 2 || w % 4 === 0,
      sets = light ? 2 : 3,
      build = !light,
      del = w % 4 === 0
    let warm = [
        'Warm-up complete',
        'Start the working sets when you feel warm and ready.',
      ],
      cool = [
        'Cool down · 4 min',
        'Walk for 2 min. Then hold a wall calf stretch and a half-kneeling hip flexor stretch for 20–30 sec each side. Save weights and reps in Progress.',
      ],
      row = [
        'Barbell bent-over row',
        sets +
          ' × 8–10. Hinge with a firm trunk and draw the bar to your lower ribs. Use a supported single-arm row if your back tires.',
      ],
      push = [
        'Push-ups',
        sets +
          ' × 6–12. Keep ribs and hips aligned. Use hands on the stable box to scale down.',
      ]
    if (i === 6)
      return [
        [
          'Rest from training',
          'Take the day off. An easy 15–25 min walk is optional if it feels restorative.',
        ],
        [
          'Weekly check-in',
          'Measure your waist, compare weekly weight averages and review the last three lifting sessions.',
        ],
        [
          'Prep the next few days',
          'Open Grocery list on Today. Choose likely run days and swap sessions as needed.',
        ],
      ]
    if (i % 2)
      return [
        [
          'Ease in · first ½ mile',
          'After the dynamic warm-up, jog the first ½ mile slowly. Include the opening and closing half miles in your total.',
        ],
        [
          del
            ? '3–4 miles total'
            : w <= 2
              ? 'Up to 5 miles total'
              : 'About 5 miles total',
          i === 3 && build
            ? 'After 1 easy mile, run 3 × 4 min at a controlled 7/10 effort with 3 min easy jogging after each. Finish easy. Skip faster work if legs feel heavy.'
            : 'Keep a conversational pace, around 3–4/10 effort. You should be able to speak in sentences. Shorten to 2–3 miles if sore.',
        ],
        [
          'Finish · last ½ mile',
          'Slow to a jog, then walk. Afterward, stretch each calf and the front of each thigh for 20–30 seconds. Bad weather? Use the treadmill or row 25–40 min at easy effort instead.',
        ],
      ]
    if (i === 0)
      return [
        warm,
        [
          'Barbell deadlift',
          sets +
            ' × 5. Use full-height plates or substitute kettlebell deadlifts. Brace, keep the bar close and reset each rep.',
        ],
        push,
        [
          'Reverse lunges',
          sets +
            ' × 8 per side. Start unloaded and step back as shown. Only add weight once steady. A single kettlebell at your chest works too.',
        ],
        row,
        [
          'Side plank',
          sets +
            ' × 20–30 sec per side. Shorten the lever by bending your knees.',
        ],
        cool,
      ]
    if (i === 2)
      return [
        warm,
        [
          'Goblet squat',
          sets +
            ' × 8–12. Lower for 3 seconds. Hold the kettlebell close. If too easy, use split squats.',
        ],
        [
          'Single-arm strict press',
          sets +
            ' × 8 per side with a dumbbell or kettlebell. Keep ribs down. Stand or sit upright on the stable box as in the seated variation. Use floor presses if clearance is tight.',
        ],
        [
          'Barbell Romanian deadlift',
          sets +
            ' × 8. Deadlift to standing first, push hips back, then stop before your back rounds.',
        ],
        [
          'Supported one-arm row',
          sets +
            ' × 10 per side with kettlebell or dumbbell. Brace your free hand on the stable box.',
        ],
        [
          'Hollow tuck hold',
          sets +
            ' × 15–25 sec. Use bent knees for this version of the demo. Keep low back on the mat. Switch to dead bugs if it lifts.',
        ],
        cool,
      ]
    return [
      warm,
      [
        'Split squat or walking lunge',
        sets +
          ' × 8 each leg. In tight spaces, use a staggered stance and lower the back knee without moving your feet. With a clear path, try the walking variation shown.',
      ],
      row,
      push,
      [
        'Glute bridge',
        sets +
          ' × 12. Pause for 2 seconds at the top. Progress to single-leg if easy.',
      ],
      build
        ? [
            'Optional 6-minute circuit',
            'Start a new task each minute for two rounds. Minute 1 row 35 sec, minute 2 do 8 air squats, minute 3 do 6 dead bugs per side. Rest for the remaining seconds. Keep effort moderate.',
          ]
        : [
            'Dead bug',
            '2 × 6 per side. Exhale as you extend the opposite arm and leg.',
          ],
      cool,
    ]
  }
  const strength = [
    [
      [
        'Deadlift & drive',
        'dead push split arm hollow',
        'Every minute · 6 min',
        'Alternate 35 sec on the rower with 6 air squats and 4 incline push-ups. Three rounds. Rest for the rest of each minute.',
        'row squat push',
      ],
      [
        'Deadlift & control',
        'dead floor reverse arm side',
        'Quality rounds · 7 min',
        'Cycle through 100 m of rowing, 5 step-back burpees and 10 slow shoulder taps. Step back and up, no jump. Rest as needed.',
        'row burpee',
      ],
      [
        'Deadlift & carry',
        'dead pause split arm march',
        'Ladder · 8 min',
        'Row 100 m each round. Add 2 air squats and 2 incline push-ups per round, starting with 2 of each. Restart at 2 after 8.',
        'row squat push',
      ],
    ],
    [
      [
        'Press & pull',
        'press back floor curl hollow',
        'Push press · 5 min',
        'If familiar and there is overhead clearance, do 3 rounds of 4 light single-arm dumbbell push presses per side. Dip straight down, drive through the legs and finish overhead. Rest 60 sec. Otherwise hold a plank for 20 sec each round.',
        'pushpress',
      ],
      [
        'Upper-body volume',
        'press arm pause raise side',
        'Skill · 6 min',
        'Alternate 20 sec of bear hovering with 5 slow wall slides every minute. Hover knees just off the floor below hips. Use hands and knees if needed.',
        '',
      ],
      [
        'Shoulders & trunk',
        'press back close curl march',
        'Skill · 5 min',
        'Do 3 rounds of 6 alternating shoulder taps and 6 dead bugs per side. Keep hips still, use the box for taps and rest between rounds.',
        'bug',
      ],
    ],
    [
      [
        'Squat & hinge',
        'goblet rdl push arm calf bug',
        'Hang clean · 5 min',
        'Only if already skilled, practice 3 × 3 light dumbbell hang cleans per side. Hinge to above the knee, extend hips and receive softly at the shoulder. Rest 60 sec. Otherwise do 3 × 5 slow bodyweight hinges.',
        'clean',
      ],
      [
        'Legs & stability',
        'goblet kick floor back calf bridge',
        'Technique · 5 min',
        'Practice a single-leg balance for 20 sec per side, then 6 slow heel raises. Repeat 3 times with a wall close for support.',
        '',
      ],
      [
        'Squat & balance',
        'goblet rdl pause arm split bug',
        'Technique · 5 min',
        'Perform 3 rounds of 4 bird dogs per side, then a 15 sec side plank per side. From all fours extend opposite arm and leg, pause, then lower. Rest as needed.',
        'side',
      ],
    ],
  ]
  const work = {
    hang: ['Hang power clean'],
    power: ['Power clean'],
    barpress: ['Push press'],
    thruster: ['Thruster'],
    wodScore: ['WOD score'],
    dead: [
      'Barbell deadlift',
      '4–6',
      'Brace over full-height plates. Push the floor away and reset each rep. Use a kettlebell if the bar starts too low.',
      'dead',
    ],
    push: [
      'Push-ups',
      '8–15',
      'Keep hips and shoulders together. Use the stable box for incline reps or lower slowly to progress.',
      'push',
    ],
    split: [
      'Split squat',
      '8–10 per leg',
      'Use a staggered stance. Lower the back knee straight down. Start unloaded, then hold the kettlebell at your chest.',
      'lunge',
    ],
    arm: [
      'Supported one-arm row',
      '10–12 per side',
      'Brace one hand on the stable box. Draw the weight toward the hip, hold for one second and lower slowly.',
      'arm',
    ],
    hollow: [
      'Hollow tuck hold',
      '15–30 sec',
      'Start on your back, knees bent. Lift shoulders, press lower back to the mat. Tuck tighter or switch to dead bugs if your back lifts.',
      'hollow',
    ],
    floor: [
      'Single-arm floor press',
      '8–12 per side',
      'Lie on your back with knees bent. Use a manageable dumbbell, elbow 45° from ribs. Lower until upper arm rests on the mat, then press straight up.',
    ],
    reverse: [
      'Reverse lunges',
      '8–10 per leg',
      'Take a long step back and return through the front foot. Start with body weight, then use one weight at your chest.',
      'reverse',
    ],
    side: [
      'Side plank',
      '20–35 sec per side',
      'Stack shoulder above elbow and lift hips. Bend the bottom knee to scale.',
      'side',
    ],
    pause: [
      'Paused push-ups',
      '6–12',
      'Pause just above the floor for 2 sec. Keep the body rigid. Raise hands on a sturdy box to scale.',
      'push',
    ],
    march: [
      'Suitcase march',
      '30–45 sec per side',
      'Hold one weight beside the thigh. March in place without leaning or twisting. Switch hands after each set.',
    ],
    press: [
      'Single-arm strict press',
      '6–10 per side',
      'Brace and press one dumbbell overhead without arching. Stand or sit on the box. If headroom is limited, use a floor press.',
      'seated',
    ],
    back: [
      'Barbell bent-over row',
      '8–12',
      'Raise the bar to standing first. Hinge, keep the trunk still and pull toward the lower ribs. Use the supported row if your back tires.',
      'back',
    ],
    curl: [
      'Hammer curl',
      '10–15 per arm',
      'Keep palms facing in and elbows close. Curl without rocking, then lower for 3 sec. Use one arm at a time.',
    ],
    raise: [
      'Lateral raise',
      '12–18',
      'Use the light pair. With soft elbows, raise arms slightly forward to comfortable shoulder height, then lower slowly.',
    ],
    close: [
      'Narrow push-ups',
      '6–12',
      'Keep hands just inside shoulder width and elbows alongside the body. Elevate hands on the stable box as needed.',
      'push',
    ],
    goblet: [
      'Goblet squat',
      '8–12',
      'Hold the bell at chest height. Lower under control, pause for a beat and stand through the whole foot. Slow down if the bell is light.',
      'goblet',
    ],
    rdl: [
      'Barbell Romanian deadlift',
      '8–10',
      'Deadlift the bar to standing. Hinge with soft knees and bar close. Stop before your lower back rounds.',
      'rdl',
    ],
    kick: [
      'Kickstand deadlift',
      '8–10 per leg',
      'Place rear toes a short step behind for balance. Keep weight over the front foot. Hold a kettlebell with both hands, hinge and stand slowly.',
    ],
    calf: [
      'Standing calf raises',
      '12–18',
      'Lightly hold a wall. Rise for one count, pause and lower for two. Use one leg when two become easy.',
    ],
    bug: [
      'Dead bug',
      '6–10 per side',
      'On your back, exhale while extending opposite arm and leg. Keep the back against the floor. Shorten the reach to scale.',
      'bug',
    ],
    bridge: [
      'Single-leg bridge',
      '8–12 per side',
      'Lie on your back, knees bent. Lift one foot and drive the other heel down. Hold hips level for 2 sec. Use both feet to scale.',
      'bridge',
    ],
  }
  const speedPlan = [
    [
      'Relaxed strides',
      '4 × 15 sec smooth pickups',
      'Walk or jog 75 sec between. Build speed gradually on flat ground, then float. Stay relaxed and finish with plenty left.',
      'stride',
    ],
    [
      'Minute repeats',
      '6 × 1 min brisk',
      'Jog 90 sec between repetitions. Match your first rep on the last.',
      'quick',
    ],
    [
      'Cruise intervals',
      '3 × 5 min controlled',
      'Jog 2 min between efforts. Breathe rhythmically, able to say a few words.',
      'tempo',
    ],
    null,
    [
      'Rolling hills',
      '6 × 30 sec uphill',
      'Use a gentle slope and short steps. Walk back down for at least 90 sec. On a treadmill, alternate a gentle incline and an easy flat jog.',
      'hill',
    ],
    [
      'Tempo pairs',
      '2 × 8 min controlled',
      'Jog 3 min between. Keep the second effort as even as the first.',
      'tempo',
    ],
    [
      'Two-minute repeats',
      '6 × 2 min brisk',
      'Jog 2 min between. Run smoothly and avoid a finishing sprint.',
      'quick',
    ],
    null,
    [
      'Cruise intervals',
      '3 × 6 min controlled',
      'Jog 2 min between. Start near the slower end and hold even laps.',
      'tempo',
    ],
    [
      'Time ladder',
      '1 · 2 · 3 · 3 · 2 · 1 min brisk',
      'Jog for the duration of the last rep between efforts. Keep the same speed on the way down.',
      'quick',
    ],
    [
      'Sustained tempo',
      '2 × 10 min controlled',
      'Jog 3 min between. If you are straining, end the rep early and finish easy.',
      'tempo',
    ],
    null,
  ]
  const variant = (day, week) => day?.variant ?? Math.floor((week - 1) / 4)
  function trainingName(v, week, day) {
    if (v === 6) return 'Rest & reset'
    if (v === 0 && week % 4 && !day?.strengthOnly)
      return crossDays[chosenWod(day || {}, week)][0]
    if (v === 3 && week % 4 && !day?.easyOnly) return '10K intervals'
    if (!(v % 2)) return strength[v / 2][variant(day, week)][0]
    if (week % 4 === 0) return v === 1 ? 'Easy check-in' : 'Recovery run'
    return v === 1
      ? 'Easy miles'
      : v === 5
        ? 'Endurance run'
        : day?.easyOnly
          ? 'Easy substitute'
          : speedPlan[week - 1][0]
  }
  function formatPace(seconds) {
    const n = Math.round(seconds)
    return Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0')
  }
  function paceGuide(type) {
    const effort = {
      easy: 'Full sentences · 3–4/10',
      tempo: 'Short phrases · 6–7/10',
      quick: 'Fast and repeatable · 7–8/10',
      hill: 'Uphill by feel · 7/10',
      stride: 'Quick and relaxed · 6–7/10',
    }[type]
    const p = db.thresholdSec,
      offsets = { easy: [75, 135], tempo: [5, 20], quick: [-20, 0] }[type]
    if (!p || !offsets) return effort
    const a = p + offsets[0],
      b = p + offsets[1]
    return (
      effort +
      ' · ' +
      formatPace(a) +
      '–' +
      formatPace(b) +
      '/mi (' +
      (3600 / b).toFixed(1) +
      '–' +
      (3600 / a).toFixed(1) +
      ' mph)'
    )
  }
  function runSession(slot, week, day) {
    const del = week % 4 === 0,
      fast = slot === 3 && !del && !day?.easyOnly
    const easy = paceGuide('easy')
    const end = [
      'Finish easy',
      'Reserve the last 5–10 min for a slow jog and walk, then stretch calves and thighs for 20–30 sec per side. Record miles and total minutes in Progress.',
    ]
    if (fast) {
      const [, title, cue, type] = speedPlan[week - 1]
      return [
        [
          'Easy jog · 10–15 min',
          'Start conversationally. ' +
            easy +
            '. If legs feel heavy, stay easy throughout.',
        ],
        [
          title,
          cue +
            ' ' +
            paceGuide(type) +
            '. No sprinting. Drop a repetition if needed to fit the cool-down inside 5 miles.',
        ],
        end,
      ]
    }
    const miles = del
      ? '3–4'
      : slot === 5 && week >= 5
        ? '5–5½'
        : slot === 5
          ? '5'
          : '4–5'
    return [
      [
        'Settle in · ½ mile',
        'Start gently. All running and the cool-down count toward the distance.',
      ],
      [
        miles + ' miles total',
        easy +
          '. ' +
          (slot === 5
            ? 'Keep a steady rhythm, even uphill. Only extend past 5 miles if recovering well.'
            : (week === 1 || del) && slot === 1
              ? 'Use the same flat route and similar effort for your monthly pace comparison. No racing.'
              : 'Relax your shoulders and keep breathing easy. Shorten to 2–3 miles if needed.'),
      ],
      end,
    ]
  }
  function liftSets(key, week) {
    if (week % 4 === 0 || week === 1) return 2
    if (
      [
        'hollow',
        'side',
        'march',
        'bridge',
        'bug',
        'raise',
        'curl',
        'calf',
      ].includes(key)
    )
      return 2
    if (week >= 5 && ['goblet', 'press', 'arm'].includes(key)) return 4
    return 3
  }
  function session(slot, week, day) {
    if (day?.classicSession || slot === 6) return classicSession(slot, week)
    if (slot % 2) return runSession(slot, week, day)
    const [, keys, ...skill] = strength[slot / 2][variant(day, week)]
    const [finisher, how, demo] =
      slot === 0 ? circuits[circuitIndex(day, week)] : skill
    const rows = keys.split(' ').map((k) => {
      const [title, count, cue, movie] = work[k]
      return [title, liftSets(k, week) + ' × ' + count + '. ' + cue, movie, k]
    })
    if (week % 4 !== 0 && week > 1)
      rows[
        finisher.includes('Hang clean') || finisher.includes('Push press')
          ? 'unshift'
          : 'push'
      ]([
        'Optional · ' + finisher,
        how +
          ' Stay at 6/10 or easier. Skip if tired or doing speed work tomorrow.',
        demo || 'none',
        'optional',
      ])
    return [
      ['Warm-up complete', 'Do the stretches and practice sets first.'],
      ...rows,
      [
        'Cool down · 4 min',
        'Walk for 2 min, then stretch calves and hip flexors for 20–30 sec per side. Record reps and loads.',
      ],
    ]
  }
  function phaseName(week) {
    return week % 4 === 0
      ? 'Recover'
      : week === 1
        ? 'Ease in'
        : week <= 4
          ? 'Build'
          : week <= 8
            ? 'Volume'
            : 'Strength & pace'
  }
  const circuits = [
    ...strength[0].map((v) => v.slice(2)),
    [
      'Carry & core · 6 min',
      'At the top of each minute alternate a 30 sec suitcase march (15 sec per hand), 6 dead bugs per side and 30 sec of rowing. Repeat the three minutes twice.',
      'bug row',
    ],
    [
      'Bodyweight rounds · 8 min',
      'Repeat 4 step-back burpees, 8 alternating reverse lunges and a 15 sec side plank per side. Rest between rounds. Use slow step-backs with no jump.',
      'burpee reverse side',
    ],
    [
      'Row & press · 6 min',
      'At the start of every 2 minutes, row 150 m, then do 5 incline push-ups and 6 air squats. Rest the remaining time. Three rounds. Cut to 100 m to leave at least 30 sec rest.',
      'row push squat',
    ],
  ]
  function circuitIndex(day, week) {
    return day.circuit ?? [0, 0, 1, 0, 2, 3, 4, 0, 5, 1, 3, 0][week - 1]
  }
  function watchSteps(current, s = current.steps) {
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
  function watchName(current, id) {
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
  function todayIntent() {
    const d = now(),
      day = dateKey(d),
      record = dayOf(d),
      mon = monday(d),
      slot = (db['plan' + dateKey(mon)] || [0, 1, 2, 3, 4, 5, 6])[dow(d)]
    const week =
      1 +
      (Math.max(
        0,
        Math.round(
          (mon.valueOf() - monday(new Date(db.start + 'T12:00:00')).valueOf()) /
            604800000,
        ),
      ) %
        12)
    if (
      started(record) ||
      record.lock ||
      record.classicSession ||
      runStats(record) ||
      activityList(record).some(
        (a) =>
          a.kind === 'Run' ||
          (a.kind !== 'Walk' && a.kind !== 'Other' && a.seconds >= 900),
      )
    )
      return 'Session recorded or started · no changes'
    if (!db.garminOn) return 'Connect Garmin for automatic runs'
    if (
      db.syncDate !== day ||
      db.garminError ||
      db.rekey ||
      Date.now() - db.syncedAt > 16 * 60000 ||
      db.syncedAt > Date.now() + 60000
    )
      return 'Waiting for a fresh Garmin sync'
    if (db.gaps?.includes('activities'))
      return 'Waiting for Garmin activity history'
    const model = buildCoach(d, slot, week, record)
    if (model.rest || slot % 2 === 0) return { date: day, action: 'remove' }
    const watch = record.watch || {}
    const missing = [
      !watch.hours && 'sleep',
      !watch.hrv && 'HRV',
      !watch.battery && 'wake battery',
    ].filter(Boolean)
    if (missing.length || model.preview)
      return 'Waiting for ' + (missing.join(', ') || 'your morning check-in')
    return {
      date: day,
      action: 'send',
      name: watchName(model, day),
      steps: watchSteps(model),
    }
  }
  return todayIntent()
}
