// USS Arizona long graphics: navy + dawn-gold editorial motion graphics (full-frame 2D, always moving).
import { ctx, clamp, lerp, eo, eio, eob, rnd } from './core/lib.js';
export const GOLD = '#E8B04A', CREAM = '#F6EEDC', NAVY = '#0C1834', BLUE = '#6AA8E0', RED = '#D8483A';
const F = (s, w = 900) => `${w} ${s}px Inter`; const SER = (s) => `700 ${s}px Caladea, Georgia, serif`;
export const txt = (s, x, y, size, col = '#FFF', { al = 'center', serif = false, a = 1, w = 900, max = 0, stroke = 0 } = {}) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); ctx.font = serif ? SER(size) : F(size, w); if (max) { let n = size; while (ctx.measureText(s).width > max && n > 12) { n -= 2; ctx.font = serif ? SER(n) : F(n, w); } } ctx.textAlign = al; ctx.textBaseline = 'middle'; if (stroke) { ctx.lineWidth = stroke; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(6,12,28,0.92)'; ctx.strokeText(s, x, y); } ctx.fillStyle = col; ctx.fillText(s, x, y); ctx.restore(); };
const rr = (x, y, w, h, r, col) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = col; ctx.fill(); };
const pop = (k) => (k <= 0 ? 0 : eob(clamp(k)));
const at = (x, y, s, f) => { if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); f(); ctx.restore(); };
export function bg(t) {
  const g = ctx.createLinearGradient(0, 0, 0, 1080); g.addColorStop(0, '#0A1430'); g.addColorStop(0.68, '#182C55'); g.addColorStop(1, '#6A4A42'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1920, 1080);
  const s = ctx.createRadialGradient(1500 + Math.sin(t * 0.25) * 200, 980, 40, 1500, 980, 900); s.addColorStop(0, 'rgba(255,190,100,0.32)'); s.addColorStop(1, 'rgba(255,190,100,0)'); ctx.fillStyle = s; ctx.fillRect(0, 0, 1920, 1080);
  ctx.save(); ctx.translate(960, 540); ctx.rotate(-0.5); const off = (t * 230) % 300; ctx.fillStyle = 'rgba(150,190,255,0.075)'; for (let x = -1500 + off; x < 1500; x += 300) ctx.fillRect(x, -1200, 110, 2400); ctx.restore();
  ctx.lineWidth = 3; for (let i = 0; i < 9; i++) { ctx.strokeStyle = `rgba(190,215,255,${0.05 + i * 0.008})`; ctx.beginPath(); for (let x = -20; x <= 1940; x += 30) { const y = 790 + i * 36 + Math.sin(x * 0.008 + t * (0.9 + i * 0.1) + i) * (8 + i); x < 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); }
  for (let i = 0; i < 40; i++) { const x = (rnd(i) * 1920 + t * (8 + rnd(i * 3) * 22)) % 1920, y = (rnd(i * 7) * 1080 - t * 14 + 2160) % 1080; ctx.fillStyle = 'rgba(255,220,160,0.28)'; ctx.beginPath(); ctx.arc(x, y, 1.5 + rnd(i * 5) * 2.5, 0, 7); ctx.fill(); }
}
export function shade(a = 0.55) { const g = ctx.createLinearGradient(0, 0, 0, 1080); g.addColorStop(0, `rgba(6,12,30,${a * 0.6})`); g.addColorStop(0.3, 'rgba(6,12,30,0)'); g.addColorStop(0.72, 'rgba(6,12,30,0)'); g.addColorStop(1, `rgba(6,12,30,${a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, 1920, 1080); }
export const tint = (a, c) => { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = c; ctx.fillRect(0, 0, 1920, 1080); ctx.restore(); };
export const flash = (a) => { if (a > 0) tint(Math.min(0.75, a), '#FFE2B0'); };
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
export function chapterCard(n, title, lt, dur) {
  if (lt < 0 || lt > dur) return; const i = eo(clamp(lt / 0.45)), o = eio(clamp((lt - dur + 0.4) / 0.4)); ctx.save(); ctx.globalAlpha = 1 - o;
  const h = 250 * i; rr(0, 430 - h / 2, 1920, h, 0, 'rgba(10,20,46,0.9)'); ctx.fillStyle = GOLD; ctx.fillRect(960 - 960 * i, 430 - h / 2, 1920 * i, 5); ctx.fillRect(960 - 960 * i, 430 + h / 2 - 5, 1920 * i, 5);
  if (i > 0.6) { const a = clamp((lt - 0.25) / 0.3); txt(ROMAN[n], 960, 362, 54, GOLD, { serif: true, a }); txt(title.toUpperCase(), 960 + lerp(60, -20, clamp(lt / dur)), 462, 82, CREAM, { serif: true, a, max: 1700 }); }
  ctx.restore();
}
export function lower(name, role, k, { x = 100, y = 770 } = {}) {
  if (k <= 0) return; const q = eo(clamp(k)); ctx.save(); ctx.globalAlpha = clamp(k * 2); const dx = lerp(-60, 0, q) + k * 6;
  ctx.font = SER(58); const w = Math.max(ctx.measureText(name).width, 480); const g = ctx.createLinearGradient(x - 40, 0, x + w + 200, 0); g.addColorStop(0, 'rgba(8,16,38,0.88)'); g.addColorStop(1, 'rgba(8,16,38,0)'); ctx.fillStyle = g; ctx.fillRect(0, y - 52, x + w + 220, 150);
  txt(name, x + dx, y, 58, CREAM, { al: 'left', serif: true }); ctx.fillStyle = GOLD; ctx.fillRect(x + dx, y + 36, w * q, 4); txt(role, x + dx, y + 68, 28, GOLD, { al: 'left', w: 800 }); ctx.restore();
}
export function tag(s, k, x = 960, y = 110, size = 44, col = CREAM) { if (k <= 0) return; ctx.save(); ctx.font = F(size); const w = ctx.measureText(s).width + 70; at(x, y, pop(k), () => { rr(-w / 2, -size * 0.85, w, size * 1.7, 8, 'rgba(10,20,46,0.9)'); ctx.fillStyle = GOLD; ctx.fillRect(-w / 2, size * 0.85 - 6, w * clamp(k * 0.8), 6); txt(s, 0, 0, size, col); }); ctx.restore(); }
export function big(s, label, k, { y = 420, size = 230, col = '#FFF', x = 960 } = {}) { if (k <= 0) return; at(x, y, lerp(1.5, 1, eo(clamp(k * 1.6))) * (1 + k * 0.025), () => { txt(s, 0, 0, size, col, { stroke: size * 0.1, a: k * 3, max: 1750 }); if (label) txt(label, 0, size * 0.66, 56, GOLD, { stroke: 14, a: k * 2 - 0.4, max: 1750 }); }); }
export function stamp(s, k, { x = 960, y = 430, size = 100, col = RED, rot = -0.08 } = {}) { if (k <= 0) return; ctx.save(); ctx.font = F(size); const w = ctx.measureText(s).width + size * 0.9; at(x, y, lerp(2.4, 1, eo(clamp(k))), () => { ctx.rotate(rot); ctx.globalAlpha = clamp(k * 3); rr(-w / 2, -size * 0.8, w, size * 1.6, 12, 'rgba(250,244,230,0.94)'); ctx.strokeStyle = col; ctx.lineWidth = size * 0.1; ctx.stroke(); txt(s, 0, 4, size, col); }); ctx.restore(); }
export function quote(lines, who, k, { y = 380 } = {}) { if (k <= 0) return; at(960, y, 1, () => { txt('“', -760, -110, 220, GOLD, { serif: true, a: k * 2 }); lines.forEach((l, i) => { const a = clamp(k * 2 - i * 0.5); txt(l, lerp(40, 0, eo(a)) + k * 12, i * 100 - 20, 74, CREAM, { serif: true, a, max: 1500 }); }); txt(who, 0, lines.length * 100 + 30, 32, GOLD, { a: k * 2 - 0.6 }); }); }
export function chips(list, k, { y = 420, w = 380 } = {}) { const n = list.length, gap = 36, x0 = 960 - (n * w + (n - 1) * gap) / 2; list.forEach(([icon, a, b], i) => { const q = pop((k * (n + 0.6) - i) * 1.2); at(x0 + i * (w + gap) + w / 2, y + Math.sin(k * 5 + i) * 8, q, () => { rr(-w / 2 + 10, -190 + 14, w, 380, 22, 'rgba(0,0,0,0.35)'); rr(-w / 2, -190, w, 380, 22, CREAM); rr(-w / 2, -190, w, 16, 6, GOLD); ctx.save(); ctx.translate(0, -62); ICON[icon](); ctx.restore(); txt(a, 0, 70, 46, NAVY, { max: w - 40 }); txt(b || '', 0, 128, 28, '#5A5262', { max: w - 36, w: 800 }); }); }); }
const stroke = (c = NAVY, w = 10) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; };
export const ICON = {
  tag() { stroke(); ctx.beginPath(); ctx.roundRect(-50, -66, 100, 140, 46); ctx.stroke(); ctx.beginPath(); ctx.arc(0, -36, 9, 0, 7); ctx.stroke(); for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-26, 2 + i * 22); ctx.lineTo(26, 2 + i * 22); ctx.stroke(); } },
  tooth() { stroke(); ctx.beginPath(); ctx.moveTo(-56, -40); ctx.bezierCurveTo(-56, -88, -12, -66, 0, -60); ctx.bezierCurveTo(12, -66, 56, -88, 56, -40); ctx.bezierCurveTo(56, 6, 38, 16, 32, 74); ctx.bezierCurveTo(20, 90, 12, 20, 0, 20); ctx.bezierCurveTo(-12, 20, -20, 90, -32, 74); ctx.bezierCurveTo(-38, 16, -56, 6, -56, -40); ctx.stroke(); },
  ink() { stroke(); ctx.beginPath(); ctx.arc(0, -42, 18, 0, 7); ctx.moveTo(0, -24); ctx.lineTo(0, 70); ctx.moveTo(-30, -6); ctx.lineTo(30, -6); ctx.moveTo(-58, 28); ctx.quadraticCurveTo(-40, 78, 0, 70); ctx.quadraticCurveTo(40, 78, 58, 28); ctx.stroke(); },
  face() { stroke(); ctx.beginPath(); ctx.arc(0, -24, 44, 0, 7); ctx.moveTo(-70, 78); ctx.quadraticCurveTo(-60, 24, 0, 28); ctx.quadraticCurveTo(60, 24, 70, 78); ctx.stroke(); },
  dna() { stroke(NAVY, 8); for (const s of [1, -1]) { ctx.beginPath(); for (let y = -76; y <= 76; y += 4) { const x = Math.sin(y * 0.055) * 40 * s; y === -76 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); } stroke(GOLD, 7); for (let y = -66; y <= 70; y += 22) { ctx.beginPath(); ctx.moveTo(Math.sin(y * 0.055) * 34, y); ctx.lineTo(-Math.sin(y * 0.055) * 34, y); ctx.stroke(); } },
  bone() { stroke(NAVY, 9); ctx.beginPath(); ctx.moveTo(-40, 40); ctx.lineTo(40, -40); ctx.stroke(); [[-52, 36], [-36, 52], [52, -36], [36, -52]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 15, 0, 7); ctx.stroke(); }); },
  paper() { stroke(); ctx.beginPath(); ctx.moveTo(-48, -70); ctx.lineTo(26, -70); ctx.lineTo(50, -46); ctx.lineTo(50, 74); ctx.lineTo(-48, 74); ctx.closePath(); ctx.stroke(); for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-26, -30 + i * 26); ctx.lineTo(28, -30 + i * 26); ctx.stroke(); } },
  q() { txt('?', 0, 6, 170, NAVY, { serif: true }); },
  swab() { stroke(); ctx.beginPath(); ctx.moveTo(-50, 60); ctx.lineTo(34, -26); ctx.stroke(); stroke(GOLD, 34); ctx.beginPath(); ctx.moveTo(38, -30); ctx.lineTo(54, -48); ctx.stroke(); },
};
/** simplified, illustrative Oahu map: Pearl Harbor inlet, Ford Island, Punchbowl */
export function oahu(k, { focus = 0, pins = 1, route = 0 } = {}) {
  ctx.save(); const z = lerp(1.0, 1.0 + 0.4 * focus, eio(clamp(k))) + k * 0.05; ctx.translate(960 - k * 30, 520); ctx.scale(z, z); ctx.translate(-lerp(0, 30 * focus, k), -lerp(0, 50 * focus, k));
  const P = [[-640, -90], [-470, -300], [-250, -370], [-60, -300], [90, -240], [290, -180], [470, 30], [620, 90], [560, 200], [420, 260], [300, 250], [150, 215], [60, 190], [-40, 210], [-70, 150], [-60, 90], [-110, 60], [-140, 110], [-120, 190], [-190, 230], [-320, 235], [-400, 190], [-500, 60]];
  const path = () => { ctx.beginPath(); P.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); };
  ctx.save(); ctx.translate(14, 20); path(); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fill(); ctx.restore(); path(); ctx.fillStyle = '#4E7A52'; ctx.fill(); ctx.strokeStyle = CREAM; ctx.lineWidth = 5; ctx.stroke();
  stroke('#5C8A5E', 38); ctx.beginPath(); ctx.moveTo(-480, -170); ctx.lineTo(-330, 40); ctx.moveTo(70, -160); ctx.lineTo(400, 120); ctx.stroke();
  ctx.fillStyle = '#C9C2A8'; ctx.beginPath(); ctx.ellipse(-95, 125, 20, 30, 0.4, 0, 7); ctx.fill();
  if (route > 0) { const A = [-95, 125], B = [165, 155]; ctx.setLineDash([16, 12]); stroke(GOLD, 8); ctx.beginPath(); const u = clamp(route); for (let i = 0; i <= 40; i++) { const s = i / 40 * u; const x = lerp(A[0], B[0], s), y = lerp(A[1], B[1], s) - Math.sin(s * Math.PI) * 110; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.setLineDash([]); }
  const pin = (x, y, s, q, left) => at(x, y, pop(q), () => { ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(0, 0, 13 + Math.sin(k * 22) * 2, 0, 7); ctx.fill(); ctx.strokeStyle = '#FFF'; ctx.lineWidth = 4; ctx.stroke(); txt(s, left ? -26 : 26, -26, 30, '#FFF', { al: left ? 'right' : 'left', stroke: 9 }); });
  if (pins >= 1) pin(-95, 125, 'FORD ISLAND · PEARL HARBOR', k * 4 - 0.4, true); if (pins >= 2) pin(165, 155, 'PUNCHBOWL CRATER', route * 3 - 1.6);
  if (pins >= 1) pin(190, 196, 'HONOLULU', k * 4 - 1.4);
  ctx.restore(); txt("O'AHU, HAWAII · SIMPLIFIED MAP", 1840, 70, 28, 'rgba(255,255,255,0.7)', { al: 'right', w: 800 });
}
export function timeline(items, k, hi = items.length - 1, { y = 480 } = {}) {
  const n = items.length, x0 = 270, x1 = 1650; ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(x0, y - 3, x1 - x0, 6); const reach = lerp(0, (hi + 0.02) / Math.max(1, n - 1), eio(clamp(k * 1.3))); ctx.fillStyle = GOLD; ctx.fillRect(x0, y - 5, (x1 - x0) * Math.min(1, reach), 10);
  items.forEach(([yr, s], i) => { const x = x0 + (x1 - x0) * i / (n - 1), q = pop(k * (n + 1) - i); at(x, y, q, () => { const on = i === hi; ctx.fillStyle = on ? GOLD : CREAM; ctx.beginPath(); ctx.arc(0, 0, on ? 24 + Math.sin(k * 25) * 4 : 15, 0, 7); ctx.fill(); const up = i % 2 === 0 ? -1 : 1; txt(yr, 0, up * 84, on ? 62 : 46, on ? GOLD : '#FFF', { stroke: 10 }); txt(s, 0, up * 140, 28, CREAM, { w: 800, max: 330 }); }); });
}
/** 1,177 dots: each is one man lost on Arizona */
export function dots(k, mode = 0) {
  const cols = 55, N = 1177; const show = Math.floor(N * clamp(k * 1.4)); const drift = k * 24;
  for (let i = 0; i < show; i++) { const x = 276 + (i % cols) * 25.4 - 12 + drift, y = 215 + Math.floor(i / cols) * 25.4 + Math.sin(k * 9 + i * 0.37) * 2.2; let c = CREAM; if (mode === 1) c = i < 900 * clamp(k * 1.6 - 0.2) ? BLUE : CREAM; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, 7.2, 0, 7); ctx.fill(); }
  if (mode === 0) { txt(Math.round(1177 * clamp(k * 1.4)).toLocaleString('en-US'), 960, 105, 120, '#FFF', { stroke: 14 }); txt('SAILORS AND MARINES KILLED ON THE ARIZONA', 960, 820, 40, GOLD, { stroke: 10 }); }
  else { txt('MORE THAN 900', 960, 105, 100, BLUE, { stroke: 14 }); txt('REMAIN INSIDE THE SHIP', 960, 820, 44, GOLD, { stroke: 10, a: k * 3 - 0.8 }); }
}
export function meter(pct, k, label = 'FAMILIES WITH DNA SAMPLES', status = '') {
  const x = 320, w = 1280, y = 440; txt(label, 960, 220, 50, CREAM, { a: k * 3 }); rr(x - 10, y - 70, w + 20, 140, 22, 'rgba(255,255,255,0.14)');
  const f = w * pct; if (f > 20) { rr(x, y - 60, f, 120, 16, pct >= 0.6 ? GOLD : BLUE); for (let i = 0; i < f - 30; i += 46) { ctx.fillStyle = 'rgba(255,255,255,0.18)'; const xx = x + ((i + k * 260) % Math.max(46, f - 30)); ctx.fillRect(xx, y - 60, 14, 120); } }
  const gx = x + w * 0.6; ctx.fillStyle = RED; ctx.fillRect(gx - 5, y - 110, 10, 220); txt('60% REQUIRED', gx, y - 145, 46, '#FFF', { stroke: 10 }); txt('ILLUSTRATIVE PROGRESS BAR', 960, 600, 24, 'rgba(255,255,255,0.65)', { w: 800 });
  if (status) stamp(status, clamp(k * 2.5 - 1), { y: 700, size: 76, col: pct >= 0.6 ? '#2E7A4A' : RED });
}
/** family tree with an inheritance path: mode 'mito' (maternal) | 'y' (paternal) | 'auto' | 'search' */
export function tree(mode, k) {
  const N = { gm: [660, 200], gf: [1260, 200], sailor: [520, 420], sis: [860, 420], bro: [1180, 420], d: [860, 620], n: [1180, 620], gd: [760, 815], gs: [1330, 815], x: [1520, 420] };
  const E = [['gm', 'sailor'], ['gm', 'sis'], ['gm', 'bro'], ['gf', 'sailor'], ['gf', 'sis'], ['gf', 'bro'], ['sis', 'd'], ['bro', 'n'], ['d', 'gd'], ['n', 'gs']];
  const PATH = { mito: [['gm', 'sailor'], ['gm', 'sis'], ['sis', 'd'], ['d', 'gd']], y: [['gf', 'sailor'], ['gf', 'bro'], ['bro', 'n'], ['n', 'gs']], auto: [['gm', 'sailor'], ['gm', 'sis'], ['gf', 'sailor'], ['gf', 'sis'], ['sis', 'd']], search: E }[mode];
  const col = { mito: GOLD, y: BLUE, auto: '#8ED0A0', search: GOLD }[mode]; const dx = Math.sin(k * 3) * 14;
  ctx.save(); ctx.translate(dx, 52);
  E.forEach(([a, b]) => { stroke('rgba(255,255,255,0.28)', 5); ctx.beginPath(); ctx.moveTo(...N[a]); ctx.lineTo(...N[b]); ctx.stroke(); });
  PATH.forEach(([a, b], i) => { const u = clamp(k * (PATH.length + 1.5) - i * 0.9); if (u <= 0) return; stroke(col, 13); ctx.beginPath(); ctx.moveTo(...N[a]); ctx.lineTo(lerp(N[a][0], N[b][0], u), lerp(N[a][1], N[b][1], u)); ctx.stroke(); const p = (k * 2.2 + i * 0.2) % 1; if (u >= 1) { ctx.fillStyle = '#FFF'; ctx.beginPath(); ctx.arc(lerp(N[a][0], N[b][0], p), lerp(N[a][1], N[b][1], p), 8, 0, 7); ctx.fill(); } });
  const female = ['gm', 'sis', 'd', 'gd']; const lit = new Set(PATH.flat()); const L = { sailor: 'THE SAILOR', gm: 'HIS MOTHER', gf: 'HIS FATHER', sis: 'SISTER', bro: 'BROTHER', gd: 'LIVING RELATIVE', gs: 'LIVING RELATIVE' };
  Object.entries(N).forEach(([id, [x, y]], i) => { if (id === 'x') return; at(x, y, pop(k * 9 - i * 0.4), () => { ctx.fillStyle = id === 'sailor' ? RED : lit.has(id) ? col : '#51608A'; ctx.beginPath(); if (female.includes(id)) ctx.arc(0, 0, 44, 0, 7); else ctx.roundRect(-42, -42, 84, 84, 10); ctx.fill(); stroke('#FFF', 5); ctx.stroke(); if (L[id]) txt(L[id], id === 'sailor' || id === 'gm' || id === 'gd' ? -66 : 66, 0, 28, CREAM, { al: id === 'sailor' || id === 'gm' || id === 'gd' ? 'right' : 'left', stroke: 8 }); }); });
  ctx.restore();
}
export function title(a, b, k) { txt(a, 960 + k * 18, 96, 62, CREAM, { serif: true, a: k * 4, stroke: 10 }); if (b) txt(b, 960 - k * 12, 160, 30, GOLD, { a: k * 3 - 0.3, w: 800 }); }
/** many people mixed: coloured fragments in boxes sort into groups (abstract, no remains) */
export function mixed(k, sort = 0) {
  const cols = ['#E8B04A', '#6AA8E0', '#8ED0A0', '#D88AC0', '#F6EEDC', '#D8685A']; const u = eio(clamp(sort));
  const bx = 520, by = 300; if (u < 0.5) { rr(bx, by, 880, 420, 18, 'rgba(246,238,220,0.1)'); stroke(CREAM, 6); ctx.strokeRect(bx, by, 880, 420); }
  for (let i = 0; i < 96; i++) { const c = i % 6; const mx = bx + 40 + rnd(i) * 800, my = by + 40 + rnd(i * 3) * 340; const sx = 255 + c * 282 + (i % 24 >= 12 ? 1 : 0) * 0 + (Math.floor(i / 6) % 4) * 40 - 60, sy = 360 + Math.floor(i / 24) * 60; const x = lerp(mx, sx, u) + Math.sin(k * 8 + i) * 5, y = lerp(my, sy, u) + Math.cos(k * 7 + i * 2) * 5; ctx.save(); ctx.translate(x, y); ctx.rotate(rnd(i * 7) * 3 * (1 - u) + k * (1 - u)); rr(-15, -11, 30, 22, 6, cols[c]); ctx.restore(); }
}
export function collage(items, k) {
  items.forEach(([x, y, rot, head, body, col], i) => { const q = pop(k * (items.length + 1) - i); at(x + Math.sin(k * 4 + i) * 12, y - k * 24 * (i % 2 ? 1 : -1), q * (1 + k * 0.04), () => { ctx.rotate(rot); const w = 520, h = 330; ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(-w / 2 + 14, -h / 2 + 18, w, h); ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2); for (let s = 0; s <= 20; s++) ctx.lineTo(-w / 2 + w * s / 20, -h / 2 + rnd(s + i * 9) * 10); for (let s = 20; s >= 0; s--) ctx.lineTo(-w / 2 + w * s / 20, h / 2 - rnd(s * 3 + i) * 12); ctx.closePath(); ctx.fillStyle = col || '#EFE6D0'; ctx.fill(); txt(head, 0, -h / 2 + 62, 46, '#1E2440', { serif: true, max: w - 50 }); ctx.fillStyle = 'rgba(30,36,64,0.35)'; for (let r = 0; r < 4; r++) ctx.fillRect(-w / 2 + 40, -50 + r * 32, w - 80 - rnd(r + i) * 120, 10); txt(body, 0, h / 2 - 66, 30, '#7A2E24', { max: w - 50, w: 800 }); ctx.fillStyle = 'rgba(232,176,74,0.75)'; ctx.fillRect(-70, -h / 2 - 20, 140, 40); }); });
}
export function bigChecklist(list, k, { x = 560, y = 260 } = {}) { list.forEach((s, i) => { const q = clamp(k * (list.length + 0.8) - i); if (q <= 0) return; ctx.save(); ctx.translate(lerp(-60, 0, eo(q)) + k * 20, 0); ctx.globalAlpha = q; const yy = y + i * 140; rr(x, yy - 54, 820, 108, 16, 'rgba(246,238,220,0.95)'); ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(x + 62, yy, 30, 0, 7); ctx.fill(); stroke(NAVY, 9); ctx.beginPath(); ctx.moveTo(x + 48, yy); ctx.lineTo(x + 60, yy + 12); ctx.lineTo(x + 80, yy - 12); ctx.stroke(); txt(s, x + 118, yy + 2, 42, NAVY, { al: 'left', max: 680 }); ctx.restore(); }); }
export function nameCard(name, k) { at(960, 470, pop(k * 2) * (1 + k * 0.05), () => { rr(-430, -170, 860, 340, 20, CREAM); rr(-430, -170, 860, 70, 20, NAVY); txt('IDENTIFICATION', 0, -135, 34, GOLD); txt(name, 0, 20, 100, NAVY, { serif: true, max: 780 }); txt('NAME RESTORED', 0, 110, 36, '#2E7A4A', { a: k * 3 - 1.2 }); }); }
export function subscribe(k, { x = 1640, y = 120 } = {}) { if (k <= 0) return; const press = k > 1.3; at(x, y, pop(k) * (1 + Math.sin(k * 9) * 0.03), () => { rr(-190, -48, 380, 96, 48, press ? '#F6EEDC' : '#E0342E'); txt(press ? 'SUBSCRIBED ✓' : 'SUBSCRIBE', 0, 3, 42, press ? NAVY : '#FFF'); }); }
