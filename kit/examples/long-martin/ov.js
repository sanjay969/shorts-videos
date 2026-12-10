// 2D motion graphics: green-river evidence look (pine green, Christmas red, cream, amber). Every card drifts constantly.
import { ctx, clamp, lerp, eo, eio, eob, rnd, seg } from './core/lib.js';
const CREAM = '#F6F0E0', RED = '#C8283A', AMB = '#FFC857', GREEN = '#0B241C', SON = '#6FF0B0';
const F = (s, w = 900) => `${w} ${s}px Inter`;
function txt(s, x, y, size, col = CREAM, o = {}) { ctx.save(); ctx.font = o.serif ? `700 ${size}px Caladea` : F(size, o.w || 900); ctx.textAlign = o.al || 'center'; ctx.textBaseline = 'middle'; ctx.letterSpacing = (o.ls || 0) + 'px';
  if (o.max) { const m = ctx.measureText(s).width; if (m > o.max) { ctx.translate(x, y); ctx.scale(o.max / m, o.max / m); x = 0; y = 0; } }
  if (o.stroke) { ctx.lineWidth = size * 0.14; ctx.strokeStyle = 'rgba(4,16,12,0.9)'; ctx.lineJoin = 'round'; ctx.strokeText(s, x, y); } ctx.fillStyle = col; ctx.fillText(s, x, y); ctx.restore(); }
const rrect = (x, y, w, h, r, fill) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill(); };
const circ = (x, y, r, fill) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = fill; ctx.fill(); };
const ring = (x, y, r, col, w = 3) => { ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), 0, 7); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); };
const path = (pts, col, w, dash) => { ctx.save(); if (dash) ctx.setLineDash(dash); ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore(); };
const pop = (lt, a, d = 0.28) => eob(seg(lt, a, a + d));
function at(x, y, s, fn, rot = 0) { if (s <= 0.001) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); fn(); ctx.restore(); }

function ground(t, tone = GREEN) {
  const g = ctx.createRadialGradient(960, 470, 100, 960, 540, 1200); g.addColorStop(0, tone === GREEN ? '#1A4636' : '#5A1820'); g.addColorStop(1, tone === GREEN ? '#071A14' : '#1E080C'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1920, 1080);
  ctx.save(); ctx.globalAlpha = 0.16; for (let k = 0; k < 9; k++) { ctx.beginPath(); for (let x = -40; x <= 1960; x += 40) { const y = 80 + k * 120 + Math.sin(x * 0.006 + t * 1.3 + k) * 22; x === -40 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.strokeStyle = SON; ctx.lineWidth = 2; ctx.stroke(); } ctx.restore();
  ctx.save(); for (let i = 0; i < 90; i++) { ctx.globalAlpha = 0.25 + rnd(i) * 0.35; circ((rnd(i * 3) * 1920 + Math.sin(t + i) * 20), (rnd(i * 7) * 1080 + t * (20 + rnd(i) * 40)) % 1080, 1.5 + rnd(i * 9) * 3, CREAM); } ctx.restore();
}
const head = (s, lt, y = 130, col = AMB) => at(960, y, pop(lt, 0.05), () => txt(s, 0, 0, 54, col, { ls: 8 }));

export function sonar(mode, lt, d, t) {
  ctx.fillStyle = '#04140F'; ctx.fillRect(0, 0, 1920, 1080);
  const cx = 960 + Math.sin(t * 0.5) * 24, cy = 540, R = 500 * (1 + lt * 0.018);
  for (let i = 1; i <= 4; i++) ring(cx, cy, R * i / 4, 'rgba(111,240,176,0.35)', 2);
  path([[cx - R, cy], [cx + R, cy]], 'rgba(111,240,176,0.25)', 2); path([[cx, cy - R], [cx, cy + R]], 'rgba(111,240,176,0.25)', 2);
  const a = t * 2.4; for (let i = 0; i < 36; i++) { ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R, a - (i + 1) * 0.03, a - i * 0.03); ctx.fillStyle = `rgba(111,240,176,${0.28 * (1 - i / 36)})`; ctx.fill(); }
  for (let i = 0; i < 260; i++) { const r = Math.sqrt(rnd(i)) * R, th = rnd(i * 3) * 6.283; ctx.globalAlpha = 0.15 + 0.5 * Math.max(0, 1 - (((a - th) % 6.283) + 6.283) % 6.283 / 2); circ(cx + Math.cos(th) * r, cy + Math.sin(th) * r, 2 + rnd(i * 5) * 3, SON); } ctx.globalAlpha = 1;
  // the contact: a wagon-shaped echo
  const k = mode === 'found' ? 1 : seg(lt, 0.1, 0.9), pul = 1 + Math.sin(t * 6) * 0.04;
  at(cx + 150, cy - 60, pul * (mode === 'found' ? 1.5 : 1), () => { ctx.globalAlpha = 0.35 + 0.65 * k; ctx.shadowColor = SON; ctx.shadowBlur = 30; rrect(-110, -26, 220, 62, 18, SON); rrect(-102, -70, 140, 52, 16, SON); circ(-62, 42, 24, SON); circ(66, 42, 24, SON); ctx.shadowBlur = 0; }, -0.18);
  for (let i = 0; i < 2; i++) { const ph = (t * 0.8 + i * 0.5) % 1; ctx.globalAlpha = 1 - ph; ring(cx + 150, cy - 60, 60 + ph * 240, RED, 5); ctx.globalAlpha = 1; }
  txt('SIDE SCAN  /  ILLUSTRATION', 70, 60, 26, 'rgba(111,240,176,0.8)', { al: 'left', ls: 4 });
}

function usmapLine(lt, t) {
  ground(t); head('WHERE WAS DON?', lt);
  const k = eio(seg(lt, 0.2, 2.2)); const pts = []; for (let i = 0; i <= 50 * k; i++) { const u = i / 50; pts.push([lerp(300, 1620, u), 640 - Math.sin(u * Math.PI) * 260]); }
  if (pts.length > 1) path(pts, AMB, 7, [22, 16]);
  [[300, 'PORTLAND', 'family home'], [1620, 'EAST COAST', 'older son, Don']].forEach(([x, a, b], i) => at(x, 640, pop(lt, i ? 1.6 : 0.1), () => { circ(0, 0, 22 + Math.sin(t * 4) * 3, RED); ring(0, 0, 38, CREAM, 4); txt(a, 0, 90, 54); txt(b, 0, 150, 34, AMB, { w: 800 }); }));
  at(960, 760, pop(lt, 1.2), () => txt('A CONTINENT AWAY', 0, 0, 44, CREAM));
}
export function map(mode, lt, d, t) {
  if (mode === 'usa') return usmapLine(lt, t);
  ground(t);
  const zoom = lerp(1.0, 1.09, clamp(lt / d)), pan = lerp(20, -30, clamp(lt / d));
  ctx.save(); ctx.translate(960 + pan, 560); ctx.scale(zoom, zoom); ctx.translate(-960, -560);
  const X = (mi) => 250 + mi * 22, Y = (x) => 560 + Math.sin(x * 0.0052) * 55 + Math.sin(x * 0.013) * 18;
  const riv = []; for (let x = -60; x <= 1980; x += 20) riv.push([x, Y(x)]);
  path(riv, '#0E4A55', 74); path(riv, '#2F8F96', 50);
  for (let i = 0; i < 26; i++) { const x = 1960 - ((t * 90 + i * 80) % 2000); path([[x, Y(x)], [x + 24, Y(x + 24)]], 'rgba(246,240,224,0.5)', 4); }
  for (let i = 0; i < 150; i++) { const x = rnd(i) * 1920, up = i % 2 ? -1 : 1, y = Y(x) + up * (90 + rnd(i * 3) * 230); ctx.fillStyle = 'rgba(60,120,80,0.55)'; ctx.beginPath(); ctx.moveTo(x, y - 26); ctx.lineTo(x + 14, y + 8); ctx.lineTo(x - 14, y + 8); ctx.fill(); }
  txt('WASHINGTON', 560, 270, 40, 'rgba(246,240,224,0.45)', { ls: 14 }); txt('OREGON', 560, 840, 40, 'rgba(246,240,224,0.45)', { ls: 14 });
  const P = { pdx: [0, 'PORTLAND', 1], camas: [9, 'CAMAS', -1], bonn: [40, 'BONNEVILLE DAM', -1], locks: [46, 'CASCADE LOCKS', 1], hood: [65, 'HOOD RIVER', -1] };
  const show = { gorge: ['pdx', 'locks'], current: ['pdx', 'bonn', 'locks'], camas: ['pdx', 'camas', 'locks'], bonneville: ['camas', 'bonn', 'locks'], hood: ['locks', 'hood'], route: ['pdx', 'locks', 'hood'] }[mode];
  const focus = { camas: 'camas', bonneville: 'bonn', hood: 'hood' }[mode];
  if (mode === 'route' || mode === 'gorge') { const end = mode === 'route' ? 65 : 46, k = eio(seg(lt, 0.2, Math.min(d - 0.3, 2.6))); const pts = []; for (let mi = 0; mi <= end * k; mi += 1) pts.push([X(mi), Y(X(mi)) + 62]); if (pts.length > 1) { path(pts, AMB, 9, [18, 14]); const [x, y] = pts[pts.length - 1]; at(x, y - 4, 1, () => { rrect(-30, -18, 60, 26, 7, RED); rrect(-24, -32, 36, 16, 5, CREAM); circ(-16, 10, 9, '#111'); circ(16, 10, 9, '#111'); }); } }
  show.forEach((id, i) => { const [mi, name, up] = P[id]; const x = X(mi), y = Y(x), hot = id === focus; at(x, y, pop(lt, 0.15 + i * 0.35), () => { circ(0, 0, hot ? 24 : 18, hot ? RED : CREAM); ring(0, 0, 30 + (hot ? (t * 40) % 40 : 0), hot ? RED : CREAM, 3); path([[0, up * 28], [0, up * 120]], CREAM, 3); const w = name.length * 30 + 46; rrect(-w / 2, up * 150 - 34, w, 68, 8, hot ? RED : 'rgba(5,22,16,0.92)'); txt(name, 0, up * 150 + 3, 40); }); });
  ctx.restore();
  if (mode === 'gorge') at(960, 170, pop(lt, 1.0), () => txt('ABOUT 40 MILES EAST OF PORTLAND', 0, 0, 48, AMB, { stroke: true }));
  if (mode === 'hood') at(960, 170, pop(lt, 0.6), () => txt('ROUGHLY 20 MILES FARTHER EAST', 0, 0, 48, AMB, { stroke: true }));
  if (mode === 'current') at(960, 170, pop(lt, 0.5), () => txt('WHICH WAY WOULD THE RIVER PUSH?', 0, 0, 48, AMB, { stroke: true }));
  txt('SCHEMATIC MAP', 70, 60, 24, 'rgba(246,240,224,0.6)', { al: 'left', ls: 4 });
}

const PEOPLE = [['KENNETH', '54'], ['BARBARA', '48'], ['BARBIE', '14'], ['VIRGINIA', '13'], ['SUSAN', '11']];
function tag(i, x, y, s, lit, line2, t) {
  at(x, y, s, () => { path([[0, -190], [0, -135]], CREAM, 3); rrect(-150, -135, 300, 300, 18, lit ? '#F6F0E0' : '#24382F'); rrect(-150, -135, 300, 54, 18, lit ? RED : '#16261F'); circ(0, -108, 9, GREEN);
    const c = lit ? '#10241C' : 'rgba(246,240,224,0.55)'; ctx.fillStyle = lit ? '#2E6A3A' : '#3A5246'; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(0, -62 + k * 28); ctx.lineTo(34 + k * 10, -12 + k * 28); ctx.lineTo(-34 - k * 10, -12 + k * 28); ctx.fill(); } if (lit) circ(0, -66, 9, AMB);
    txt(PEOPLE[i][0], 0, 88, 40, c, { max: 270 }); txt(line2, 0, 134, 30, lit ? RED : c, { w: 800, max: 270 }); }, Math.sin(t * 1.6 + i) * 0.035);
}
export function five(mode, lt, d, t) {
  ground(t); const lit = mode === '2' ? [3, 4] : mode === 'ages1' ? [0, 1] : mode === 'ages2' ? [2, 3, 4] : [0, 1, 2, 3, 4];
  head(mode === '2' ? 'SPRING 1959: TWO FOUND' : mode === '5' ? 'ALL FIVE ACCOUNTED FOR' : 'THE MARTIN FAMILY', lt, 190);
  for (let i = 0; i < 5; i++) { const on = lit.includes(i) && lt > 0.35 + lit.indexOf(i) * 0.3; const line2 = mode.startsWith('ages') ? 'age ' + PEOPLE[i][1] : mode === '2' ? (on ? 'found 1959' : 'missing') : (i < 3 ? 'named 2026' : 'found 1959'); tag(i, 240 + i * 360, 580, pop(lt, i * 0.07) * (on ? 1.03 : 0.95), on, line2, t); }
}
export function names(n, lt, d, t) {
  ground(t); head('IDENTIFIED, APRIL 2026', lt, 190);
  const list = [['KENNETH', 'father'], ['BARBARA', 'mother'], ['BARBARA "BARBIE"', 'eldest daughter, 14']];
  list.forEach(([a, b], i) => { if (n === '1' && i === 2) return; const delay = n === '1' ? 0.2 + i * 0.7 : (i === 2 ? 0.2 : -1); at(420 + i * 540, 600, delay < 0 ? 1 : pop(lt, delay), () => { rrect(-240, -170, 480, 340, 20, CREAM); rrect(-240, -170, 480, 16, 6, RED); txt('MARTIN', 0, -90, 34, '#7A6A52', { ls: 10 }); txt(a, 0, -4, 62, '#10241C', { max: 430 }); txt(b, 0, 80, 36, RED, { w: 800 }); txt('DNA identification', 0, 134, 28, '#4A6A58', { w: 800 }); }, Math.sin(t * 1.3 + i * 2) * 0.02); });
}
export function counter(num, label, lt, d, t) {
  ground(t); const k = eo(seg(lt, 0, Math.min(1.6, d - 0.2))); const v = Math.round(+num * k);
  ctx.save(); ctx.translate(960, 470); const s = 1 + lt * 0.02; ctx.scale(s, s); txt(String(v), 0, 0, 430, CREAM, { stroke: true }); ctx.restore();
  txt(label, 960, 780, 80, AMB, { ls: 10 });
  for (let i = 0; i < 67; i++) { const x = 190 + i * 23.2; rrect(x, 880 - (i < 67 * k ? 20 : 0), 12, 50, 4, i < 67 * k ? RED : 'rgba(246,240,224,0.2)'); }
}
export function date(m, y, lt, d, t) {
  ground(t, 'red'); for (let i = 5; i > 0; i--) { const p = seg(lt, i * 0.07 - 0.07, i * 0.07 + 0.25); at(960 + (1 - eo(p)) * 900 + i * 5, 530 + i * 6, 1, () => rrect(-330, -270, 660, 540, 24, '#C9C0A8'), (i - 3) * 0.02 * (1 + Math.sin(t) * 0.2)); }
  at(960, 520, pop(lt, 0.1) * (1 + lt * 0.02), () => { rrect(-330, -270, 660, 540, 24, CREAM); rrect(-330, -270, 660, 140, 24, RED); txt(m, 0, -196, 76, CREAM, { ls: 6, max: 600 }); txt(y, 0, 64, 220, '#10241C', { serif: true }); circ(-210, -270, 22, '#333'); circ(210, -270, 22, '#333'); }, Math.sin(t * 1.1) * 0.012);
}
export function rewind(a, b, lt, d, t) {
  ground(t); const k = eio(seg(lt, 0.2, Math.max(0.8, d - 0.5))); const yr = Math.round(lerp(+a, +b, k));
  for (let i = 0; i < 90; i++) { const an = i / 90 * 6.283 - t * 1.8 * (1.2 - k); path([[960 + Math.cos(an) * 330, 520 + Math.sin(an) * 330], [960 + Math.cos(an) * (i % 5 ? 365 : 395), 520 + Math.sin(an) * (i % 5 ? 365 : 395)]], i % 15 ? 'rgba(246,240,224,0.6)' : RED, 6); }
  txt(String(yr), 960, 520, 220, CREAM, { serif: true, stroke: true });
  txt('◀◀  REWIND', 960, 990 - 790, 46, AMB, { ls: 10 });
}
export function dna(title, sub, lt, d, t) {
  ground(t); for (let i = 0; i < 44; i++) { const x = 120 + i * 39, an = i * 0.38 + t * 2.2, y1 = 560 + Math.sin(an) * 170, y2 = 560 - Math.sin(an) * 170; const broken = title.includes('DEGRADED') && rnd(i * 7) < seg(lt, 0.3, 2.4) * 0.6; const lit = !broken && i < 44 * seg(lt, 0, 1.6);
    if (!broken) path([[x, y1], [x, y2]], 'rgba(246,240,224,0.3)', 5); ctx.globalAlpha = broken ? 0.25 : 1; circ(x, y1 + (broken ? Math.sin(i) * 60 : 0), 13 + Math.cos(an) * 5, lit ? AMB : '#3A6A58'); circ(x, y2, 13 - Math.cos(an) * 5, lit ? SON : '#3A6A58'); ctx.globalAlpha = 1; }
  head(title, lt, 190); if (sub) at(960, 890, pop(lt, 0.9), () => txt(sub, 0, 0, 90, CREAM, { stroke: true }));
}
export function compare(a, b, lt, d, t) {
  ground(t); head('A PROFILE NEEDS A COMPARISON', lt);
  [[560, a, 'from the river'], [1360, b, 'living family']].forEach(([x, n, s], j) => at(x, 570, pop(lt, j * 0.35), () => { rrect(-300, -300, 600, 600, 20, 'rgba(5,22,16,0.9)'); txt(n, 0, -240, 52, j ? SON : AMB); for (let i = 0; i < 13; i++) { const w = 40 + rnd(i * 3 + (i % 3 ? 0 : j * 50)) * 300, match = i % 3 !== 0; const on = lt > 0.8 + i * 0.12; rrect(-190, -180 + i * 32, w, 20, 5, on && match ? AMB : 'rgba(246,240,224,0.35)'); } txt(s, 0, 262, 34, CREAM, { w: 800 }); }));
  at(960, 570, pop(lt, 2.0), () => { circ(0, 0, 60 + Math.sin(t * 5) * 4, RED); txt('=?', 0, 4, 56); });
}
export function tree(mode, lt, d, t) {
  ground(t); head('GENETIC GENEALOGY', lt);
  const N = [[960, 300], [660, 500], [1260, 500], [450, 710], [810, 710], [1110, 710], [1470, 710], [330, 890], [570, 890], [1350, 890], [1590, 890]];
  const E = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6], [3, 7], [3, 8], [6, 9], [6, 10]];
  E.forEach(([a, b], i) => { const k = eo(seg(lt, 0.15 + i * 0.1, 0.6 + i * 0.1)); path([N[a], [lerp(N[a][0], N[b][0], k), lerp(N[a][1], N[b][1], k)]], 'rgba(246,240,224,0.55)', 5); });
  const hot = mode === 'match' ? [9, 6, 2, 0] : [];
  N.forEach(([x, y], i) => { const h = hot.indexOf(i), on = h >= 0 && lt > 0.8 + h * 0.4; at(x, y + Math.sin(t * 2 + i) * 4, pop(lt, 0.1 + i * 0.08), () => { circ(0, 0, 52, on ? RED : '#24483A'); ring(0, 0, 52, on ? AMB : CREAM, 5); txt(i === 0 ? '?' : '●', 0, 4, i === 0 ? 56 : 30); }); });
}
export function stamp(s, lt, d, t) {
  ground(t); at(960, 540, 1 + lt * 0.015, () => { rrect(-480, -330, 960, 660, 14, '#D8C8A0'); rrect(-440, -290, 880, 580, 8, CREAM); for (let i = 0; i < 11; i++) rrect(-380, -230 + i * 46, 400 + rnd(i) * 360, 14, 4, 'rgba(60,50,35,0.3)'); }, -0.025 + Math.sin(t) * 0.006);
  const k = seg(lt, 0.35, 0.55); if (k > 0) at(960, 540, lerp(2.4, 1, eo(k)) * (1 + lt * 0.01), () => { ctx.globalAlpha = k; ctx.strokeStyle = RED; ctx.lineWidth = 16; ctx.font = F(130); const w = ctx.measureText(s).width + 90; ctx.strokeRect(-w / 2, -105, w, 210); txt(s, 0, 8, 130, RED); }, -0.1);
}
export function paper(title, sub, lt, d, t) {
  ground(t); at(960 + Math.sin(t * 0.7) * 14, 540, pop(lt, 0.0, 0.35) * (1 + lt * 0.02), () => { rrect(-620, -330, 1240, 660, 6, '#EDE6D2'); txt('— CASE NOTES · RECREATED CARD —', 0, -270, 28, '#7A705C', { ls: 6 }); path([[-570, -230], [570, -230]], '#3A3428', 5);
    const words = title.split(' '), mid = Math.ceil(words.length / 2); txt(words.slice(0, mid).join(' '), 0, -140, 78, '#17140E', { serif: true, max: 1160 }); txt(words.slice(mid).join(' '), 0, -50, 78, '#17140E', { serif: true, max: 1160 }); txt(sub, 0, 40, 36, RED, { w: 800 });
    for (let i = 0; i < 24; i++) { const col = i % 2, row = Math.floor(i / 2); if (row < 7) rrect(-570 + col * 590, 100 + row * 30, 480 + rnd(i) * 60, 11, 4, 'rgba(60,52,36,0.3)'); } const k = eo(seg(lt, 0.6, 1.5)); ctx.globalAlpha = 0.35; rrect(-570, -190, 1140 * k, 100, 6, AMB); ctx.globalAlpha = 1; }, -0.02);
}
export function timeline(a, b, lt, d, t) {
  ground(t); head('67 YEARS', lt, 220); const k = eio(seg(lt, 0.1, Math.min(2.4, d - 0.2))); path([[220, 600], [1700, 600]], 'rgba(246,240,224,0.3)', 10); path([[220, 600], [220 + 1480 * k, 600]], RED, 12);
  for (let y = 1960; y <= 2020; y += 10) { const x = 220 + 1480 * (y - 1958) / 68; path([[x, 580], [x, 620]], CREAM, 4); txt(String(y), x, 670, 28, 'rgba(246,240,224,0.7)', { w: 800 }); }
  [[220, a, 'vanished'], [1700, b, 'identified']].forEach(([x, yr, s], i) => at(x, 480, pop(lt, i ? 2.2 : 0.1), () => { txt(yr, 0, 0, 76, AMB, { serif: true }); txt(s, 0, 260, 38, CREAM, { w: 800 }); circ(0, 120, 24 + Math.sin(t * 4) * 3, i ? AMB : RED); }));
}
export function board(mode, lt, d, t) {
  ctx.fillStyle = '#10281F'; ctx.fillRect(0, 0, 1920, 1080); const z = 1.02 + lt * 0.025; ctx.save(); ctx.translate(960 + Math.sin(t * 0.4) * 30, 540); ctx.scale(z, z); ctx.translate(-960, -540);
  for (let i = 0; i < 500; i++) { ctx.fillStyle = 'rgba(246,240,224,0.05)'; ctx.fillRect(rnd(i) * 1920, rnd(i * 3) * 1080, 4, 4); }
  const C = mode === 'foul' ? [['STOLEN CAR', 430, 330], ['TWO MEN', 1480, 330], ['A HANDGUN', 960, 820]] : mode === 'cross' ? [['RAN AWAY?', 520, 420], ['NEW LIVES?', 1400, 420], ['THE RIVER', 960, 760]] : mode === '?' ? [['ACCIDENT?', 430, 330], ['CRIME?', 1480, 330], ['WHERE IS THE CAR?', 960, 800]] : [['OLD ACCOUNTS', 430, 330], ['RIVERBED SHAPE', 1480, 330], ['THE CURRENT', 480, 790], ['LAST SIGHTINGS', 1450, 790]];
  C.forEach(([s, x, y], i) => { const k = eo(seg(lt, 0.3 + i * 0.3, 0.8 + i * 0.3)); path([[960, 540], [lerp(960, x, k), lerp(540, y, k)]], RED, 5); });
  C.forEach(([s, x, y], i) => at(x, y, pop(lt, 0.15 + i * 0.3), () => { rrect(-230, -110, 460, 220, 6, CREAM); rrect(-60, -128, 120, 36, 2, 'rgba(255,200,87,0.8)'); txt(s, 0, 8, 46, '#10241C', { max: 420 }); if (mode === 'cross' && i < 2) { const k = seg(lt, 1.2 + i * 0.4, 1.6 + i * 0.4); path([[-200, -80], [-200 + 400 * k, -80 + 160 * k]], RED, 14); } if (mode === 'cross' && i === 2) ring(0, 0, 140 + Math.sin(t * 4) * 6, RED, 8); }, (rnd(i * 5) - 0.5) * 0.09 + Math.sin(t + i) * 0.008));
  if (mode !== 'cross') at(960, 540, pop(lt, 0.05), () => { circ(0, 0, 110 + Math.sin(t * 3) * 5, RED); txt('?', 0, 10, 130); }); else circ(960, 540, 14, RED);
  ctx.restore();
}
export function car(label, lt, d, t) {
  ground(t); head(label, lt, 170); const k = eio(seg(lt, 0.1, 1.8)); ctx.save(); ctx.translate(960 + Math.sin(t * 0.6) * 20, 620); ctx.scale(1 + lt * 0.015, 1 + lt * 0.015); ctx.setLineDash([2600 * k, 3000]);
  const P = (p) => { ctx.beginPath(); p.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.strokeStyle = CREAM; ctx.lineWidth = 8; ctx.lineJoin = 'round'; ctx.stroke(); };
  P([[-560, 90], [-560, -60], [220, -60], [560, -20], [580, 90]]); P([[-540, -60], [-510, -240], [90, -240], [220, -60]]); [[-480, -210, 190], [-260, -210, 190], [-40, -210, 110]].forEach(([x, y, w]) => P([[x, y], [x + w, y], [x + w + 10, -90], [x, -90]]));
  ctx.setLineDash([]); [-360, 380].forEach((x) => { ring(x, 100, 100, AMB, 10); ring(x, 100, 40, CREAM, 6); for (let i = 0; i < 6; i++) { const a = i + t * 2; path([[x, 100], [x + Math.cos(a) * 90, 100 + Math.sin(a) * 90]], 'rgba(246,240,224,0.4)', 4); } }); ctx.restore();
  txt('ILLUSTRATION', 960, 860, 28, 'rgba(246,240,224,0.6)', { ls: 8 });
}
export function candle(name, age, lt, d, t) {
  ctx.fillStyle = '#060F0C'; ctx.fillRect(0, 0, 1920, 1080); const fl = 1 + Math.sin(t * 11) * 0.05 + Math.sin(t * 17) * 0.04;
  const g = ctx.createRadialGradient(960, 400, 10, 960, 420, 560 * fl); g.addColorStop(0, 'rgba(255,190,90,0.45)'); g.addColorStop(1, 'rgba(255,190,90,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1920, 1080);
  rrect(920, 440, 80, 190, 8, '#E8DCC0'); ctx.beginPath(); ctx.ellipse(960 + Math.sin(t * 5) * 4, 380, 24 * fl, 52 * fl, Math.sin(t * 3) * 0.08, 0, 7); ctx.fillStyle = '#FFB840'; ctx.fill(); ctx.beginPath(); ctx.ellipse(960, 398, 11, 24, 0, 0, 7); ctx.fillStyle = '#FFF4C8'; ctx.fill();
  ctx.globalAlpha = seg(lt, 0.2, 1.0); txt(name, 960, 760, 100 * (1 + lt * 0.01), CREAM, { serif: true, ls: 14 }); txt('age ' + age, 960, 860, 42, AMB, { w: 800, ls: 4 }); ctx.globalAlpha = 1;
}
export function receipt(a, b, lt, d, t) {
  ground(t); at(960, 560 + (1 - eo(seg(lt, 0, 0.5))) * 500, 1 + lt * 0.02, () => { rrect(-300, -380, 600, 760, 8, '#F2ECDA'); txt(a, 0, -300, 62, '#17140E', { ls: 6 }); txt('CREDIT CARD SALE', 0, -240, 30, '#5A5240', { w: 800 }); for (let i = 0; i < 7; i++) rrect(-240, -180 + i * 52, 200 + rnd(i) * 240, 14, 4, 'rgba(60,52,36,0.35)'); path([[-250, 210], [250, 210]], '#5A5240', 3, [12, 10]); txt('STATION IN', 0, 252, 28, '#5A5240', { w: 800 }); txt(b, 0, 315, 52, RED, { max: 540 }); const k = eo(seg(lt, 0.9, 1.5)); ctx.beginPath(); ctx.ellipse(0, 315, 290, 52, 0, 0, 6.283 * k); ctx.strokeStyle = RED; ctx.lineWidth = 8; ctx.stroke(); txt('illustration', 0, 360, 22, '#8A8068', { w: 800 }); }, -0.035 + Math.sin(t) * 0.01);
}
export function paint(lt, d, t) {
  ground(t); head('PAINT FLECKS', lt); at(960, 580, 1 + lt * 0.03, () => { [[-380, 'FROM THE BLUFF'], [380, 'THE WAGON']].forEach(([x, s], j) => at(x, 0, pop(lt, j * 0.4), () => { circ(0, 0, 250, '#5A5040'); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 30 + (i % 5) * 36; at(Math.cos(a) * r, Math.sin(a) * r, 1, () => rrect(-18, -9, 20 + rnd(i) * 26, 18, 4, i % 4 ? RED : CREAM), rnd(i) * 3 + t * 0.2); } ring(0, 0, 250, CREAM, 16); txt(s, 0, 320, 40); })); at(0, 0, pop(lt, 1.2), () => txt('≈', 0, 0, 170, AMB)); });
}
export function theory(n, label, lt, d, t) {
  ground(t, 'red'); at(960, 400, pop(lt, 0.05) * (1 + lt * 0.02), () => { ring(0, 0, 160 + Math.sin(t * 3) * 5, CREAM, 10); txt(n, 0, 12, 190); });
  at(960, 700, pop(lt, 0.25), () => txt(label, 0, 0, 130, AMB, { stroke: true, ls: 6 })); if (n !== '★') txt('THEORY — NOT PROVEN FACT', 960, 840, 36, CREAM, { ls: 8 });
}
export function scale(lt, d, t) {
  ground(t); head('OUR READING OF THE EVIDENCE', lt); const tilt = -0.2 * eio(seg(lt, 0.4, 2.2)) + Math.sin(t * 2) * 0.012;
  path([[960, 330], [960, 800]], CREAM, 18); rrect(820, 790, 280, 40, 10, CREAM);
  [[-1, 'ACCIDENT', ['tracks', 'water', 'car']], [1, 'CRIME', ['suspicion']]].forEach(([s, name, w]) => { const x = 960 + s * 450 * Math.cos(tilt), y = 360 + s * 450 * Math.sin(tilt); path([[960, 360], [x, y]], CREAM, 14); path([[x, y], [x - 170, y + 220]], CREAM, 4); path([[x, y], [x + 170, y + 220]], CREAM, 4); rrect(x - 200, y + 218, 400, 22, 8, AMB); w.forEach((q, i) => at(x + (i - (w.length - 1) / 2) * 128, y + 178, pop(lt, 0.5 + i * 0.3), () => { rrect(-60, -34, 120, 68, 10, s < 0 ? RED : '#4A5A52'); txt(q, 0, 3, 24, CREAM, { max: 108 }); })); txt(name, x, y + 300, 56, s < 0 ? AMB : CREAM); });
  circ(960, 360, 26, RED);
}
export function three(a, b, c, lt, d, t) {
  ground(t); head('THREE SLOW BREAKTHROUGHS', lt);
  [a, b, c].forEach((s, i) => { const k = eio(seg(lt, 0.3 + i * 0.6, 1.4 + i * 0.6)); path([[200, 340 + i * 220], [lerp(200, 1380, k), lerp(340 + i * 220, 560, k * k)]], i === 1 ? AMB : SON, 10); at(430, 300 + i * 220, pop(lt, 0.2 + i * 0.6), () => txt(s, 0, 0, 48, CREAM, { stroke: true })); });
  at(1500, 560, pop(lt, 2.4), () => { circ(0, 0, 120 + Math.sin(t * 4) * 6, RED); txt('FOUND', 0, 6, 56); });
}
export function sub(a, b, lt, d, t) {
  ground(t, 'red'); at(960, 480, pop(lt, 0.1) * (1 + Math.sin(t * 5) * 0.015), () => { rrect(-330, -95, 660, 190, 95, RED); ring(-230, 0, 52, CREAM, 8); ctx.fillStyle = CREAM; ctx.beginPath(); ctx.moveTo(-248, -26); ctx.lineTo(-200, 0); ctx.lineTo(-248, 26); ctx.fill(); txt(a, 60, 5, 72); });
  at(960, 720, pop(lt, 0.5), () => txt(b, 0, 0, 52, CREAM, { w: 800 }));
}

// ---------- overlays on 3D shots ----------
export function over(kind, a, lt, d, t) {
  const sh = ctx.createLinearGradient(0, 780, 0, 1080); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,0.45)'); ctx.fillStyle = sh; ctx.fillRect(0, 780, 1920, 300);
  if (!kind) return; const dx = Math.sin(t * 1.2) * 6;
  if (kind === 'big') at(960 + dx, 200, lerp(1.35, 1, eo(seg(lt, 0, 0.25))) * (1 + lt * 0.012), () => txt(a[0], 0, 0, 118, CREAM, { stroke: true, max: 1700 }));
  else if (kind === 'date') at(110 + dx, 130, pop(lt, 0.1), () => { rrect(0, -56, 460, 176, 14, 'rgba(246,240,224,0.96)'); rrect(0, -56, 18, 176, 4, RED); txt(a[0], 242, -6, 52, RED, { ls: 4, max: 400 }); txt(a[1], 242, 66, 84, '#10241C', { serif: true }); });
  else if (kind === 'count') at(1600 + dx, 230, pop(lt, 0.15), () => { txt(String(Math.round(+a[0] * eo(seg(lt, 0.15, 1.3)))), 0, 0, 200, AMB, { stroke: true }); txt(a[1], 0, 130, 44, CREAM, { stroke: true, max: 560 }); });
  else if (kind === 'label') at(1420 + dx, 160, pop(lt, 0.3), () => { ctx.font = F(48); const w = ctx.measureText(a[0]).width + 70; rrect(-w / 2, -46, w, 92, 10, RED); txt(a[0], 0, 4, 48); path([[-w / 2 + 30, 46], [-w / 2 - 70, 150]], CREAM, 5); circ(-w / 2 - 70, 150, 11, CREAM); });
  else if (kind === 'lower') { const k = eo(seg(lt, 0.15, 0.6)); ctx.save(); ctx.translate(100 - (1 - k) * 700 + dx, 780); rrect(0, 0, 600, 130, 8, 'rgba(10,36,28,0.93)'); rrect(0, 0, 12, 130, 3, AMB); txt(a[0], 40, 46, 54, CREAM, { al: 'left', max: 530 }); txt(a[1], 40, 100, 32, AMB, { al: 'left', w: 800, max: 530 }); ctx.restore(); }
  else if (kind === 'list') a.forEach((s, i) => at(120 + dx, 170 + i * 110, pop(lt, 0.25 + i * 0.55), () => { ctx.font = F(52); const w = ctx.measureText(s).width + 70; rrect(0, -44, w, 88, 10, i % 2 ? CREAM : RED); txt(s, 35, 4, 52, i % 2 ? '#10241C' : CREAM, { al: 'left' }); }));
  else if (kind === 'depth') { const k = eo(seg(lt, 0.2, 1.8)); ctx.save(); ctx.translate(1730 + dx, 180); path([[0, 0], [0, 560]], CREAM, 6); for (let i = 0; i <= 10; i++) path([[-16, i * 56], [16, i * 56]], CREAM, 4); path([[0, 0], [0, 560 * k]], AMB, 12); circ(0, 560 * k, 18, RED); txt('~' + Math.round(+a[0] * k) + ' FT', -50, 560 * k, 76, CREAM, { al: 'right', stroke: true }); ctx.restore(); }
}
export function chapterCard(n, title, lt, dur) {
  const k = eo(seg(lt, 0, 0.35)), o = eo(seg(lt, dur - 0.35, dur)); ctx.save(); ctx.translate(-900 * (1 - k) - 900 * o, 0);
  rrect(50, 46, 790, 128, 64, 'rgba(8,30,22,0.94)'); circ(116, 110, 50, RED); for (let i = 0; i < 2; i++) { const ph = (lt * 1.2 + i * 0.5) % 1; ctx.globalAlpha = 1 - ph; ring(116, 110, 50 + ph * 28, SON, 3); } ctx.globalAlpha = 1;
  txt(String(n), 116, 114, 54); txt('CHAPTER ' + n, 190, 82, 24, AMB, { al: 'left', ls: 7, w: 800 }); txt(title, 190, 130, 52, CREAM, { al: 'left', max: 610 }); ctx.restore();
}
