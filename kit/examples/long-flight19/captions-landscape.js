// Landscape long-form captions: short phrases (2-5 words) on a soft dark plate, bottom centre, numbers/key words in yellow.
// A script line may set "caps": "shown~spokenKey | ..." to choose the chunks; otherwise they're made automatically.
import { ctx, clamp, lerp, seg, eob } from './lib.js';
import { T, lineWords } from './timing.js';

export const CAP = { y: 968, x: 960, size: 54, maxW: 1500 };
let HI = [];
const isHi = (txt) => /[0-9$]/.test(txt) || HI.some((h) => txt.toLowerCase().replace(/[^a-z0-9' ]/g, '').split(' ').includes(h));
let caps = [];

function autoChunks(ws) {
  const out = []; let a = 0, len = 0;
  for (let i = 0; i < ws.length; i++) {
    len += ws[i].length + 1; const end = /[,.!?;:]$/.test(ws[i]);
    if (i === ws.length - 1 || (end && len > 8) || len > 26 || (i - a >= 4)) { out.push([a, i]); a = i + 1; len = 0; }
  }
  return out;
}

export function buildCaptions(script) {
  caps = []; HI = (script.hi || []).map((h) => h.toLowerCase());
  script.lines.forEach((ln, i) => {
    const ws = lineWords(i); if (!ws.length) return;
    const spoken = ws.map((w) => w.w);
    const nm = (w) => String(w).toLowerCase().replace(/[^a-z0-9']+/g, '');
    if (ln.caps) {
      let from = 0;
      ln.caps.split('|').map((c) => c.trim()).filter(Boolean).forEach((c, j) => {
        const [shown, key] = c.split('~'); const first = nm(key || shown.split(/\s+/)[0]);
        let idx = j === 0 ? 0 : ws.findIndex((w, k) => k > from && nm(w.w).startsWith(first));
        if (idx < 0) idx = Math.min(ws.length - 1, from + 1);
        from = idx; caps.push({ line: i, s: ws[idx].s - 0.04, text: shown.trim(), hi: isHi(shown) });
      });
    } else autoChunks(spoken).forEach(([a, b]) => { const tx = spoken.slice(a, b + 1).join(' '); caps.push({ line: i, s: ws[a].s - 0.04, text: tx, hi: isHi(tx) }); });
  });
  caps.forEach((c, k) => { const next = caps[k + 1], lineEnd = T.lines[c.line].end; c.e = next ? (next.s - lineEnd > 0.5 && next.line !== c.line ? lineEnd + 0.2 : next.s) : T.dur; });
  return caps;
}
export const captionList = () => caps.map((c) => ({ ...c, words: [{ txt: c.text }] }));

export function captionText(text, x = CAP.x, y = CAP.y, sc = 1, hi = false, a = 1) {
  const size = CAP.size;
  ctx.save(); ctx.globalAlpha = a; ctx.font = `800 ${size}px Inter`; ctx.letterSpacing = '0px';
  const tw = ctx.measureText(text).width, fit = Math.min(1, CAP.maxW / tw);
  ctx.translate(x, y); ctx.scale(sc * fit, sc * fit); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.fillStyle = 'rgba(8,12,20,0.55)'; ctx.beginPath(); ctx.roundRect(-tw / 2 - 26, -size * 0.72, tw + 52, size * 1.44, 18); ctx.fill();
  ctx.lineWidth = 9; ctx.strokeStyle = '#0B0B10'; ctx.strokeText(text, 0, 2);
  ctx.fillStyle = hi ? '#FFD43B' : '#FFFFFF'; ctx.fillText(text, 0, 2);
  ctx.restore();
}
export function drawCaption(t) {
  const c = caps.find((c) => t >= c.s && t < c.e); if (!c) return;
  const lt = t - c.s; captionText(c.text, CAP.x, CAP.y, lt < 0.12 ? lerp(0.9, 1, eob(seg(lt, 0, 0.12))) : 1, c.hi, clamp(lt / 0.06));
}
