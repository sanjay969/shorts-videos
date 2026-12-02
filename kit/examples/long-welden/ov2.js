// Paula Welden long: this film's own graphic language (different from the Shaffer/Flight 19 cards):
// manila evidence tags for chapters ("CLUE 3"), typewriter tag lower-thirds, a 1946 desk-calendar date card,
// a hand-inked Vermont map, index-card theories, a snow-white dip transition. Amber #F2A23A + cream #F2E8D2 + ink.
import { ctx, clamp, lerp, eo, eio, eob, rnd } from './core/lib.js';

const CREAM = '#F2E8D2', MANILA = '#D9BC84', INKC = '#2A2420', AMBER = '#F2A23A', RED = '#B8283A';
const pop = (k) => eob(clamp(k));
function paper(x, y, w, h, col = CREAM, seed = 1) {
  ctx.beginPath(); ctx.moveTo(x, y); const st = 18;
  for (let i = 0; i <= w; i += st) ctx.lineTo(x + i, y + (rnd(seed + i) - 0.5) * 4);
  for (let i = 0; i <= h; i += st) ctx.lineTo(x + w + (rnd(seed * 2 + i) - 0.5) * 4, y + i);
  for (let i = w; i >= 0; i -= st) ctx.lineTo(x + i, y + h + (rnd(seed * 3 + i) - 0.5) * 5);
  ctx.closePath(); ctx.fillStyle = col; ctx.fill();
}
function typed(text, n, x, y, font = '700 40px "Courier New", monospace', col = INKC) { ctx.font = font; ctx.fillStyle = col; ctx.fillText(text.slice(0, Math.max(0, Math.floor(n))), x, y); }

/** chapter card: a manila evidence tag on a string swings in from the top-left; "CLUE n" stamp + title typed */
export function clueCard(n, title, lt, dur = 3.0) {
  if (lt < 0 || lt > dur) return; const kin = eob(clamp(lt / 0.55)), kout = eio(clamp((lt - dur + 0.4) / 0.4));
  const verdict = /What Really/.test(title);
  ctx.save(); ctx.translate(150, lerp(-520, 150, kin) - kout * 700); ctx.rotate(Math.sin(lt * 3.2) * 0.03 * (1 - clamp(lt / 2)) - 0.04);
  ctx.strokeStyle = '#C8B898'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(60, -400); ctx.lineTo(60, 40); ctx.stroke();
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.moveTo(24, 26); ctx.lineTo(980, 26); ctx.lineTo(980, 316); ctx.lineTo(24, 316); ctx.lineTo(-30, 171); ctx.closePath(); ctx.fill();
  ctx.fillStyle = verdict ? '#E8D8B0' : MANILA; ctx.beginPath(); ctx.moveTo(10, 10); ctx.lineTo(960, 10); ctx.lineTo(960, 300); ctx.lineTo(10, 300); ctx.lineTo(-44, 155); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(90,64,30,0.6)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#8A6A3A'; ctx.beginPath(); ctx.arc(30, 155, 18, 0, 7); ctx.fill(); ctx.fillStyle = '#F4ECDA'; ctx.beginPath(); ctx.arc(30, 155, 9, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(90,64,30,0.25)'; ctx.lineWidth = 2; for (let y = 92; y < 290; y += 46) { ctx.beginPath(); ctx.moveTo(90, y); ctx.lineTo(930, y); ctx.stroke(); }
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  const sk = clamp((lt - 0.35) / 0.25); if (sk > 0) { ctx.save(); ctx.translate(110, 92); ctx.rotate(-0.05); const s = lerp(1.8, 1, eo(sk)); ctx.scale(s, s); ctx.globalAlpha = sk; ctx.strokeStyle = RED; ctx.lineWidth = 6; ctx.font = '900 52px Inter';
    const lab = n === 0 ? 'CASE 1946' : verdict ? 'THE VERDICT' : `CLUE ${n}`; const w = ctx.measureText(lab).width + 36; ctx.strokeRect(-18, -50, w, 66); ctx.fillStyle = RED; ctx.fillText(lab, 0, 4); ctx.restore(); }
  const t2 = title.replace(/^Clue \d+: /, ''); let fs = 66; ctx.font = `700 ${fs}px Caladea, Georgia, serif`; while (ctx.measureText(t2).width > 820) { fs -= 3; ctx.font = `700 ${fs}px Caladea, Georgia, serif`; }
  const chars = clamp((lt - 0.55) / 0.9) * t2.length; ctx.fillStyle = INKC; ctx.fillText(t2.slice(0, Math.floor(chars)), 110, 238);
  if (chars < t2.length && Math.floor(lt * 4) % 2) { const cw = ctx.measureText(t2.slice(0, Math.floor(chars))).width; ctx.fillRect(116 + cw, 190, 5, 56); }
  ctx.restore();
}
/** lower third: typed name on a cream tag with an amber rule + role line */
export function tagLower(name, role, k, { x = 80, y = 770 } = {}) {
  if (k <= 0) return; const q = eo(clamp(k)); ctx.save(); ctx.globalAlpha = clamp(k * 2); ctx.translate(x, y + (1 - q) * 30); ctx.rotate(-0.012);
  ctx.font = '700 46px Caladea, Georgia, serif'; const w = Math.max(ctx.measureText(name).width, 300) + 80; ctx.font = '700 26px "Courier New", monospace'; const w2 = ctx.measureText(role).width + 60; const W = Math.max(w, w2);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(8, 8, W, 124); paper(0, 0, W, 124, CREAM, name.length);
  ctx.fillStyle = AMBER; ctx.fillRect(0, 0, 12, 124);
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = INKC; ctx.font = '700 46px Caladea, Georgia, serif'; ctx.fillText(name, 36, 46);
  ctx.fillStyle = 'rgba(42,36,32,0.25)'; ctx.fillRect(36, 78, W - 70, 2);
  typed(role, clamp(k * 1.4) * role.length, 36, 104, '700 26px "Courier New", monospace', '#6A4A2A'); ctx.restore();
}
/** date card: 1946 desk-calendar page (month strip + big day) + time, top-left */
export function dateCard(month, day, sub, k, { x = 70, y = 60, time = '' } = {}) {
  if (k <= 0) return; const q = pop(k); ctx.save(); ctx.translate(x + 110, y + 120); ctx.scale(q, q); ctx.rotate(-0.03); ctx.translate(-110, -120);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(8, 10, 220, 240); paper(0, 0, 220, 240, '#F6F0E2', 3);
  ctx.fillStyle = RED; ctx.fillRect(0, 0, 220, 58); ctx.fillStyle = '#FFFFFF'; ctx.font = '900 34px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(month, 110, 31);
  ctx.fillStyle = INKC; ctx.font = '700 120px Caladea, Georgia, serif'; ctx.fillText(day, 110, 140); ctx.font = '700 24px "Courier New", monospace'; ctx.fillStyle = '#6A4A2A'; ctx.fillText(sub, 110, 214);
  if (time) { ctx.fillStyle = 'rgba(20,16,14,0.85)'; ctx.beginPath(); ctx.roundRect(240, 70, 300, 92, 14); ctx.fill(); ctx.fillStyle = AMBER; ctx.font = '900 54px Inter'; ctx.textAlign = 'left'; ctx.fillText(time, 266, 118); }
  ctx.restore();
}
/** small top banner: amber-ruled cream strip, typed */
export function note(text, k, { x = 960, y = 92, size = 36 } = {}) {
  if (k <= 0) return; ctx.save(); ctx.font = `700 ${size}px "Courier New", monospace`; const w = ctx.measureText(text).width + 70; ctx.globalAlpha = clamp(k * 2); ctx.translate(x, y + (1 - eo(clamp(k))) * -20);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-w / 2 + 6, -size + 6, w, size * 2); paper(-w / 2, -size, w, size * 2, CREAM, text.length);
  ctx.fillStyle = AMBER; ctx.fillRect(-w / 2, size - 6, w, 6); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; typed(text, clamp(k * 1.6) * text.length, 0, 2, `700 ${size}px "Courier New", monospace`, INKC);
  ctx.textAlign = 'left'; ctx.restore();
}
/** theory index card slides from the right */
export function theoryCard(n, title, verdict, k, { y = 120 } = {}) {
  if (k <= 0) return; const q = eo(clamp(k)); ctx.save(); ctx.translate(lerp(2300, 1180, q), y); ctx.rotate(0.02);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(10, 12, 660, 230); paper(0, 0, 660, 230, '#FBF7EC', n * 7);
  ctx.strokeStyle = 'rgba(80,120,190,0.35)'; ctx.lineWidth = 2; for (let yy = 96; yy < 230; yy += 34) { ctx.beginPath(); ctx.moveTo(20, yy); ctx.lineTo(640, yy); ctx.stroke(); } ctx.strokeStyle = 'rgba(200,60,60,0.5)'; ctx.beginPath(); ctx.moveTo(0, 74); ctx.lineTo(660, 74); ctx.stroke();
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = RED; ctx.font = '900 34px Inter'; ctx.fillText(`THEORY ${n}`, 30, 56);
  ctx.fillStyle = INKC; ctx.font = '700 52px Caladea, Georgia, serif'; ctx.fillText(title, 30, 140);
  if (verdict && k > 1.2) { const s = clamp((k - 1.2) * 3); ctx.save(); ctx.translate(470, 196); ctx.rotate(-0.12); ctx.scale(lerp(1.8, 1, eo(s)), lerp(1.8, 1, eo(s))); ctx.globalAlpha = s; ctx.font = '900 40px Inter'; const w = ctx.measureText(verdict[0]).width + 30; ctx.strokeStyle = verdict[1]; ctx.lineWidth = 5; ctx.strokeRect(-w / 2, -30, w, 52); ctx.fillStyle = verdict[1]; ctx.textAlign = 'center'; ctx.fillText(verdict[0], 0, 8); ctx.restore(); }
  ctx.restore();
}
/** white "snow dip" transition: a soft white flash with drifting flakes */
export function snowDip(a, t) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a) * 0.85; ctx.fillStyle = '#F4F6FA'; ctx.fillRect(0, 0, 1920, 1080); ctx.globalAlpha = clamp(a); ctx.fillStyle = '#FFFFFF'; for (let i = 0; i < 70; i++) { const x = (rnd(i) * 1920 + t * 40) % 1920, y = (rnd(i * 3) * 1080 + t * 120 * (0.5 + rnd(i))) % 1080; ctx.beginPath(); ctx.arc(x, y, 3 + rnd(i * 5) * 6, 0, 7); ctx.fill(); } ctx.restore(); }
/** amber film grade wash + soft vignette (the 1946 look) */
export function grade(a = 1) { ctx.save(); ctx.globalAlpha = 0.07 * a; ctx.globalCompositeOperation = 'overlay'; ctx.fillStyle = '#E8A050'; ctx.fillRect(0, 0, 1920, 1080); ctx.restore();
  ctx.save(); const g = ctx.createRadialGradient(960, 540, 420, 960, 540, 1200); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(20,12,6,${0.42 * a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, 1920, 1080); ctx.restore(); }

// ── Vermont map (hand-inked on cream) ──
const VT = [[-73.35, 45.01], [-71.5, 45.01], [-71.47, 44.9], [-71.6, 44.65], [-71.58, 44.5], [-71.95, 44.3], [-72.05, 44.1], [-72.2, 43.9], [-72.3, 43.7], [-72.38, 43.5], [-72.45, 43.15], [-72.5, 42.96], [-72.46, 42.73], [-73.26, 42.75], [-73.28, 43.0], [-73.25, 43.57], [-73.43, 43.6], [-73.35, 43.8], [-73.38, 44.1], [-73.32, 44.25], [-73.3, 44.6], [-73.38, 44.85]];
const PLC = { ben: [-73.2, 42.88, 'BENNINGTON'], col: [-73.23, 42.92, 'BENNINGTON COLLEGE'], glas: [-73.04, 42.97, 'GLASTENBURY MTN'], wood: [-73.06, 42.89, 'WOODFORD HOLLOW'], brat: [-72.56, 42.85, 'BRATTLEBORO'], stam: [-73.54, 41.05, 'STAMFORD, CT'], fall: [-71.15, 41.70, 'FALL RIVER, MA'], mont: [-72.58, 44.26, 'MONTPELIER'], can: [-72.4, 45.15, 'CANADA'] };
const LONGTRAIL = [[-73.11, 42.75], [-73.08, 42.85], [-73.05, 42.9], [-73.04, 42.97], [-73.0, 43.1], [-72.98, 43.3], [-72.92, 43.55], [-72.86, 43.8], [-72.84, 44.05], [-72.88, 44.35], [-72.8, 44.6], [-72.62, 44.85], [-72.55, 45.01]];
const RT9 = [[-73.27, 42.88], [-73.19, 42.878], [-73.12, 42.885], [-73.06, 42.89], [-72.9, 42.88], [-72.75, 42.86], [-72.56, 42.85]];
export function vtMap(k, o = {}) {
  if (k <= 0) return; const zoom = o.zoom || 1, cx = o.cx ?? -72.7, cy = o.cy ?? 43.9, S = 330 * zoom, SY = S * 1.36; const P = (lo, la) => [960 + (lo - cx) * S, 540 - (la - cy) * SY];
  ctx.save(); ctx.globalAlpha = eo(clamp(k));
  ctx.fillStyle = '#E9DFC6'; ctx.fillRect(0, 0, 1920, 1080); for (let i = 0; i < 700; i++) { ctx.fillStyle = `rgba(120,90,50,${0.03 + rnd(i) * 0.05})`; ctx.fillRect(rnd(i * 3) * 1920, rnd(i * 7) * 1080, 2 + rnd(i) * 3, 2); }
  ctx.strokeStyle = 'rgba(90,70,40,0.12)'; ctx.lineWidth = 2; for (let lo = -75; lo <= -70; lo += 0.5) { const [x] = P(lo, 0); ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 1080); ctx.stroke(); } for (let la = 40; la <= 46; la += 0.5) { const [, y] = P(0, la); ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1920, y); ctx.stroke(); }
  ctx.fillStyle = '#C9D4B0'; ctx.strokeStyle = '#4A3A26'; ctx.lineWidth = 5; ctx.beginPath(); VT.forEach(([lo, la], i) => { const [x, y] = P(lo, la); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); ctx.fill(); ctx.stroke();
  // green mountains hatching
  ctx.strokeStyle = 'rgba(60,80,50,0.35)'; ctx.lineWidth = 2; LONGTRAIL.forEach(([lo, la], i) => { const [x, y] = P(lo, la); for (let j = -2; j <= 2; j++) { ctx.beginPath(); ctx.moveTo(x + j * 14 * zoom - 8, y + 8); ctx.lineTo(x + j * 14 * zoom, y - 8); ctx.lineTo(x + j * 14 * zoom + 8, y + 8); ctx.stroke(); } });
  ctx.fillStyle = 'rgba(74,58,38,0.35)'; ctx.font = `700 ${Math.round(80 * Math.min(1.2, zoom))}px Caladea, Georgia, serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; if (zoom < 2.5) { const [x, y] = P(-72.75, 44.0); ctx.fillText('VERMONT', x, y); }
  const line = (pts, q, col, w, dash) => { if (q <= 0) return; const n = clamp(q) * (pts.length - 1); ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.setLineDash(dash || []); ctx.lineCap = 'round'; ctx.beginPath(); let [x0, y0] = P(...pts[0]); ctx.moveTo(x0, y0); for (let i = 0; i < Math.ceil(n); i++) { const f = Math.min(1, n - i), A = P(...pts[i]), B = P(...pts[i + 1]); ctx.lineTo(lerp(A[0], B[0], f), lerp(A[1], B[1], f)); } ctx.stroke(); ctx.restore(); };
  line(LONGTRAIL, o.trail ?? 0, '#B8283A', 6, [14, 10]);
  if ((o.trail ?? 0) > 0.6 && zoom < 2) { const [x, y] = P(-72.5, 44.6); ctx.fillStyle = RED; ctx.font = '900 30px Inter'; ctx.textAlign = 'left'; ctx.fillText('THE LONG TRAIL', x + 30, y); }
  line(RT9, o.rt9 ?? 0, '#2A2420', 5);
  if ((o.rt9 ?? 0) > 0.5 && zoom > 2) { const [x, y] = P(-72.95, 42.875); ctx.fillStyle = INKC; ctx.font = '900 28px Inter'; ctx.textAlign = 'center'; ctx.fillText('ROUTE 9', x, y + 34); }
  if (o.route) line(o.route.pts, o.route.k, AMBER, 7, [4, 12]);
  (o.pins || []).forEach((p, i) => { const [lo, la, name] = PLC[p]; const [x, y] = P(lo, la), q = pop(k * 2 - 0.4 - i * 0.25); if (q <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(q, q);
    ctx.fillStyle = p === (o.hot || 'glas') ? RED : '#2A2420'; ctx.beginPath(); ctx.arc(0, 0, 12, 0, 7); ctx.fill(); ctx.strokeStyle = '#F2E8D2'; ctx.lineWidth = 4; ctx.stroke();
    const left = (o.left || []).includes(p); ctx.font = '900 30px Inter'; ctx.textAlign = left ? 'right' : 'left'; ctx.textBaseline = 'middle'; ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(233,223,198,0.95)'; ctx.strokeText(name, left ? -24 : 24, 2); ctx.fillStyle = INKC; ctx.fillText(name, left ? -24 : 24, 2); ctx.restore(); });
  if (o.ring > 0) { const [x, y] = P(-73.06, 42.93); ctx.save(); ctx.strokeStyle = RED; ctx.lineWidth = 7; ctx.globalAlpha = clamp(o.ring); ctx.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * 6.6, r = 110 * zoom / 3 * (1 + Math.sin(i * 1.7) * 0.05); ctx.lineTo(x + Math.cos(a) * r * eo(clamp(o.ring)), y + Math.sin(a) * r * 0.8 * eo(clamp(o.ring))); } ctx.stroke(); ctx.restore(); }
  if (o.tri > 0) { const T = [[-73.2, 42.86], [-72.98, 43.05], [-72.93, 42.85]].map((p) => P(...p)); ctx.save(); ctx.globalAlpha = clamp(o.tri); ctx.fillStyle = 'rgba(184,40,58,0.18)'; ctx.strokeStyle = RED; ctx.lineWidth = 6; ctx.setLineDash([16, 10]); ctx.beginPath(); T.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
  // compass rose
  ctx.save(); ctx.translate(1780, 150); ctx.strokeStyle = INKC; ctx.fillStyle = INKC; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 44, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, -60); ctx.lineTo(10, 0); ctx.lineTo(0, 10); ctx.lineTo(-10, 0); ctx.closePath(); ctx.fill(); ctx.font = '900 26px Inter'; ctx.textAlign = 'center'; ctx.fillText('N', 0, -74); ctx.restore();
  ctx.restore();
}
/** evidence board: cork + pinned cards + red string */
export function board(k, cards, { strings = [] } = {}) {
  if (k <= 0) return; ctx.save(); ctx.globalAlpha = eo(clamp(k * 1.5));
  ctx.fillStyle = '#9A7448'; ctx.fillRect(0, 0, 1920, 1080); for (let i = 0; i < 1500; i++) { ctx.fillStyle = `rgba(${rnd(i) > 0.5 ? '60,40,20' : '200,160,110'},0.18)`; ctx.fillRect(rnd(i * 3) * 1920, rnd(i * 5) * 1080, 3, 3); }
  const pos = cards.map((c) => [c.x, c.y]);
  cards.forEach((c, i) => { const q = pop(k * 2.2 - i * 0.22); if (q <= 0) return; ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.r ?? (rnd(i) - 0.5) * 0.12); ctx.scale(q, q);
    const w = c.w || 360, h = c.h || 220; ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(-w / 2 + 8, -h / 2 + 10, w, h); paper(-w / 2, -h / 2, w, h, c.bg || CREAM, i + 3);
    ctx.fillStyle = c.head ? RED : INKC; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `900 ${c.hs || 30}px Inter`; if (c.head) ctx.fillText(c.head, 0, -h / 2 + 40);
    ctx.fillStyle = INKC; ctx.font = `700 ${c.fs || 40}px Caladea, Georgia, serif`; (c.lines || []).forEach((l, j) => ctx.fillText(l, 0, (c.head ? -h / 2 + 96 : -((c.lines.length - 1) * 23)) + j * 46));
    ctx.fillStyle = '#C8283A'; ctx.beginPath(); ctx.arc(0, -h / 2 + 8, 12, 0, 7); ctx.fill(); ctx.restore(); });
  strings.forEach(([a, b, s0], j) => { const q = clamp((k - (s0 ?? 0.5)) * 2.5); if (q <= 0) return; const [x1, y1] = pos[a], [x2, y2] = pos[b]; const h1 = (cards[a].h || 220) / 2 - 8, h2 = (cards[b].h || 220) / 2 - 8;
    ctx.strokeStyle = '#D8283A'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x1, y1 - h1); ctx.lineTo(lerp(x1, x2, q), lerp(y1 - h1, y2 - h2, q) + Math.sin(q * 3.14) * 30); ctx.stroke(); });
  ctx.restore();
}
