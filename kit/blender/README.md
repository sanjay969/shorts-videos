# Blender kit (owner, 27 Dec 2026: all new video work moves to Blender, with ready-made objects)

Length: up to 58 s, see LENGTH AND NEVER BORING in RUNBOOK.md. Not used by the daily build yet. It becomes the build method after the owner approves one full Short.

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
