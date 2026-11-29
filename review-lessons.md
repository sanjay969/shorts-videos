# Review lessons (self-review loop: Shorts, long, trailer)

Dated "avoid X / do Y" lessons from the self-review passes. Keep under 25; merge duplicates. Apply from the FIRST draft.

1. 2026-11-29 (long, Flight 19) — avoid moving formations far from the scene origin in the Tall Tale ocean sets: the sky dome (r 450) and the 320 m wave mesh stay at the origin, so drone/high shots show black sky and a hard water edge. Do: make the sky dome + clouds follow the camera and add a 9 km flat water plane under the wave mesh (see sync() in the Flight 19 long shots.js), and raise day fog far to ~700.
2. 2026-11-29 (long) — avoid crane/portrait shots where a parked plane's propeller sits between the camera and the character. Do: stand characters 6+ m to the side of the parked planes and check the framing on the QA sheet.
3. 2026-11-29 (long) — avoid seated toons behind a table with a modesty panel in wide/close shots: they read as floating heads. Do: stand them behind the table, or frame on the wall screen.
4. 2026-11-29 (long) — avoid a lower third that names a person over a set where he wasn't (Cox was airborne, not in a radio room). Do: match the set to the fact.
5. 2026-11-29 (long) — avoid dense underwater fog and many light shafts: wrecks become unreadable. Do: fog 18-120 m, 5 faint shafts, a camera spotlight, exposure ~1.25.
6. 2026-11-29 (long) — avoid made-up SFX names in cues (e.g. 'stampit'): mix.py silently skips unknown types. Do: only use the keys in mix.py FX (stamp, slam, thud, boom, riser, whoosh, slide, pop, tock, chirp, ding, heartbeat, sparkle, bubbles, alarm, zip, chug).
7. 2026-11-29 (thumbnail) — avoid big thumbnail text over the character's face. Do: crop the frame so the face sits right of centre, keep words in the left 560 px, check at 320x180.
8. 2026-11-29 (render) — do not run QA sheets or other Chrome jobs during the final render on the 2-core box: it cuts render speed ~40%. Do QA before, and trailer/thumbnail work after or as light tasks.
9. 2026-11-29 (Shorts, night sets) — avoid night scenes lit only by fog + a weak hemi light: wide and drone shots go black. Do: hemi ~1.3, moon key ~1.7, fog colour ~#1A2A4E far 300+, exposure 1.15-1.3, lighter grass/pine colours (Mothman road set in mm.js).
10. 2026-11-29 (Shorts) — avoid upright 2D cut-outs (Toon/Cut) seen from high drone angles: they turn into slivers or vanish. Do: keep the drone under ~35° when a cut-out matters, or tilt the card (mesh.rotation.x ≈ -0.45) and scale it up.
11. 2026-11-29 (Shorts) — avoid glow sprites that sit at the card's surface (the red eyes hid behind the creature's head) and one sprite size for every shot (eyes merged into one blob in close-ups). Do: depthTest false + renderOrder 20, offset 0.3 m, and scale eye sprites per shot (ECU ~0.4x, wide ~1x).
12. 2026-11-29 (Shorts) — avoid two-person shots that frame on one person: 5 shots had a half face at the frame edge. Do: aim between the two people, keep both well inside the frame, check every 2-person frame on the QA sheet.
13. 2026-11-29 (Shorts) — avoid 2D overlays (clock, number rows, labels) on top of the subject's head or duplicating the caption. Do: keep overlays in the top ~350 px or beside the subject; drop labels that repeat the spoken caption.
14. 2026-11-29 (Shorts) — avoid shots whose first second is only a slow push (motion_check flagged DEAD at full res although the draft passed). Do: give every shot an event in its first 0.5 s (card slam, gesture, orbit) and run motion_check on the FINAL file too.
15. 2026-11-29 (Shorts) — avoid headlight beam cones/glow sprites when the camera faces the car: they white out the frame. Do: lower the glare (beam opacity + spot) for front views (sedan.lights(1, glare)).
