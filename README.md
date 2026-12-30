# Switchyard · Multi-robot traffic control

[Interactive study](https://rudra0812.github.io/switchyard/) · [Benchmark](https://movingai.com/benchmarks/mapf.html) · [Rudra Pratap Singh](https://www.linkedin.com/in/rudra0812singh/)

How much of a warehouse fleet can keep moving when several robots stall? Local holds cut added waiting by 85.8% in 400 simulated incidents. A second experiment exposed a clearance problem between grid positions.

## 01 / Planning a shared floor

I used the first 1 through 100 jobs from Moving AI’s random-32-32-20-random-1 scenario. Each run starts from scratch. A robot can wait or move one cell along either axis. Two robots cannot occupy the same cell or swap an edge in one tick. Arriving robots keep their parking space.

The planner tries up to 12 priority orders. Space-time A* checks timed reservations and allows 48 extra ticks. The first repair pass shortens individual routes. The second proposes a shortcut and replans up to 12 blocking routes. It accepts only a lower sum of final arrival times. Both stages stop after at most three passes.

![01 / Planning a shared floor](figure-1.svg)

Each point represents one fleet size. The prefixes overlap, so the 100 observations are correlated.

## 02 / How close was the plan?

Let C be the sum of arrival times and L the sum of shortest paths with every robot alone. L ≤ optimal cost ≤ C. At 100 robots, C = 2,501 and L = 2,253. The 1.110 ratio bounds the gap to optimality. The exact optimum remains unknown.

A separate checker validated all 5,050 routes after serialization. The largest C/L was 1.1163. Replanning blockers improved 69 prefixes and tied on 31. This heuristic can still fail on other layouts.

## 03 / Following a delay through the fleet

I compared the same incidents under three responses. Local holds preserve the planned order of visits to shared cells. A fleet stop pauses every active robot. Uncoordinated execution lets other robots proceed on their original clocks. Each group contains 100 incidents with two to five stalls.

Across the four groups, local holds added 35,935 robot-ticks versus 252,913 for fleet stops. The reduction uses pooled totals. Both coordinated policies recorded zero grid conflicts. Uncoordinated execution produced conflicts in 373 of 400 incidents.

![03 / Following a delay through the fleet](figure-3.svg)

Green shows local holds. Orange shows fleet stops. One tick of waiting by ten robots costs ten robot-ticks.

## 04 / Why a valid route can still collide

Two 80 cm discs turning through adjacent grid edges can pass closer than their combined radii. On a one-metre grid, the midpoint separation for a perpendicular follow-through can fall to √0.5 metres, or 70.7 cm. A checker that samples only the ends misses the overlap.

The continuous model reserves two seconds to turn and two seconds to accelerate and brake. On the 100-robot schedule, wave scheduling eliminated 147 overlapping pairs at a cost of 248 extra simulated seconds. The test assumes synchronized clocks and ideal motion. Hardware trials would need braking, localization and communication uncertainty.

![04 / Why a valid route can still collide](figure-4.svg)

Separate clearance experiment. These seconds cannot be compared directly with total robot-ticks.

## 05 / Continuous collision test

For each overlapping motion interval, write the relative centre position as r(u) = r₀ + u v for shared progress u ∈ [0, 1]. The closest approach occurs at u* = clamp(−r₀·v / ‖v‖², 0, 1). If relative displacement v is zero, separation stays constant. Compare the minimum distance with the sum of radii. This reduction relies on both robots sharing the same progress law.

![Continuous collision test](figure-model.svg)

Mid-turn example at half progress. Each centre moves one metre over the full step. The circles overlap even though the endpoints are clear.

## Research status

Independent local study with AI-assisted implementation and analysis. No leaderboard submission. The interactive example uses recorded aggregates or a scoring formula. Research code and experimental inputs remain private.
