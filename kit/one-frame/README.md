# one-frame style: working example (Christmas tree fire, 14 s)

Starting point for new Shorts in this style. Copy this folder to a work dir OUTSIDE the repo and adapt it.
The topic is already published: reuse the technique, not the topic or the room.

Setup (in the work dir):
    npm i three@0.170
    pip install --break-system-packages kokoro-onnx soundfile
    curl -sSL -o kokoro.onnx https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx
    curl -sSL -o voices.bin https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin

Run:
    python3 tts.py          # voice lines v*.wav + vo.json
    node render.js test     # a few stills; check them first
    node render.js          # all frames into fr2/ (about 3 s per frame; run in background, it resumes)
    python3 audio.py        # mix.wav (voice, sfx, music)
    ffmpeg -y -framerate 30 -i fr2/%04d.jpg -i mix.wav -c:v libx264 -crf 20 -preset veryfast -pix_fmt yuv420p -af loudnorm=I=-14:TP=-1.5 -ar 48000 -c:a aac -b:a 160k -shortest out.mp4

What to change for a new video:
- tts.py: the narration lines.
- scene.html: models, camera keys (K, scene seconds), labels (L), hook text. CAPS (captions) and SEG
  (video time -> scene time) are inlined JSON near `window.frame`; regenerate them from the new voice
  durations (SEG rows: [videoStart, videoEnd, sceneFrom, sceneTo]; CAPS: groups of [word, start, end]).
- tl.json: seg, total and line start times, used by audio.py. Keep it in step with SEG.
- render.js: the total frame count (total seconds * 30).

## engine/ (14 Dec 2026, newer: reuse this)
Generic helpers (lib.js), voice + pause-anchored captions (tts.py), auto whoosh + ducked music (audio.py), render.js.
Copy engine/* into a work dir whose PARENT holds kokoro.onnx, voices.bin and node_modules (symlink node_modules into the work dir).
Run: python3 tts.py; node render.js test 0 0.7 1.5; node render.js all; python3 audio.py; then ffmpeg fr/%04d.jpg + mix.wav.
main.js + lines.json + audio.py are the 14 Dec "no air" example (owner approved it; never reuse the topic or set). About 1 s per frame.

## 12-point quality review with ON/OFF switches (owner, 27 Dec 2026)
engine/quality.json holds one true/false switch per point; copy it with the rest of engine/. `QOFF=2,9 node render.js ...` switches points off for one render, `QOFF=all` gives the old look.

| Switch | What it changes in the render | What kit/quality_review.py checks |
|---|---|---|
| 1 consistency | nothing | exposure or colour shifts |
| 2 materials | fine surface grain on rough, untextured materials | your eyes |
| 3 lighting | softer sun shadow edges, less shadow acne | blown highlights, crushed blacks |
| 4 reflections | stronger environment reflections on metal and gloss | your eyes |
| 5 camera | gentler start and stop on every camera move | camera jolts |
| 6 physics | L.build() parts fall and settle with a small bounce | your eyes |
| 7 stability | less depth fighting and texture shimmer (near plane 0.2) | glitch and black frames |
| 8 subject | nothing | outlines, switches off vs on (`node render.js ab <times>`) |
| 9 post limit | lower bloom, vignette and contrast | oversaturation |
| 10 performance | point lights cast no shadows | file size, ms per frame |
| 11 composition | nothing | your eyes |
| 12 finishing | very light film grain | size, fps, loudness, peak |

Per-material opt-out from 2, 4 and 7: `material.userData.q=false`.
Run after encoding: `python3 kit/quality_review.py final.mp4 --config quality.json --ab ab --perf perf.json --notes notes.json`
Fix problems without changing the approved subject, props, story, composition or existing functions. Never edit the script to get a pass.
