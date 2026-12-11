"""Inside Out soundtrack: narration + soft procedural sound effects + a quiet music bed, all made here with numpy.
No samples, no AI audio, no downloads.

  python3 tools/mix.py [project=.]          → data/mix.wav (48 kHz stereo)

Reads data/cues.json (node tools/capture.mjs cues), data/narration.wav if it exists (voice.py or words.py --audio),
and script.json "music": "bed" (the procedural score, default) · "none" · "audio/your-track.mp3" (your own royalty-free
track, any format ffmpeg reads). The music ducks under the voice.

Sound rules (STYLE.md): every effect is soft and rounded, nothing above ~5 kHz, no ticks / hats / glitches / beeps.
Cue types: whoosh slide pop plop gulp boing bubbles sizzle sparkle thud slam tock zip alarm  (+ gain, dur)
"""
import json, subprocess, sys
from pathlib import Path
import numpy as np
from scipy import signal
from scipy.io import wavfile

P = Path(sys.argv[1] if len(sys.argv) > 1 else '.')
SR = 48000
rng = np.random.default_rng(11)
cj = json.loads((P / 'data/cues.json').read_text())
script = json.loads((P / 'script.json').read_text())
DUR = float(cj['duration'])
N = int(DUR * SR) + SR // 10


def lp(x, f, o=2): b, a = signal.butter(o, min(f, SR / 2 - 100) / (SR / 2), 'low'); return signal.lfilter(b, a, x)
def hp(x, f, o=2): b, a = signal.butter(o, f / (SR / 2), 'high'); return signal.lfilter(b, a, x)
def bp(x, f0, f1, o=2): b, a = signal.butter(o, [f0 / (SR / 2), f1 / (SR / 2)], 'band'); return signal.lfilter(b, a, x)
def db(x): return 10 ** (x / 20)
def tt(d): return np.arange(int(d * SR)) / SR
def env(n, a=0.005, r=None):
    """attack a seconds then exponential release over the rest"""
    e = np.ones(n); na = max(1, int(a * SR)); e[:na] = np.linspace(0, 1, na)
    rest = n - na; e[na:] = np.exp(-np.linspace(0, r or 5, rest)) if rest > 0 else 1; return e
def sweep(f0, f1, d, shape='exp'):
    t = tt(d); f = f0 * (f1 / f0) ** (t / d) if shape == 'exp' else f0 + (f1 - f0) * t / d
    return np.sin(2 * np.pi * np.cumsum(f) / SR)
def noise(d): return rng.standard_normal(int(d * SR))


# ---------- the effects ----------
def whoosh(d=0.38, **_):
    n = noise(d); lo, hi = lp(n, 500), lp(n, 2200)
    k = np.sin(np.pi * np.linspace(0, 1, len(n))); x = (lo * (1 - k) + hi * k) * k ** 1.5
    return x / (np.abs(x).max() + 1e-9) * 0.5
def slide(d=1.0, **_):
    n = lp(noise(d), 700); e = np.sin(np.pi * np.linspace(0, 1, len(n))) ** 2
    return n / (np.abs(n).max() + 1e-9) * e * 0.35 + sweep(260, 120, d) * e * 0.08
def pop(**_): x = sweep(560, 240, 0.11) * env(int(0.11 * SR), 0.002, 6); return lp(x, 3000) * 0.7
def plop(**_): x = sweep(700, 180, 0.14) * env(int(0.14 * SR), 0.002, 5); return lp(x, 2500) * 0.6
def gulp(**_):
    a = sweep(320, 140, 0.16) * env(int(0.16 * SR), 0.01, 4); b = sweep(240, 90, 0.2) * env(int(0.2 * SR), 0.01, 4)
    x = np.concatenate([a, np.zeros(int(0.04 * SR)), b]); return lp(x, 1800) * 0.8
def boing(**_):
    d = 0.42; t = tt(d); f = 200 * (1 + 0.6 * t / d) * (1 + 0.08 * np.sin(2 * np.pi * 18 * t))
    return lp(np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.004, 4), 2000) * 0.55
def bubbles(d=2.0, **_):
    x = np.zeros(int(d * SR))
    for _ in range(int(d * 7)):
        st = rng.integers(0, max(1, len(x) - int(0.08 * SR))); f = rng.uniform(380, 900); b = sweep(f, f * 1.6, 0.06) * env(int(0.06 * SR), 0.003, 5)
        x[st:st + len(b)] += b * rng.uniform(0.2, 0.5)
    return lp(x, 2500) * 0.5
def sizzle(d=1.0, **_):
    n = bp(noise(d), 1800, 4500); crack = (rng.random(len(n)) < 0.002).astype(float); crack = lp(crack, 300) * 40
    e = np.minimum(1, np.linspace(0, 6, len(n))) * np.linspace(1, 0.2, len(n)); return n * (0.4 + crack) * e * 0.12
def sparkle(d=1.2, **_):
    notes = [784, 880, 1047, 1175, 1319, 1568]; x = np.zeros(int(d * SR) + SR // 2)
    for k, f in enumerate(notes):
        st = int(k * d / len(notes) * SR); n = int(0.4 * SR); t = tt(0.4)
        x[st:st + n] += (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * env(n, 0.004, 6) * 0.22
    return lp(x, 4500)
def thud(**_):
    d = 0.35; t = tt(d); x = np.sin(2 * np.pi * (70 + 40 * np.exp(-t * 30)) * t) * env(len(t), 0.002, 7)
    return x * 0.9 + lp(noise(d), 220) * env(len(t), 0.001, 12) * 0.3
def slam(**_):
    d = 0.5; t = tt(d); x = np.sin(2 * np.pi * (60 + 60 * np.exp(-t * 25)) * t) * env(len(t), 0.002, 6)
    return np.tanh(1.6 * (x + lp(noise(d), 1200) * env(len(t), 0.001, 10) * 0.6)) * 0.9
def tock(**_): d = 0.09; t = tt(d); return (np.sin(2 * np.pi * 420 * t) + 0.3 * np.sin(2 * np.pi * 840 * t)) * env(len(t), 0.001, 9) * 0.35
def zip_(**_):
    d = 0.32; n = bp(noise(d), 400, 3000); k = np.linspace(0, 1, len(n))
    return (n / (np.abs(n).max() + 1e-9) * 0.35 + sweep(300, 1100, d) * 0.12) * np.sin(np.pi * k) ** 1.2
def alarm(d=2.0, **_):
    x = np.zeros(int(d * SR)); one = np.sin(2 * np.pi * 150 * tt(0.22)) * env(int(0.22 * SR), 0.02, 5)
    for st in np.arange(0, d - 0.25, 0.5): i = int(st * SR); x[i:i + len(one)] += one
    return lp(x, 900) * 0.55

def inhale(d=1.0, **_):
    n = bp(noise(d), 300, 2600); k = np.linspace(0, 1, len(n)); e = np.sin(np.pi * np.minimum(1, k * 1.15)) ** 1.5 * (0.6 + 0.4 * k)
    return n / (np.abs(n).max() + 1e-9) * e * 0.5
def heartbeat(**_):
    one = lambda d, f: np.sin(2 * np.pi * f * tt(d)) * env(int(d * SR), 0.004, 7)
    x = np.concatenate([one(0.16, 58), np.zeros(int(0.09 * SR)), one(0.2, 52) * 0.75]); return lp(x, 300) * 1.0

def ding(**_):
    t = tt(1.4); x = sum(np.sin(2 * np.pi * f * t) * g for f, g in [(1318, 1), (2637, 0.35), (3951, 0.12)]) * env(len(t), 0.002, 4); return x * 0.5
def chirp(d=1.0, **_):
    x = np.zeros(int(d * SR))
    for k, st in enumerate(np.arange(0, d - 0.12, 0.17)):
        i = int(st * SR); c = sweep(3200 + (k % 3) * 300, 4400, 0.08) * env(int(0.08 * SR), 0.004, 6); x[i:i + len(c)] += c[:len(x) - i] * (0.6 + 0.4 * rng.random())
    return x * 0.4
def chug(d=2.0, **_):
    x = np.zeros(int(d * SR)); one = bp(noise(0.14), 200, 1600) * env(int(0.14 * SR), 0.005, 6)
    for k, st in enumerate(np.arange(0, d - 0.15, 0.22)): i = int(st * SR); x[i:i + len(one)] += one * (1 if k % 2 == 0 else 0.6)
    return x * 0.7
def stampit(**_):
    t = tt(0.18); x = np.sin(2 * np.pi * 95 * t) * env(len(t), 0.001, 10) + bp(noise(0.18), 1500, 5000) * env(len(t), 0.001, 14) * 0.6; return x * 0.9

def riser(d=1.5, **_):
    n = noise(d); k = np.linspace(0, 1, len(n)); x = np.zeros(len(n)); b = int(len(n) / 8)
    for j in range(8): seg_ = n[j * b:(j + 1) * b]; x[j * b:j * b + len(seg_)] = bp(seg_, 300 + 500 * j, 900 + 900 * j)
    x = x * k ** 2 + sweep(180, 900, d) * k ** 2.5 * 0.25
    return x / (np.abs(x).max() + 1e-9) * 0.6
def boom(**_):
    d = 0.9; t = tt(d); x = np.sin(2 * np.pi * (55 * t - 15 * t * t)) * np.exp(-t * 4.5) + lp(noise(d), 300) * np.exp(-t * 7) * 0.5
    return x / (np.abs(x).max() + 1e-9)
FX = dict(riser=riser, boom=boom, ding=ding, chirp=chirp, chug=chug, stamp=stampit, inhale=inhale, heartbeat=heartbeat, whoosh=whoosh, slide=slide, pop=pop, plop=plop, gulp=gulp, boing=boing, bubbles=bubbles, sizzle=sizzle,
          sparkle=sparkle, thud=thud, slam=slam, tock=tock, zip=zip_, alarm=alarm)
LEVEL = dict(riser=-16, boom=-8, ding=-17, chirp=-19, chug=-20, stamp=-12, inhale=-15, heartbeat=-8, whoosh=-17, slide=-19, pop=-14, plop=-15, gulp=-11, boing=-15, bubbles=-21, sizzle=-18, sparkle=-17,
             thud=-11, slam=-9, tock=-18, zip=-14, alarm=-17)


# ---------- the music bed: soft pad + plucked arpeggio, 100 BPM, I–vi–IV–V ----------
def music_bed():
    bpm = 100; beat = 60 / bpm; bar = beat * 4
    chords = [[261.6, 329.6, 392.0], [220.0, 261.6, 329.6], [174.6, 220.0, 261.6], [196.0, 246.9, 293.7]]
    x = np.zeros(N)
    nb = int(np.ceil(DUR / bar)) + 1
    for b in range(nb):
        ch = chords[b % 4]; st = int(b * bar * SR); n = int(bar * SR)
        if st >= N: break
        t = tt(bar); e = np.minimum(1, t / 0.4) * np.minimum(1, (bar - t) / 0.4)
        pad = sum(np.sin(2 * np.pi * f / 2 * t) + 0.25 * np.sin(2 * np.pi * f * t) for f in ch) * e * 0.10
        x[st:st + n] += pad[:max(0, min(n, N - st))]
        for k in range(8):                                                       # eighth-note pluck arpeggio
            f = ch[[0, 1, 2, 1, 2, 0, 1, 2][k]] * (2 if k % 4 == 2 else 1); ps = st + int(k * beat / 2 * SR); pn = int(0.5 * SR)
            if ps + pn >= N: continue
            pt = tt(0.5); pl = (np.sin(2 * np.pi * f * pt) + 0.35 * np.sin(4 * np.pi * f * pt)) * env(pn, 0.003, 7) * 0.12
            x[ps:ps + pn] += pl
    x = lp(x, 3200)
    fade = np.ones(N); fo = int(1.2 * SR); fade[-fo:] = np.linspace(1, 0, fo)
    return x / (np.abs(x).max() + 1e-9) * fade

def music_bounce():
    """light comedy: oom-pah bass + staccato plucked melody, 118 BPM, major (script.json "music": "bounce")"""
    bpm = 118; beat = 60 / bpm; x = np.zeros(N)
    prog = [(130.8, [261.6, 329.6, 392.0]), (174.6, [261.6, 349.2, 440.0]), (196.0, [246.9, 293.7, 392.0]), (130.8, [261.6, 329.6, 392.0])]
    mel = [0, 2, 1, 2, 0, 1, 2, 1]
    pl = lambda f, d, g: (np.sin(2 * np.pi * f * tt(d)) + 0.4 * np.sin(4 * np.pi * f * tt(d)) + 0.15 * np.sin(6 * np.pi * f * tt(d))) * env(int(d * SR), 0.003, 9) * g
    for k in range(int(DUR / beat) + 1):
        bass, ch = prog[(k // 8) % 4]; i = int(k * beat * SR)
        b = pl(bass if k % 2 == 0 else bass * 1.5, 0.3, 0.35) if k % 2 == 0 else pl(ch[0] / 2 * 1.5, 0.22, 0.18)
        if i + len(b) < N: x[i:i + len(b)] += b
        if k % 2 == 1:
            c = sum(pl(f, 0.16, 0.07) for f in ch)
            if i + len(c) < N: x[i:i + len(c)] += c
        f = ch[mel[k % 8]] * 2; m = pl(f, 0.18, 0.09); j = i + int(beat / 2 * SR) if k % 4 == 3 else i
        if j + len(m) < N and k % 8 not in (3, 7): x[j:j + len(m)] += m
    x = lp(x, 4200); fade = np.ones(N); fo = int(1.2 * SR); fade[-fo:] = np.linspace(1, 0, fo)
    return x / (np.abs(x).max() + 1e-9) * fade

def music_musicbox():
    """winter music box: slow celesta notes in E minor, soft airy wind, 80 BPM (script.json "music": "musicbox")"""
    t = np.arange(N) / SR; beat = 60 / 80; x = lp(rng.standard_normal(N), 700) * (0.25 + 0.2 * np.sin(2 * np.pi * t / 6) ** 2)
    seq = [659.3, 987.8, 784.0, 987.8, 523.3, 784.0, 659.3, 784.0, 587.3, 880.0, 740.0, 880.0, 493.9, 740.0, 622.3, 740.0]
    k = 0
    while k * beat / 2 < DUR:
        i = int(k * beat / 2 * SR); nt = tt(1.4); f = seq[k % 16]
        y = (np.sin(2 * np.pi * f * nt) + 0.3 * np.sin(2 * np.pi * f * 3.01 * nt) * np.exp(-nt * 9)) * env(len(nt), 0.003, 4.5) * (0.5 if k % 4 == 0 else 0.32)
        if k % 8 == 0: y = y + np.sin(2 * np.pi * seq[k % 16] / 4 * nt) * env(len(nt), 0.05, 2) * 0.45
        n = min(len(y), N - i)
        if n > 0: x[i:i + n] += y[:n]
        k += 1
    x = lp(x, 5000); fade = np.ones(N); fo = int(0.8 * SR); fade[-fo:] = np.linspace(1, 0, fo)
    return x / (np.abs(x).max() + 1e-9) * fade

def music_tension():
    """low drone + slow minor pulse, for mysterious / tense explainers (script.json "music": "tension")"""
    t = np.arange(N) / SR; x = np.zeros(N)
    for f, g in [(55, 0.5), (82.4, 0.3), (110, 0.2), (130.8, 0.12)]: x += np.sin(2 * np.pi * f * t + np.sin(t * 0.3) * 0.5) * g
    x *= 0.55 + 0.45 * np.sin(2 * np.pi * t / 8) ** 2
    beat = 60 / 84; ping = lambda f: (np.sin(2 * np.pi * f * tt(1.2)) + 0.3 * np.sin(4 * np.pi * f * tt(1.2))) * env(int(1.2 * SR), 0.01, 5)
    seq = [220.0, 261.6, 196.0, 174.6]
    for k in range(int(DUR / (beat * 2))):
        i = int(k * beat * 2 * SR); pg = ping(seq[(k // 2) % 4]) * 0.35
        if i + len(pg) < N: x[i:i + len(pg)] += pg
    x = lp(x, 2200); fade = np.ones(N); fo = int(1.5 * SR); fade[-fo:] = np.linspace(1, 0, fo); fi = int(0.8 * SR); fade[:fi] *= np.linspace(0, 1, fi)
    return x / (np.abs(x).max() + 1e-9) * fade

def music_folk():
    """Appalachian-style folk elegy: fingerpicked D-minor guitar-ish plucks (Travis pattern), soft cello drone, wind, 72 BPM"""
    t = np.arange(N) / SR; x = np.zeros(N); beat = 60 / 72
    prog = [[146.8, 174.6, 220.0], [116.5, 146.8, 174.6], [130.8, 164.8, 196.0], [110.0, 138.6, 164.8]]   # Dm Bb C A
    def pluck(f, d=1.6):
        n = int(d * SR); tt_ = np.arange(n) / SR; y = sum((0.6 ** h) * np.sin(2 * np.pi * f * (h + 1) * tt_) for h in range(4))
        return y * np.exp(-tt_ * 3.2) * np.minimum(1, tt_ / 0.004)
    pat = [0, 2, 1, 2, 0, 2, 1, 2]
    for k in range(int(DUR / (beat / 2)) + 1):
        ch = prog[(k // 16) % 4]; i = int(k * beat / 2 * SR); f = ch[pat[k % 8]] * (2 if pat[k % 8] else 1)
        g = 0.16 if k % 8 == 0 else 0.1; y = pluck(f) * g
        if k % 8 == 0: y = y + pluck(ch[0] / 2, 1.6) * 0.2
        n = min(len(y), N - i)
        if n > 0: x[i:i + n] += y[:n]
    cello = np.zeros(N)
    for b in range(int(DUR / (beat * 8)) + 1):
        ch = prog[b % 4]; st = int(b * beat * 8 * SR); n = int(beat * 8 * SR); n2 = max(0, min(n, N - st))
        if n2 <= 0: break
        tb = np.arange(n) / SR; e = np.minimum(1, tb / 1.5) * np.minimum(1, (beat * 8 - tb) / 1.5)
        cello[st:st + n2] += (np.sin(2 * np.pi * ch[0] / 2 * tb * (1 + 0.002 * np.sin(tb * 5))) * e * 0.22)[:n2]
    wind = bp(rng.standard_normal(N), 300, 1200) * (0.5 + 0.5 * np.sin(2 * np.pi * t / 11) ** 2) * 0.05
    x = lp(x, 3000) + lp(cello, 900) + wind
    fade = np.ones(N); fo = int(2.0 * SR); fade[-fo:] = np.linspace(1, 0, fo); fi = int(0.4 * SR); fade[:fi] *= np.linspace(0, 1, fi)
    return x / (np.abs(x).max() + 1e-9) * fade

def music_pulse():
    """cold low pulsing drone (sub + detuned saw-ish pad, heartbeat-like 64 BPM pulse, airy hiss), no melody — for tense science (script.json "music": "pulse")"""
    t = np.arange(N) / SR; x = np.zeros(N)
    for f, g in [(41.2, 0.55), (61.7, 0.3), (82.4, 0.22), (123.5, 0.08)]:
        x += (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 1.003 * t * 2)) * g
    beat = 60 / 64; pulse = np.zeros(N)
    for k in range(int(DUR / beat) + 1):
        for o, a in [(0, 1.0), (0.22, 0.6)]:
            i = int((k * beat + o) * SR); d = int(0.35 * SR); n = min(d, N - i)
            if n > 0: tb = np.arange(n) / SR; pulse[i:i + n] += np.sin(2 * np.pi * 52 * tb) * np.exp(-tb * 14) * a
    air = hp(rng.standard_normal(N), 4000) * (0.4 + 0.6 * np.sin(2 * np.pi * t / 6) ** 2) * 0.03
    x = lp(x, 900) * (0.6 + 0.4 * np.sin(2 * np.pi * t / 7) ** 2) + pulse * 0.6 + air
    fade = np.ones(N); fo = int(1.5 * SR); fade[-fo:] = np.linspace(1, 0, fo); fi = int(0.3 * SR); fade[:fi] *= np.linspace(0, 1, fi)
    return x / (np.abs(x).max() + 1e-9) * fade

def music_pluck():
    """light suspense pluck: muted staccato pizzicato in A minor, 96 BPM, soft bass on 1 (script.json "music": "pluck")"""
    t = np.arange(N) / SR; x = np.zeros(N); beat = 60 / 96
    def pz(f, d=0.35):
        n = int(d * SR); tb = np.arange(n) / SR; y = sum((0.5 ** h) * np.sin(2 * np.pi * f * (h + 1) * tb) for h in range(3))
        return y * np.exp(-tb * 11) * np.minimum(1, tb / 0.003)
    mel = [440, 0, 523.3, 440, 0, 392, 349.2, 0, 440, 0, 523.3, 587.3, 0, 523.3, 440, 0]
    bass = [110, 87.3, 98, 82.4]
    for k in range(int(DUR / (beat / 2)) + 1):
        i = int(k * beat / 2 * SR); f = mel[k % 16]
        if f: y = pz(f) * 0.12; n = min(len(y), N - i); x[i:i + n] += y[:n] if n > 0 else 0
        if k % 8 == 0:
            y = pz(bass[(k // 16) % 4], 0.9) * 0.3; n = min(len(y), N - i)
            if n > 0: x[i:i + n] += y[:n]
    x = lp(x, 3500) + lp(rng.standard_normal(N), 200) * 0.02
    fade = np.ones(N); fo = int(1.5 * SR); fade[-fo:] = np.linspace(1, 0, fo); fi = int(0.2 * SR); fade[:fi] *= np.linspace(0, 1, fi)
    return x / (np.abs(x).max() + 1e-9) * fade

def music_marimba():
    """bright plucky marimba, 112 BPM, F major, wooden mallet tone + soft shaker (script.json "music": "marimba")"""
    t = np.arange(N) / SR; x = np.zeros(N); beat = 60 / 112
    def mb(f, d=0.45, g=1.0):
        n = int(d * SR); tb = np.arange(n) / SR; y = np.sin(2 * np.pi * f * tb) + 0.25 * np.sin(2 * np.pi * f * 4 * tb) * np.exp(-tb * 40) + 0.12 * np.sin(2 * np.pi * f * 10 * tb) * np.exp(-tb * 80)
        return y * np.exp(-tb * 9) * np.minimum(1, tb / 0.002) * g
    prog = [[349.2, 440.0, 523.3], [293.7, 349.2, 440.0], [233.1, 293.7, 349.2], [261.6, 329.6, 392.0]]
    pat = [0, 2, 1, 2, 0, 1, 2, 1]
    for k in range(int(DUR / (beat / 2)) + 1):
        ch = prog[(k // 8) % 4]; i = int(k * beat / 2 * SR); f = ch[pat[k % 8]] * (2 if k % 4 == 3 else 1)
        if k % 8 in (5,): continue
        y = mb(f, 0.4, 0.13 if k % 2 == 0 else 0.09); n = min(len(y), N - i)
        if n > 0: x[i:i + n] += y[:n]
        if k % 4 == 0:
            y = mb(ch[0] / 2, 0.7, 0.22); n = min(len(y), N - i)
            if n > 0: x[i:i + n] += y[:n]
    sh = np.zeros(N)
    for k in range(int(DUR / (beat / 2)) + 1):
        i = int(k * beat / 2 * SR); n = min(int(0.06 * SR), N - i)
        if n > 0: sh[i:i + n] += rng.standard_normal(n) * np.exp(-np.arange(n) / SR * 60) * (0.5 if k % 2 else 0.25)
    x = lp(x, 5000) + hp(sh, 6000) * 0.05
    fade = np.ones(N); fo = int(1.4 * SR); fade[-fo:] = np.linspace(1, 0, fo); fi = int(0.05 * SR); fade[:fi] *= np.linspace(0, 1, fi)
    return x / (np.abs(x).max() + 1e-9) * fade

def music_brass():
    """low brass stabs + clock ticking, D minor, 80 BPM; a big swell; for historic disasters (script.json "music": "brass")"""
    t = np.arange(N) / SR; x = np.zeros(N); beat = 60 / 80
    def horn(f, d=1.2, g=1.0):
        n = int(d * SR); tb = np.arange(n) / SR; ph = 2 * np.pi * f * tb * (1 + 0.003 * np.sin(tb * 30))
        y = sum((0.75 ** h) * np.sin(ph * (h + 1)) for h in range(7)); e = np.minimum(1, tb / 0.06) * np.exp(-tb * 1.6)
        return lp(y * e, 1400) * g
    chords = [[73.4, 110.0, 146.8], [58.3, 87.3, 116.5], [65.4, 98.0, 130.8], [55.0, 82.4, 110.0]]
    for b in range(int(DUR / (beat * 4)) + 1):
        ch = chords[b % 4]; i = int(b * beat * 4 * SR)
        for o, g in [(0, 0.5), (beat * 2.5, 0.3)]:
            j = i + int(o * SR); y = sum(horn(f, 1.4, g / 3) for f in ch); n = min(len(y), N - j)
            if n > 0: x[j:j + n] += y[:n]
    tick = np.zeros(N)
    for k in range(int(DUR / (beat / 2)) + 1):
        i = int(k * beat / 2 * SR); n = min(int(0.03 * SR), N - i)
        if n > 0: tb = np.arange(n) / SR; tick[i:i + n] += np.sin(2 * np.pi * (2200 if k % 2 else 1700) * tb) * np.exp(-tb * 250) * 0.5
    x = x + tick * 0.35 + lp(rng.standard_normal(N), 120) * 0.04
    fade = np.ones(N); fo = int(1.5 * SR); fade[-fo:] = np.linspace(1, 0, fo); fi = int(0.05 * SR); fade[:fi] *= np.linspace(0, 1, fi)
    return x / (np.abs(x).max() + 1e-9) * fade

def music_hum():
    """cargo-hold bed: turboprop/jet engine hum + wood creaks; a low 70 BPM pulse fades in after ~8 s (script.json "music": "hum")"""
    t = np.arange(N) / SR
    hum = sum(np.sin(2 * np.pi * f * t + 0.3 * np.sin(t * 0.7 + f)) * g for f, g in [(48, 0.5), (96, 0.25), (144, 0.12), (61, 0.2)])
    hum = hum * (0.8 + 0.2 * np.sin(2 * np.pi * t / 5)) + lp(rng.standard_normal(N), 400) * 0.6
    cr = np.zeros(N)
    for k in range(int(DUR / 2.3) + 1):
        i = int((k * 2.3 + rnd_(k) * 1.2) * SR); n = min(int(0.35 * SR), N - i)
        if n > 0: tb = np.arange(n) / SR; cr[i:i + n] += bp(rng.standard_normal(n), 300, 900) * np.sin(np.pi * tb / 0.35) * np.abs(np.sin(2 * np.pi * 23 * tb)) * 0.9
    beat = 60 / 70; pulse = np.zeros(N)
    for k in range(int(DUR / beat) + 1):
        i = int(k * beat * SR); n = min(int(0.4 * SR), N - i)
        if n > 0: tb = np.arange(n) / SR; pulse[i:i + n] += np.sin(2 * np.pi * 55 * tb) * np.exp(-tb * 10)
    pg = np.clip((t - 8) / 3, 0, 1)
    x = lp(hum, 600) * 0.6 + cr * 0.25 + pulse * pg * 0.8
    fade = np.ones(N); fo = int(1.2 * SR); fade[-fo:] = np.linspace(1, 0, fo); fi = int(0.05 * SR); fade[:fi] *= np.linspace(0, 1, fi)
    return x / (np.abs(x).max() + 1e-9) * fade

def music_strings():
    """solemn string ensemble: slow bowed chords in D minor/F, soft solo violin line, distant harbor swell, 56 BPM (script.json "music": "strings")"""
    t = np.arange(N) / SR; beat = 60 / 56; bar = beat * 4; x = np.zeros(N)
    prog = [[146.8, 220.0, 293.7, 349.2], [116.5, 233.1, 293.7, 349.2], [174.6, 220.0, 261.6, 349.2], [130.8, 196.0, 261.6, 329.6], [98.0, 233.1, 293.7, 392.0], [110.0, 220.0, 277.2, 329.6]]
    mel = [587.3, 523.3, 440.0, 392.0, 466.2, 440.0, 523.3, 587.3, 698.5, 587.3, 523.3, 440.0]
    def bow(f, d, g, att=1.2):
        n = int(d * SR); tb = np.arange(n) / SR; ph = 2 * np.pi * f * tb + 0.004 * f / 5.2 * np.sin(2 * np.pi * 5.2 * tb)
        y = sum(np.sin(ph * h) / h ** 1.35 for h in range(1, 7)) + sum(np.sin(ph * h * 1.004) / h ** 1.5 for h in range(1, 5))
        return y * np.minimum(1, tb / att) * np.minimum(1, np.maximum(0, (d - tb)) / 1.1) * g
    def put(y, at):
        i = int(at * SR); n = min(len(y), N - i)
        if n > 0: x[i:i + n] += y[:n]
    for b in range(int(DUR / (bar * 1)) + 1):
        for k, f in enumerate(prog[b % len(prog)]): put(bow(f, bar + 0.9, 0.09 if k else 0.15), b * bar)
        if b % 4 >= 2: put(bow(mel[(b * 2) % 12], beat * 2.2, 0.06, 0.6), b * bar); put(bow(mel[(b * 2 + 1) % 12], beat * 2.2, 0.055, 0.6), b * bar + beat * 2)
    sea = lp(rng.standard_normal(N), 260) * (0.4 + 0.6 * np.sin(2 * np.pi * t / 9) ** 2) * 0.12
    x = lp(x, 2400) + sea
    fade = np.ones(N); fo = int(3.0 * SR); fade[-fo:] = np.linspace(1, 0, fo); fi = int(0.5 * SR); fade[:fi] *= np.linspace(0, 1, fi)
    return x / (np.abs(x).max() + 1e-9) * fade

def rnd_(i): v = np.sin(i * 127.1 + 311.7) * 43758.5453; return v - np.floor(v)

def load_audio(f):
    out = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    a = np.frombuffer(out, dtype=np.float32).reshape(-1, 2).astype(np.float64); return a


mix = np.zeros((N, 2))
def music_swing():
    """1940s swing: brushed snare shuffle + walking upright bass, kick and backbeat snare join after 7 s, 132 BPM (script.json "music": "swing")"""
    x = np.zeros(N); beat = 60 / 132; sw = beat * 2 / 3
    def hit(i, y, g):
        n = min(len(y), N - i)
        if n > 0 and i >= 0: x[i:i + n] += y[:n] * g
    brush = bp(noise(0.16), 2500, 7500) * env(int(0.16 * SR), 0.004, 9)
    snare = (bp(noise(0.2), 1200, 6000) * env(int(0.2 * SR), 0.001, 16) + np.sin(2 * np.pi * 190 * tt(0.2)) * env(int(0.2 * SR), 0.001, 22) * 0.5)
    kt = tt(0.3); kick = np.sin(2 * np.pi * (48 * kt + 40 * (1 - np.exp(-kt * 30)) / 30)) * np.exp(-kt * 14)
    walk = [130.8, 146.8, 164.8, 196.0, 220.0, 196.0, 164.8, 146.8]
    def bass(f, d=0.34):
        n = int(d * SR); tb = np.arange(n) / SR; return (np.sin(2 * np.pi * f * tb) + 0.4 * np.sin(4 * np.pi * f * tb)) * np.exp(-tb * 7) * np.minimum(1, tb / 0.004)
    nb = int(DUR / beat) + 2; drums_on = 7.0
    for b in range(nb):
        t0 = b * beat; i = int(t0 * SR)
        hit(i, bass(walk[b % 8] / 2, 0.4), 0.35)
        hit(i, brush, 0.10)                                              # ride-ish brush on the beat
        hit(int((t0 + sw) * SR), brush, 0.07)                            # swung upbeat
        if t0 >= drums_on:
            if b % 2 == 0: hit(i, kick, 0.55)
            else: hit(i, snare, 0.38)
            hit(int((t0 + sw) * SR), snare, 0.10) if b % 4 == 3 else None
    x = lp(x, 6000)
    fade = np.ones(N); fo = int(1.2 * SR); fade[-fo:] = np.linspace(1, 0, fo); fi = int(0.15 * SR); fade[:fi] *= np.linspace(0, 1, fi)
    return x / (np.abs(x).max() + 1e-9) * fade

def music_ragtime():
    """1904 saloon ragtime: stride left hand + syncopated right-hand tack piano, 104 BPM (script.json "music": "ragtime")"""
    x = np.zeros(N); beat = 60 / 104
    def note(f, d, g, at):
        n = int(d * SR); tb = np.arange(n) / SR
        y = (np.sin(2*np.pi*f*tb) + 0.5*np.sin(2*np.pi*f*2.004*tb) + 0.22*np.sin(2*np.pi*f*3.01*tb)) * np.exp(-tb*6.5) * np.minimum(1, tb/0.003)
        i = int(at*SR); k = min(n, N-i)
        if k > 0: x[i:i+k] += y[:k]*g
    prog = [(65.4,[261.6,329.6,392]), (87.3,[261.6,349.2,440]), (73.4,[246.9,293.7,392]), (65.4,[261.6,329.6,392])]
    mel = [659.3,784,880,784,659.3,587.3,523.3,587.3, 698.5,880,1046.5,880,698.5,659.3,587.3,523.3]
    for b in range(int(DUR/beat)+2):
        bass, ch = prog[(b//4) % 4]; t0 = b*beat
        if b % 2 == 0: note(bass*(1.5 if b % 4 == 2 else 1), 0.45, 0.8, t0)
        else:
            for f in ch: note(f, 0.28, 0.22, t0)
        for j, off in enumerate([0, 0.75, 1.5]):
            if b % 2 == 0: note(mel[(b//2*3+j) % 16], 0.3, 0.2, t0+off*beat/1.0)
    x = lp(x, 4500)
    fade = np.ones(N); fo = int(1.0*SR); fade[-fo:] = np.linspace(1,0,fo)
    return x / (np.abs(x).max()+1e-9) * fade

def music_waltz():
    """snowy small-town waltz: soft tuba oom-pah-pah + glockenspiel tune, 3/4 at 138 BPM (script.json "music": "waltz")"""
    x = np.zeros(N); beat = 60 / 138
    def note(f, d, g, at, dec, h2):
        n = int(d * SR); tb = np.arange(n) / SR
        y = (np.sin(2*np.pi*f*tb) + h2*np.sin(2*np.pi*f*2.76*tb)) * np.exp(-tb*dec) * np.minimum(1, tb/0.006)
        i = int(at*SR); k = min(n, N-i)
        if k > 0: x[i:i+k] += y[:k]*g
    prog = [(98.0,[246.9,293.7]), (130.8,[261.6,329.6]), (146.8,[220.0,293.7]), (98.0,[246.9,293.7])]
    mel = [784,0,987.8, 1046.5,987.8,784, 880,0,740, 784,0,0, 987.8,0,1174.7, 1318.5,1174.7,1046.5, 880,987.8,880, 784,0,0]
    for b in range(int(DUR/beat)+2):
        bass, ch = prog[(b//3) % 4]; t0 = b*beat
        if b % 3 == 0: note(bass, 0.5, 0.75, t0, 5.0, 0.05)
        else:
            for f in ch: note(f, 0.24, 0.2, t0, 11.0, 0.0)
        if mel[b % 24]: note(mel[b % 24], 0.9, 0.2, t0, 4.5, 0.18)
    x = lp(x, 4800)
    fade = np.ones(N); fo = int(1.0*SR); fade[-fo:] = np.linspace(1,0,fo)
    return x / (np.abs(x).max()+1e-9) * fade

def music_rocket():
    """1950s test-range surf drive: rolling floor toms, tremolo twang bass riff and a theremin lead, 150 BPM (script.json "music": "rocket")"""
    x = np.zeros(N); beat = 60 / 150
    def add(i, y, g):
        k = min(len(y), N - i)
        if k > 0 and i >= 0: x[i:i + k] += y[:k] * g
    def tom(f):
        tb = np.arange(int(0.22 * SR)) / SR; return np.sin(2*np.pi*(f*tb + 30*(1-np.exp(-tb*25))/25)) * np.exp(-tb*15)
    riff = [82.4, 82.4, 98.0, 82.4, 110.0, 82.4, 123.5, 116.5]
    for b in range(int(DUR / beat * 2) + 2):
        at = int(b * beat / 2 * SR); tb = np.arange(int(0.19 * SR)) / SR; f = riff[b % 8] * (1.335 if (b // 16) % 4 == 2 else 1)
        tw = (np.sin(2*np.pi*f*tb) + 0.6*np.sin(4*np.pi*f*tb) + 0.35*np.sin(6*np.pi*f*tb)) * np.exp(-tb*11) * np.minimum(1, tb/0.003) * (1 + 0.5*np.sin(2*np.pi*14*tb))
        add(at, tw, 0.42)
        add(at, tom(78 if b % 4 == 0 else 112), 0.55 if b % 4 == 0 else 0.22 if b % 2 else 0.34)
    mel = [659.3, 784.0, 740.0, 587.3, 659.3, 987.8, 880.0, 784.0]
    d = beat * 4
    for m in range(int(DUR / d) + 1):
        tb = np.arange(int(d * SR)) / SR; f = mel[m % 8]
        ph = 2*np.pi*np.cumsum(f * (1 + 0.012*np.sin(2*np.pi*5.5*tb))) / SR
        add(int(m * d * SR), np.sin(ph) * np.minimum(1, tb/0.25) * np.minimum(1, (d - tb)/0.2), 0.16)
    x = lp(x, 4800)
    fade = np.ones(N); fo = int(1.0*SR); fade[-fo:] = np.linspace(1, 0, fo)
    return x / (np.abs(x).max()+1e-9) * fade

# voice
vf = P / 'data/narration.wav'
voice = None
if vf.exists():
    v = load_audio(vf)[:N]; voice = np.zeros((N, 2)); voice[:len(v)] = v
    rms = np.sqrt(np.mean(voice ** 2) + 1e-12); voice *= db(-19) / rms
    mix += voice
# music
mus = script.get('music', 'bed')
if mus and mus != 'none':
    m = music_rocket() if mus == 'rocket' else music_waltz() if mus == 'waltz' else music_ragtime() if mus == 'ragtime' else music_strings() if mus == 'strings' else music_musicbox() if mus == 'musicbox' else music_bed() if mus == 'bed' else music_folk() if mus == 'folk' else music_tension() if mus == 'tension' else music_bounce() if mus == 'bounce' else music_pulse() if mus == 'pulse' else music_pluck() if mus == 'pluck' else music_swing() if mus == 'swing' else music_marimba() if mus == 'marimba' else music_brass() if mus == 'brass' else music_hum() if mus == 'hum' else None
    if m is None:
        a = load_audio(P / mus)[:N]; m = np.zeros(N); m[:len(a)] = a.mean(1); m /= np.abs(m).max() + 1e-9
    for a, b in script.get('music_mute', []):                                    # silence windows (e.g. drop out on a reveal word)
        tb = np.arange(N) / SR; g = np.clip(np.minimum((tb - a) / 0.08, (b - tb) / 0.4), 0, 1); m = m * (1 - g)
    m = np.stack([m, m], 1) * db(-24 if voice is not None else -20)
    if voice is not None:                                                        # duck under the voice
        lev = np.abs(voice.mean(1)); lev = signal.lfilter([1 - 0.9995], [1, -0.9995], lev); lev /= lev.max() + 1e-9
        m *= (1 - 0.55 * np.clip(lev * 3, 0, 1))[:, None]
    mix += m
# effects
for c in cj['cues']:
    fn = FX.get(c['type'])
    if not fn: print('unknown cue type, skipped:', c['type']); continue
    x = fn(**({'d': c['dur']} if c.get('dur') else {}))
    x = lp(x, 5000) * db(LEVEL[c['type']]) * c.get('gain', 1.0) / (np.abs(x).max() + 1e-9) * 0.9
    i = int(c['t'] * SR); n = min(len(x), N - i)
    if n > 0 and i >= 0: pan = c.get('pan', 0.0); mix[i:i + n, 0] += x[:n] * (1 - max(0, pan)); mix[i:i + n, 1] += x[:n] * (1 + min(0, pan))
# master: gentle soft-clip, peak -1 dBFS
mix = np.tanh(mix * 1.2) / 1.2
mix *= db(-1) / (np.abs(mix).max() + 1e-9)
wavfile.write(P / 'data/mix.wav', SR, (mix * 32767).astype(np.int16))
print(f"data/mix.wav: {DUR:.2f} s · voice: {'yes' if voice is not None else 'NO (captions-only)'} · music: {mus} · {len(cj['cues'])} cues")
