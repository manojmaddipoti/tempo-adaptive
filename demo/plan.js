const clips = {
  hang: [
    'Hang power clean',
    'https://www.crossfit.com/essentials/the-hang-power-clean',
    'Guide',
    'CrossFit',
  ],
  power: [
    'Power clean',
    'https://www.crossfit.com/essentials/the-power-clean',
    'Guide',
    'CrossFit',
  ],
  barpress: [
    'Barbell push press',
    'https://www.crossfit.com/essentials/the-push-press',
    'Guide',
    'CrossFit',
  ],
  thruster: [
    'Barbell thruster',
    'https://www.crossfit.com/essentials/the-thruster',
    'Guide',
    'CrossFit',
  ],
  burpee: [
    'Burpee · step back to scale',
    'https://www.crossfit.com/essentials/the-burpee',
    'Guide',
    'CrossFit',
  ],
  pushpress: [
    'Dumbbell push press',
    'https://www.crossfit.com/essentials/the-dumbbell-push-press',
    'Guide',
    'CrossFit',
  ],
  clean: [
    'Dumbbell hang clean',
    'https://www.crossfit.com/essentials/the-dumbbell-hang-clean',
    'Guide',
    'CrossFit',
  ],
  row: ['Rowing', 'fxfhQMbATCw', '0:55'],
  squat: ['Air squat', 'rMvwVtlqjTE', '1:01'],
  dead: ['Deadlift', '1ZXobu7JvvE', '1:12'],
  push: ['Push-up', '0pkjOk0EiAk', '1:04'],
  hollow: ['Hollow hold', 'QgVOvBM96eE', '0:34'],
  lunge: ['Walking lunge', 'DlhojghkaQ0', '0:47'],
  box: ['Box jump', 'NBY9-kTuHEk', '0:45'],
  press: ['Shoulder press · barbell', '5yWaNOvgFCM', '0:55'],
  goblet: [
    'Goblet squat',
    'qBZ9pJf7uHY',
    '0:25',
    'CrossFit Affiliate Programming',
  ],
  back: ['Barbell row', 'iunVgYQJBDA', '0:13', 'DO MORE CrossFit'],
  rdl: ['Romanian deadlift', '_Y0ExjMcT6Q', '0:13', 'CrossFit Invictus'],
  arm: ['Single-arm row', 'AH7opjBWGWw', '0:12', 'CrossFit Invictus'],
  seated: ['Seated strict press', 'Oc3SVUAg-9M', '0:12', 'CrossFit Invictus'],
  reverse: [
    'Reverse lunge · dumbbells',
    'dFH9TH-4SWE',
    '0:14',
    'CrossFit Invictus',
  ],
  side: ['Side plank', 'gylghh1wLo4', '0:07', 'Triangle CrossFit'],
  bridge: ['Glute bridge', 'ID8YY59A7uw', '0:07', 'CrossFit Prototype'],
  bug: ['Dead bug', 'Ivwe4tjWZT8', '0:17', 'CrossFit South Bend'],
}
function video(id) {
  let [name, yt, time, source] = clips[id]
  return (
    '<a class="clip" href="' +
    (yt.startsWith('https:') ? yt : 'https://www.youtube.com/watch?v=' + yt) +
    '" target="_blank" rel="noopener noreferrer"><span aria-hidden="true">▶</span><div>' +
    name +
    '<small>' +
    (source || 'CrossFit · Official') +
    '</small></div><b>' +
    time +
    '</b></a>'
  )
}
const moves = {
  'Barbell deadlift': 'dead',
  'Push-ups': 'push',
  'Barbell bent-over row': 'back',
  'Reverse lunges': 'reverse',
  'Side plank': 'side',
  'Goblet squat': 'goblet',
  'Single-arm strict press': 'seated',
  'Barbell Romanian deadlift': 'rdl',
  'Supported one-arm row': 'arm',
  'Hollow tuck hold': 'hollow',
  'Split squat or walking lunge': 'lunge',
  'Glute bridge': 'bridge',
  'Dead bug': 'bug',
  'Optional 6-minute circuit': 'row squat bug',
  'Finish · last ½ mile': 'row',
}
function demos(t) {
  return moves[t] ? moves[t].split(' ').map(video).join('') : ''
}
function library() {
  return (
    '<details><summary>Video library · ' +
    Object.keys(clips).length +
    ' demos</summary><p>Opens YouTube or CrossFit in a new tab. Internet required. Times show minutes and seconds.</p><h3>Official CrossFit</h3>' +
    Object.keys(clips)
      .filter((k) => !clips[k][3])
      .map(video)
      .join('') +
    '<h3>Movement guides & gym demos</h3>' +
    Object.keys(clips)
      .filter((k) => clips[k][3])
      .map(video)
      .join('') +
    '<p>The lunge demo shows the moving version. For a split squat, keep both feet planted. Use the press clip for bar path only. Keep your single-arm weight for the workout. Box jumps are a future progression.</p></details>'
  )
}
function prep(i) {
  let run = i % 2 === 1
  let list = run
    ? [
        ['Brisk walk · 3 min', 'Walk tall and gradually quicken your steps.'],
        [
          'Ankle rocks · 8 per side',
          'Step one foot forward. Keep the heel down as the knee travels gently over the toes and back.',
        ],
        [
          'Leg swings · 8 each way per leg',
          'Hold a wall. Swing front to back, then across your body. Start small.',
        ],
        [
          'March & calf raises · 10 each',
          'March for 10 steps, lifting each knee comfortably. Then slowly rise onto your toes and lower 10 times.',
        ],
      ]
    : [
        [
          'Easy row · 3 min',
          'Keep resistance comfortable. Drive with the legs before pulling with your arms.',
        ],
        [
          'Ankle rocks · 8 per side',
          'Keep the front heel down. Glide the knee forward over your toes and return.',
        ],
        [
          'Hip hinges · 8 reps',
          'Soften the knees and send your hips back until you feel a light stretch in the back of the thighs. Stand tall.',
        ],
        i === 2
          ? [
              'Wall slides · 8 reps',
              'Stand with your back near the wall. Slide your arms up and down without arching your back.',
            ]
          : i === 4
            ? [
                'Lunge with reach · 5 per side',
                'Step back into a shallow lunge. Reach up with the arm on the back-leg side, then return to standing.',
              ]
            : [
                'Standing rotations · 6 per side',
                'Fold your arms across your chest. Keep hips still and turn your upper back gently from side to side.',
              ],
        [
          'Arm circles & air squats',
          'Make 8 small circles each direction. Then do 8 slow air squats to a comfortable depth and 6 wall push-ups.',
        ],
        [
          'Rehearse the first lift',
          'Do two short practice sets of 5 and 3 reps. Start unloaded and build toward your working weight.',
        ],
      ]
  return (
    '<div class=prep><small>Before you ' +
    (run ? 'run · 5–6 min' : 'lift · 7–9 min') +
    '</small><h3>Dynamic stretches</h3><p>Keep moving through a comfortable range. Skip any movement that hurts.</p><ol>' +
    list
      .map(
        ([t, d]) => '<li><b>' + t + '</b><span class=sub>' + d + '</span></li>',
      )
      .join('') +
    '</ol>' +
    (run ? '' : video('row') + video('squat')) +
    '</div>'
  )
}
const meals = [
    [
      'Berry walnut oats',
      '60 g oats, 250 g plain nonfat Greek yogurt, 1 cup berries and 28 g walnuts. Soak overnight with water.',
      635,
      38,
    ],
    [
      'Masala eggs & toast',
      'Scramble 3 eggs with 1 cup onions, tomatoes and spinach in 1 tsp oil. Add 2 slices whole-grain toast, 150 g plain nonfat Greek yogurt and an orange.',
      630,
      45,
    ],
    [
      'Banana oat pancakes',
      'Blend 60 g oats, 2 eggs, 1 banana and cinnamon. Cook in 1 tsp oil. Top with 200 g nonfat Greek yogurt.',
      640,
      41,
    ],
    [
      'Lemon chicken rice',
      '140 g chicken breast, 220 g brown rice, 2 cups broccoli and peppers, 1 tbsp olive oil. Season with lemon and pepper.',
      720,
      53,
    ],
    [
      'Chicken taco bowl',
      '120 g chicken breast, 150 g rice, ½ cup black beans, ½ avocado, 1 cup salsa and lettuce. Season with lime, cumin and 2 tsp olive oil.',
      740,
      52,
    ],
    [
      'Chicken & dal',
      '100 g chicken breast, ¾ cup cooked lentils, 180 g basmati rice, 1½ cups spinach and tomatoes, 2 tsp oil. Simmer with cumin and turmeric.',
      730,
      52,
    ],
    [
      'Vitamix banana shake',
      'Blend 1 cup 2% milk, 1 serving Ascent whey, 1 banana, 1 tbsp peanut butter and ice. Start low, then blend on high until smooth.',
      440,
      38,
    ],
    [
      'Mango cardamom shake',
      'Blend 1 cup 2% milk, 1 serving whey, 1 cup frozen mango, 25 g oats, cardamom and water as needed.',
      435,
      37,
    ],
    [
      'Berry almond shake',
      'Blend 1 cup 2% milk, 1 serving whey, 1 cup berries, 1 tbsp almond butter and ½ banana.',
      465,
      38,
    ],
    [
      'Salmon & roast potatoes',
      '150 g salmon, 300 g potatoes, 2 cups green beans and 1 tsp olive oil. Roast with garlic and dill.',
      720,
      44,
    ],
    [
      'Ginger chicken stir-fry',
      '100 g chicken breast, ½ cup shelled edamame, 220 g rice, 2 cups stir-fry vegetables and 2 tsp sesame oil. Finish with ginger and low-sodium soy sauce.',
      730,
      50,
    ],
    [
      'Chicken fajitas',
      '120 g chicken breast, 3 small corn tortillas, ½ cup beans, ½ avocado, 2 cups onions and peppers and 1 tsp oil.',
      735,
      53,
    ],
    [
      'Cod & tomato pasta',
      '150 g baked cod, 230 g whole-wheat pasta, ¾ cup marinara, 2 cups zucchini and 1 tbsp olive oil. Flake the fish over the pasta.',
      740,
      52,
    ],
    [
      'Cumin lamb bowl',
      '125 g trimmed roast leg of lamb, 150 g rice, ½ cup black beans, ½ avocado, 1 cup salsa and lettuce. Finish with cumin, lime and 1 tsp olive oil.',
      755,
      49,
    ],
  ],
  menus = [
    [0, 3, 6, 9],
    [1, 5, 7, 10],
    [2, 4, 8, 12],
    [0, 5, 6, 11],
    [1, 3, 7, 10],
    [2, 4, 6, 9],
    [0, 5, 8, 12],
  ]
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
const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
function guide() {
  return `<article><h2>Build strength, reduce waist size</h2><p>You can strengthen your core, but you can’t reliably choose where fat comes off. Look for a smaller waist alongside stable or rising strength. </p>
<h3>Demo meals</h3><p>Portions are examples for the grocery calculator. Nutrition needs vary.</p>
<p>Use your kitchen scale for the cooked portions in Meals and weigh oats dry. Weigh in 3–7 mornings per week after the bathroom and before breakfast. Once a week use your measuring tape just above the hip bones, tape level, after a relaxed exhale. Compare weekly averages over 2–3 weeks.</p>
<p class=tip>If waist is shrinking and lifts hold steady, stay the course even at the same weight. If both waist and weight are flat after 3 consistent weeks, remove 100–150 kcal a day, such as 100 g cooked rice. If losing over 1 lb/week after the first week or recovery suffers, add 150–250 kcal, mainly carbs. Reassess in two weeks.</p>
<h3>Fuel your runs</h3><p>Move the banana or toast to 30–60 minutes before running if hungry. Have the shake or your next meal afterward. For longer or tougher runs, add a banana and a slice of toast if needed. Drink to thirst, keep water nearby and account for sweat in hot weather. Build toward 30–35 g fiber with beans, oats, produce and whole grains.</p>
<h3>Weekly shopping · one person</h3><p>Use Grocery list on Today for current amounts. Weights there are approximate raw or dry amounts. Recipes use cooked portions except for dry oats and instant couscous. Swap a meal or shake on Today or Meals to update the list. Lamb is an optional swap.</p>
<p>Prep twice weekly. Cook grains, lentils and chicken. Portion vegetables and freeze smoothie fruit. Chill cooked food promptly in shallow containers and freeze extra portions. On busy days combine microwave rice, frozen vegetables and precooked chicken.</p>
</article><article><h2>Your training block</h2>${library()}
${trainingGuide()}
<h3>Ruck & box options</h3><p>Before rucking, do the run-day warm-up without the pack. After week 2, occasionally replace an easy run with a flat 15–20 min walk. Start unloaded or with 10–15 lb if adjustable. Add 5 minutes at a time up to 30 before gradually adding load. Use 30 lb only once lighter loads feel comfortable. Leave 45 lb out this block. Walk only.</p>
<p>Use the 24-inch box for incline push-ups. For jumping practice, start with 3 × 3 small floor jumps after warming up on a build day before deadlifts, resting 60–90 seconds. Land quietly and stick each landing. Progress on a lower stable platform before attempting 24 inches. Step down, never race jumps.</p>${video('box')}
<h3>Home gym & recovery</h3><p>Clear plates from the floor, secure collars and check headroom. Your current equipment covers the entire block.</p><p><b>Back</b> · Barbell and one-arm rows train your back and arms. Pull-ups are a separate skill that would require a secure overhead support.</p><p><b>Legs</b> · Goblet squats, lunges and split squats work without a rack. Add a pause or slow the descent when the kettlebell feels light.</p><p><b>Chest</b> · Progress from hands on a stable box to floor push-ups, then pause near the bottom. A single dumbbell floor press is another option. Avoid heavy solo barbell bench presses and back squats without safeties.</p>
<p>Sleep 7–9 hours. Take short walks after meals when convenient. If sleep or performance drops for several days, drop the circuit and hard running first. Stop for sharp pain. Seek urgent care for chest pain, fainting or severe unusual breathlessness.</p>
<h3>Reference shelf</h3><p><a href="https://sportsmedicine.mayoclinic.org/news/the-right-way-to-get-your-body-flexible/">Mayo Clinic warm-ups</a> · <a href="https://www.crossfit.com/crossfit-movements">CrossFit movements</a> · <a href="https://acsm.org/resistance-training-guidelines-update-2026/">ACSM strength guidance</a> · <a href="https://pubmed.ncbi.nlm.nih.gov/28642676/">ISSN protein guidance</a> · <a href="https://hummov.awf.wroc.pl/pdf-143162-103926">Spot reduction review</a> · <a href="https://www.cdc.gov/sleep/about/">CDC sleep</a></p></article>`
}
// Stable slot numbers preserve the existing weekly day-swap format.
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
function session(slot, week, day = r) {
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
function trainingGuide() {
  return `<h3>Three lifts, three runs, one rest day</h3>
<p>Keep the first lift consistent for four weeks. Use Change workout to try a different combination. Record loads and reps in Train. Start with 3–4 reps left in week 1 and aim for 2 good reps left on build weeks.</p>
<h3>Weeks 1–3 · Set a baseline</h3><p>Start at two sets, then use three on the main lifts. On the first strength day, choose a barbell WOD or switch to classic deadlifts and a circuit. EMOM starts a task every minute. AMRAP means as many controlled rounds as possible. Skip it when you need recovery. On easy runs, aim to speak comfortably. Keep one run for faster work. Use light weights for skill practice, with one dumbbell even if the demo uses two.</p>
<h3>Weeks 5–7 and 9–11 · Progress</h3><p>Some lifts rise to four sets. When every set reaches the top of its rep range with clean form, add the smallest available load next time and return to the low end. With fixed weights add a pause or slow the lowering phase. Change one thing at a time.</p>
<h3>Weeks 4, 8 and 12 · Recover</h3><p>Two sets, about 10–15% less load, no finishers or fast intervals. Compare the same easy route at a similar effort using Progress. Repeat the block if it still fits.</p>
<p>Move runs around the weather with Swap day. Separate heavy leg work and speed sessions with at least one easier day. After speed work, lighten the next lift or rest if legs feel tired. If time is tight, drop the optional work first. Keep one full rest day and avoid doubling up.</p>
<p><a href="https://www.baa.org/races/boston-5k/info-for-athletes/boston-5k-training/">B.A.A. running plans</a> · <a href="https://www.garmin.com/en-US/garmin-technology/running-science/physiological-measurements/lactate-threshold/">Garmin threshold guide</a></p>`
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
function circuitPicker() {
  panel(
    'Choose a finisher',
    '<p>Choose one for this lift. Keep the pace moderate. Stop before technique fades.</p>' +
      circuits
        .map(
          ([name, b], n) =>
            `<button class="wide dishChoice ${circuitIndex(r, w) === n ? 'current' : ''}" onclick="setCircuit(${n})">${name}<small>${b}</small></button>`,
        )
        .join(''),
  )
  $('modal').scrollTop = 0
}
function setCircuit(n) {
  if (started(r)) {
    toast('Session already started')
    return
  }
  r.circuit = n
  $('modal').close()
  render()
  $('optional').open = true
  $('optional').scrollIntoView({ block: 'center' })
}
function finisherClock(seconds) {
  if (deadline) {
    clockPanel()
    return
  }
  clockPanel()
  setTime(seconds)
}
function extraStep(t, b, content) {
  const mins = Number(t.match(/(\d+) min/)[1])
  return `<details id="optional" class=extra><summary>${t}</summary><p>${b}</p>${content}
 <div class=actions><button class=dark onclick="finisherClock(${mins * 60})">Timer · ${mins} min</button>${x === 0 && !started(r) ? '<button onclick="circuitPicker()">Change circuit</button>' : ''}</div></details>`
}
