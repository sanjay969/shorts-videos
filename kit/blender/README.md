# Blender kit (owner, 27 Dec 2026: all new video work moves to Blender, with ready-made objects)

THE build method for every Short from 28 Dec 2026 (owner: "make all coming videos like this, with all the modes"). Length: up to 58 s, see LENGTH AND NEVER BORING in RUNBOOK.md.

Setup: `pip install --break-system-packages bpy` (needs Python 3.13; tested with bpy 5.3.1, CPU only).
Run: `python3 example_coin.py out=fr w=540 spp=6` renders all frames and resumes; `f=0,36,110` renders single frames; `off=2,9` or `off=all` switches points off.
Then scale to 1080x1920 (lanczos), add voice and recorded sounds, and run kit/quality_review.py and kit/opening_check.py.

example_coin.py is a worked example (4.5 s, penny on a wet street). Reuse the technique, never the topic or set.

## 12 switches in the scene
1 locked exposure and seed, 2 textured materials and real stones, 3 shaped lights, 4 metal and water reflections, 5 smooth camera, 6 rigid-body physics and splash, 7 denoising and clamping, 8 same subject (check only), 9 no heavy grade, 10 adaptive sampling, 11 camera framing, 12 AgX colour, depth of field, motion blur.

## Render time on 2 CPU cores (seconds per frame, measured on this example)
540 wide: 12 samples 15-26, 6 samples 7-13. 432 wide: 8 samples 6-11, 5 samples 4-7.

## Ready-made objects: where to look
Realistic look first; never mix in low-poly packs. Save the source page and licence of every asset in assets.json.
- Poly Haven (CC0): models, textures, HDRI light. First choice.
- ambientCG (CC0): textures and materials.
- Smithsonian 3D: only items marked CC0. Museum, space, fossils, history.
- Mixamo (royalty free): people and body movement. Never commit the raw files: this repo is public.
- BlenderKit (royalty free or CC0): cars, buildings, furniture. Needs the add-on; never commit the raw files.
- Sketchfab: only models marked CC0 or CC-BY, with credit. No brands or film characters.

## 7 look modes (owner, 27 Dec 2026): modes.py, switches in modes.json
Use the modes a scene needs, not all by force. `off=4` or `off=all` on the command line switches modes off for one render (run from this folder, or copy modes.json along, for the file to count).

| Mode | Use it when |
|---|---|
| 1 noise | always: wood, stone, dust, smoke, wear on metal |
| 2 pbr | always: real roughness, metal and bump |
| 3 refraction | glass, water, ice, gems, lenses |
| 4 caustics | sunlight through glass or water onto a surface |
| 5 soft_shadows | always; larger light = softer shadow |
| 6 fresnel | polished wood, water, car paint, tiles, plastic |
| 7 gi | always; matters most indoors and in shade |

Caustics are traced in numpy (Caustic, sphere_caustic, refract) and added to the receiving surface, which must be flat and horizontal. Cycles' own shadow caustics broke up near the focus point.
Examples: example_glass.py (sun through a glass ball burns a table), example_pool.py (ring under moving water). About 15-20 s per frame at 480 wide, 9 samples, 2 cores. Reuse the technique, never the topic or set.

## From frames to finished Short
1. Voice and word times: copy ../one-frame/engine/tts.py, write lines.json, run it (needs kokoro.onnx and voices.bin one folder up) -> tl.json, v0.wav, v1.wav ...
2. Scene: your own scene file that reads tl.json for its timing, uses modes.py and the 12 points as in example_coin.py, and renders frames/0000.png ... for round(total*30) frames. Existing frames are skipped, so a stopped render resumes.
3. Sound: your own audio.py (start from mix.py here: sfx.json lists recorded effects from the npm package @fastmotion/sfx by time) -> mix.wav. Listen for the right file by its exact name; never pick a sound by a loose word match.
4. `python3 compose.py frames tl.json mix.wav final.mp4 --labels labels.json`; cover: add `--still <seconds> --blur 0 cover.jpg` in the order `--blur 0 --still <seconds> cover.jpg`.
   Motion blur (owner, 28 Dec 2026: in every video) is on by default at 0.4 and needs no extra render time. Leave `use_motion_blur` off in Blender, or the blur doubles. Lower it to 0.25 if a fast move hides something the viewer must read.

## Time budget (2 CPU cores)
Render 3 test frames (start, busiest, end) at final settings. seconds per frame x total*30 = render time for one Short. Cheapest savings first: fewer glass/water layers and lights in view, 6 samples instead of 9, 432 wide instead of 480. Never below 432 wide or 6 samples. Then shorten the script.
Keep the render process alive by waiting for it in the foreground in calls of up to 10 minutes; a process left running after the reply ends is stopped.

## Two complete Shorts to learn from (28 Dec 2026)
full_village.py (27.7 s, 1879 model village) and full_party.py (24.4 s, a glass that fills itself): whole scene files that read tl.json. labels_example.py shows labels that follow moving objects. Measured: 480 wide, 7 samples, about 12-13 s per frame, so 2.5 to 3 hours per Short on 2 cores. Run one render at a time; two at once take the same total.
Copy the technique (camera key list, state(f), object-colour lights, counters, loop), never the set, objects or story.
