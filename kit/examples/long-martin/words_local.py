# Whisper model unreachable on this run: place words inside each narrated line by pause detection + syllable weight.
import json, re, numpy as np
from scipy.io import wavfile
sr, x = wavfile.read('data/narration.wav'); x = x.astype(float); x = x / (np.abs(x).max() or 1)
if x.ndim > 1: x = x.mean(1)
d = json.load(open('data/lines.json')); out = []
def wt(w):
    c = re.sub(r'[^a-z]', '', w.lower()); return max(1, len(re.findall(r'[aeiouy]+', c))) + len(c) * 0.12 + (0.9 if re.search(r'[.,:;?!]$', w) else 0)
for l in d['lines']:
    a, b = l['start'], l['end']; hop = int(0.01 * sr); seg = x[int(a * sr):int(b * sr)]
    on = np.where(np.abs(seg) > 0.025)[0]
    if len(on): a, b = a + on[0] / sr, a + on[-1] / sr
    ws = l['text'].split(); w = np.array([wt(v) for v in ws]); c = np.concatenate([[0], np.cumsum(w) / w.sum()])
    for k, v in enumerate(ws): out.append(dict(w=v, line=l['i'], s=round(a + (b - a) * c[k], 3), e=round(a + (b - a) * c[k + 1], 3)))
json.dump(out, open('data/words.json', 'w')); print(len(out), 'words')
