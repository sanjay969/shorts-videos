// 11 days awake (San Diego, 1963-64): a 1960s teen den at night (bed, pinball machine, science-fair board, wall
// calendar + clock that can be redrawn), a dusk San Diego street with palms and a street sign, 2D number pops.
import * as THREE from 'three';
import * as WD from './core/world.js';
import * as PR from './core/props.js';
import { bed } from './core/winter.js';
import { roadSign } from './core/town.js';
import { ctx, clamp, lerp, eo, eob, rnd } from './core/lib.js';
import { INK } from './core/toon.js';

const M = (o) => WD.mat(o);
const add = (p, m, x = 0, y = 0, z = 0) => { m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; p.add(m); return m; };
const B = (w, h, d, m) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
const glow = (col, k = 1.6) => new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), toneMapped: false });

/** a plane with a redrawable canvas. g.draw(fn(g2d, w, h)) */
export function livePlane(w, h, px = 512, lit = false) {
  const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * h / w); const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), lit ? new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }) : M({ map: tex, roughness: 0.8 }));
  m.receiveShadow = true; let key = '';
  m.draw = (k, fn) => { if (k === key) return; key = k; fn(g, c.width, c.height); tex.needsUpdate = true; };
  return m;
}

/** 60s pinball machine facing +z (player stands at z +0.9). .update(t, k) flashes lights; k 0..1 = 'WIN' mode */
export function pinball() {
  const g = new THREE.Group(), cab = M({ color: '#B5372E', roughness: 0.45 }), chrome = M({ color: '#D8DCE2', metalness: 0.8, roughness: 0.25 });
  [[-0.32, 0.6], [0.32, 0.6], [-0.32, -0.6], [0.32, -0.6]].forEach(([x, z]) => add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.78, 8), chrome), x, 0.39, z));
  const body = add(g, B(0.78, 0.32, 1.4, cab), 0, 0.92, 0); body.rotation.x = -0.1;
  const field = livePlane(0.7, 1.3, 256, true); field.rotation.x = -Math.PI / 2 - 0.1; field.position.set(0, 1.09, 0); g.add(field);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 1.32), new THREE.MeshStandardMaterial({ color: '#CFE6FF', transparent: true, opacity: 0.12, roughness: 0.05 })); glass.rotation.x = -Math.PI / 2 - 0.1; glass.position.set(0, 1.11, 0); g.add(glass);
  const back = add(g, B(0.8, 0.85, 0.2, cab), 0, 1.55, -0.68);
  const disp = livePlane(0.68, 0.7, 256, true); disp.position.set(0, 1.56, -0.575); g.add(disp);
  const L = new THREE.PointLight('#FFB070', 2.5, 4, 1.6); L.position.set(0, 1.5, 0.2); g.add(L);
  [-0.25, 0.25].forEach((x) => add(g, B(0.05, 0.05, 0.08, chrome), x * 1.5, 0.95, 0.72));
  g.update = (t, k = 0) => {
    const fr = Math.floor(t * 8);
    field.draw('f' + fr + (k > 0.5), (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2A1E5A'); gr.addColorStop(1, '#5A1E4A'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      [[0.3, 0.25], [0.7, 0.25], [0.5, 0.4]].forEach(([x, y], i) => { const on = (fr + i) % 3 === 0 || k > 0.5; c.fillStyle = on ? '#FFE08A' : '#C8283A'; c.beginPath(); c.arc(x * w, y * h, 26, 0, 7); c.fill(); c.strokeStyle = '#FFFFFF'; c.lineWidth = 5; c.stroke(); });
      c.strokeStyle = '#FFFFFF'; c.lineWidth = 8; c.beginPath(); c.moveTo(0.25 * w, 0.85 * h); c.lineTo(0.43 * w, 0.9 * h); c.moveTo(0.75 * w, 0.85 * h); c.lineTo(0.57 * w, 0.9 * h); c.stroke();
      const bx = 0.5 + Math.sin(t * 5) * 0.3, by = 0.55 + Math.cos(t * 3.3) * 0.3; c.fillStyle = '#E8ECF2'; c.beginPath(); c.arc(bx * w, by * h, 12, 0, 7); c.fill(); });
    disp.draw('d' + (k > 0.5 ? 'w' + (fr % 2) : Math.floor(t * 3)), (c, w, h) => { c.fillStyle = '#1A1230'; c.fillRect(0, 0, w, h); c.strokeStyle = '#F2C230'; c.lineWidth = 10; c.strokeRect(8, 8, w - 16, h - 16);
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 46px Inter'; c.fillStyle = '#FF7AB6'; c.fillText('SPACE', w / 2, h * 0.24); c.fillStyle = '#5AD1E8'; c.fillText('RACE', w / 2, h * 0.42);
      if (k > 0.5) { c.fillStyle = fr % 2 ? '#FFE08A' : '#FFFFFF'; c.font = '900 58px Inter'; c.fillText('WINNER!', w / 2, h * 0.72); }
      else { c.fillStyle = '#FFE08A'; c.font = '900 50px Inter'; c.fillText(String(10000 + Math.floor(t * 3) * 730).padStart(6, '0'), w / 2, h * 0.72); } });
    L.intensity = k > 0.5 ? (fr % 2 ? 4 : 1.5) : 2.5;
  };
  g.update(0); return g;
}

/** tri-fold science fair board on a small table */
export function fairBoard() {
  const g = new THREE.Group(); const t = PR.desk ? null : null;
  add(g, B(1.6, 0.08, 0.7, M({ map: WD.T.planks('#9A6337') })), 0, 0.74, 0);
  [[-0.7, 0.3], [0.7, -0.3]].forEach(([x]) => add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.72, 6), M({ color: '#5A3A24' })), x, 0.37, 0));
  const panel = (lines, w) => PR.poster(lines, { w, h: 0.9, bg: '#F4EFE4', fg: '#1F3A6A', accent: '#D8343F' });
  const mid = panel(['STAY AWAKE', 'HOW LONG CAN', 'A BRAIN GO?', '!264 HRS?'], 0.8); mid.position.set(0, 1.25, -0.2); g.add(mid);
  const l = panel(['DAY', 'LOG'], 0.5); l.position.set(-0.6, 1.2, -0.05); l.rotation.y = 0.6; g.add(l);
  const r = panel(['SLEEP', 'SCIENCE'], 0.5); r.position.set(0.6, 1.2, -0.05); r.rotation.y = -0.6; g.add(r);
  return g;
}

/** the den. Returns { scene, sun, bulbsOn(k), cal.set(n), clock.set(h), pin, bedObj, morning(k) } */
export function den(E) {
  const R = WD.interior(E, { w: 8, depth: 6, h: 3.4, wall: '#5E7FA0', motif: '#6A8CAE', floor: '#8A5A3A', ceiling: '#E8DCC0', signText: null, picture: true, counterOn: false, litter: false, bulbs: true });
  const s = R.scene;
  R.window.material.color.set('#16203A');
  const moon = new THREE.Mesh(new THREE.CircleGeometry(0.35, 32), glow('#F4F0DA', 1.2)); moon.position.set(0.8, 2.7, -8.3); s.add(moon);
  R.sun.key.color.set('#7A8CC8'); R.sun.key.intensity = 1.1; R.sun.key.position.set(-1, 5, -12); R.sun.key.target.position.set(0, 0, -3);
  const bd = bed('#3C6FB6'); bd.position.set(-2.7, 0, -4.7); s.add(bd);
  const pin = pinball(); pin.position.set(2.5, 0, -4.9); s.add(pin);
  const fair = fairBoard(); fair.position.set(-0.3, 0, -5.4); s.add(fair);
  const rug = new THREE.Mesh(new THREE.CircleGeometry(1.5, 40), M({ color: '#C9A13B' })); rug.rotation.x = -Math.PI / 2; rug.scale.set(1.5, 1, 1); rug.position.set(0, 0.01, -3.3); rug.receiveShadow = true; s.add(rug);
  // floor lamp next to the bed
  const lamp = new THREE.Group(); lamp.position.set(-1.6, 0, -5.4); s.add(lamp);
  add(lamp, new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.5, 8), M({ color: '#C9A13B', metalness: 0.5 })), 0, 0.75, 0);
  add(lamp, new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, 0.32, 16, 1, true), M({ color: '#F4E2B8', side: THREE.DoubleSide, emissive: '#FFD98A', emissiveIntensity: 0.6 })), 0, 1.6, 0);
  const lampL = new THREE.PointLight('#FFC880', 5, 6, 1.5); lampL.position.set(-1.6, 1.45, -5.2); s.add(lampL);
  // wall calendar above the bed (left of window)
  const cal = livePlane(0.7, 0.9, 256); cal.position.set(-2.6, 2.2, -5.88); s.add(cal);
  cal.set = (n, x = 0) => cal.draw('c' + n + x, (c, w, h) => { c.fillStyle = '#FFFDF4'; c.fillRect(0, 0, w, h); c.fillStyle = '#D8343F'; c.fillRect(0, 0, w, h * 0.24); c.fillStyle = '#FFFFFF'; c.font = '900 52px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('DAY', w / 2, h * 0.12);
    c.fillStyle = INK; c.font = `900 ${n > 9 ? 150 : 180}px Inter`; c.fillText(String(n), w / 2, h * 0.6); if (x) { c.strokeStyle = '#D8343F'; c.lineWidth = 16; c.beginPath(); c.moveTo(30, h * 0.32); c.lineTo(w - 30, h - 20); c.moveTo(w - 30, h * 0.32); c.lineTo(30, h - 20); c.stroke(); } });
  cal.set(1);
  // wall clock (right of window, above the pinball)
  const clk = livePlane(0.6, 0.6, 256); clk.position.set(2.5, 2.75, -5.88); s.add(clk);
  clk.set = (hrs) => clk.draw('k' + Math.round(hrs * 40), (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#FFFDF4'; c.beginPath(); c.arc(w / 2, h / 2, w * 0.46, 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = 14; c.stroke();
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; c.fillStyle = INK; c.fillRect(w / 2 + Math.cos(a) * w * 0.36 - 5, h / 2 + Math.sin(a) * w * 0.36 - 5, 10, 10); }
    const hand = (a, len, wd) => { c.strokeStyle = INK; c.lineWidth = wd; c.lineCap = 'round'; c.beginPath(); c.moveTo(w / 2, h / 2); c.lineTo(w / 2 + Math.sin(a) * len, h / 2 - Math.cos(a) * len); c.stroke(); };
    hand(hrs / 12 * 6.283, w * 0.22, 14); hand(hrs * 6.283, w * 0.34, 9); c.fillStyle = '#D8343F'; c.beginPath(); c.arc(w / 2, h / 2, 12, 0, 7); c.fill(); });
  clk.material.transparent = true; clk.set(3.2);
  // morning: window turns bright, sun warm through it
  const morning = (k) => { R.window.material.color.set(new THREE.Color('#16203A').lerp(new THREE.Color('#FFE6B8'), k)); moon.visible = k < 0.3;
    R.sun.key.color.set(new THREE.Color('#7A8CC8').lerp(new THREE.Color('#FFD8A0'), k)); R.sun.key.intensity = lerp(1.1, 3.2, k); };
  morning(0);
  return { ...R, cal, clk, pin, bedObj: bd, fair, morning, lampL };
}

/** dusk San Diego street: shops, palms, a green street sign. Returns { scene, sun, sign } */
export function sdStreet(E) {
  const shops = [['DRUG STORE', '#E3C16F', 'wood', '#D8343F'], ['DINER', '#5FA39A', 'brick', '#F2C230'], ['RECORDS', '#E58A6A', 'wood', '#2E4E3F'], ['MOTEL', '#F2D7D0', 'wood', '#3C6FB6'],
    ['HARDWARE', '#B5553C', 'brick', null], ['THEATER', '#A3485A', 'brick', '#F2C230'], ['BARBER', '#D8E6F2', 'wood', '#D8343F'], ['SURF SHOP', '#5AD1E8', 'wood', '#F2C230'], ['BANK', '#C7B79A', 'brick', null], ['CAFE', '#F2B8C6', 'wood', '#2E4E3F']];
  const R = WD.mainStreet(E, { dusk: true, shops, len: 70 });
  const s = R.scene;
  for (let z = 2; z > -66; z -= 9) [-1, 1].forEach((sd, i) => { const p = PR.palm(7 + rnd(z * 3 + i) * 2, 0.12); p.position.set(sd * 4.05, 0.18, z - (sd > 0 ? 4 : 0)); p.rotation.y = rnd(z + i) * 6; s.add(p); });
  const sign = new THREE.Group(); s.add(sign); sign.position.set(3.3, 0, -8.0);
  add(sign, new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.5, 8), M({ color: '#8A8A90', metalness: 0.4 })), 0, 1.25, 0);
  const plate = livePlane(1.2, 0.3, 256); plate.draw('st', (c, w, h) => { c.fillStyle = '#1F7A4A'; c.fillRect(0, 0, w, h); c.strokeStyle = '#FFFFFF'; c.lineWidth = 6; c.strokeRect(5, 5, w - 10, h - 10); c.fillStyle = '#FFFFFF'; c.font = '900 40px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('PALM ST', w / 2, h / 2 + 2); });
  plate.material.side = THREE.DoubleSide; plate.position.set(0, 2.45, 0); sign.add(plate);
  const stop = roadSign(['STOP'], { bg: '#C8283A', fg: '#FFFFFF', w: 0.6, h: 0.6 }); stop.position.set(0, -0.25, 0.06); sign.add(stop); stop.scale.setScalar(0.9);
  return { ...R, sign };
}

// ── 2D ──
/** numbers counting down by sevens, popping in a row; n = how many shown; stopIdx red-circled */
export function sevens(n, { y = 420, red = -1 } = {}) {
  const nums = [100, 93, 86, 79, 72, 65];
  nums.forEach((v, i) => { const q = clamp(n - i); if (q <= 0) return; const a = eob(q); const col = i % 3, row = Math.floor(i / 3); const x = 240 + col * 300, yy = y + row * 175;
    ctx.save(); ctx.translate(x, yy); ctx.scale(a, a); ctx.rotate((rnd(i) - 0.5) * 0.15); ctx.font = '900 150px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.lineWidth = 24; ctx.strokeStyle = INK; ctx.strokeText(String(v), 0, 0); ctx.fillStyle = i === red ? '#FFD43B' : '#FFFFFF'; ctx.fillText(String(v), 0, 0); ctx.restore(); });
}
/** wobbly 'hallucination' re-draw of the frame: offsets copies with a sine wave */
export function wobble(cv, a, t) {
  if (a <= 0.01) return; ctx.save();
  for (let i = 0; i < 12; i++) { const y0 = i * 160, dx = Math.sin(t * 6 + i * 0.9) * 26 * a; ctx.globalAlpha = 0.55 * a; ctx.drawImage(cv, 0, y0 * cv.height / 1920, cv.width, 160 * cv.height / 1920, dx, y0, 1080, 160); }
  ctx.restore();
}
/** a cartoon thought-cloud with Z z z */
export function zzz(t, x, y, k = 1) {
  if (k <= 0) return; ctx.save(); ctx.font = '900 90px Inter'; ctx.textAlign = 'center'; ctx.lineWidth = 14; ctx.strokeStyle = INK; ctx.fillStyle = '#FFFFFF';
  for (let i = 0; i < 3; i++) { const q = ((t * 0.7 + i / 3) % 1); ctx.globalAlpha = Math.sin(q * Math.PI) * k; const s = 0.6 + q * 0.7; ctx.save(); ctx.translate(x + q * 140, y - q * 240); ctx.scale(s, s); ctx.strokeText('Z', 0, 0); ctx.fillText('Z', 0, 0); ctx.restore(); }
  ctx.restore();
}
/** clock-face 2D with spinning hands and a label */
export function spinClock(k, hrs, { x = 540, y = 520, label = '' } = {}) {
  if (k <= 0) return; const a = eob(clamp(k)); ctx.save(); ctx.translate(x, y); ctx.scale(a, a);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.arc(10, 14, 190, 0, 7); ctx.fill();
  ctx.fillStyle = '#FFFDF4'; ctx.strokeStyle = INK; ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(0, 0, 190, 0, 7); ctx.fill(); ctx.stroke();
  for (let i = 0; i < 12; i++) { const b = i / 12 * 6.283; ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(Math.cos(b) * 150, Math.sin(b) * 150, 10, 0, 7); ctx.fill(); }
  const hand = (b, len, wd) => { ctx.strokeStyle = INK; ctx.lineWidth = wd; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(b) * len, -Math.cos(b) * len); ctx.stroke(); };
  hand(hrs / 12 * 6.283, 90, 20); hand(hrs * 6.283, 135, 12); ctx.fillStyle = '#D8343F'; ctx.beginPath(); ctx.arc(0, 0, 16, 0, 7); ctx.fill();
  if (label) { ctx.font = '900 96px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 22; ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.strokeText(label, 0, 280); ctx.fillStyle = '#FFD43B'; ctx.fillText(label, 0, 280); }
  ctx.restore();
}
