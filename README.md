# Tempo · Adaptive training planner

Tempo answers a daily training question. If an athlete scheduled intervals but slept poorly, what should happen to the workout already on the watch calendar?

Try the same training day with three sets of simulated sleep, heart rate variability (HRV) and wake Body Battery readings. The workout changes, and **Why this plan?** explains the decision.

| Rested | Fatigued | Depleted |
| --- | --- | --- |
| ![400 m repeats](docs/rested.png) | ![Easy jog or walk](docs/fatigued.png) | ![Recovery day](docs/depleted.png) |

## Try it locally

1. Download or clone this repository. Open [demo/index.html](demo/index.html) in a browser. No account or build step is required.
2. Select **Rested**, then **Preview FIT** to inspect the steps or download an example running workout.
3. Select **Fatigued** and then **Depleted**. The speed targets disappear first, followed by the run itself.
4. Try **Today** for the checklist, **Meals** for recipe swaps and grocery totals, or **Progress** for simulated activity history. Switching scenarios or reloading resets the demo.

## Architecture

The personal implementation uses Garmin Connect, Cloudflare Workers, D1 and Intervals.icu. This portfolio edition uses synthetic data and isolated tests. The browser runs independently of the Worker. The adapter hosts use the reserved `.invalid` suffix, so the examples cannot interact with real accounts.

```mermaid
flowchart LR
  A[Activity and recovery summaries] --> B[28-day baseline]
  B --> C[Coaching decision]
  D[Session ratings] --> C
  C --> E{Calendar action}
  E --> F[Send or replace FIT workout]
  E --> G[Remove matching planned run]
  E --> H[Wait or preserve session]
```

- [Mobile planner](demo/app.js) combines a 12-week training cycle with a daily check-in, strength logs, effort feedback and a structured FIT export.
- [Decision engine](worker/coach.mjs) compares up to seven similar sessions using a weighted nearest-neighbor estimate. At least three comparable sessions and sufficient combined weight are required. Explicit effort ratings carry more weight than next-day HRV changes. Rest requests and started sessions take priority.
- [Scheduled Worker](worker/index.mjs) checks the athlete’s local morning window. A short database lease serializes updates. A stored copy of the last action suppresses duplicate submissions.
- [Adapters](worker/adapters.mjs) normalize recovery data, encode FIT steps and reconcile one calendar entry per date. Removal targets only a matching Tempo run. Previous dates and completed activity history are outside the cleanup scope.

## Verify the behavior

Use Node.js 24 or later. The tests use the built-in test runner, in-memory SQLite and simulated HTTP responses. No package installation, API keys or live account access are required.

```sh
npm test
```

The [decision tests](test/decisions.test.mjs) cover missing data, feedback, lower effort, rest and started sessions. The [scheduler integration test](test/scheduler.test.mjs) exercises authorization, repeated checks, workout replacement, removal, unrelated calendar entries and disconnect.

## Limits and credits

Wearable readings can be incomplete. These training decisions illustrate a software design and have no clinical validation. Calendar acceptance alone cannot establish watch delivery. The examples do not provide live device access or a hosted service.

The personal integration follows the [Garmin Personal API guidance](https://developer.garmin.com/gc-developer-program/personal/personal-faq/) and the [Intervals.icu calendar API](https://forum.intervals.icu/t/uploading-planned-workouts-to-intervals-icu/63624). Exercise references link to their original providers. [Lucide icon license](demo/lucide-license.txt).
