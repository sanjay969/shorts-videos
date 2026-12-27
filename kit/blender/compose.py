#!/usr/bin/env python3
"""Blender frames + captions + labels + sound -> 1080x1920 mp4, 30 fps.
python3 compose.py frames/ tl.json mix.wav out.mp4 [--labels labels.json] [--accent F5B32E] [--crf 18] [--still 3.2 cover.jpg] [--blur 0.4]
--blur: motion blur, as the part of a frame the shutter stays open (0.4 = default, 0.5 = strong film look, 0 = off). It follows the measured
movement of every pixel in the render, so still things, captions and labels stay sharp.
tl.json comes from ../one-frame/engine/tts.py (word times), mix.wav from your own copy of audio.py.
labels.json: [{"t0":4.1,"t1":7,"text":"1,000 F","x":620,"y":700,"px":420,"py":980,"big":false}]
  x,y = text centre and px,py = the spot it points at (leave px,py out for no line), in 1080x1920 pixels.
  "cut":true = no fade (counters), "size":px, "accent":true = accent colour, "big":true = no box.
  px,py may also be lists with one value per frame of the label, so the line follows a moving object (bpy_extras.object_utils.world_to_camera_view)."""
import argparse, glob, json, subprocess, sys
import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont
ap = argparse.ArgumentParser()
for a in ('frames', 'tl', 'audio', 'out'): ap.add_argument(a)
ap.add_argument('--labels'); ap.add_argument('--accent', default='F5B32E'); ap.add_argument('--crf', default='18'); ap.add_argument('--still', nargs=2); ap.add_argument('--blur', type=float, default=.4)
A = ap.parse_args(); W, H = 1080, 1920
F = sorted(glob.glob(A.frames.rstrip('/') + '/*.png')); T = json.load(open(A.tl)); L = json.load(open(A.labels)) if A.labels else []
N = round(T['total'] * 30)
if len(F) < N and not A.still: sys.exit(f'only {len(F)} of {N} frames are rendered')
acc = tuple(int(A.accent[i:i + 2], 16) for i in (0, 2, 4))
fp = subprocess.run(['fc-match', '-f', '%{file}', 'Montserrat:black'], capture_output=True, text=True).stdout or ''
if 'ontserrat' not in fp: fp = subprocess.run(['fc-match', '-f', '%{file}', 'DejaVu Sans:bold'], capture_output=True, text=True).stdout
def font(s, c={}):
    if s not in c:
        c[s] = ImageFont.truetype(fp, s)
        try: c[s].set_variation_by_axes([900 if s > 60 else 700])  # variable fonts open in their thinnest weight
        except OSError: pass
    return c[s]
sm = lambda u: (lambda u: u * u * (3 - 2 * u))(min(1, max(0, u)))
def overlay(t):
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im); C = T['caps']; used = False
    for n, g in enumerate(C):
        end = min(g[-1][2] + .12, C[n + 1][0][1] - .02 if n + 1 < len(C) else 1e9)
        if not g[0][1] - .02 <= t < end: continue
        s = 92; sp = lambda: font(s).getlength(' ') * 1.05
        while sum(font(s).getlength(w[0]) for w in g) + sp() * (len(g) - 1) > 900: s -= 4
        x = (W - sum(font(s).getlength(w[0]) for w in g) - sp() * (len(g) - 1)) / 2; y = 1330
        for w, a, b, key in g:
            now = a <= t < b; up = 8 * sm(1 - (t - a) / .12) if t >= a else 0
            d.text((x, y - up), w, font=font(s), anchor='ls', fill=(*(acc if key or now else (255, 255, 255)), 255), stroke_width=max(6, s // 11), stroke_fill=(12, 12, 16, 255)); x += font(s).getlength(w) + sp()
        used = True; break
    for l in L:
        if not l['t0'] <= t < l['t1']: continue
        k = 1 if l.get('cut') else min(sm((t - l['t0']) / .3), sm((l['t1'] - t) / .2)); al = int(255 * k); f = font(l.get('size', 120 if l.get('big') else 54)); used = True
        i = int((t - l['t0']) * 30); at = lambda v: v[min(i, len(v) - 1)] if isinstance(v, list) else v
        hw = f.getlength(l['text']) / 2 + 26; hh = f.size * .78; x = min(max(l['x'], 60 + hw), W - 60 - hw); y = l['y']
        if 'px' in l:
            px, py = at(l['px']), at(l['py']); q = (x, y + (hh if py > y else -hh)); e = (q[0] + (px - q[0]) * k, q[1] + (py - q[1]) * k)
            d.line([q, e], fill=(0, 0, 0, al // 2), width=9); d.line([q, e], fill=(*acc, al), width=5); d.ellipse([e[0] - 11, e[1] - 11, e[0] + 11, e[1] + 11], fill=(*acc, al))
        if not l.get('big'): d.rounded_rectangle([x - hw, y - hh, x + hw, y + hh], 18, fill=(14, 15, 19, int(215 * k)))
        d.text((x, y), l['text'], font=f, anchor='mm', fill=(*(acc if l.get('accent') else (255, 255, 255)), al), stroke_width=10 if l.get('big') else 0, stroke_fill=(12, 12, 16, al))
    return np.asarray(im) if used else None
_flow = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
def blurred(i):
    i = min(i, len(F) - 1); v = cv2.imread(F[i])
    if A.blur <= 0 or len(F) < 2: return v
    a, b = (i, i + 1) if i + 1 < len(F) else (i, i - 1)
    g = [cv2.cvtColor(cv2.imread(F[k]), cv2.COLOR_BGR2GRAY) for k in (a, b)]
    f = _flow.calc(g[0], g[1], None); h, w = g[0].shape; X, Y = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32))
    # trust the movement only where the next frame really shows the same thing there (lights switching on are not movement)
    e = cv2.GaussianBlur(cv2.absdiff(g[0], cv2.remap(g[1], X + f[..., 0], Y + f[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)).astype(np.float32), (0, 0), 2)
    f = cv2.GaussianBlur(f * np.clip((26 - e) / 14, 0, 1)[..., None], (0, 0), 2.5); m = np.hypot(f[..., 0], f[..., 1]); f *= np.minimum(1, w * .12 / np.maximum(m, 1e-3))[..., None]
    L = float(np.percentile(m, 99.5)) * A.blur
    if L < .7: return v
    n = int(np.clip(np.ceil(L), 5, 25)) | 1; acc_ = np.zeros(v.shape, np.float32)
    for q in np.linspace(-.5, .5, n): acc_ += cv2.remap(v, X - f[..., 0] * float(q * A.blur), Y - f[..., 1] * float(q * A.blur), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    return np.clip(acc_ / n + .5, 0, 255).astype(np.uint8)
def frame(i):
    v = cv2.resize(blurred(i), (W, H), interpolation=cv2.INTER_LANCZOS4); v = cv2.addWeighted(v, 1.45, cv2.GaussianBlur(v, (0, 0), 1.6), -.45, 0)
    o = overlay(i / 30)
    if o is not None:
        r = np.where(o[..., 3].any(1))[0]
        if len(r):
            y0, y1 = r[0], r[-1] + 1; a = o[y0:y1, :, 3:].astype(np.float32) / 255; v[y0:y1] = (v[y0:y1] * (1 - a) + o[y0:y1, :, 2::-1] * a + .5).astype(np.uint8)
    return cv2.cvtColor(v, cv2.COLOR_BGR2RGB)
if A.still:
    Image.fromarray(frame(round(float(A.still[0]) * 30))).save(A.still[1], quality=93); sys.exit()
p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', '30', '-i', '-', '-i', A.audio, '-c:v', 'libx264', '-crf', A.crf, '-preset', 'medium', '-pix_fmt', 'yuv420p',
                      '-af', 'loudnorm=I=-14:TP=-1.5', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-t', f'{N / 30:.3f}', '-movflags', '+faststart', A.out], stdin=subprocess.PIPE)
for i in range(N): p.stdin.write(frame(i).tobytes())
p.stdin.close(); sys.exit(p.wait())
