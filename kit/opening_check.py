#!/usr/bin/env python3
"""Reject a Short whose opening looks still. Usage: python3 kit/opening_check.py video.mp4
Compares frames at 0.0/0.7/1.5 s, ignoring the caption band (62-80% of height), so new words or a slow zoom don't count.
Score = % of pixels that clearly changed. Exit 1 if either step is under MIN."""
import sys
import cv2
import numpy as np

MIN = float(sys.argv[2]) if len(sys.argv) > 2 else 22.0
cap = cv2.VideoCapture(sys.argv[1])


def frame(t):
    cap.set(cv2.CAP_PROP_POS_MSEC, t * 1000)
    ok, f = cap.read()
    if not ok:
        sys.exit(f'cannot read frame at {t}s')
    g = cv2.GaussianBlur(cv2.resize(f, (90, 160), interpolation=cv2.INTER_AREA), (5, 5), 0).astype(np.int16)
    return np.delete(g, np.s_[99:128], axis=0)


f = [frame(t) for t in (0.0, 0.7, 1.5)]
s = [float((np.abs(a - b).max(axis=2) > 30).mean() * 100) for a, b in zip(f, f[1:])]
ok = min(s) >= MIN
print(f'opening_check: 0.0->0.7s {s[0]:.1f}%  0.7->1.5s {s[1]:.1f}%  (min {MIN}) ->', 'PASS' if ok else 'FAIL')
sys.exit(0 if ok else 1)
