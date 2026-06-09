# k6 Scenarios — 6 Executors (randomuser.me)

Six standalone k6 scripts, one per executor, all hitting `https://randomuser.me/api/`
and **correlating** five fields from each response: `name.first`, `name.last`,
`email`, `login.username`, `picture.medium`.

| # | File | Executor |
|---|------|----------|
| 1 | `1-shared-iterations.js`      | shared-iterations |
| 2 | `2-per-vu-iterations.js`      | per-vu-iterations |
| 3 | `3-constant-vus.js`           | constant-vus |
| 4 | `4-ramping-vus.js`            | ramping-vus |
| 5 | `5-constant-arrival-rate.js`  | constant-arrival-rate |
| 6 | `6-ramping-arrival-rate.js`   | ramping-arrival-rate |

## Run one script

```bash
k6 run 1-shared-iterations.js
```

## Generate the graphs (your 6 graphs deliverable)

k6 has a built-in web dashboard that renders real graphs of the load profile.
Export each run to a self-contained HTML file you can screenshot or share:

```bash
# PowerShell (Windows)
$env:K6_WEB_DASHBOARD = "true"
$env:K6_WEB_DASHBOARD_EXPORT = "report-1-shared-iterations.html"
k6 run 1-shared-iterations.js
```

```bash
# macOS / Linux
K6_WEB_DASHBOARD=true K6_WEB_DASHBOARD_EXPORT=report-1-shared-iterations.html k6 run 1-shared-iterations.js
```

Repeat for each file (change the export filename). Open each HTML report in a
browser — the VUs / request-rate-over-time chart is your graph for that scenario.

**Gotcha:** the report only includes graphs if the test runs longer than ~30s
(3× the 10s aggregation window). All six scripts are tuned to run ~45–75s so the
graphs render. If you shorten them and the graph is blank, that's why.

## Be polite to the API

`randomuser.me` is a free public API. The scripts keep the load gentle (≈5–10
req/s). Don't crank the rates way up just to make a dramatic graph — you'll get
rate-limited and your checks will start failing for the wrong reason.

---

## Reference table — for your Notion writeup

Use this as raw material and **write it in your own words**. Columns map exactly
to what พี่ asked for: what it is, when to use it, key parameters, graph shape.

### Two families first (worth saying in your intro)
- **VU-based (closed model):** you control the number of virtual users. If the
  system slows down, throughput drops. → shared-iterations, per-vu-iterations,
  constant-vus, ramping-vus.
- **Arrival-rate (open model):** you control the request RATE (req/s); k6 adds
  VUs automatically to hit it. Better models real incoming traffic.
  → constant-arrival-rate, ramping-arrival-rate.

| Executor | What it is | Best for | Key parameters | Graph shape |
|---|---|---|---|---|
| **shared-iterations** | A fixed TOTAL number of iterations shared across all VUs | Churning through a fixed batch of work as fast as possible; order doesn't matter | `vus`, `iterations` (total), `maxDuration` | Flat VU line; ends when the shared pool empties |
| **per-vu-iterations** | Each VU runs a fixed number of iterations independently | Each user must do the same fixed amount of work (e.g. per-user data migration) | `vus`, `iterations` (per VU), `maxDuration` | Flat VU line; ends when the slowest VU finishes its quota |
| **constant-vus** | A fixed number of VUs loop for a fixed time | Holding steady concurrency for a set duration; simple baseline load | `vus`, `duration` | Flat horizontal line at `vus` |
| **ramping-vus** | VU count changes over time via stages | Realistic up/peak/down traffic; general load & stress tests | `startVUs`, `stages[{duration,target}]`, `gracefulRampDown` | Trapezoid / mountain (ramp up, hold, ramp down) — y = VUs |
| **constant-arrival-rate** | A fixed request RATE; k6 manages VUs to hit it | API throughput testing — "sustain X req/s" | `rate`, `timeUnit`, `duration`, `preAllocatedVUs`, `maxVUs` | Flat line at the target RATE; VU count may wiggle |
| **ramping-arrival-rate** | The request RATE changes over time via stages | The most realistic API load test — traffic builds to a peak rate and eases | `startRate`, `timeUnit`, `stages[{duration,target}]`, `preAllocatedVUs`, `maxVUs` | Trapezoid / mountain — y = requests/sec |

### What "correlation" means (also worth a line in Notion)
Correlation = pulling values out of a response and using/checking them, instead
of just looking at the status code. Here each script extracts the 5 user fields
from the JSON (`results[0].name.first`, etc.) and the `check()` block verifies
each one is present. In a real test you'd often feed a value from one response
into the next request (e.g. grab an ID, then request that ID) — same idea.

### One sentence per executor you could expand in Notion
- shared-iterations: "Split N total requests across a few workers."
- per-vu-iterations: "Give every worker its own fixed N."
- constant-vus: "Hold a steady crowd for a set time."
- ramping-vus: "Grow the crowd, hold, shrink it."
- constant-arrival-rate: "Hold a steady requests-per-second."
- ramping-arrival-rate: "Grow the requests-per-second, hold, ease off."
