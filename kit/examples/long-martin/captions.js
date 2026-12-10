// Landscape captions, 'greenery tag' look: cream Inter ExtraBold on a pine-green tag with a red edge; key words amber.
import { ctx, clamp, lerp, seg, eob } from './lib.js';
import { T, lineWords } from './timing.js';
let HI = [], caps = [];
const isHi = (t) => /[0-9]/.test(t) || HI.includes(t.toLowerCase().replace(/[^a-z0-9'-]/g, '').replace(/'s$/, ''));
export function buildCaptions(script) {
  HI = script.hi || []; caps = [];
  T.lines.forEach((l, i) => {
    const ws = lineWords(i); let a = 0, len = 0;
    for (let k = 0; k < ws.length; k++) {
      len += ws[k].w.length + 1; const end = k === ws.length - 1, p = /[.,:;?!]$/.test(ws[k].w);
      if (end || (p && len > 14) || (len > 26 && ws.length - k > 2)) { caps.push({ s: ws[a].s, e: ws[k].e, words: ws.slice(a, k + 1).map((w) => ({ txt: w.w, s: w.s, hi: isHi(w.w) })) }); a = k + 1; len = 0; }
    }
  });
  caps.forEach((c, i) => { const n = caps[i + 1]; c.e = n && n.s - c.e < 0.5 ? n.s : c.e + 0.25; });
}
export const captionList = () => caps;
export function drawCaption(t) {
  const c = caps.find((x) => t >= x.s && t < x.e); if (!c) return;
  const k = eob(seg(t, c.s, c.s + 0.14));
  ctx.save(); ctx.font = '800 50px Inter'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  const sp = ctx.measureText(' ').width, ws = c.words.map((w) => ctx.measureText(w.txt).width), W = ws.reduce((a, b) => a + b, 0) + sp * (ws.length - 1);
  ctx.translate(960, 990 + (1 - Math.min(1, k)) * 18); ctx.scale(lerp(0.94, 1, k), lerp(0.94, 1, k));
  ctx.fillStyle = 'rgba(10,36,28,0.9)'; ctx.beginPath(); ctx.roundRect(-W / 2 - 34, -42, W + 68, 84, 10); ctx.fill(); ctx.fillStyle = '#C8283A'; ctx.fillRect(-W / 2 - 34, -42, 10, 84);
  let x = -W / 2; c.words.forEach((w, i) => { ctx.fillStyle = w.hi ? '#FFC857' : '#F6F0E0'; ctx.fillText(w.txt, x, 3); x += ws[i] + sp; });
  ctx.restore();
}
