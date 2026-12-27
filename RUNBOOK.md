# Daily Shorts Automation (channel: surya)

## CURRENT PLAN (owner, 12 Dec 2026) - overrides anything older below
- 2 Shorts per day, 6:00 PM and 7:30 PM ET. No trailer Shorts. Long videos are paused.
- Slot 1 is always a "What Happens If You..." Short. Slot 2 alternates: what-if one day, strange true US story the next.
- First 2 s: movement plus the most shocking visual and result. Date and place come after.
- Short descriptions: no posting-time line, no "Full-length mystery" link.
- Goal to check around 26 Dec: "stayed to watch" above 60% (was 52.4% on 13 Nov - 10 Dec).

### 7-DAY STYLE TEST (owner, 12 Dec 2026; builds of 12-18 Dec US dates)
- Slot 1 (what-if): faceless-shorts **Deep Dive 3D** (`deep-dive`), 22-30 s, 30 fps, voice af_heart. Slot 2: Tall Tale 3D as before. meta.json entry carries "style": "deep-dive" or "tall-tale".
- Opening gate: `python3 kit/opening_check.py <final.mp4>` must print PASS for every Short before it is pushed. Do not edit the script or lower its minimum.
- Where a verified one exists, pick a topic tied to a US date or event within the next 7 days.
- Review about 20 Dec: compare stayed-to-watch and views of the two styles.

### BLENDER IS THE STYLE (OWNER ORDER, 27 Dec 2026) - replaces every older render engine and style rule in this file
- The owner approved the two Blender samples (glass ball setting wood on fire, gold ring in a pool): all coming videos look like that. Real Blender (bpy, Cycles), realistic materials and light, never a cartoon or game look.
- Use the 12 points and the 7 look modes: noise, PBR, soft shadows and global illumination in every scene; refraction, caustics and Fresnel wherever the scene has glass, water, polish or sunlight. Prefer topics and sets that show them.
- How: kit/blender/README.md. Older sections about Three.js, Deep Dive, Tall Tale or cuts apply only to facts, hooks, sound and captions, not to the look.
- Fallback only when Blender cannot be finished in time: kit/one-frame. Say so in the summary and in meta.json "style".

### LENGTH AND NEVER BORING (OWNER ORDER, 27 Dec 2026) - replaces every older Shorts length rule in this file
- Shorts may run up to 1 minute: hard cap 58 s including the sign-off. The story decides the length. Never stretch, repeat or slow down to fill time; if a beat adds nothing new, cut it.
- One Short per day is LONGER (40-58 s), the other SHORT (22-32 s). Swap which slot is the longer one every day, so length can be compared fairly. meta.json carries "length_s".
- Eye-catching: frame 1 is one huge striking thing in action, strong contrast between it and the background, one accent colour.
- Something new every 3-4 s: a new object, scale jump, reveal, number, close-up or change of light. Never the same framing for over 4 s.
- A longer Short needs a mini-hook about every 10-12 s (an open question or "but here is the strange part") and a twist or biggest visual between 60% and 80%. Hold the main answer until the last quarter.
- Test before rendering: read the script beat by beat. If a viewer could guess the next beat or skip one, rewrite it.
- `python3 kit/tall-tale/tools/motion_check.py <final.mp4>` must report no dead stretch over 1 s.

### 12-POINT QUALITY REVIEW (owner, 27 Dec 2026)
Every Short goes through `kit/quality_review.py` after the opening gate. Switches, commands and what each point does: end of `kit/one-frame/README.md`. The owner turns a point on or off in `kit/one-frame/engine/quality.json`; the build job never changes that file.

### FIRST 3 SECONDS (12 Dec 2026, from Studio "stayed to watch", 13 Nov - 10 Dec)
Best: Freeze 6 hours 65%, stairs to nowhere 64%, never cut nails 63%, 115 colonists 62%. Worst: headless chicken 38%, turkey pardon 40%, rod through head 40%, Brian Shaffer 42%. About 1,000 views each, so treat these as working rules to test, not proof.
1. First sentence: max 10 words, one physical thing the viewer can picture ("Her skin was so hard, the needle wouldn't go in."). No name, year, place or vague "Would you..." question.
2. Frame 1: the strange thing itself, large (at least half the frame height), readable with sound off. No small or standing-still character, no crowd.
3. The picture changes clearly by 0.7 s (the thing happens or a close-up) and again by 1.5 s. A slow zoom on the same pose does not count.
4. No near-empty card (a date or calendar on a plain background) in the first 3 s.
5. Cover text: max 3 words, and it says what happened, not "STILL ALIVE?".
6. Gate before final render: put frames at 0.0, 0.7, 1.5 and 3.0 s side by side. If two neighbours look alike or the story is unclear with no sound, redo the opening.


Target audience: **United States** (owner's decision, 22 Nov 2026).

**MAIN GOAL (owner, 23 Nov 2026): win the US audience.** Every choice must serve American viewers:
- Pick stories Americans are talking about right now: US news, US companies, CEOs, markets, sports and pop culture, and US history. A global story is fine only if it is big in the US too.
- Use American English voice, words, units ($, miles, °F) and references.
- **NO BACKLOG (owner, 28 Nov 2026): upload ONLY the Shorts built for that US Eastern date, in the 6:00 / 7:30 / 9:00 PM ET slots. Never upload older queue days, never force-upload, never add extra/backlog slots. Old un-uploaded Shorts are dropped. Keep BACKLOG = [] and BACKLOG_DAYS = 0 in scripts/yt_upload.py.**
- **ONE VOICE EVERYWHERE (owner, 28 Nov 2026): Kokoro `af_heart` (female) for ALL Shorts, trailer Shorts AND long videos. Never am_michael or any other voice. Keep the same speed feel (about 1.05-1.1) so the channel sounds like one narrator.**
- Upload in US evening prime time (6:00 / 7:30 / 9:00 PM ET).
- Check the US share of views in `insights.md` / `stats.md`. Do more of what US viewers watch, and drop what they don't. All times below are **US Eastern (America/New_York)**, and the queue folder date is the US Eastern date (`TZ=America/New_York date +%F`).

Scheduled tasks:

- **BUILD**: starts ~3:43 PM IST (~5:13 AM ET). Makes 3 shorts and pushes them to `queue/YYYY-MM-DD/` before 5:00 PM ET.
- **UPLOAD** (since 25 Nov 2026): free GitHub Actions uploader (`.github/workflows/youtube-upload.yml`), no Zapier. One video per slot, never together: backlog Shorts 12:00 & 3:00 PM ET, today's Shorts **6:00 / 7:30 / 9:00 PM ET**, long video 8:15 PM ET. It skips anything already on the channel (same title). Shorts descriptions get a link to the newest long video automatically.

## GROWTH PLAYBOOK — US audience (owner asked 25 Nov 2026: "professional, go viral in the US")

Data so far (insights.md): US viewers watch longer (38 s vs 28 s), US-rooted stories convert best to subs (D.B. Cooper, Centralia, Titanic), staggered evening uploads all stayed alive, 95% of views come from the Shorts feed. So:

1. **Topic mix every day:** 2 US-rooted mysteries / strange true stories plus 1 timely US hook (holiday, news, anniversary this week). Never 3 of the same theme (no more single-person "pinned" days unless the owner pins them).
2. **First 1 second decides everything:** the strangest fact with a number, spoken and on screen, and frame 1 already in motion. No intro, no title card.
3. **Retention:** length per LENGTH AND NEVER BORING, a visual change every 1-2 s, captions on every word. The last spoken sentence is always COMPLETE (owner, 29 Nov 2026); the replay loop is done with the picture (last shot returns to the cover framing), never by cutting the sentence.
4. **Comment bait:** the description and the last on-screen beat ask one simple either/or question ("Would you have brought him back?"). Comments push Shorts in the feed.
5. **Subscriber conversion:** one 2-second subscribe beat at ~70%, phrased as a promise ("Subscribe for one strange true story every night"; owner 1 Dec 2026: always say "Subscribe", never "Follow"), never at the start.
6. **Series identity:** keep the same character style, caption style and music bed, so a viewer recognises the channel in 1 frame.
7. **Shorts → long funnel:** pick long-video topics that expand the best-performing Short, and reference that Short's story. The uploader links the newest long video in every Short's description.
8. **Titles:** under 50 characters, [specific person/thing] + [number] + [unexplained twist], no emoji, no clickbait that the video doesn't pay off.
9. **Kill what flops:** after 48 h, any topic type under half the channel median gets dropped for a week (the analysis job tracks this in insights.md).
10. **Never** re-upload the same video, upload several at once, or use copyrighted music/footage. These hurt reach more than any trick helps.

## Hard rules (never break)

- Use no AI images or AI video. Everything is drawn in code with the faceless-shorts skill.
- Do not draw a real person's likeness. Use generic cartoon toons, quote cards or silhouettes.
- Never copy another creator's script, shots or frames. Write every script from researched facts.
- Treat tragedies, deaths and victims respectfully. Use no gore and no jokes about victims.
- Keep brightness normal (the owner asked for this):
  - bloom about 0.12
  - `bloomThreshold: 1.08`
  - emissive multipliers about 1.0
  - aperture ≤ 0.0002
- Never upload a frame nobody has looked at. Render the QA sheet, look at every frame and fix problems before the final render. Common problems:
  - a person cut off at the frame edge
  - an empty or black frame
  - a leftover object from another shot
  - something on screen that contradicts the narration
  - **broken shapes (owner complaint 24 Nov 2026)**: a head or arm with a flat, sliced edge; a body sliced by a table, counter or booth; two people overlapping each other; legs showing under a table; a wall screen overlapping a window frame; a cart passing through the track. Check every such frame at full size with `capture.mjs frames` before the final render.
- STAGING RULES (prevent broken shapes):
  - Leave at least 1.1 m between people's positions, and never put a person inside the footprint of a table, counter, booth or cart.
  - Boardroom table spans z -5.1 to -3.3. Seat people at z ≤ -5.4 (behind it) and walk people at z ≥ -2.9 (in front of it).
  - The camera stays at least 1.3 m from the nearest person. No face that fills more than half the frame, and no shot that ends inside a wall, a screen or a body (black frames).
  - Use `lean` of 12° or less, and keep raised arms inside the card. Toon cards now have a 128 px margin on each side, which stops edge clipping up to that.
- Topics must not repeat anything in `topics-done.txt`.

## ANIMATION RULES (owner asked 23 Nov 2026: "make the animation interesting")

Problem in past shorts: the toon mostly stands in the middle facing the camera, the same framing repeats, and one scene sits there for 3-4 s while only the caption changes. Fix it with these rules for every `shots.js`:

1. **The toon must act, not just stand.** In at least 60% of shots the toon is DOING something: `legs: 'walk'|'run'|'jump'`, pointing or grabbing with `armL/armR`, picking up or throwing a prop (`holdL/holdR`), leaning in (`lean`), squash-and-stretch on landings (`squash`). Change `mood` on every story beat (shock → worried → smug ...), and use `sweat`/`tears`/`look` for reactions. Never use the same pose in 2 shots in a row.
2. **Move the camera in every shot.** Use push-in, pull-out, pan, orbit, crane up/down, low angle for power and high angle for defeat, a tilted (Dutch) angle for tension, and a fast whip-pan or zoom-through to cut between scenes. No two shots in a row with the same framing (alternate wide / medium / close-up / extreme close-up on a prop or face).
3. **Something new every 1 s.** A cut, a new prop flying in, a label popping in with a bounce (`eob`), a counter ticking, a chart line drawing itself, or a reaction. A single setup may last at most 2 s.
4. **Make the numbers physical.** Money is a stack that grows or bursts. Stock moves are a giant line chart the toon rides like a rollercoaster or falls off. Days are calendar pages flying off. Big numbers slam in with a camera shake and an impact SFX.
5. **Cartoon FX.** Use speed lines when running, impact stars, a "!" or "?" above the head, a dust puff on landing, and confetti, sparks or money rain on big wins. Use a quick colour or light change for mood (a red tint on a crash, a warm glow on a comeback).
6. **Use 2+ characters when the story has them.** Boardroom, crowd, reporter or rival toons that react to the main toon (generic looks, never real likenesses).
7. **Sync sound to motion.** Every pop-in, slam, whoosh and landing gets its SFX cue (`node tools/capture.mjs cues` picks them up).
8. **Motion check (required).** On the final `share.mp4`, run
   `python3 kit/tall-tale/tools/motion_check.py <video>` (or the copy in the video folder's `tools/`). Any `DEAD` stretch (over 1 s with almost no motion) must be fixed with a camera move, action or new prop, then re-rendered. Also look at the QA sheet: if 3 frames in a row look the same, fix that too.

Long videos: apply rules 1-7 as well, with a visual change every 3-4 s.

## SMOOTHNESS + QUALITY RULES (owner asked 28 Nov 2026: "video smooth bane, quality aur animation improve")

Root causes found on 28 Nov: Shorts were rendered at 24 fps and the share copy was re-encoded at CRF 27 (~2 Mbps, blocky); the long video was 24 fps at 1.1 Mbps H.264 (squeezed under GitHub's 100 MB limit). Fixed in the kit:
1. **30 fps always** (`FPS=30`). Never 24.
2. **Motion blur:** `MBLUR=2` renders 2 sub-frames per frame and blends them, so fast camera moves and whip-pans look smooth instead of steppy. It doubles render time: use it whenever the build has time (at least for the 6 PM series Short); otherwise render with `MBLUR=1`.
3. **Final file:** `bash tools/finish.sh renders/final.mp4 renders/share.mp4 short` (upscales to 1440x2560 so YouTube uses its higher-quality encoder, x264 CRF 19, ~15-30 MB). Long videos: `bash tools/finish.sh renders/final.mp4 renders/share.mp4 long` (HEVC 2-pass sized for the 100 MB limit, about twice the quality of the old H.264 file at the same size). Never use CRF 27 or `-preset veryfast` for a final file again.
4. **Animation smoothness:**
   - Every move is eased (easeInOutCubic / easeOutBack for pop-ins). No linear starts or stops, no instant position jumps except a deliberate hard cut.
   - The camera never fully stops: even "still" shots get a slow 2-4% push-in or drift.
   - Cut on action: start the next shot already in motion; carry camera direction across the cut (pan left → next shot also moving left).
   - Overlapping action: hair, clothes, props and arms settle 2-4 frames after the body stops (small overshoot + settle).
   - Characters blink every 2-4 s, breathe (slight scale 1-2%), and their heads turn before their bodies.
   - Whip-pans and drone dives last 6-10 frames with motion blur; never a 1-frame teleport.
   - Text pops: scale 0 → 110% → 100% over ~8 frames, never just appear.
   - Check the QA sheet AND play the draft (`node tools/capture.mjs video renders/draft.mp4 --draft`) at full speed: any stutter, pop or frozen limb gets fixed before the final render.
5. **MOTION GRAPHICS + COLLAGE B-ROLL (owner asked 30 Nov 2026: use HyperFrames by HeyGen + collage B-roll, "motion graphic interesting tarike se daily videos me").** Every Short and long video mixes the 3D scenes with HTML motion-graphics beats in the HyperFrames style (HTML/CSS + GSAP-style seekable timelines, rendered frame-exact).
   - **Engine:** first try `npx -y hyperframes@latest` (Apache-2.0, free) for standalone graphic segments (`npx hyperframes render`), using its catalog blocks for kinetic type, stat hits, lower-thirds, map/date cards. If it won't install or render in the run, build the same graphics as a DOM layer on top of the 3D canvas in the kit's `index.html`/shots (capture.mjs already renders HTML frame-exact) — never skip the graphics. Log an install failure once in fixes-log.md.
   - **Per Short (18-30 s), at least 3 graphic beats:** (a) frame-1 kinetic title: 2-4 huge words slam in (scale 0→110→100%, shake, impact SFX); (b) one "proof" beat: animated date card, US map pin-drop with a line drawing to the location, or a number counter (0 → real figure) — must use a real, sourced fact; (c) one **collage B-roll** beat (below). Plus keyword highlight in captions.
   - **Per long video:** collage B-roll or a motion-graphic cutaway at least every 45-60 s; animated chapter cards; map/timeline sequences for every place/date jump; lower-thirds for every named person/place; an evidence board (pinned cards + red string drawing between them) for the theory section.
   - **COLLAGE B-ROLL style (the signature look):** paper-cutout collage — torn-paper edges, halftone/newsprint texture, cut-out stills of the 3D characters/props (render stills from the kit, cut them out with a white sticker border), stamps ("CLASSIFIED", "CASE #", "MISSING"), tape strips, red circles/arrows hand-drawn on, typewriter text. 2.5D parallax: 3-5 layers moving at different speeds with a slow push-in; pieces slide/flip in staggered 3-4 frames apart with paper-rustle / tape / stamp SFX. 1.5-3 s per beat. Newspaper-style clippings are typeset graphics with true facts only — never fake a real publication's masthead or a real document.
   - **Assets:** only things we make (kit 3D stills, CSS/SVG textures, generated noise/halftone) or clearly public-domain/CC0 files; nothing from copyrighted footage, logos or real people's photos.
   - **ON-BRAND LOOK (owner, 30 Nov 2026: cream-paper poster demo "topic pe fit nahi baith raha"):** graphics and collage must look like the channel's Tall Tale 3D Shorts, not a separate poster style: night navy #141a33 / deep #0b1024 grounds with the sunset-orange glow #F2793A, text in the kit's Inter Black — white, red #FF3B30, yellow #FFD43B — with a thick dark stroke + drop shadow, the hand-drawn red circle, yellow label chips, one-word captions. Collage pieces (torn paper, newspaper clipping, cut-out silhouettes with white sticker border, tape, stamps) sit ON this dark ground, never a full cream/manila page. Cut from 3D footage into a graphic beat and back; the 3D scenes stay the main footage (graphics max ~40% of runtime). Reference demo built 30 Nov: Mothman Part 2 crack reveal (3D bridge footage → collage Mothman + clipping + "LOCALS BLAMED IT" stamp → eyebar crack zoom with ruler counter "0.1 INCH").
   - **LEMO-OPUSCAR STYLE LIBRARY (owner's fork, added 30 Nov 2026): `GIT_LFS_SKIP_SMUDGE=1 git clone --depth 1 https://github.com/sanjay969/lemo-opuscar /home/claude/lemo-opuscar`**, then `cd /home/claude/lemo-opuscar && npm install` (playwright-core + three; point it at the same Chrome the kit uses). 99 code-made film styles; read `AGENTS.md`, `TECHNIQUE.md` and the chosen `styles/<slug>/STYLE.md` (+ `DEMO.md` for technique only, never reuse its story). Render inserts with its `core/render/` tools and cut them into our videos as B-roll beats (re-sized to 1080x1920 for Shorts / 1920x1080 for longs, 30 fps, our voice + captions on top). Channel style set (keep it consistent, don't wander through all 99):
     - `halftone-dossier` = technique source for the collage B-roll (halftone dots, slamming stamps, misregistered shadows, case-file HUD) — borrow its TECHNIQUES only and re-colour them to the ON-BRAND LOOK above (dark navy/orange ground, Inter Black white/red/yellow); never its cream-paper palette or serif headlines as the whole frame.
     - `vintage-collage` = cut-out paper collage with real public-domain engravings/photos — use when PD images can be fetched in the run (Library of Congress / Wikimedia PD); if downloads are blocked, use `halftone-dossier` instead.
     - `spy-titles` = long-video cold-open title + chapter cards (cut-paper silhouettes, 4 inks).
     - `visual-investigation` / `archive-lighttable` = long-video evidence sections (one clock, circled frames, loupe on documents) — only with real PD/licensed material, never generated "evidence".
     - `map-explainer` / `satellite-briefing` = place dives when public tiles are reachable; otherwise a HyperFrames 2D map pin-drop.
     Max 2 Lemo styles per video. Licence: films we make are ours (commercial OK, no credit needed); the STYLE.md/DEMO.md texts are CC BY-NC — read them from the clone, never copy them into this repo. Never reuse Clawd or any third-party logo/character from their demos. If clone/npm/render fails, fall back to the HyperFrames/kit-DOM collage above and log it once in fixes-log.md.
   - **Self-review adds one rubric line: "Motion graphics + collage" (1-10)** — scores under 8 mean: too few beats, unreadable at phone size, static graphics, or graphics that don't match the narration. Record graphic beats in meta.json `"motion_graphics": [{"t": s, "type": "...", "engine": "hyperframes"|"kit-dom"|"lemo:<slug>"}]`.

## BUILD (one run = 3 videos)

0. **Lock (only one build per day).** Before anything else: `D=$(TZ=America/New_York date +%F)`. If `queue/$D/BUILD.lock` already exists on origin/main, or `queue/$D/meta.json` already lists 3 videos, STOP and build nothing (another build run already owns today). Otherwise create `queue/$D/BUILD.lock` (contents: start time), commit and `git push origin main`. If that push is rejected because main moved, `git pull --rebase` and re-check: if a lock now exists, STOP.
1. **Monitor first.** Read the last 7 days of `queue/*/uploaded.json` and `meta.json`. Get each video's views, likes and comments from `analytics/latest.json` (free YouTube API stats; vidIQ is NOT used any more, owner rule 27 Nov 2026). Append one line per video to `stats.md` (date, title, topic type, views, likes). Note which topic types are doing best (for example mystery vs funny history vs current news) and lean toward them when picking today's topics, but keep at least one different type so the channel keeps testing.
1b. **Pinned topics (owner requests).** If `pinned-topics.md` has entries for today's date that are not yet done, build those first, in the order listed (video 1, 2, 3). Pick topics as usual only for the slots left over. Pinned topics override the "keep one different topic type" rule. After building it, mark it `[done]` in `pinned-topics.md`.
2. **Find trending topics.** Do this every run; anniversaries alone are not enough:
   - insights.md (twice-daily analysis) and GROWTH_PLAN.md (daily mix: 6 PM "What Happens If You…" series, 7:30 PM strange true US story / Part 2, 9 PM Part 1 cliffhanger or a long video's trailer Short).
   - Web search (extended mode) for what is in the news or viral this week that has a story angle.
   - Anniversaries this week are a fallback or a tie-breaker.

   **SUPERSEDED (28 Nov 2026): data showed business/news Shorts flop (Nvidia CEO 5 views). Follow GROWTH_PLAN.md + insights.md instead; use news only as a hook for an on-niche mystery / true-story / what-if topic. Old text kept for reference:** Owner preference (23 Nov 2026): lead with big trending news. Every day, at least 2 of the 3 topics must come from the biggest US/global news stories of the last 1–3 days that people are searching for. Good examples are a famous CEO fired and rehired, a stock crash or surge, a huge company deal, a viral tech, business, sports or pop-culture moment, or a surprising court or government decision. Example: Nvidia CEO Jensen Huang out and back in 11 days, Nov 2026. Find them with web search (extended mode: "biggest news today", "stock market today", "trending this week")  Tell each one as a story: what happened, the twist, and the numbers. Verify every fact and number in 2 or more sources dated this week, and say "alleged" for anything not proven. The rule below still applies: skip deaths, disasters, violence, and stories that are mainly about a scandal in someone's private life. A big news story can fill 2–3 videos with different angles (the event, the money or market side, the person's backstory). Use the same toon for the same person across those videos. The 3rd slot can be a mystery or strange-history topic so the channel keeps testing.

   Pick 3 topics. Good topics are:
   - big trending news with a story angle (first choice; see above)
   - unsolved mysteries
   - strange true stories
   - anniversaries this week
   - viral "what happened to…" history

   Topics must be English-language and US/global appeal. They must not be in `topics-done.txt`. In the final summary, say for each topic why it was picked (the trend signal).
3. For each topic, use the faceless-shorts skill in the Tall Tale 3D style:
   1. Run `bash $S/scripts/new_video.sh tall-tale <slug>`. Then overlay this repo's kit:
      `cp -r kit/tall-tale/{tools,src,index.html,sheet.html} ~/faceless-shorts/<slug>/`
      The kit has the extra props, sea.js, town.js, winter.js and sky.js. See `kit/examples/*.shots.js` for full shot lists to learn from (don't copy them).
   2. Write script.json:
      - 20–30 s total; the last line is a complete sentence with ~0.6 s after it (`"outro": 0.6`), and the last shot returns to the cover framing so the picture loops
      - the first line (0–1.5 s) is the most shocking fact or a direct question; no intro
      - 10–14 short lines, one short subscribe prompt ~70% through
      - voice `af_heart` (female voice, owner preference; never am_michael)
      - music `tension` for mysteries
      - sources listed

      Numbers in caps use the `'shown~spoken'` form, e.g. `"$18~eighteen"`.
   3. Generate the voice and word timings: `$S/scripts/py $S/scripts/voice.py .` then `$S/scripts/py $S/scripts/words.py .`
   4. Write `src/shots.js` following the **ANIMATION RULES** above. Aim for about 18–25 shots: something visibly changes every 1–2 s, hand gestures, and on-screen labels (ribbon/pill/counter/stamp). Keep overlays above y=1150.
   5. Check timing: `SOFTWARE_GL=1 QS='&res=0.6&aa=0&shadow=1024' node tools/capture.mjs check`
   6. Make the QA sheet: `node tools/capture.mjs sheet review/all.jpg 0.7 11`. Look at it, fix problems, then re-check key frames with `node tools/capture.mjs frames review/<newdir> "t1,t2"`. Use a new directory each time, because rm is blocked.
   7. Build sound: `node tools/capture.mjs cues`, then `$S/scripts/py tools/mix.py .`
   8. Render: `SOFTWARE_GL=1 QS='&res=1&aa=1&shadow=2048' FPS=30 MBLUR=2 node tools/capture.mjs video renders/final.mp4` (use `MBLUR=1` if time is short; see SMOOTHNESS rules). This takes about 75-150 min. Run it in the foreground in chunks, or in the background with sleep/poll inside the same turn. If time is short, use `res=0.8`.
   9. Make the upload file: `bash tools/finish.sh renders/final.mp4 renders/share.mp4 short` (1440x2560, high quality; never CRF 27).
   10. Do the final QA: `ffmpeg -i renders/share.mp4 -vf "fps=1,scale=150:-1,tile=11x6" -frames:v 1 renders/qa.jpg`. Look at it, and run `python3 tools/motion_check.py renders/share.mp4` (it must report no DEAD stretches).
4. Copy each `share.mp4` to `queue/YYYY-MM-DD/N-<slug>.mp4` (N = 1, 2, 3).
5. Write `queue/YYYY-MM-DD/meta.json` as a list of `{file, title, description, tags}`:
   - The title is curiosity-driven, under 50 chars and has no clickbait lies.
   - `hook`: the first 3 s of script.
   - The description is 1–2 lines with a question to the viewer and ends with 4–5 hashtags plus `#shorts`.
   - Tags are 5–8 words without `#`.
6. Append the topics to `topics-done.txt`.
7. Commit and push to `main`. Use `git -c push.negotiate=true push origin main`.
8. If a video fails, push the ones that worked. Never pad the queue with a low-quality video.

## UPLOAD (one short per run)

**First read `UPLOAD_MODE` at the repo root.** If it says `actions`, do NOT upload anything. The free GitHub Actions uploader (`.github/workflows/youtube-upload.yml` + `scripts/yt_upload.py`) handles Shorts at 6:00 / 7:30 / 9:00 PM ET and pending long videos. Just report what `uploaded.json` shows. Follow the Zapier steps below only when it says `zapier`. If a file named `UPLOAD_LOCKED` exists, the YouTube API audit is still pending: tell the owner to upload manually.


1. `git pull`, then read `queue/YYYY-MM-DD/meta.json` for today's **US Eastern** date.
2. Pick the first file (by name) not already in `queue/YYYY-MM-DD/uploaded.json`. Its URL is `https://raw.githubusercontent.com/sanjay969/shorts-videos/main/queue/YYYY-MM-DD/<file>`. Check it returns 200 (`curl -s -o /dev/null -w "%{http_code}"`).
3. Sleep until the run's slot (6:00 PM, 7:30 PM or 9:00 PM ET). Never upload earlier. Then `git pull` again and re-check `uploaded.json`.
   Upload with Zapier: `execute_zapier_write_action`
   - selected_api `YouTubeV4CLIAPI`
   - action `upload_video`
   - tool_name `youtube_upload_video`
   - connection `02ff22be-af11-825d-bd44-77e178be8c17` (the default)
   - params:
     - title, description, video, tags from meta.json
     - `privacy_status: "public"`
     - `category_id: "24"`
     - `made_for_kids: "false"`
     - `embeddable: "true"`
     - `notify_subscribers: "true"`
     - `default_language: "en"`
     - `license: "youtube"`

   Note: `publish_at` only works for YouTube Partner accounts, so upload as public directly.
4. Immediately `git pull --rebase`, add the video ID to `queue/YYYY-MM-DD/uploaded.json`, commit and push (retry on conflict). Upload only ONE short per run.
5. Report a short Hinglish summary: title and watch link. If the queue is missing or all are uploaded, upload nothing and say so.

## AUTO-FIX RULES (written by the daily analysis job; max 15, newest data wins)
Build and long jobs: read `plan/next-build.json` first and follow its `shorts`, `long` and `fix_rules`. These rules are standing until the analysis job replaces them.
1. (29 Nov, wording changed 1 Dec by OWNER DECISION, Sanjay: "Follow ke liye subscribe ke bola karo") Every Short ends with the spoken sign-off "Subscribe for one strange true story every night" (series Shorts: "Subscribe for tomorrow's what-if") + end card with a SUBSCRIBE button (kit followBtn now reads SUBSCRIBE / SUBSCRIBED). A Part 1 ends with "Part 2 tomorrow. Subscribe so you don't miss it." instead. Never say "Follow" in any Short, trailer or long video. Evidence: 25-26 Nov 0 subs on 3,378 views despite 94% avg view.
2. (29 Nov) Every meta.json entry has a "slot" field: series / true story / part 1 / part 2 / trailer.
3. (29 Nov, updated 30 Nov pm, CONFIRMED 1 Dec) Part 1: title ends "(Part 1)", last 2 s = unresolved cliffhanger. Part 2 (next day, slot 2): same title stem + "(Part 2)"; first 1.5 s = its strongest STAND-ALONE fact, then a one-line "Yesterday:" recap, then payoff. Evidence: Mothman Part 1 = 218 public views in 8.2 h, so most Part 2 viewers never saw Part 1. Result 1 Dec: Mothman Part 2 (stand-alone opener) = 697 public views in 3.1 h vs Part 1 160 at 3.2 h, and Part 1 rose 245 -> 336 overnight (Part 2 sends viewers back). Keep two-parters. (3 Dec) scripts/yt_upload.py now auto-prepends '▶ Part 1: <link>' to every '(Part 2)' description by matching the title stem in queue/*/uploaded.json, so the Part 2 title must be EXACTLY the Part 1 title with '(Part 1)' -> '(Part 2)'. The Part 1 meta.json carries 'part2_plan'.
4. (29 Nov, widened 2 Dec) Title = concrete number / $ / clock time + one real person or object, under 50 chars. The 3 titles of one ET day use 3 DIFFERENT formulas (What Happens If… / quote or clock time / number + noun / question); no "He …" opener two days running. Evidence 2 Dec: slot-3 titles opened "He …" 3 times in 4 days.
5. (29 Nov) Cover text max 3 words, trailer Shorts included (29 Nov trailer had 4: "5 BOMBERS GOT LOST"). Long job checks the word count before pushing. (1 Dec pm) Trailer TITLE = exact clock time or place detail + the open fact ("He Rode Up at 1:15 AM. No Camera Saw Him Leave" = 715 public views in 6.6 h, best trailer; "Flight 19: His Students Begged Him to Fly West" = 451 in 30 h).
6. (29 Nov) If the long job already queued a trailer Short for an ET date, the daily build only fills the missing slots (max 3 Shorts per date).
7. (superseded 27 Dec 2026 by the owner: see LENGTH AND NEVER BORING) Old length evidence: 29 Nov both new Shorts ran 29 s; Mothman Part 1 (29 s) = 160 public views in 3.2 h vs 22-26 s Shorts on 28 Nov reaching 880-1,130.
8. (29 Nov, re-confirmed 30 Nov) The long job pushes the long before 8:00 PM ET so it uploads in the 8:15 PM ET slot. 30 Nov: Shaffer long went up 9:05 PM ET (render 95 min + x265 45 min) - start the final render within ~60 min of the run start. 2 Dec: Welden long uploaded 9:02 PM ET (1 min after the trailer slot) after a 1-fps first chunk and 2 render restarts: benchmark the scene (instanced far trees, &shadow=1024&nobokeh=1) BEFORE the final render; max 1 restart.
9. (1 Dec, replaces 29 Nov pm title rule, now covered by 4 + 13) Daily Shorts tell stories that HAVE an answer (a why/how the Short pays off). Pure "vanished / no one knows" mysteries go to long videos, their trailer Shorts and Part 1 cliffhangers only. Evidence (avg view %, 22-28 Nov): answer stories Black Friday named by cops 92.9%, turkey pardon 91.7%, Thanksgiving what-if 73.3%, Macy's balloons 67.7% vs no-answer mysteries 27 Men vanished 46.9%, Roanoke 50.8%, 600-yr book 50.2%, JFK witness 54.3%. Length is NOT the driver (Black Friday 30 s = 92.9%, 27 Men 27 s = 46.9%).
10. (29 Nov, OWNER DECISION, Sanjay: "end full baat nai ho pa rhi") The last spoken line of every Short is a COMPLETE sentence with ~0.6 s of breath after it (script.json "outro": 0.6). Never end mid-sentence or on a hanging word ("because", "and", "until"). This replaces the old "last line leads straight back into the first line" loop rule everywhere, including the build prompt's retention rule. Loop with the picture instead: the last shot returns to the cover framing. Evidence: 29 Nov series Short ended "...don't try it, because" and the owner flagged it as cut off.
11. (30 Nov) Any Short whose topic already has a live long video (trailer or topic Short) carries "long_video_id": "<id>" in its meta.json entry. scripts/yt_upload.py now links that long in the description instead of "newest long".
12. (30 Nov) Long encodes use kit/tall-tale/tools/finish.sh as fixed 30 Nov (both x265 passes get the same -pix_fmt yuv420p, -fps_mode cfr and -frames:v; alimiter on audio). Old script dropped the last 22-23 frames on 29 + 30 Nov ("Incomplete CU-tree stats file"); reproduced and verified fixed (1200/1200 frames).
13. (30 Nov pm) Part 1 cliffhangers are about ONE real named American + a number in the title; no creature/legend Part 1. Evidence: "It Chased Their Car at 100 MPH (Part 1)" (Mothman) 218 views in 8.2 h vs person Shorts 430-1,050 at the same age.
14. (30 Nov, OWNER DECISION, Sanjay: "ye aduri baat kiu chodd dete ho") No unfinished story: every question or open loop the script raises (e.g. "was it a warning?") is answered in the last spoken line, or both sides are stated, and the last line returns to the title subject (Mothman, the person, the object). Exception: Part 1 cliffhangers, which resolve in Part 2. Self-review STAGE A must list each question the script asks and the line that answers it; any unanswered question scores "Story payoff + loop" under 8 and gets rewritten before rendering. Evidence: 30 Nov Mothman Part 2 asked "was it a warning?" and ended on bridge inspections; the owner flagged it and it was re-rendered.
15. (2 Dec, OWNER ORDER 1 Dec "saanche me dali na lage" — YPP inauthentic-content risk) VARIETY: (a) every Short meta.json entry carries "variety" {hook_type, structure, opening_shot, palette, music, captions, transitions, length_s, cover_layout, delivery} and the build APPENDS it to variety-log.json "shorts"; (b) no hook type, cover layout, palette or music mood 3 Shorts in a row (2 longs in a row) — check the last entries in variety-log.json before writing; (c) hook types rotate: first-person POV / dialogue-quote / viewer question / myth-vs-truth / object or sound close-up / second-person scene / fact sentence; (d) covers rotate text position (top / bottom third / side / one word) and the red hand-drawn circle is used at most 1 in 4 covers; (e) every script has one original "take" line (why it matters / our verdict), not a pure fact recital. Evidence 2 Dec: 9/9 Shorts 29 Nov-1 Dec opened "<Person> did <extreme thing>, and <twist>.", 7/7 covers = top 2-line caps + centered stick figure (5 with red circle), variety-log.json shorts empty, and a viewer commented "Ai slop" on the mall Part 1. (2 Dec pm, after the 'Ai slop' comment on mall Part 1, 959 views) (e) credibility: every true-story / Part 2 Short shows one small on-screen source tag for 2-3 s at the payoff (e.g. 'Source: NPR, Oct 2007'), logged as meta.json "source_tag"; (f) descriptions rotate their ending (extra fact / verdict / question / Part-2 pointer), never the same ending type twice in a row - 29 Nov-1 Dec descriptions all ended 'Could you / Would you ...?'. (3 Dec) (g) the LONG job's trailer Short uses the same 'variety' schema (hook_type, structure, opening_shot, palette, music, captions, transitions, length_s, cover_layout, delivery) and appends it to variety-log.json 'shorts' (the Welden trailer didn't); trailer covers stop using the top 2-line caps + centered standing figure (Flight 19, Shaffer and Welden trailers all did) - use an object/place cover with text bottom or side.
