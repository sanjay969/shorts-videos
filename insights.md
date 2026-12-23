# Insights - 2026-12-23 (Wed) run, ET Tue 22 Dec ~10:40 PM

Stats: API 03:39 UTC 23 Dec (fresh re-run, success, no errors). vidIQ not used. Analytics API lags ~2-3 days (daily rows end 20 Dec); 21-22 Dec Shorts have public views only. Style: one-frame only (Sanjay 20 Dec; style test closed).

## Channel
- **73 subs** (69 on 20 Dec; one dropped vs 74 on 22 Dec), 71,967 views, 80 videos.
- 7d window: 6,844 views, **7 subs = 1.0 per 1k** (was 0.65 on 20 Dec). US = 4,935 of 5,983 geo views = **82%** (28d 82%). Shorts feed = 6,480 of 6,883 views (94%). Viewers are 13-17 and 25-44 male-heavy.

## Shorts (views public now; avg % = API 28d, none yet for 21-22 Dec)
| ET date | Short | Age | Views | Avg % | Subs | Verdict |
|---|---|---|---|---|---|---|
| 15 Dec | 70,000 Fans Jump | 173 h | 1,065 | 89.5 | 2 | **WIN** |
| 14 Dec | Shooting Star Hits You | 197 h | 1,063 | 88.0 | 0 | **WIN** |
| 20 Dec | Shortest Day explainer | 50 h | 995 | 69.6 | 2 | ok+ (best subs of the week) |
| 19 Dec | Phone Runs on Silver | 77 h | 1,078 | 63.5 | 2 | ok+ |
| 16 Dec | Boston Tea | 149 h | 97 | 87.0 | 0 | **FLOP** (feed never pushed it) |
| 14 Dec | Mississippi Backward | 195 h | 991 | 41.9 | 0 | **FLOP** (retention) |
| 20 Dec | Flew Around Moon Christmas | 53 h | 747 | 45.2 | 0 | **FLOP** (retention, under 1,000) |
| 21 Dec | Black Ice on a Bridge | 29 h | 832 | n/a | n/a | early, on pace |
| 21 Dec | NORAD Santa misprint | 27 h | 977 | n/a | n/a | early, on pace (likes 20 = best) |
| 22 Dec | Frost on the Wing | 5 h | 605 | n/a | n/a | early, fast |
| 22 Dec | 6.8M Fans World Cup | 3 h | 180 | n/a | n/a | early, slow start |

## Style: Deep Dive 3D vs Tall Tale 3D - NOT DECIDABLE (test closed 20 Dec)
| Style | n | Views | Avg view % | Subs |
|---|---|---|---|---|
| Deep Dive 3D (12-13 Dec) | 2 | 1,042 / 1,127 | 75.5 / 64.8 (avg 70.2) | 1 / 0 |
| Tall Tale 3D (12-13 Dec) | 2 | 1,003 / 1,039 | 65.5 / 71.7 (avg 68.6) | 1 / 1 |
| one-frame (14-22 Dec) | 14 with views | 97-1,078, typical ~1,000 | 41.9-89.5, median ~64 | 8 total |

- n=2 per style, 2 pts retention apart = noise. Every Short, whatever the style, lands near ~1,000 views and stops: the feed test pool, not the style, is the ceiling. Stayed-to-watch only in Studio; not estimated.

## Problems
- ~1,000 view ceiling every Short; no Short has broken out since 5 Dec (Freeze 6 hours 1,299). Subs still ~1 per 1k.
- Moon Christmas Earthrise (what-if framing of a history event) flopped on retention; the Santa/NORAD, solstice and storm explainers held.
- All upload, stats and edit runs green; opening_check PASS on 20-22 Dec; no failed uploads. Only gap: 17 Dec no build (already logged).

## Build rules
1. Frame 1 = one huge physical thing; changes by 0.7 s and 1.5 s; first sentence max 10 words, no name/year/place.
2. Dated or storm-linked explainers that answer ONE question (shortest day, NORAD, frost) hold 60-70%+; history recaps disguised as what-ifs (Earthrise 45%, Mississippi 42%) do not.
3. Body/physics what-ifs a viewer can picture (fans jump, shooting star) are the 88-90% winners: pick one per day.
4. End on a one-line reason to follow (tomorrow's topic teaser) - the 2 subs-per-Short days all had it.

## Ranked Short ideas (none in topics-done.txt; facts to verify on page before build)
| # | Title | Hook |
|---|---|---|
| 1 | What Happens If Santa Really Visits Every House in One Night | "The sleigh would have to move thousands of miles per second." (physics what-if; post 23-24 Dec) |
| 2 | The Poem That Gave Santa His Sleigh | "Nobody signed the poem that named the reindeer." ('Twas the Night Before Christmas, Troy Sentinel, 23 Dec 1823; verify) |
| 3 | The Soldiers Who Stopped a War for One Night | "Both armies put down their guns." (Christmas truce 1914; post 24-25 Dec; keep stand-alone) |
| 4 | What Happens If You Swallow 2 Magnets | "Two tiny magnets found each other inside him." |
| 5 | How Heavy Is the Times Square Ball | "A ball bigger than a car drops 77 feet." (NYE 31 Dec; verify current ball weight/size) |
| 6 | Why Theater Exit Doors Open Outward | "The doors swung the wrong way." (Iroquois Theatre fire, Chicago, 30 Dec 1903; respectful, no gore; verify) |
| 7 | What Happens If You Fall 20,000 Feet | "He fell four miles and lived." (Alan Magee, 1943) |
| 8 | What Happens If You Lick a Frozen Pole | "His tongue stuck to the pole instantly." |
| 9 | What Happens If an Avalanche Buries You | "The snow set around him like concrete." |
| 10 | What Happens If You Eat Only Fruitcake for a Week | "A 100-year-old fruitcake was found... and still looked edible." (Antarctic fruitcake; verify) |

Searches this run (5 standard): Christmas storm, Times Square ball, Christmas truce, Iroquois fire, trending. Only listings read (no page reads, no subagents), so every fact above must be checked at build time.
