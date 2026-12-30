# Insights - 2026-12-30 (Wed) run, ET Tue 29 Dec ~10:40 PM

Stats: API run 03:40 UTC 30 Dec (fresh, no errors). vidIQ not used. Analytics API lags ~3 days (daily rows end 27 Dec; 28-29 Dec Shorts have public views only). Style: Blender (Sanjay 27 Dec); length: one Short 40-58 s, the other 22-32 s, swapped daily (Sanjay 27 Dec).

## Channel
- **77 subs** (74 on 27 Dec), 83,612 views, 94 videos (one is a duplicate, see Problems).
- 7d by-video (to ~27 Dec): 7,584 views, 3 subs; daily rows 21-27 Dec: 4 gained / 3 lost. Subs ~0.5-1 per 1k views.
- US share: 77% of 7d geo views, 85% of 28d. Shorts feed = 96% of 7d views.

## Shorts
| ET date | Short | Age | Views | Avg % / sec | Subs | Verdict |
|---|---|---|---|---|---|---|
| 27 Dec | Stay Awake 24 Hours (25 s, Blender) | 53 h | 990 | 97.0 / 24 s (partial) | 0 | **WIN** |
| 28 Dec | Boiling Water to Snow (31 s) | 27 h | 1,047 | n/a (lag) | n/a | ok+ |
| 28 Dec | Salt on Ice in Deep Cold (42 s) | 29 h | 970 | n/a (lag) | n/a | ok |
| 26 Dec | Times Square Ball 17x | 75 h | 996 | 63.3 / 15 s | 0 | ok+ |
| 26 Dec | Sparkler 2,000F | 77 h | 977 | 62.0 / 14 s | 0 | ok |
| 29 Dec | Freezing Rain on Power Line (41 s) | 5 h | 43 | n/a | n/a | too early |
| 24 Dec | Christmas Eve Violin | 123 h | 547 | 48.2 / 13 s | 0 | **FLOP** |
| 25 Dec | 2026 IPOs in $100 Bills | 99 h | 118 | 37.4 / 10 s | 0 | **FLOP** (stall) |
| 27 Dec | Edison 53 Lamps (28 s) | 51 h | 23 | n/a (12 views) | 0 | **FLOP** (stall) |

## Style comparison
- Deep Dive 3D vs Tall Tale 3D: closed 20 Dec, no new data (n=2 each, ~1,000-1,130 views, 65-75% avg: not decidable).
- one-frame (14-26 Dec, n=24): median ~990 views, avg % median ~61. Blender (27-29 Dec, n=5): 990 / 23 / 970 / 1,047 / 43 (5 h old). Too small to call; the Edison stall is a topic problem (slot 2 history), not a render problem.

## Longer vs short (equal age ~28 h)
| Length | Short | Views | Avg sec | Avg % |
|---|---|---|---|---|
| 42 s | Salt on Ice (29 h) | 970 | n/a | n/a |
| 31 s | Boiling Water (27 h) | 1,047 | n/a | n/a |
- n = 1 vs 1, no watch-time yet (API lag ~3 days). **Too small to decide.** 29 Dec long one (41 s, 5 h, 43 views) too young. Re-check 3 Jan with avg seconds for 28-31 Dec. The 58 s cap is unchanged; Sanjay decides.

## Build rules
1. Slot 2 = one picture a viewer can compare (size, speed, weight, temperature), never a date-and-business or old-event recap. Three stalls (IPO 118, Edison 23, Boston Tea 100) were all slot-2 history/business.
2. Body / physics what-ifs with a dated hook (Stay Awake 97%, Shooting Star 88%, 70,000 Fans 89%) are the winners: keep them in the long slot too.
3. Open on one huge thing in action; picture changes by 0.7 s and 1.5 s; opening_check PASS, motion_check no dead stretch over 1 s. Long Short: mini-hook every 10-12 s, twist at 60-80%.
4. Open two source pages before building; if only one opens, swap the topic early instead of skipping the slot (29 Dec slot 1 was lost).
5. Log any skipped slot in fixes-log.md the same day.

## Problems
- **Duplicate upload**: "Why Boiling Water Turns to Snow in Mid-Air" is on the channel twice (cndGQZxqqu0 with 1,047 views and ODC43dsiAt8 with 7 views, uploaded 3 min later, 29 Dec 00:36 UTC). Cause: schedule and dispatch upload runs queued together; the second checked out the dispatch-time commit, so it missed the first run's uploaded.json, and the RSS feed had not updated. Workflow now checks out ref main. Sanjay must remove ODC43dsiAt8 in Studio (I do not delete videos).
- 29 Dec slot 1 not built (single-source facts, logged). One Short that day.
- ~1,000-view ceiling continues, no breakout since 5 Dec.
- All upload/stats/edit runs green since 27 Dec (one cancelled edit run 28 Dec, harmless). No pending edits, no real comments to answer.

## 10 ranked Short ideas (search listings only: page-check facts at build)
1. **Earth Is Closest to the Sun in Winter** (3 Jan 2027 perihelion). Hook: "The Sun is biggest in the coldest week." Distance ~91M vs ~94.5M mi in July, tilt makes seasons, long-slot fit.
2. **What Happens When Confetti Hits Times Square** (31 Dec). Hook: "Thousands of pounds of paper fall in one minute." Weight picture; check figure.
3. **What Happens to Your Body After Midnight Champagne** (NYE). Hook: "One glass and your liver starts a timer." CDC/NIAAA facts.
4. **What Happens If You Lick a Frozen Pole.** Hook: "Her tongue stuck in half a second." Saliva freezes, warm water fix, cold-snap tie.
5. **Quadrantid Meteors Peak 3-4 Jan.** Hook: "Up to ~80 shooting stars an hour, for only a few hours." Short peak, asteroid source.
6. **What Happens If Your Phone Dies in -20F.** Hook: "Your battery says 40% then goes black." Lithium cold physics.
7. **Rose Parade Floats Are Made Only of Flowers (1 Jan).** Hook: "This 55-foot float is glued flower by flower." Count of flowers; verify; a picture, not a history recap.
8. **Why Fireworks Have Colors** (NYE). Hook: "Each color is a different metal burning." Metal salts, one picture per color.
9. **What Happens If You Stay Outside at -40F.** Hook: "Skin freezes in minutes." Frostbite times, wind chill chart.
10. **What Happens If Hot Coffee Meets -20F Air** (cold-snap follow-up to boiling water, different substance).

Sources: farmersalmanac.com/quadrantid-meteor-shower, karmactive.com perihelion 3 Jan 2027, earthsky.org perihelion article (listings only).
