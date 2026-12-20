# Insights - 2026-12-20 (Sun) run, ET Sat 19 Dec ~10:40 PM

**Sanjay's call (20 Dec): one-frame explainer only, style test closed; views not coming, so every Short is tied to a news/dated event in the next 7 days.** Plan for 20 Dec: solstice explainer + Apollo 8 Earthrise. Ideas 2, 3, 7 below are the dated ones (21-25 Dec). Last news search returned no usable headlines, so no breaking-news claim is made.

Stats: API 03:39 UTC 20 Dec (fresh re-run, success, no errors). vidIQ not used. Analytics API lags ~3 days (daily rows end 17 Dec).

## Channel
- **69 subs** (+1 since 16 Dec), 66,088 views, 74 videos.
- 7d (to ~17 Dec): 7,650 views, **5 subs = 0.65 per 1k** (was 1.1-1.6 per 1k in Nov). US = 6,526 of 7,650 = **85%**. 96% of views come from the Shorts feed.

## Shorts (views = public now; avg view % from API, 18-19 Dec not in it yet)
| ET date | Short | Style | Age | Views | Avg % | Subs | Verdict |
|---|---|---|---|---|---|---|---|
| 15 Dec | 70,000 Fans Jump | one-frame | 101 h | 1,047 | 90.7 | 2 | **WIN** (retention + subs) |
| 14 Dec | Shooting Star Hits You | one-frame | 125 h | 1,062 | 87.9 | 0 | **WIN** (retention) |
| 12 Dec | Lose 40% of Blood | Deep Dive | 173 h | 1,040 | 75.5 | 1 | ok+ |
| 15 Dec | Artemis II 5,000F | one-frame | 99 h | 1,052 | 72.3 | 0 | ok |
| 13 Dec | Christmas Tree Fire | Tall Tale | 147 h | 1,037 | 71.8 | 1 | ok |
| 13 Dec | Breathe Moon Dust | Deep Dive | 149 h | 1,124 | 64.7 | 0 | ok |
| 16 Dec | Snow Buries Your Car | one-frame | 77 h | 994 | 64.1 | 1 | ok |
| 12 Dec | First Airplane Flipped | Tall Tale | 171 h | 998 | 65.6 | 1 | ok |
| 14 Dec | Mississippi Ran Backward | one-frame | 123 h | 990 | 41.8 | 0 | **FLOP** (retention) |
| 16 Dec | Boston Tea | one-frame | 75 h | **97** | 87.0 | 0 | **FLOP** (not pushed by feed) |
| 18 Dec | Polar night 65 days | one-frame | 29 h | 867 | n/a | n/a | early, on pace |
| 18 Dec | Nutcracker flop | one-frame | 27 h | 808 | n/a | n/a | early, on pace |
| 19 Dec | Pipes Freeze | one-frame | 5 h | 436 | n/a | n/a | early, good |
| 19 Dec | Phone Runs on Silver | one-frame | 3 h | 383 | n/a | n/a | early, good |

## Style test (Deep Dive 3D vs Tall Tale 3D) - NOT DECIDABLE
| Style | n | Views at ~150-170 h | Avg view % |
|---|---|---|---|
| Deep Dive 3D | 2 | 1,040 / 1,124 | 75.5 / 64.7 (avg 70.1) |
| Tall Tale 3D | 2 | 998 / 1,037 | 65.6 / 71.8 (avg 68.7) |
| one-frame (not in the test) | 8 with data | 97-1,062 (typical ~1,000) | 41.8-90.7, median ~72 |

- Only 12-13 Dec ran the test (n=2 each); 14-19 Dec all used one-frame, so the 7-day test did not finish. Deep Dive vs Tall Tale differ by 2 pts of retention and 4% of views: noise. Slot and topic are mixed.
- Style is not what moves views: nearly every Short lands at ~1,000 views whatever the style. What moves retention is the hook and the answer: top two (90.7, 87.9) had a physical, huge first frame and a clear payoff; worst (41.8) was a history fact recital.
- Stayed-to-watch is only in YouTube Studio; not estimated.

## Problems
- ~1,000 view ceiling per Short; Boston Tea stuck at 97 even with 87% retention (feed did not test it). Sub rate has halved.
- 17 Dec had no build (auto mode blocked setup, logged). Nothing since: all upload/stats/edit runs green, no failed uploads, opening checks PASS.

## Build rules
1. Frame 1 = one huge physical thing, changes by 0.7 s and 1.5 s; first sentence max 10 words, no name/year/place.
2. Every question must get an answer in the last line; a payoff beats a fact recital (41.8% vs 90.7%).
3. Body, weather and home what-ifs a viewer can picture (fans jump, shooting star) beat history recaps; keep history as "what happens if" with a "you" with stakes.
4. For subs: end on a one-line reason to follow (next what-if teaser), since 0.65 subs per 1k is half of Nov.
5. Pick one style and say it in meta.json "style"; if the Deep Dive vs Tall Tale test is wanted, run it for real for 7 builds (Sanjay to say).

## Ranked Short ideas (not in topics-done.txt)
| # | Title | Hook |
|---|---|---|
| 1 | What Happens If You Swallow 2 Magnets | "Two tiny magnets found each other inside him." |
| 2 | What Happens If You Fly Around the Moon on Christmas Eve | "Three men watched Earth rise over the Moon." (Apollo 8 launched 21 Dec, Earthrise 24 Dec 1968) |
| 3 | The Santa Tracker Started With One Wrong Number | "A kid called the military by mistake." (NORAD 1955; post 23-24 Dec) |
| 4 | What Happens If You Fall 20,000 Feet | "He fell four miles and lived." (Alan Magee, 1943) |
| 5 | What Happens If You Lick a Frozen Pole | "His tongue stuck to the pole instantly." |
| 6 | What Happens If an Avalanche Buries You | "The snow set around him like concrete." |
| 7 | The Soldiers Who Stopped a War for One Night | "Both armies put down their guns." (Christmas truce 1914; 24-25 Dec) |
| 8 | He Flew a Lawn Chair to 16,000 Feet | "A pilot saw a man in a lawn chair." |
| 9 | What Happens If You Hold Your Breath 17 Minutes | "One breath lasted seventeen minutes." |
| 10 | The Sound That First Crossed the Air Was a Violin | "A violin played through thin air in 1906." (first radio broadcast, 24 Dec 1906; check sources) |

Facts for all ideas: verify in build (this run only saw search listings, no pages opened). Winter-storm items: the weather search returned older-year results, so no storm claim is made.
