// Captions: ONE word at a time (short words ride along with the next: "a single", "the whole"), white heavy sans with
// a black outline and a soft drop shadow, centre of the screen. No colour highlight. Words keep their punctuation.
// A script line may set "caps": "He bet | his life | savings" to choose the chunks; otherwise they're made automatically.
import { ctx, clamp, lerp, seg, eob } from './lib.js';
import { T, lineWords } from './timing.js';

export const CAP = { y: 1330, x: 500, size: 92, maxW: 800, hi: '#FFD43B', plate: null, anim: 'pop' };
let HI = [];
const isHi = (txt) => /[0-9$]/.test(txt) || HI.some((h) => txt.toLowerCase().replace(/[^a-z0-9' ]/g, '').split(' ').includes(h));
let caps = [];
const SHORT = /^(a|an|the|to|of|in|on|at|by|and|but|or|so|is|it|he|she|we|i|his|her|my|no|up|for|was)$/i;

function autoChunks(ws) {
  const out = [];
  for (let i = 0; i < ws.length; i++) {
    const w = ws[i], n = ws[i + 1], bare = w.replace(/[^A-Za-z']/g, '');
    if (n && SHORT.test(bare) && !/[,.!?;:]$/.test(w) && (w + n).length <= 11) { out.push([i, i + 1]); i++; } else out.push([i, i]);
  }
  return out;
}

export function buildCaptions(script) {
  caps = []; HI = (script.hi || []).map((h) => h.toLowerCase()); Object.assign(CAP, script.capStyle || {});
  script.lines.forEach((ln, i) => {
    const ws = lineWords(i); if (!ws.length) return;
    const textWords = ln.text.split(/\s+/).filter(Boolean);
    const spoken = ws.length === textWords.length ? textWords : ws.map((w) => w.w);
    if (ln.caps) {
      const nm = (w) => String(w).toLowerCase().replace(/[^a-z0-9']+/g, '');
      let from = 0;
      ln.caps.split('|').map((c) => c.trim()).filter(Boolean).forEach((c, j) => {  // 'shown~spokenWord' matches on the spoken word
        const [shown, key] = c.split('~'); const first = nm(key || shown.split(/\s+/)[0]); c = shown.trim();
        let idx = j === 0 ? 0 : ws.findIndex((w, k) => k > from && nm(w.w) === first);
        if (idx < 0) idx = Math.min(ws.length - 1, from + 1);
        from = idx; caps.push({ line: i, s: ws[idx].s - 0.03, text: c.replace(/\*/g, ''), hi: c.includes('*') || isHi(c) });
      });
    } else autoChunks(spoken).forEach(([a, b]) => { const tx = spoken.slice(a, b + 1).join(' '); caps.push({ line: i, s: ws[a].s - 0.03, text: tx, hi: isHi(tx) }); });
  });
  caps.forEach((c, k) => { const next = caps[k + 1], lineEnd = T.lines[c.line].end; c.e = next ? (next.s - lineEnd > 0.6 && next.line !== c.line ? lineEnd + 0.25 : next.s) : T.dur; });
  return caps;
}
export const captionList = () => caps.map((c) => ({ ...c, words: [{ txt: c.text }] }));

/** draw one caption text at x, y (also used by the style sheet) */
export function captionText(text, x = CAP.x, y = CAP.y, sc = 1, hi = false) {
  const size = CAP.size;
  ctx.save(); ctx.font = `900 ${size}px Inter`; ctx.letterSpacing = '0px';
  const fit = Math.min(1, CAP.maxW / ctx.measureText(text).width);
  ctx.translate(x, y); ctx.scale(sc * fit, sc * fit); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  if (CAP.plate) { const w = ctx.measureText(text).width + 70; ctx.fillStyle = CAP.plate; ctx.beginPath(); ctx.roundRect(-w / 2, -size * 0.72, w, size * 1.44, 22); ctx.fill(); }
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillText(text, 3, 9);
  ctx.lineWidth = 17; ctx.strokeStyle = '#0B0B10'; ctx.strokeText(text, 0, 0);
  ctx.fillStyle = hi ? CAP.hi : '#FFFFFF'; ctx.fillText(text, 0, 0);
  ctx.restore();
}
export function drawCaption(t) {
  const c = caps.find((c) => t >= c.s && t < c.e); if (!c) return;
  const lt = t - c.s;
  if (CAP.anim === 'slide') { ctx.save(); const k = eob(seg(lt, 0, 0.12)); ctx.globalAlpha = clamp(lt / 0.06); captionText(c.text, CAP.x, CAP.y + (1 - k) * 40, 1, c.hi); ctx.restore(); return; }
  captionText(c.text, CAP.x, CAP.y, lt < 0.1 ? lerp(0.86, 1, eob(seg(lt, 0, 0.1))) : 1, c.hi);
}
