# Switchyard · Multi-robot traffic control

[Interactive study](https://rudra0812.github.io/switchyard/) · [Benchmark](https://movingai.com/benchmarks/mapf.html) · [Rudra Pratap Singh](https://www.linkedin.com/in/rudra0812singh/)

How much of a warehouse fleet can keep moving when several robots stall? Local holds cut added waiting by 85.8% in 400 simulated incidents. A second experiment exposed a clearance problem between grid positions.

[Measurements](measurements.csv) · [Experimental protocol](#experimental-protocol)

## Start with a stalled robot

Open the [replay](https://rudra0812.github.io/switchyard/), keep the same robot and stall duration, then switch the response. Watch which robots wait and compare **added robot-ticks** across policies. A ten-tick wait for three robots adds thirty robot-ticks.

| Question | Evidence | Limit |
| --- | --- | --- |
| How expensive was the route plan? | The 100-job row in [measurements.csv](measurements.csv) records 2,501 ticks against a 2,253-tick lower bound. | The ratio of 1.110 does not establish optimality. |
| What happens during disruptions? | Compare waiting time in the multi-stall study below. | The result applies to the simulated scenarios. |
| Will physical robots clear each other? | Inspect the continuous clearance experiment in sections 04–05. | A grid check alone cannot settle this. |

### Run the interactive study locally

```bash
git clone https://github.com/rudra0812/switchyard.git
cd switchyard
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [localhost](http://127.0.0.1:8000/). [index.html](index.html) presents the study, [demo.js](demo.js) drives the interaction and the CSV contains planning measurements. Replaying the page does not rerun the full benchmark.

## 01 / Planning a shared floor

The experiment used the first 1 through 100 jobs from Moving AI’s random-32-32-20-random-1 scenario. Each run starts from scratch. A robot can wait or move one cell along either axis. Two robots cannot occupy the same cell or swap an edge in one tick. Arriving robots keep their parking space.

The planner tries up to 12 priority orders. Space-time A* checks timed reservations and allows 48 extra ticks. The first repair pass shortens individual routes. The second proposes a shortcut and replans up to 12 blocking routes. It accepts only a lower sum of final arrival times. Each stage runs at most three passes.

![01 / Planning a shared floor](figure-1.svg)

Each point represents one fleet size. The prefixes overlap, so the 100 observations are correlated.

## 02 / How close was the plan?

Let C be the sum of arrival times and L the sum of shortest paths with every robot alone. L ≤ optimal cost ≤ C. At 100 robots, C = 2,501 and L = 2,253. The 1.110 ratio bounds the gap to optimality. The exact optimum remains unknown.

A separate checker validated all 5,050 routes after serialization. The largest C/L was 1.1163. Replanning blockers improved 69 prefixes and tied on 31. This heuristic can still fail on other layouts.

## 03 / Following a delay through the fleet

The simulation replayed the same incidents under three responses. Local holds preserve the planned order of visits to shared cells. A fleet stop pauses every active robot. Uncoordinated execution lets other robots proceed on their original clocks. Each group contains 100 incidents with two to five stalls.

Across the four groups, local holds added 35,935 robot-ticks versus 252,913 for fleet stops. The reduction uses pooled totals. Both coordinated policies recorded zero grid conflicts. Uncoordinated execution produced conflicts in 373 of 400 incidents.

![03 / Following a delay through the fleet](figure-3.svg)

Green shows local holds. Orange shows fleet stops. One tick of waiting by ten robots costs ten robot-ticks.


| Fleet | Stall pattern | Local delay | Fleet delay | Conflicts without coordination |
|---:|---|---:|---:|---:|
| 50 | Simultaneous | 5,684 | 28,053 | 96/100 |
| 50 | Staggered | 5,508 | 54,017 | 85/100 |
| 100 | Simultaneous | 12,527 | 57,048 | 94/100 |
| 100 | Staggered | 12,216 | 113,795 | 98/100 |

Delay is measured in robot-ticks. Pooling the raw totals weights each group by its fleet-wide delay.

$$
\eta = 1-\frac{\sum_j D_{\mathrm{local},j}}{\sum_j D_{\mathrm{fleet},j}} = 1-\frac{35935}{252913}\approx 0.858
$$

## 04 / Why a valid route can still collide

Two 80 cm discs turning through adjacent grid edges can pass closer than their combined radii. On a one-metre grid, the midpoint separation for a perpendicular follow-through can fall to √0.5 metres, or 70.7 cm. A checker that samples only the ends misses the overlap.

The continuous model reserves two seconds to turn and two seconds to accelerate and brake. On the 100-robot schedule, wave scheduling eliminated 147 overlapping pairs at a cost of 248 extra simulated seconds. The test assumes synchronized clocks and ideal motion. Hardware trials would need braking, localization and communication uncertainty.

![04 / Why a valid route can still collide](figure-4.svg)

Separate clearance experiment. These seconds cannot be compared directly with total robot-ticks.

## 05 / Continuous collision test

For each overlapping motion interval, write the relative centre position as r(u) = r₀ + u v for shared progress u ∈ [0, 1]. The closest approach occurs at u* = clamp(−r₀·v / ‖v‖², 0, 1). If relative displacement v is zero, separation stays constant. Compare the minimum distance with the sum of radii. This reduction relies on both robots sharing the same progress law.

![Continuous collision test](figure-model.svg)

Mid-move example at half progress. Each centre moves one metre over the full step. The circles overlap even though the endpoints are clear.

## 06 / Where route repair pays off

> **ΔC = Σᵢ (Tᵢ before − Tᵢ after)**

For each fleet size, the checker scored the same jobs before and after the final repair. Summed arrival cost fell from 127,254 to 121,447 ticks, a pooled reduction of 4.56%. The largest saving in one run was 200 ticks.

![Where route repair pays off](figure-6.svg)

A zero means the repair retained the existing schedule. Each point represents a fresh solve.

## 07 / Planning latency

> **t = t(final repair complete) − t(planner entry)**

The median run took 370 ms and the slowest took 916 ms on the recorded arm64 Mac with Python 3.9.6. The timer excludes loading the map, checking the routes and drawing the replay.

![Planning latency](figure-7.svg)

One timing per fleet size. Variation reflects both job selection and machine conditions. These measurements cannot establish a real-time deadline.

## 08 / How long does the overlap last?

> **d(u)² = (1 − u)² + u²**

For the illustrated perpendicular move, the unsafe interval begins when d ≤ 0.8 m. Solving the quadratic gives progress from 23.54% to 76.46%. With one second of acceleration followed by one second of braking, contact or overlap lasts about 0.63 seconds.

![How long does the overlap last?](figure-8.svg)

Analytical example. The orange line marks the combined radii. Progress is nonlinear in time.

## Experimental protocol

The stall experiment used seed 2036. Each incident delayed two to five distinct robots by one, three or eight ticks each. The grid checker tested simultaneous occupancy and opposite edge swaps. The separate clearance model treats exact contact as unsafe.

[Download selected measurements (CSV)](measurements.csv)

## Evaluation scope

Independent local evaluation. No leaderboard submission. The interactive example uses recorded aggregates or a scoring formula. Research code and experimental inputs remain private.
