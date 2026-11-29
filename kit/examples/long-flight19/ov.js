// Landscape (1920x1080) documentary overlays: chapter cards, lower thirds, radio-transcript cards, time tags, pills,
// stamps, the Florida / Bahamas map, people rows, subscribe button, end card. Everything eased (eob pop-ins, no hard appear).
import { ctx, clamp, lerp, eo, eio, eob, rnd } from './core/lib.js';
import { INK } from './core/toon.js';

const ink = '#10131C';
const pop = (k) => eob(clamp(k));
export function shade(a = 0.5, h = 420) { ctx.save(); const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1920, h); ctx.restore(); }
export function bottomShade(a = 0.45) { ctx.save(); const g = ctx.createLinearGradient(0, 700, 0, 1080); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`); ctx.fillStyle = g; ctx.fillRect(0, 700, 1920, 380); ctx.restore(); }
export function vig(a = 0.4) { ctx.save(); const g = ctx.createRadialGradient(960, 540, 300, 960, 540, 1150); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, 1920, 1080); ctx.restore(); }
export const flash = (a, col = '#FFFFFF') => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = Math.min(1, a) * 0.85; ctx.fillStyle = col; ctx.fillRect(0, 0, 1920, 1080); ctx.restore(); };
export const tint = (a, col = '#0A1830') => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = Math.min(0.6, a); ctx.fillStyle = col; ctx.fillRect(0, 0, 1920, 1080); ctx.restore(); };
export function fadeBlack(a) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 1920, 1080); ctx.restore(); }
/** zoom blur of the blitted frame (whip/drone) */
export function zoomBlur(cv, a, { cx = 960, cy = 540, n = 4, spread = 0.035 } = {}) {
  if (a <= 0.01) return; ctx.save();
  for (let i = 1; i <= n; i++) { const s = 1 + spread * a * i / n; ctx.globalAlpha = 0.22 * a; ctx.drawImage(cv, cx - cx * s, cy - cy * s, 1920 * s, 1080 * s); }
  ctx.restore();
}
export function smear(cv, a, dx = 1) { if (a <= 0.01) return; ctx.save(); for (let i = 1; i <= 5; i++) { ctx.globalAlpha = 0.18 * a; ctx.drawImage(cv, dx * i * 34 * a, 0, 1920, 1080); } ctx.restore(); }
export function haze(a, col = '200,220,235') { if (a <= 0) return; ctx.save(); const g = ctx.createLinearGradient(0, 0, 0, 1080); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(0.5, `rgba(${col},${0.5 * a})`); g.addColorStop(1, `rgba(${col},${0.2 * a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, 1920, 1080); ctx.restore(); }
export function rain(t, a = 1, n = 140) { if (a <= 0) return; ctx.save(); ctx.strokeStyle = `rgba(210,225,240,${0.35 * a})`; ctx.lineWidth = 2; ctx.beginPath();
  for (let i = 0; i < n; i++) { const x = (rnd(i) * 2200 + t * 260) % 2100 - 90, y = (rnd(i * 3) * 1200 + t * 1700 * (0.8 + rnd(i * 7) * 0.4)) % 1200 - 60; ctx.moveTo(x, y); ctx.lineTo(x - 14, y + 46); } ctx.stroke(); ctx.restore(); }

/** small pill label */
export function pill(text, k, x = 960, y = 120, { size = 40, bg = 'rgba(12,18,30,0.88)', fg = '#FFFFFF', accent = '#FFD43B', align = 'center' } = {}) {
  if (k <= 0) return; const a = pop(k); ctx.save(); ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + size * 1.3, h = size * 1.6;
  const ox = align === 'left' ? w / 2 : 0; ctx.translate(x + ox, y); ctx.scale(a, a);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 6, -h / 2 + 8, w, h, h / 2); ctx.fill();
  ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.fill(); ctx.fillStyle = accent; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, h * 0.28, h, [h / 2, 0, 0, h / 2]); ctx.fill();
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, h * 0.1, 3); ctx.restore();
}
/** rubber stamp */
export function stamp(lines, k, { x = 960, y = 300, rot = -0.07, col = '#D8283A', size = 96 } = {}) {
  if (k <= 0) return; const q = clamp(k), s = lerp(2.2, 1, eo(q)); ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha = clamp(q * 3);
  ctx.font = `900 ${size}px Inter`; const w = Math.max(...lines.map((l) => ctx.measureText(l).width)) + size * 0.9, h = lines.length * size * 1.08 + size * 0.5;
  ctx.fillStyle = 'rgba(255,250,240,0.92)'; ctx.strokeStyle = col; ctx.lineWidth = size * 0.11; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 16); ctx.fill(); ctx.stroke();
  ctx.lineWidth = size * 0.04; ctx.beginPath(); ctx.roundRect(-w / 2 + 14, -h / 2 + 14, w - 28, h - 28, 10); ctx.stroke();
  ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; lines.forEach((l, i) => ctx.fillText(l, 0, (i - (lines.length - 1) / 2) * size * 1.08 + 4)); ctx.restore();
}
/** chapter card: big number + title, slides in from the left with a bar, holds, slides out (k 0..1 over the card's life) */
export function chapterCard(n, title, lt, dur = 2.6) {
  if (lt < 0 || lt > dur) return; const kin = eo(clamp(lt / 0.45)), kout = eio(clamp((lt - dur + 0.45) / 0.45)); const x = lerp(-700, 0, kin) - kout * 900;
  ctx.save(); ctx.translate(x, 0); ctx.globalAlpha = 1 - kout * 0.6;
  ctx.fillStyle = 'rgba(8,12,22,0.78)'; ctx.beginPath(); ctx.moveTo(0, 360); ctx.lineTo(1080, 360); ctx.lineTo(1010, 620); ctx.lineTo(0, 620); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#FFD43B'; ctx.fillRect(0, 360, 22, 260);
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = '#FFD43B'; ctx.font = '900 44px Inter'; ctx.fillText(n === 0 ? 'COLD OPEN' : `PART ${n}`, 90, 440);
  ctx.fillStyle = '#FFFFFF'; let fs = 86; ctx.font = `900 ${fs}px Inter`; while (ctx.measureText(title.toUpperCase()).width > 880) { fs -= 3; ctx.font = `900 ${fs}px Inter`; } ctx.fillText(title.toUpperCase(), 90, 550);
  ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(90, 578, lerp(0, 520, eo(clamp((lt - 0.3) / 0.6))), 5);
  ctx.restore();
}
/** lower third: name + role, bottom-left above the caption zone */
export function lowerThird(name, role, k, { x = 90, y = 760 } = {}) {
  if (k <= 0) return; const q = eo(clamp(k)); ctx.save(); ctx.translate(lerp(-80, 0, q), 0); ctx.globalAlpha = clamp(k * 2);
  ctx.font = '900 48px Inter'; const w = Math.max(ctx.measureText(name).width, 420) + 70; ctx.font = '700 30px Inter'; const w2 = ctx.measureText(role).width + 50;
  ctx.fillStyle = 'rgba(10,14,24,0.9)'; ctx.fillRect(x, y, w * q, 76); ctx.fillStyle = '#FFD43B'; ctx.fillRect(x, y, 10, 76);
  ctx.fillStyle = '#E8ECF2'; ctx.fillRect(x, y + 76, w2 * q, 46);
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#FFFFFF'; ctx.font = '900 48px Inter'; ctx.fillText(name, x + 34, y + 40);
  ctx.fillStyle = ink; ctx.font = '700 30px Inter'; ctx.fillText(role, x + 34, y + 100); ctx.restore();
}
/** time tag top-left: clock icon + time + optional date */
export function timeTag(time, k, sub = 'DEC. 5, 1945', { x = 80, y = 86 } = {}) {
  if (k <= 0) return; const q = pop(k); ctx.save(); ctx.translate(x, y); ctx.scale(q, q);
  ctx.fillStyle = 'rgba(10,14,24,0.88)'; ctx.beginPath(); ctx.roundRect(0, -50, 400, 100, 18); ctx.fill();
  ctx.strokeStyle = '#FFD43B'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(52, 0, 30, 0, 7); ctx.stroke(); const [hh, mm] = time.split(/[: ]/).map(Number);
  ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(52, 0); ctx.lineTo(52 + Math.sin((hh % 12 + mm / 60) / 12 * 6.283) * 15, -Math.cos((hh % 12 + mm / 60) / 12 * 6.283) * 15); ctx.moveTo(52, 0); ctx.lineTo(52 + Math.sin(mm / 60 * 6.283) * 23, -Math.cos(mm / 60 * 6.283) * 23); ctx.stroke();
  ctx.fillStyle = '#FFFFFF'; ctx.font = '900 46px Inter'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(time, 100, -8); ctx.fillStyle = '#AEB8C8'; ctx.font = '800 22px Inter'; ctx.fillText(sub, 102, 30); ctx.restore();
}
/** radio transcript card (teletype paper) with typewriter reveal; who = speaker label */
export function quoteCard(lines, k, { who = 'RADIO', x = 960, y = 330, w = 1240, reveal = 1, red = false, note = 'FROM THE NAVY RECORD' } = {}) {
  if (k <= 0) return; const q = pop(k); ctx.save(); ctx.translate(x, y); ctx.rotate(-0.012); ctx.scale(q, q);
  const size = 50, h = lines.length * size * 1.3 + 130;
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(-w / 2 + 14, -h / 2 + 18, w, h);
  ctx.fillStyle = '#F3ECDA'; ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.strokeStyle = 'rgba(120,100,70,0.18)'; ctx.lineWidth = 2; for (let yy = -h / 2 + 70; yy < h / 2; yy += 26) { ctx.beginPath(); ctx.moveTo(-w / 2, yy); ctx.lineTo(w / 2, yy); ctx.stroke(); }
  ctx.fillStyle = red ? '#B8283A' : '#1E3A6E'; ctx.fillRect(-w / 2, -h / 2, w, 58);
  ctx.fillStyle = '#FFFFFF'; ctx.font = '900 30px Inter'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('◉ ' + who, -w / 2 + 28, -h / 2 + 30);
  ctx.textAlign = 'right'; ctx.font = '800 22px Inter'; ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fillText(note, w / 2 - 28, -h / 2 + 30);
  const total = lines.join('').length, show = Math.floor(clamp(reveal) * total); let used = 0;
  ctx.textAlign = 'left'; ctx.fillStyle = '#1A1A22'; ctx.font = `700 ${size}px "Courier New", Courier, monospace`;
  lines.forEach((l, i) => { const n = Math.max(0, Math.min(l.length, show - used)); used += l.length; const yy = -h / 2 + 58 + 50 + i * size * 1.3 + size * 0.5;
    ctx.fillText(l.slice(0, n), -w / 2 + 48, yy); if (n > 0 && n < l.length && Math.floor(Date.now ? 0 : 0) === 0) { const cw = ctx.measureText(l.slice(0, n)).width; ctx.fillRect(-w / 2 + 52 + cw, yy - size * 0.4, 22, size * 0.8); } });
  ctx.restore();
}
/** big number slam */
export function bigNum(txt, k, { x = 960, y = 420, size = 230, col = '#FFFFFF', label = '', lcol = '#FFD43B' } = {}) {
  if (k <= 0) return; const s = lerp(1.6, 1, eo(clamp(k * 1.5))); ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(-0.025); ctx.globalAlpha = clamp(k * 3);
  ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = size * 0.13; ctx.strokeStyle = ink; ctx.strokeText(txt, 0, 0); ctx.fillStyle = col; ctx.fillText(txt, 0, 0);
  if (label) { ctx.font = '900 66px Inter'; ctx.lineWidth = 16; ctx.strokeText(label, 0, size * 0.66); ctx.fillStyle = lcol; ctx.fillText(label, 0, size * 0.66); }
  ctx.restore();
}
/** row of little-man icons: n shown, red = how many are lit red */
export function people(n, total, { x = 960, y = 300, red = 0, cols = 14, size = 1 } = {}) {
  ctx.save(); const sp = 92 * size, rows = Math.ceil(total / cols), x0 = x - (Math.min(cols, total) - 1) * sp / 2;
  for (let i = 0; i < Math.min(Math.ceil(n), total); i++) { const r = Math.floor(i / cols), c = i % cols, xx = x0 + c * sp, yy = y + r * sp * 1.3 - (rows - 1) * sp * 0.65; const q = clamp(n - i);
    ctx.save(); ctx.translate(xx, yy); ctx.scale(eob(q) * size, eob(q) * size); ctx.fillStyle = i < red ? '#E3262E' : '#F4EFE4'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(0, -34, 20, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.roundRect(-25, -8, 50, 54, [20, 20, 6, 6]); ctx.fill(); ctx.stroke(); ctx.restore(); }
  ctx.restore();
}
/** subscribe button + cursor click (k: 0..~2.2) */
export function subscribe(k, { x = 1500, y = 200 } = {}) {
  if (k <= 0) return; const a = pop(k); ctx.save(); ctx.translate(x, y); ctx.scale(a, a); const pressed = k > 1.25 && k < 1.45; if (pressed) ctx.scale(0.93, 0.93); const on = k > 1.35;
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-250, -54, 510, 118, 59); ctx.fill();
  ctx.fillStyle = on ? '#3A3A46' : '#E3262E'; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(-255, -62, 510, 118, 59); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FFFFFF'; ctx.font = '900 52px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(on ? 'SUBSCRIBED ✓' : 'SUBSCRIBE', 0, -2);
  if (on) { const b = eob(clamp((k - 1.35) / 0.3)); ctx.save(); ctx.translate(300, -4); ctx.scale(b, b); ctx.fillStyle = '#FFD43B'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-22, 18); ctx.quadraticCurveTo(-22, -30, 0, -32); ctx.quadraticCurveTo(22, -30, 22, 18); ctx.lineTo(28, 24); ctx.lineTo(-28, 24); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 30, 7, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); }
  const hx = lerp(260, 120, eio(clamp((k - 0.5) / 0.75))), hy = lerp(200, 40, eio(clamp((k - 0.5) / 0.75))); ctx.translate(hx, hy); ctx.rotate(-0.4); ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 64); ctx.lineTo(16, 50); ctx.lineTo(28, 76); ctx.lineTo(40, 70); ctx.lineTo(28, 44); ctx.lineTo(48, 44); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
}
/** compass card (needle angle rad); broken = red X amount */
export function compass(k, ang, { x = 960, y = 470, s = 1, broken = 0 } = {}) {
  if (k <= 0) return; const a = pop(k) * s; ctx.save(); ctx.translate(x, y); ctx.scale(a, a);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.arc(10, 16, 250, 0, 7); ctx.fill();
  ctx.fillStyle = '#2A2E36'; ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(0, 0, 250, 0, 7); ctx.fill(); ctx.stroke();
  const gr = ctx.createRadialGradient(-40, -60, 20, 0, 0, 220); gr.addColorStop(0, '#FFF8E6'); gr.addColorStop(1, '#D9CDAE'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, 214, 0, 7); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 4; for (let i = 0; i < 36; i++) { const b = i / 36 * Math.PI * 2, r0 = i % 9 ? 192 : 172; ctx.beginPath(); ctx.moveTo(Math.cos(b) * r0, Math.sin(b) * r0); ctx.lineTo(Math.cos(b) * 210, Math.sin(b) * 210); ctx.stroke(); }
  ctx.font = '900 64px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; [['N', 0, -132], ['E', 134, 0], ['S', 0, 134], ['W', -134, 0]].forEach(([l, px, py]) => { ctx.fillStyle = l === 'N' ? '#C8283A' : INK; ctx.fillText(l, px, py); });
  ctx.save(); ctx.rotate(ang); ctx.fillStyle = '#E3262E'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, -170); ctx.lineTo(26, 0); ctx.lineTo(-26, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#F4EFE4'; ctx.beginPath(); ctx.moveTo(0, 170); ctx.lineTo(26, 0); ctx.lineTo(-26, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 0, 16, 0, 7); ctx.fill();
  if (broken > 0) { const q = clamp(broken); ctx.strokeStyle = '#E3262E'; ctx.lineWidth = 34; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-150, -150); ctx.lineTo(-150 + 300 * q, -150 + 300 * q); ctx.stroke(); ctx.beginPath(); ctx.moveTo(150, -150); ctx.lineTo(150 - 300 * q, -150 + 300 * q); ctx.stroke(); }
  ctx.restore();
}
/** document card (magazine / report / NOAA / book) */
export function docCard(k, { x = 960, y = 430, w = 560, h = 720, rot = -0.04, bg = '#F2EBDA', head = 'REPORT', headBg = '#1E3A6E', title = [], sub = '', foot = '', stampTxt = '', stampK = 0, art = null } = {}) {
  if (k <= 0) return; const q = pop(k); ctx.save(); ctx.translate(x, y); ctx.rotate(rot + (1 - clamp(k)) * 0.5); ctx.scale(q, q);
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(-w / 2 + 16, -h / 2 + 20, w, h); ctx.fillStyle = bg; ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = headBg; ctx.fillRect(-w / 2, -h / 2, w, 96); ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '900 50px Inter'; ctx.fillText(head, 0, -h / 2 + 50);
  if (art) { ctx.save(); ctx.translate(0, -h / 2 + 96 + (h * 0.42) / 2); art(w - 60, h * 0.42); ctx.restore(); }
  ctx.fillStyle = '#16161C'; let yy = -h / 2 + 96 + (art ? h * 0.42 + 30 : 60); title.forEach((l) => { let fs = 58; ctx.font = `900 ${fs}px Inter`; while (ctx.measureText(l).width > w - 60) { fs -= 2; ctx.font = `900 ${fs}px Inter`; } ctx.fillText(l, 0, yy + fs / 2); yy += fs * 1.12; });
  if (sub) { ctx.font = '700 30px Inter'; ctx.fillStyle = '#5A4A3A'; ctx.fillText(sub, 0, yy + 24); yy += 60; }
  ctx.fillStyle = 'rgba(80,70,60,0.35)'; for (let i = 0; i < 5 && yy + 30 < h / 2 - 50; i++) { ctx.fillRect(-w / 2 + 40, yy + 20, (w - 80) * (i === 4 ? 0.6 : 1), 12); yy += 30; }
  if (foot) { ctx.fillStyle = '#5A4A3A'; ctx.font = '800 24px Inter'; ctx.fillText(foot, 0, h / 2 - 34); }
  ctx.restore();
  if (stampTxt) stamp([stampTxt], stampK, { x: x + 40, y: y + h * 0.12, size: 72, rot: -0.12 });
}

// ── MAP: Florida + Bahamas, lon/lat projection ──
const LON0 = -84.2, LON1 = -75.6, LAT0 = 23.6, LAT1 = 30.8;
const FLA = [[-81.6, 31.2], [-81.45, 30.7], [-81.3, 29.9], [-81.0, 29.2], [-80.6, 28.5], [-80.55, 28.1], [-80.35, 27.5], [-80.05, 26.8], [-80.05, 26.4], [-80.1, 26.1], [-80.12, 25.8], [-80.3, 25.4], [-80.45, 25.2], [-80.95, 25.13], [-81.15, 25.4], [-81.4, 25.9], [-81.8, 26.2], [-82.05, 26.6], [-82.3, 27.2], [-82.65, 27.6], [-82.75, 28.1], [-82.65, 28.7], [-82.8, 29.1], [-83.3, 29.6], [-83.7, 30.0], [-84.3, 30.1], [-84.6, 31.2]];
const KEYS = [[-80.42, 25.17], [-80.6, 25.0], [-80.8, 24.86], [-81.05, 24.72], [-81.3, 24.65], [-81.55, 24.6], [-81.8, 24.55]];
const BAH = [[-78.95, 26.68, 0.55, 0.08, -0.1], [-77.15, 26.4, 0.13, 0.42, 0.3], [-78.0, 24.45, 0.32, 0.55, 0.1], [-77.38, 25.05, 0.12, 0.06, 0], [-79.27, 25.72, 0.04, 0.09, 0], [-76.4, 25.0, 0.08, 0.45, 0.45], [-77.85, 25.6, 0.06, 0.18, 0], [-75.9, 24.2, 0.15, 0.3, 0.3], [-76.6, 24.3, 0.1, 0.2, 0.4]];
export function mapCard(k, o = {}) {
  // o: { zoom, cx, cy (lon/lat centre), route 0..1, here (Fort Lauderdale), keysPin, keysX, realPin, fix, heads:[{from,to,k}], banana, gaines, path2 }
  if (k <= 0) return; const a = eo(clamp(k));
  const zoom = o.zoom || 1, cLon = o.cx ?? -80.0, cLat = o.cy ?? 27.2, S = 128 * zoom, SY = S * 1.12;
  const P = (lon, lat) => [960 + (lon - cLon) * S, 520 - (lat - cLat) * SY];
  ctx.save(); ctx.globalAlpha = a;
  const g = ctx.createRadialGradient(960, 520, 100, 960, 520, 1200); g.addColorStop(0, '#1C4A6E'); g.addColorStop(1, '#0B1E30'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1920, 1080);
  ctx.strokeStyle = 'rgba(255,255,255,0.07)'; ctx.lineWidth = 2; ctx.font = '700 18px Inter'; ctx.fillStyle = 'rgba(255,255,255,0.3)';
  for (let lon = -86; lon <= -72; lon++) { const [x] = P(lon, 0); ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 1080); ctx.stroke(); }
  for (let lat = 20; lat <= 34; lat++) { const [, y] = P(0, lat); ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1920, y); ctx.stroke(); ctx.fillText(lat + '°N', 14, y - 6); }
  // waves texture
  ctx.strokeStyle = 'rgba(160,210,240,0.08)'; for (let i = 0; i < 60; i++) { const x = rnd(i) * 1920, y = rnd(i * 5) * 1080; ctx.beginPath(); ctx.arc(x, y, 14, 3.6, 5.8); ctx.stroke(); }
  // land
  ctx.fillStyle = '#E3D4A2'; ctx.strokeStyle = '#7A6A40'; ctx.lineWidth = 4; ctx.beginPath(); FLA.forEach(([lo, la], i) => { const [x, y] = P(lo, la); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(122,150,90,0.35)'; ctx.beginPath(); const [ex, ey] = P(-80.85, 25.9); ctx.ellipse(ex, ey, 60 * zoom, 70 * zoom, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#E3D4A2'; KEYS.forEach(([lo, la]) => { const [x, y] = P(lo, la); ctx.beginPath(); ctx.ellipse(x, y, 9 * zoom, 4 * zoom, -0.35, 0, 7); ctx.fill(); ctx.stroke(); });
  BAH.forEach(([lo, la, rx, ry, rot]) => { const [x, y] = P(lo, la); ctx.beginPath(); ctx.ellipse(x, y, rx * S, ry * SY, rot, 0, 7); ctx.fill(); ctx.stroke(); });
  ctx.fillStyle = 'rgba(31,28,51,0.85)'; ctx.font = `900 ${Math.round(40 * Math.min(1.4, zoom))}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; { const [x, y] = P(-81.7, 28.2); ctx.fillText('FLORIDA', x, y); }
  ctx.fillStyle = 'rgba(190,225,245,0.75)'; ctx.font = '900 34px Inter'; { const [x, y] = P(-77.0, 28.9); ctx.fillText('ATLANTIC OCEAN', x, y); } { const [x, y] = P(-77.2, 23.95); ctx.font = '900 28px Inter'; ctx.fillText('BAHAMAS', x, y); }
  { const [x, y] = P(-83.4, 26.0); ctx.font = '900 26px Inter'; ctx.fillText('GULF OF MEXICO', x, y); }
  const dot = (lo, la, label, col = '#FFFFFF', q = 1, side = 1) => { if (q <= 0) return; const [x, y] = P(lo, la), s = pop(q); ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, 11, 0, 7); ctx.fill(); ctx.stroke();
    ctx.font = '900 28px Inter'; ctx.textAlign = side > 0 ? 'left' : 'right'; ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(10,16,28,0.9)'; ctx.strokeText(label, side * 22, 2); ctx.fillStyle = '#FFFFFF'; ctx.fillText(label, side * 22, 2); ctx.restore(); };
  // planned route triangle
  const R = [[-80.12, 26.1], [-79.05, 26.05], [-77.85, 26.03], [-78.2, 27.2], [-80.12, 26.1]];
  const line = (pts, q, col, w = 7, dash = [20, 14]) => { if (q <= 0) return; const n = clamp(q) * (pts.length - 1); ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.setLineDash(dash); ctx.lineCap = 'round'; ctx.beginPath(); let [x0, y0] = P(...pts[0]); ctx.moveTo(x0, y0);
    for (let i = 0; i < Math.ceil(n); i++) { const f = Math.min(1, n - i), A = P(...pts[i]), B = P(...pts[i + 1]); ctx.lineTo(lerp(A[0], B[0], f), lerp(A[1], B[1], f)); } ctx.stroke(); ctx.restore(); };
  line(R, o.route || 0, '#FFD43B');
  if (o.route > 0.2) dot(-79.05, 26.05, 'HENS AND CHICKENS SHOALS', '#FFD43B', (o.route - 0.2) / 0.2, 1);
  if (o.path2) line([[-78.2, 27.2], [-77.6, 27.9], [-77.2, 28.3], [-78.6, 28.6], [-77.4, 28.9], [-78.9, 29.1]], o.path2, '#FF5A5A', 6, [8, 12]);
  dot(-80.12, 26.1, 'FORT LAUDERDALE', '#2F7DD8', o.here ?? 1, -1);
  if (o.banana) dot(-80.6, 28.25, 'BANANA RIVER', '#9FD0FF', o.banana, -1);
  // where Taylor thought he was
  if (o.keysPin > 0) { const [x, y] = P(-81.0, 24.78); ctx.save(); ctx.strokeStyle = '#4FA8FF'; ctx.lineWidth = 8; ctx.globalAlpha = clamp(o.keysPin); ctx.beginPath(); ctx.ellipse(x, y, 150 * zoom * pop(o.keysPin), 60 * zoom * pop(o.keysPin), -0.3, 0, 7); ctx.stroke(); ctx.restore();
    pill('TAYLOR THOUGHT: THE KEYS', o.keysPin, x, y + 110 * zoom, { size: 30, bg: '#1F5FB8' }); }
  if (o.keysX > 0) { const [x, y] = P(-81.0, 24.78), q = clamp(o.keysX); ctx.save(); ctx.strokeStyle = '#E3262E'; ctx.lineWidth = 18; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 60, y - 60); ctx.lineTo(x - 60 + 120 * q, y - 60 + 120 * q); ctx.moveTo(x + 60, y - 60); ctx.lineTo(x + 60 - 120 * q, y - 60 + 120 * q); ctx.stroke(); ctx.restore(); }
  if (o.realPin > 0) { const [x, y] = P(-78.0, 26.55); ctx.save(); ctx.strokeStyle = '#FF3B3B'; ctx.lineWidth = 8; ctx.globalAlpha = clamp(o.realPin); ctx.beginPath(); ctx.arc(x, y, 110 * zoom * pop(o.realPin), 0, 7); ctx.stroke(); ctx.restore();
    pill('MORE LIKELY: THE BAHAMAS', o.realPin, x + 30, y - 150 * zoom, { size: 30, bg: '#B8283A' }); }
  if (o.fix > 0) { const [x, y] = P(-79.0, 29.0), r = 1.67 * SY * pop(o.fix); ctx.save(); ctx.fillStyle = `rgba(255,59,59,${0.16 * clamp(o.fix)})`; ctx.strokeStyle = '#FF3B3B'; ctx.lineWidth = 5; ctx.setLineDash([16, 10]); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
    ctx.save(); ctx.strokeStyle = '#FF3B3B'; ctx.lineWidth = 4; ctx.globalAlpha = clamp(o.fix); ctx.beginPath(); ctx.moveTo(x - 22, y); ctx.lineTo(x + 22, y); ctx.moveTo(x, y - 22); ctx.lineTo(x, y + 22); ctx.stroke(); ctx.restore();
    pill('RADIO FIX ~6 PM', o.fix, x, Math.max(70, y - r - 40), { size: 30, bg: '#B8283A' }); }
  if (o.gaines > 0) { const [x, y] = P(-80.42, 28.98), q = pop(o.gaines); ctx.save(); ctx.translate(x, y); ctx.scale(q, q); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; ctx.fillStyle = i % 2 ? '#FFC23A' : '#FF5A1F'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 40, Math.sin(a) * 40); ctx.lineTo(Math.cos(a + 0.35) * 18, Math.sin(a + 0.35) * 18); ctx.closePath(); ctx.fill(); } ctx.restore();
    pill('FLAMES SEEN 7:50 PM', o.gaines, x + 200, y - 60, { size: 28, bg: '#C2541A' }); }
  (o.heads || []).forEach((h) => { if (h.k <= 0) return; const A = P(...h.from), B = P(...h.to), q = eio(clamp(h.k)); const bx = lerp(A[0], B[0], q), by = lerp(A[1], B[1], q);
    ctx.save(); ctx.strokeStyle = h.col || '#FFFFFF'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(bx, by); ctx.stroke(); const an = Math.atan2(B[1] - A[1], B[0] - A[0]); ctx.translate(bx, by); ctx.rotate(an); ctx.fillStyle = h.col || '#FFFFFF'; ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(-16, -16); ctx.lineTo(-16, 16); ctx.closePath(); ctx.fill(); ctx.restore();
    if (h.label) pill(h.label, h.k, (A[0] + B[0]) / 2, (A[1] + B[1]) / 2 - 50, { size: 26, bg: 'rgba(10,16,28,0.9)' }); });
  // scale bar
  ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(1840 - 1.62 * S, 64, 1.62 * S, 6); ctx.font = '800 20px Inter'; ctx.textAlign = 'right'; ctx.fillText('100 MILES', 1840, 52);
  ctx.restore();
}
