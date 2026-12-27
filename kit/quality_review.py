#!/usr/bin/env python3
"""12-point cinematic quality review for a finished Short.

Usage: python3 kit/quality_review.py final.mp4 [--config quality.json] [--ab ab/] [--perf perf.json] [--notes notes.json] [--out review]

Each point follows its ON/OFF switch in quality.json (false = skipped).
FAIL   = measured problem that must be fixed.            LOOK = needs eyes: open <out>_sheet.jpg (and the listed times).
Points 2, 4, 6, 11 cannot be judged by numbers. Write what you saw in notes.json, e.g. {"2": "PASS wood grain visible", "6": "FAIL box floats at 9 s"}.
A note also settles a LOOK on any other point. A note never overrides a FAIL, except point 7 (a planned flash is not a glitch).
Exit: 0 all clear, 1 a FAIL, 2 something still needs a look.
"""
import argparse, glob, json, os, re, subprocess, sys
import cv2
import numpy as np

NAMES = {1: 'Visual consistency', 2: 'Materials and textures', 3: 'Lighting and shadows', 4: 'Reflections and surface detail',
         5: 'Smooth camera', 6: 'Animation and physics', 7: 'No flicker or glitches', 8: 'Subject unchanged',
         9: 'No heavy post-processing', 10: 'Render performance', 11: 'Composition and identity', 12: 'Commercial finish'}
ap = argparse.ArgumentParser()
ap.add_argument('video'); ap.add_argument('--config'); ap.add_argument('--ab'); ap.add_argument('--perf')
ap.add_argument('--notes'); ap.add_argument('--out', default='review')
a = ap.parse_args()
load = lambda p: json.load(open(p)) if p and os.path.exists(p) else {}
on = {n: True for n in NAMES}
on.update({int(k.split('_')[0]): bool(v) for k, v in load(a.config).items()})
notes, res = load(a.notes), {}

cap = cv2.VideoCapture(a.video)
fps = cap.get(cv2.CAP_PROP_FPS) or 30
W, H = int(cap.get(3)), int(cap.get(4))
g, col, clipped, crushed, sat = [], [], [], [], []
while True:
    ok, f = cap.read()
    if not ok:
        break
    s = cv2.resize(f, (180, 320), interpolation=cv2.INTER_AREA)
    y = cv2.cvtColor(s, cv2.COLOR_BGR2GRAY)
    g.append(y); col.append(s.reshape(-1, 3).mean(0))
    clipped.append((y > 250).mean() * 100); crushed.append((y < 6).mean() * 100)
    sat.append(cv2.cvtColor(s, cv2.COLOR_BGR2HSV)[..., 1].mean())
if len(g) < 30:
    sys.exit('cannot read video')
n, col = len(g), np.array(col)
# caption band removed so new words do not count
b = [np.delete(y, np.s_[198:256], axis=0).astype(np.int16) for y in g]
d1 = np.array([np.abs(b[i] - b[i - 1]).mean() for i in range(1, n)])
sec = lambda fr: sorted({round(i / fps, 1) for i in fr})

# 1 sudden change of exposure or colour that stays (a planned flash or lights-off also shows: look at it)
j = [i for i in range(4, n - 4) if np.abs(col[i:i + 4].mean(0) - col[i - 4:i].mean(0)).max() > 28]
res[1] = ('LOOK', f'exposure/colour shifts at {sec(j)} s: planned?') if j else ('PASS', 'even exposure and colour')
# 3
c, k = float(np.median(clipped)), float(np.median(crushed))
res[3] = ('FAIL' if c > 12 or k > 45 else 'PASS', f'blown highlights {c:.1f}%, pure black {k:.1f}% (median frame)')
# 5 frame-to-frame global shift; a jolt is one frame that jumps against its neighbours
sh = []
for i in range(1, n):
    (x, y), r = cv2.phaseCorrelate(b[i - 1].astype(np.float32), b[i].astype(np.float32))
    sh.append((x, y) if r > .25 else (np.nan, np.nan))
sh = np.array(sh)
jolt = [i for i in range(1, len(sh) - 1) if np.hypot(*(sh[i] - (sh[i - 1] + sh[i + 1]) / 2)) > 4]
res[5] = ('LOOK', f'camera jolts at {sec(jolt)} s') if jolt else ('PASS', 'no camera jolts')
# 7 one frame unlike both neighbours while the neighbours match, or a black frame
gl = [i for i in range(1, n - 1) if min(d1[i - 1], d1[i]) > 8 and np.abs(b[i + 1] - b[i - 1]).mean() < .4 * min(d1[i - 1], d1[i])]
bl = [i for i in range(n) if g[i].mean() < 4]
res[7] = ('FAIL', f'glitch frames at {sec(gl)} s, black frames at {sec(bl)} s') if gl or bl else ('PASS', 'no single-frame glitches or black frames')
# 8 same moments with switches off and on: outlines must match
pairs = [(p, p.replace('_off.', '_on.')) for p in sorted(glob.glob(os.path.join(a.ab, '*_off.jpg')))] if a.ab else []
if pairs:
    e = lambda p: cv2.GaussianBlur(cv2.Canny(cv2.resize(cv2.imread(p, 0), (270, 480), interpolation=cv2.INTER_AREA), 60, 140), (0, 0), 3).astype(np.float32).ravel()
    sc = {os.path.basename(p).split('_')[0]: float(np.corrcoef(e(p), e(q))[0, 1]) for p, q in pairs}
    t, m = min(sc.items(), key=lambda x: x[1])
    res[8] = ('PASS' if m >= .75 else 'LOOK', f'outline match {m:.2f} at worst ({t} s)')
else:
    res[8] = ('LOOK', 'no before/after stills: run "node render.js ab <times>" and pass --ab ab')
# 9
s = float(np.median(sat))
res[9] = ('FAIL' if s > 175 else 'PASS', f'median saturation {s:.0f}/255')
# 10
ms, mb = load(a.perf).get('ms_per_frame'), os.path.getsize(a.video) / 1e6
res[10] = ('FAIL' if mb >= 100 else 'LOOK' if ms and ms > 4000 else 'PASS', f'file {mb:.0f} MB, ' + (f'{ms} ms per frame' if ms else 'render time not given'))
# 12
lo = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', a.video, '-af', 'ebur128=peak=true', '-vn', '-f', 'null', '-'], capture_output=True, text=True).stderr
I = re.findall(r'I:\s+(-?[\d.]+) LUFS', lo); P = re.findall(r'Peak:\s+(-?[\d.]+) dBFS', lo)
if I:
    i, p = float(I[-1]), float(P[-1]) if P else 0
    ok = (W, H) == (1080, 1920) and abs(fps - 30) < .1 and abs(i + 14) <= 2 and p <= -.3
    res[12] = ('PASS' if ok else 'FAIL', f'{W}x{H}, {fps:.0f} fps, {i} LUFS, peak {p} dBFS')
else:
    res[12] = ('FAIL', 'no sound')
for m, t in ((2, 'flat plastic or stretched textures?'), (4, 'reflections natural, nothing mirror-like by mistake?'),
             (6, 'anything floating, passing through or moving unnaturally?'), (11, 'hero whole and large, labels clear of captions, same look throughout?')):
    res[m] = ('LOOK', t)

for m in NAMES:
    if not on[m]:
        res[m] = ('OFF', 'switched off')
    elif str(m) in notes and (res[m][0] != 'FAIL' or m == 7):
        v = str(notes[str(m)]).strip()
        res[m] = (v.split()[0].upper() if v.split() and v.split()[0].upper() in ('PASS', 'FAIL') else 'LOOK', v)
# contact sheet: 20 moments with their times
tiles = []
for q in np.linspace(0, n - 1, 20).astype(int):
    cap.set(cv2.CAP_PROP_POS_FRAMES, int(q)); ok, f = cap.read()
    f = cv2.resize(f, (324, 576), interpolation=cv2.INTER_AREA) if ok else np.zeros((576, 324, 3), np.uint8)
    cv2.putText(f, f'{q / fps:.1f}s', (8, 28), 0, .8, (0, 0, 0), 5); cv2.putText(f, f'{q / fps:.1f}s', (8, 28), 0, .8, (255, 255, 255), 2)
    tiles.append(f)
cv2.imwrite(a.out + '_sheet.jpg', np.vstack([np.hstack(tiles[r:r + 5]) for r in range(0, 20, 5)]), [1, 88])
for m in NAMES:
    print(f'{m:2d} {res[m][0]:4s} {NAMES[m]}: {res[m][1]}')
json.dump({str(m): {'name': NAMES[m], 'status': res[m][0], 'detail': res[m][1]} for m in NAMES}, open(a.out + '.json', 'w'), indent=1)
st = [r[0] for r in res.values()]
print('quality_review:', 'FAIL' if 'FAIL' in st else 'LOOK' if 'LOOK' in st else 'PASS')
sys.exit(1 if 'FAIL' in st else 2 if 'LOOK' in st else 0)
