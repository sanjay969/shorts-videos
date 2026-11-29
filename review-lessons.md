# Review lessons (self-review loop, long + trailer)

Dated "avoid X / do Y" lessons from the self-review passes. Keep under 25; merge duplicates. Apply from the FIRST draft.

1. 2026-11-29 (long, Flight 19) — avoid moving formations far from the scene origin in the Tall Tale ocean sets: the sky dome (r 450) and the 320 m wave mesh stay at the origin, so drone/high shots show black sky and a hard water edge. Do: make the sky dome + clouds follow the camera and add a 9 km flat water plane under the wave mesh (see sync() in the Flight 19 long shots.js), and raise day fog far to ~700.
2. 2026-11-29 (long) — avoid crane/portrait shots where a parked plane's propeller sits between the camera and the character. Do: stand characters 6+ m to the side of the parked planes and check the framing on the QA sheet.
3. 2026-11-29 (long) — avoid seated toons behind a table with a modesty panel in wide/close shots: they read as floating heads. Do: stand them behind the table, or frame on the wall screen.
4. 2026-11-29 (long) — avoid a lower third that names a person over a set where he wasn't (Cox was airborne, not in a radio room). Do: match the set to the fact.
5. 2026-11-29 (long) — avoid dense underwater fog and many light shafts: wrecks become unreadable. Do: fog 18-120 m, 5 faint shafts, a camera spotlight, exposure ~1.25.
6. 2026-11-29 (long) — avoid made-up SFX names in cues (e.g. 'stampit'): mix.py silently skips unknown types. Do: only use the keys in mix.py FX (stamp, slam, thud, boom, riser, whoosh, slide, pop, tock, chirp, ding, heartbeat, sparkle, bubbles, alarm, zip, chug).
7. 2026-11-29 (thumbnail) — avoid big thumbnail text over the character's face. Do: crop the frame so the face sits right of centre, keep words in the left 560 px, check at 320x180.
8. 2026-11-29 (render) — do not run QA sheets or other Chrome jobs during the final render on the 2-core box: it cuts render speed ~40%. Do QA before, and trailer/thumbnail work after or as light tasks.
