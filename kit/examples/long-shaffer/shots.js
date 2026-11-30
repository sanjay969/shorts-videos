// WHAT HAPPENED TO BRIAN SHAFFER? — long-form (16:9, ~9.4 min). Tall Tale 3D documentary look, cold night grade.
// Respectful: a missing person; no likeness (generic toons), theories labelled, nobody accused. Camera always moving.
// Every script line gets 1-3 shots (auto-split so no setup lasts more than ~4 s).
import * as THREE from 'three';
import { ctx, clamp, lerp, eo, eio, eob, rnd } from './core/lib.js';
import { L, T, lineWords } from './core/timing.js';
import * as WD from './core/world.js';
import * as PR from './core/props.js';
import { roadSign } from './core/town.js';
import { Toon, INK } from './core/toon.js';
import { V3, talk, blink, makeShoot, P2, boardroom, diner } from './jh.js';
import { livingRoom, town } from './met.js';
import { bridgeScene } from './mm.js';
import { nightCity, airportGate, videoRoom, neon, cctv } from './shf.js';
import * as O from './ov.js';

const LOOKS = {
  brian: { body: '#3C6FB6', pattern: 'check', patCol: '#2A4E8A', hat: 'hair', hatCol: '#3A2A22', neck: 'none' },
  clint: { body: '#6E5A44', pattern: 'plain', hat: 'cap', hatCol: '#2A2A30', neck: 'none' },
  reed: { body: '#C9603F', pattern: 'plain', hat: 'bun', hatCol: '#3A2A22', neck: 'none' },
  w1: { body: '#D8584A', pattern: 'plain', hat: 'bun', hatCol: '#E8C070', neck: 'none' },
  w2: { body: '#8C6FC9', pattern: 'plain', hat: 'bun', hatCol: '#2A2226', neck: 'collar', neckCol: '#F4EFE4' },
  gf: { body: '#4FB3A9', pattern: 'plain', hat: 'bun', hatCol: '#6B4A3A', neck: 'scarf', neckCol: '#F2C230' },
  randy: { body: '#5A6E8A', pattern: 'vest', patCol: '#3A4A5E', hat: 'none', neck: 'collar', neckCol: '#F4EFE4', extra: ['glasses', 'mustache'] },
  derek: { body: '#4E7A5A', pattern: 'plain', hat: 'beanie', hatCol: '#2A3A2E', neck: 'none' },
  vol: { body: '#B88A3A', pattern: 'plain', hat: 'cap', hatCol: '#7A2E2E', neck: 'none' },
  det: { body: '#5A5248', pattern: 'vest', patCol: '#3A342E', hat: 'none', neck: 'tie', neckCol: '#2E4E8A', extra: ['mustache', 'glasses'] },
  det2: { body: '#3E4A5E', pattern: 'plain', hat: 'none', neck: 'tie', neckCol: '#8A2E2E' },
  cop: { body: '#1E2A44', pattern: 'plain', hat: 'cap', hatCol: '#1E2A44', neck: 'tie', neckCol: '#141A2A' },
  law: { body: '#2A2A32', pattern: 'vest', patCol: '#1A1A20', hat: 'none', neck: 'tie', neckCol: '#6A1E2A', extra: ['glasses'] },
  c1: { body: '#2E8A6A', pattern: 'stripes', patCol: '#1E6A4A', hat: 'none', neck: 'none' },
  c2: { body: '#E8B84A', pattern: 'plain', hat: 'bun', hatCol: '#2A2226', neck: 'none' },
  c3: { body: '#7A3A5A', pattern: 'plain', hat: 'beanie', hatCol: '#2A2A30', neck: 'none' },
  c4: { body: '#4A5A7A', pattern: 'check', patCol: '#2E3A5A', hat: 'cap', hatCol: '#C9603F', neck: 'none' },
};
const mk = (k, o) => new Toon({ ...LOOKS[k], extra: [...(LOOKS[k].extra || [])] }, o);
const COLD = { warm: -0.06, sat: 1.04, vignette: 0.34 };
const LKn = { bloom: 0.12, bloomThreshold: 1.08, aperture: 0.0001, maxblur: 0.003, ...COLD };
const LKr = { bloom: 0.1, bloomThreshold: 1.08, aperture: 0.0002, maxblur: 0.003, ...COLD };
const GL = () => document.getElementById('gl');
const K = (lt, d) => eio(clamp(lt / d));
const CH_LINES = new Set([12, 24, 32, 50, 58, 70, 80, 96, 116]);
const FLASH = (g, x, y) => { g.save(); g.translate(x, y - 20); g.rotate(-0.5); g.strokeStyle = INK; g.lineWidth = 5; g.fillStyle = '#2A2A30'; g.fillRect(-12, -50, 24, 80); g.strokeRect(-12, -50, 24, 80); g.fillStyle = '#FFF4C0'; g.fillRect(-16, -62, 32, 14); g.restore(); };
const SHOT = (g, x, y) => { g.save(); g.translate(x, y - 30); g.strokeStyle = INK; g.lineWidth = 5; g.fillStyle = 'rgba(230,200,120,0.9)'; g.beginPath(); g.moveTo(-18, -24); g.lineTo(18, -24); g.lineTo(13, 24); g.lineTo(-13, 24); g.closePath(); g.fill(); g.stroke(); g.restore(); };
const stampTime = (m) => { const h = Math.floor(m / 60), mm = Math.floor(m % 60), ss = Math.floor((m * 60) % 60); return `04-01-2006  ${String(h === 0 ? 12 : h).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')} AM`; };

// landscape CCTV look
function cctvHud(t, stamp, { cam = 'CAM 03', a = 1, desat = 0.55 } = {}) {
  ctx.save(); ctx.globalAlpha = desat * a; ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, 1920, 1080); ctx.restore();
  ctx.save(); ctx.globalAlpha = 0.16 * a; ctx.fillStyle = '#2A4A3A'; ctx.globalCompositeOperation = 'overlay'; ctx.fillRect(0, 0, 1920, 1080); ctx.restore();
  ctx.save(); ctx.globalAlpha = a; for (let y = (t * 120) % 4; y < 1080; y += 4) { ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(0, y, 1920, 1.5); }
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 4; [[60, 60, 1], [1860, 60, -1]].forEach(([x, y, s]) => { ctx.beginPath(); ctx.moveTo(x, y + 60); ctx.lineTo(x, y); ctx.lineTo(x + s * 60, y); ctx.stroke(); });
  [[60, 860, 1], [1860, 860, -1]].forEach(([x, y, s]) => { ctx.beginPath(); ctx.moveTo(x, y - 60); ctx.lineTo(x, y); ctx.lineTo(x + s * 60, y); ctx.stroke(); });
  ctx.font = '700 34px monospace'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#FFFFFF'; ctx.fillText(cam, 96, 110);
  if (Math.sin(t * 6) > -0.3) { ctx.fillStyle = '#FF3030'; ctx.beginPath(); ctx.arc(1660, 110, 13, 0, 7); ctx.fill(); ctx.fillStyle = '#FFFFFF'; ctx.fillText('REC', 1684, 110); }
  ctx.textAlign = 'right'; ctx.fillText(stamp, 1830, 830); ctx.restore();
}
// Ohio map card
const OH = [[-84.82, 41.70], [-83.45, 41.73], [-82.7, 41.45], [-81.7, 41.5], [-80.52, 41.98], [-80.52, 40.64], [-80.66, 40.58], [-80.6, 40.3], [-80.85, 39.7], [-81.3, 39.35], [-81.75, 39.2], [-82.0, 38.95], [-82.3, 38.6], [-82.6, 38.4], [-82.9, 38.72], [-83.3, 38.62], [-83.7, 38.64], [-84.2, 38.8], [-84.82, 39.1]];
const CITY = { col: [-82.99, 39.96, 'COLUMBUS'], pick: [-82.75, 39.88, 'PICKERINGTON'], hil: [-83.16, 40.03, 'HILLIARD'], tol: [-83.54, 41.65, 'TOLEDO'], cin: [-84.51, 39.10, 'CINCINNATI'] };
function ohioMap(k, { zoom = 1, cx = -82.65, cy = 40.2, pins = ['col'], ping = 0, title = 'OHIO', route = null, routeK = 0 } = {}) {
  if (k <= 0) return; const a = eo(clamp(k)); const S = 330 * zoom, SY = S * 1.3; const P = (lo, la) => [960 + (lo - cx) * S, 470 - (la - cy) * SY];
  ctx.save(); ctx.globalAlpha = a; const g = ctx.createRadialGradient(960, 470, 100, 960, 470, 1200); g.addColorStop(0, '#22324A'); g.addColorStop(1, '#0B121E'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1920, 1080);
  ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.lineWidth = 2; for (let x = 0; x < 1920; x += 80) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 1080); ctx.stroke(); } for (let y = 0; y < 1080; y += 80) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1920, y); ctx.stroke(); }
  ctx.fillStyle = '#D9CFAE'; ctx.strokeStyle = '#6A5E40'; ctx.lineWidth = 5; ctx.beginPath(); OH.forEach(([lo, la], i) => { const [x, y] = P(lo, la); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); ctx.fill(); ctx.stroke();
  if (zoom < 1.4) { const [x1, y1] = P(-83.45, 41.73), [x2, y2] = P(-80.52, 41.98); ctx.fillStyle = 'rgba(120,170,210,0.6)'; ctx.font = '900 30px Inter'; ctx.textAlign = 'center'; ctx.fillText('LAKE ERIE', (x1 + x2) / 2, Math.min(y1, y2) - 30); }
  ctx.fillStyle = 'rgba(40,36,30,0.4)'; ctx.font = `900 ${Math.round(70 * Math.min(1.3, zoom))}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; { const [x, y] = P(-82.2, 40.75); ctx.fillText(title, x, y); }
  if (route && routeK > 0) { const A = P(...CITY[route[0]].slice(0, 2)), B = P(...CITY[route[1]].slice(0, 2)), q = eio(clamp(routeK)); ctx.save(); ctx.strokeStyle = '#FF4A4A'; ctx.lineWidth = 7; ctx.setLineDash([18, 12]); ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(lerp(A[0], B[0], q), lerp(A[1], B[1], q)); ctx.stroke(); ctx.restore(); }
  pins.forEach((p, i) => { const [lo, la, name] = CITY[p]; const [x, y] = P(lo, la), q = eob(clamp(k * 2 - 0.4 - i * 0.25)); if (q <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(q, q);
    ctx.fillStyle = p === 'col' ? '#FFD43B' : p === 'hil' ? '#FF4A4A' : '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, 14, 0, 7); ctx.fill(); ctx.stroke();
    const left = p === 'hil'; ctx.font = '900 34px Inter'; ctx.textAlign = left ? 'right' : 'left'; ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(10,14,24,0.9)'; ctx.strokeText(name, left ? -26 : 26, 2); ctx.fillStyle = '#FFFFFF'; ctx.fillText(name, left ? -26 : 26, 2); ctx.restore(); });
  if (ping > 0) { const [x, y] = P(...CITY.hil.slice(0, 2)); for (let r = 0; r < 3; r++) { const f = (ping * 1.2 + r / 3) % 1; ctx.strokeStyle = `rgba(255,74,74,${1 - f})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y, 20 + f * 120, 0, 7); ctx.stroke(); } }
  ctx.restore();
}
// timeline card: 9 PM … 2 AM
const TL = [['9:00 PM', 'MEETS CLINT AT THE BAR'], ['~10 PM', 'CALLS ALEXIS'], ['AFTER 12', 'MEETS MEREDITH REED'], ['1:15 AM', 'UP THE ESCALATOR'], ['1:55 AM', 'LAST SEEN ON CAMERA'], ['2:00 AM', 'BAR CLOSES']];
function timeline(k, act, { y = 420 } = {}) {
  if (k <= 0) return; const a = eo(clamp(k)); ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(8,12,22,0.86)'; ctx.beginPath(); ctx.roundRect(100, y - 200, 1720, 400, 26); ctx.fill();
  const x0 = 260, x1 = 1660; ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
  ctx.strokeStyle = '#FFD43B'; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(lerp(x0, x1, clamp((act - 1 + eio(clamp(k * 1.5))) / (TL.length - 1))), y); ctx.stroke();
  TL.forEach(([tm, lab], i) => { const x = lerp(x0, x1, i / (TL.length - 1)), on = i <= act, cur = i === act; const q = eob(clamp(k * 3 - i * 0.25));
    ctx.save(); ctx.translate(x, y); ctx.scale(q, q); ctx.fillStyle = cur ? '#FF4A4A' : on ? '#FFD43B' : '#5A6478'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, cur ? 22 : 15, 0, 7); ctx.fill(); ctx.stroke();
    ctx.textAlign = 'center'; ctx.fillStyle = on ? '#FFFFFF' : '#8A94A8'; ctx.font = '900 50px Inter'; ctx.fillText(tm, 0, -64); ctx.font = '800 29px Inter'; ctx.fillStyle = cur ? '#FFD43B' : on ? '#D8DEE8' : '#6A7488';
    const ws = lab.split(' '); const l1 = ws.slice(0, Math.ceil(ws.length / 2)).join(' '), l2 = ws.slice(Math.ceil(ws.length / 2)).join(' '); ctx.fillText(l1, 0, 68); ctx.fillText(l2, 0, 104); ctx.restore(); });
  ctx.restore();
}
// phone screen
function phoneCard(k, t, { mode = 'calling', rings = 0, x = 1380, y = 440 } = {}) {
  if (k <= 0) return; const q = eob(clamp(k)); ctx.save(); ctx.translate(x, y + (1 - q) * 300); ctx.rotate(0.05); ctx.globalAlpha = clamp(k * 2);
  ctx.fillStyle = '#16161C'; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-170, -300, 340, 600, 44); ctx.fill(); ctx.stroke();
  const g = ctx.createLinearGradient(0, -270, 0, 270); g.addColorStop(0, '#24406A'); g.addColorStop(1, '#0E1A2E'); ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(-150, -270, 300, 520, 20); ctx.fill();
  ctx.fillStyle = '#F4EFE4'; ctx.beginPath(); ctx.arc(0, -140, 56, 0, 7); ctx.fill(); ctx.fillStyle = '#24406A'; ctx.font = '900 64px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('B', 0, -136);
  ctx.fillStyle = '#FFFFFF'; ctx.font = '900 40px Inter'; ctx.fillText('BRIAN', 0, -40);
  ctx.font = '800 26px Inter'; ctx.fillStyle = mode === 'ringing' ? '#7CFF9A' : mode === 'voicemail' ? '#FF8A8A' : '#C8D2E2';
  const lab = mode === 'ringing' ? 'RINGING…' : mode === 'voicemail' ? 'VOICEMAIL' : 'CALLING' + '.'.repeat(1 + Math.floor(t * 3) % 3); ctx.fillText(lab, 0, 8);
  if (mode === 'ringing') for (let i = 0; i < 3; i++) { const on = rings > i; ctx.fillStyle = on ? '#7CFF9A' : 'rgba(255,255,255,0.2)'; ctx.beginPath(); ctx.arc(-60 + i * 60, 80, 16, 0, 7); ctx.fill(); if (on) { ctx.fillStyle = '#16161C'; ctx.font = '900 20px Inter'; ctx.fillText(String(i + 1), -60 + i * 60, 81); } }
  ctx.fillStyle = '#E3262E'; ctx.beginPath(); ctx.arc(0, 190, 40, 0, 7); ctx.fill(); ctx.restore();
}
// missing poster art (silhouette + ?)
const posterArt = (w, h) => { ctx.fillStyle = '#C8C2B4'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.fillStyle = '#4A4A56'; ctx.beginPath(); ctx.arc(0, -h * 0.12, h * 0.2, 0, 7); ctx.fill(); ctx.beginPath(); ctx.roundRect(-h * 0.32, h * 0.12, h * 0.64, h * 0.38, [h * 0.2, h * 0.2, 0, 0]); ctx.fill();
  ctx.fillStyle = '#FFD43B'; ctx.font = `900 ${Math.round(h * 0.3)}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', 0, -h * 0.1); };
function theoryCard(n, title, k, { y = 230 } = {}) {
  if (k <= 0) return; const q = eo(clamp(k)); ctx.save(); ctx.translate(lerp(-500, 0, q), 0);
  ctx.font = '900 58px Inter'; const w = Math.max(700, ctx.measureText(title).width + 120);
  ctx.fillStyle = 'rgba(8,12,22,0.86)'; ctx.beginPath(); ctx.roundRect(90, y - 90, w, 180, 22); ctx.fill(); ctx.fillStyle = '#FF4A4A'; ctx.fillRect(90, y - 90, 16, 180);
  ctx.fillStyle = '#FF8A8A'; ctx.font = '900 34px Inter'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(`THEORY ${n}`, 140, y - 40);
  ctx.fillStyle = '#FFFFFF'; ctx.font = '900 58px Inter'; ctx.fillText(title, 140, y + 26); ctx.restore();
}

export function buildShots(E) {
  const S = [], CUES = [], cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const { shoot } = makeShoot(E);

  // ═══ SETS ═══
  const C = nightCity(E);
  const P = {}; ['brian', 'clint', 'reed', 'w1', 'w2', 'c1', 'c2', 'c3', 'c4', 'cop', 'det2'].forEach((k) => { P[k] = mk(k); C.scene.add(P[k].group); });
  const cityPeople = Object.values(P);
  const only = (...ps) => cityPeople.forEach((p) => (p.group.visible = ps.includes(p)));
  const escAt = (u) => V3(-6.3 + u * 7.4, 0.35 + u * 4.9, 3.4);
  const pcar = PR.policeCar(); pcar.position.set(9, 0, 9.5); pcar.rotation.y = Math.PI / 2; C.scene.add(pcar);
  const pl1 = new THREE.PointLight('#FF3A4A', 0, 14, 1.5), pl2 = new THREE.PointLight('#3A7BFF', 0, 14, 1.5); pl1.position.set(8.6, 2.2, 9.5); pl2.position.set(9.4, 2.2, 9.5); C.scene.add(pl1, pl2);
  [-15.5, -17.8].forEach((x) => { const d = new THREE.Mesh(new THREE.BoxGeometry(2, 1.4, 1.2), WD.mat({ color: '#2E5A3E', roughness: 0.7 })); d.position.set(x, 0.86, 1.2); d.castShadow = true; C.scene.add(d); });
  const car = WD.car('#7A2E2E'); car.position.set(-22, 0, 8.6); car.rotation.y = Math.PI / 2; C.scene.add(car);
  const car2 = WD.car('#C8C2B4'); car2.position.set(-40, 0, 10.2); car2.rotation.y = -Math.PI / 2; C.scene.add(car2);
  const CZ = new THREE.Group(); C.scene.add(CZ);
  { const fz = WD.fence(10, '#8A8E98'); fz.position.set(18.5, 0.16, 2.2); fz.rotation.y = Math.PI / 2; CZ.add(fz);
    for (let i = 0; i < 5; i++) { const b = WD.barrel(); b.position.set(15 + rnd(i) * 3, 0.16, -1 - i * 1.4); b.traverse((m) => { if (m.material && m.material.color) { m.material = m.material.clone(); m.material.color.set(i % 2 ? '#E8742A' : '#F4EFE4'); } }); CZ.add(b); }
    const sc = WD.mat({ color: '#B8BCC6', metalness: 0.6, roughness: 0.4 }); for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.1, 3, 0.1), sc); p.position.set(14 + x * 1.6, 1.5 + y * 3, -6); CZ.add(p); if (x < 2) { const h = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.08, 0.9), WD.mat({ color: '#8A6A40' })); h.position.set(14.8 + x * 1.6, 3 + y * 3, -6.3); CZ.add(h); } }
    const sign = roadSign(['CONSTRUCTION', 'AREA'], { bg: '#E8742A', fg: '#1F1C33', w: 1.8, h: 1.0 }); sign.position.set(15.6, 0.16, 1.6); sign.rotation.y = -0.4; CZ.add(sign);
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.4, 1.3), WD.mat({ color: '#3A3E48', roughness: 0.5 })); door.position.set(13.06, 1.36, -3); CZ.add(door);
    const dl = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.12, 0.5), new THREE.MeshBasicMaterial({ color: new THREE.Color('#FFD080').multiplyScalar(1.6), toneMapped: false })); dl.position.set(13.12, 2.8, -3); CZ.add(dl);
    const wl = new THREE.PointLight('#FFB070', 10, 12, 1.5); wl.position.set(14.5, 3, -2.5); CZ.add(wl);
  }
  const coneM = new THREE.MeshBasicMaterial({ color: '#BFE0FF', transparent: true, opacity: 0.08, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const czCams = [[13.2, 4.2, 0.6], [13.2, 4.2, -7.2]].map(([x, y, z]) => { const g = new THREE.Group(); g.position.set(x, y, z); const c = cctv(); c.rotation.y = -Math.PI / 2; g.add(c);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(2.6, 9, 24, 1, true), coneM); cone.rotation.z = Math.PI / 2; cone.position.x = 4.5; const piv = new THREE.Group(); piv.add(cone); piv.rotation.z = -0.35; g.add(piv); g.piv = piv; C.scene.add(g); return g; });
  const czUpdate = (t, on) => { czCams.forEach((g, i) => { g.piv.visible = on; g.piv.rotation.y = i === 0 ? Math.sin(t * 0.7) * 0.9 : 0.5; }); };
  czUpdate(0, false);
  const cityUpd = (t, police = false) => { C.update(t); const f = Math.sin(t * 9) > 0; pl1.intensity = police ? (f ? 30 : 0) : 0; pl2.intensity = police ? (f ? 0 : 30) : 0; };

  // bar interior
  const BAR = WD.interior(E, { w: 10, depth: 8, h: 3.8, wall: '#3A2A3A', motif: '#46304A', floor: '#4A3A30', ceiling: '#1A141C', signText: null, picture: false, counterOn: true, litter: false, bulbs: true });
  if (BAR.window) BAR.window.material.color.set('#141A2E'); if (BAR.sun && BAR.sun.key) BAR.sun.key.intensity = 0.6;
  { const n1 = neon('BAR', { w: 2.4, h: 0.8, col: '#FF4FA0' }); n1.position.set(-2.6, 2.9, -7.85); BAR.scene.add(n1); const n2 = neon('OPEN LATE', { w: 2.6, h: 0.6, col: '#4FD8FF' }); n2.position.set(2.8, 3.0, -7.85); BAR.scene.add(n2);
    const bl = new THREE.PointLight('#FF6AB0', 8, 9, 1.4); bl.position.set(0, 2.6, -5); BAR.scene.add(bl); }
  const B = {}; ['brian', 'clint', 'reed', 'c1', 'c2', 'c3', 'c4', 'cop'].forEach((k) => { B[k] = mk(k); BAR.scene.add(B[k].group); });
  const barOnly = (...ps) => Object.values(B).forEach((p) => (p.group.visible = ps.includes(p)));
  const DN = diner(E); const dB = mk('brian'), dR = mk('randy'); DN.scene.add(dB.group, dR.group);
  const LR = livingRoom(E); const lA = mk('gf'), lR = mk('randy'); LR.scene.add(lA.group, lR.group);
  const AG = airportGate(E); const gA = mk('gf'); AG.scene.add(gA.group);
  const screenFn = (g, w, h, t, i) => { g.fillStyle = '#1A2A24'; g.fillRect(0, 0, w, h); for (let k = 0; k < 6; k++) { g.fillStyle = `rgba(160,200,180,${0.15 + rnd(i * 9 + k) * 0.2})`; g.fillRect(rnd(i + k) * w, rnd(i * 3 + k) * h * 0.6 + h * 0.2, 40 + rnd(k + i * 2) * 120, 30 + rnd(k * 3 + i) * 80); }
    g.strokeStyle = 'rgba(200,230,210,0.5)'; g.lineWidth = 4; g.beginPath(); g.moveTo(w * 0.2, h); g.lineTo(w * 0.55, h * 0.3); g.lineTo(w * 0.7, h * 0.3); g.stroke();
    for (let y = 0; y < h; y += 4) { g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(0, y, w, 1); }
    g.fillStyle = '#FFFFFF'; g.font = '700 22px monospace'; g.fillText('CAM ' + String(i + 1).padStart(2, '0'), 10, 26); if (Math.sin(t * 6 + i) > 0) { g.fillStyle = '#FF3030'; g.beginPath(); g.arc(w - 20, 18, 7, 0, 7); g.fill(); } };
  const VR = videoRoom(E, screenFn); const vD = mk('det'), vD2 = mk('det2'); VR.scene.add(vD.group, vD2.group);
  const BRm = boardroom(E); const iD = mk('det'), iL = mk('law'); BRm.scene.add(iD.group, iL.group);
  const polyDraw = (t, k) => BRm.screen.draw((g, w, h) => { g.fillStyle = '#F4EFE4'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(120,100,70,0.25)'; g.lineWidth = 1; for (let x = 0; x < w; x += 24) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    ['#1E3A6E', '#B8283A', '#2E7A4A'].forEach((c, j) => { g.strokeStyle = c; g.lineWidth = 3; g.beginPath(); for (let x = 0; x < w * clamp(k); x += 3) { const y = h * (0.3 + j * 0.22) + Math.sin(x * 0.05 + j * 2 + t) * 14 + Math.sin(x * 0.13 + j) * 8; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); });
    g.fillStyle = '#1F1C33'; g.font = '900 30px Inter'; g.fillText('POLYGRAPH', 16, 34); });
  const RV = bridgeScene(E); RV.perch.group.visible = false; const rR = mk('randy'), rD = mk('derek'), rV = mk('vol'); RV.scene.add(rR.group, rD.group, rV.group);
  const TW = town(E);

  // ═══ SHOT TEMPLATES ═══
  const tpl = {};
  tpl.drone = (o = {}, v = 0) => ({ note: `DRONE night city dive → ${o.to || 'complex'}`, draw(lt, d, t, blit) {
    const k = K(lt, d), sd = v % 2 ? -1 : 1; only(); cityUpd(t, o.police);
    let cam, at;
    if (o.to === 'door') { cam = V3(sd * lerp(40, 9, k), lerp(60, 9, k), lerp(70, 16, k)); at = V3(4.5, lerp(2, 6, k), 0); }
    else if (o.to === 'street') { cam = V3(lerp(-60, -14, k) * sd, lerp(70, 6, k), lerp(80, 22, k)); at = V3(-6, 2, 5); }
    else if (o.to === 'city') { const a = lerp(-0.9, -0.2, k) * sd; cam = V3(Math.sin(a) * 48, lerp(34, 22, k), Math.cos(a) * 48 + 6); at = V3(0, 4, 0); }
    else { cam = V3(sd * lerp(-50, -10, k), lerp(110, 10, k), lerp(110, 26, k)); at = V3(0, lerp(0, 4.5, k), lerp(-10, 0, k)); }
    shoot(C.scene, [], cam, null, at, null, 0, { ...LKn, fov: 46, aperture: 0, exposure: 1.2 }, undefined, sd * lerp(0.06, 0, k));
    blit(); O.zoomBlur(GL(), (1 - k) * 0.9); O.haze((1 - k) * 0.2, '120,140,180'); O.shade(0.35, 260); o.ov && o.ov(k, lt, d, t); } });
  tpl.esc = (o = {}, v = 0) => ({ note: `ESCALATOR ${o.who || 'b'} ${o.cctv ? 'CCTV' : 'side crane'}`, draw(lt, d, t, blit) {
    const k = K(lt, d), u = lerp(o.u0 ?? 0.2, o.u1 ?? 0.55, clamp(lt / d)); cityUpd(t);
    const who = o.who === 'trio' ? [P.brian, P.clint, P.reed] : o.who === 'none' ? [] : [P.brian]; only(...who);
    who.forEach((p, i) => { const q = escAt(clamp(u - i * 0.14)); p.at(q.x, q.y, q.z); p.set({ mood: i === 0 ? 'happy' : 'neutral', armR: [40, -10], armL: [20, 10], look: [0.4, -0.3], blink: blink(t, i), talk: i === 1 ? talk(t) * 0.6 : 0 }); });
    const p0 = escAt(u);
    if (o.cctv) { const c = who.length ? p0 : escAt(0.5); shoot(C.scene, who, V3(c.x + lerp(3.4, 3.0, k), c.y + 3.2, lerp(9.6, 9.0, k)), null, V3(c.x - 0.6, c.y + 0.4, 3.2), null, 0, { ...LKn, fov: 34, exposure: 1.25 }); }
    else if (v % 2) shoot(C.scene, who, p0.clone().add(V3(lerp(-6, -3, k), lerp(-1.2, 0.6, k), 8)), null, p0.clone().add(V3(0.5, 1.2, 0)), null, 0, { ...LKn, fov: 36, exposure: 1.25 }, undefined, 0.03);
    else shoot(C.scene, who, p0.clone().add(V3(lerp(1.2, 2.2, k), lerp(0.4, 1.4, k), lerp(7.5, 6.5, k))), null, p0.clone().add(V3(0.2, 1.3, 0)), null, 0, { ...LKn, fov: 36, exposure: 1.25 });
    blit(); if (o.cctv) cctvHud(t, stampTime((o.time ?? 75) + lt / 60), { cam: 'CAM 03' }); else O.shade(0.3, 240); o.ov && o.ov(k, lt, d, t); } });
  tpl.balc = (o = {}, v = 0) => ({ note: `BALCONY ${o.mode || 'talk'} ${o.cctv ? 'CCTV' : ''}`, draw(lt, d, t, blit) {
    const k = K(lt, d), mode = o.mode || 'talk'; cityUpd(t);
    const ppl = mode === 'empty' ? [] : [P.brian, P.w1, P.w2]; only(...ppl);
    const kw = clamp((lt - d * 0.35) / (d * 0.6)), bx = mode === 'bye' ? lerp(3.2, 9.4, eio(kw)) : 3.2;
    P.brian.at(bx, 5.15, 1.4); P.brian.set({ mood: 'happy', armR: mode === 'bye' && lt < d * 0.4 ? [120, -30] : [60, -60], armL: [20, 10], talk: mode === 'talk' ? talk(t) : 0, legs: mode === 'bye' && kw > 0 ? 'walk' : 'stand', phase: t * 7, blink: blink(t) });
    P.w1.at(4.6, 5.15, 1.25); P.w1.set({ mood: 'laugh', armL: [40, -40], armR: [20, 10], blink: blink(t, 1) });
    P.w2.at(1.9, 5.15, 1.55); P.w2.set({ mood: 'happy', armR: mode === 'bye' ? [110, -20] : [70, -100], armL: [20, 10], talk: talk(t + 1), blink: blink(t, 2) });
    if (o.cctv) shoot(C.scene, ppl, V3(lerp(1.0, 1.6, k), 9.4, lerp(9.6, 9.0, k)), null, V3(4.0, 6.0, 1.3), null, 0, { ...LKn, fov: 32, exposure: 1.3 });
    else if (v % 2) shoot(C.scene, ppl, V3(lerp(10, 8, k), lerp(6.4, 6.0, k), 8.5), null, V3(3.6, 6.1, 1.2), null, 0, { ...LKn, fov: 34, exposure: 1.3 }, undefined, -0.03);
    else shoot(C.scene, ppl, V3(lerp(-1.5, 0.5, k), 6.3, lerp(8.5, 7.6, k)), null, V3(3.4, 6.1, 1.2), null, 0, { ...LKn, fov: 34, exposure: 1.3 });
    blit(); if (o.cctv) cctvHud(t, stampTime((o.time ?? 115) + lt / 60), { cam: 'CAM 05' }); else O.shade(0.3, 240); o.ov && o.ov(k, lt, d, t); } });
  tpl.crowd = (o = {}, v = 0) => ({ note: `STREET closing time, crowd leaves; friends wait${o.phone ? ' + phone' : ''}`, draw(lt, d, t, blit) {
    const k = K(lt, d); cityUpd(t); const cr = [P.c1, P.c2, P.c3, P.c4]; only(...cr, P.clint, P.reed);
    cr.forEach((p, i) => { const x = -2 - ((lt * 1.3 + i * 2.4) % 10); p.at(x, 0.16, 4.4 + (i % 2) * 1.2); p.set({ mood: i % 2 ? 'happy' : 'tired', legs: 'walk', phase: t * 7 + i, blink: blink(t, i) }); });
    P.clint.at(5.5, 0.16, 5.4); P.clint.set({ mood: o.phone ? 'worried' : 'neutral', armR: o.phone ? [100, -120] : [20, 10], holdR: o.phone ? P2.phone : undefined, v: o.phone ? 'ph' : '', look: [-0.5, -0.2], blink: blink(t, 3) });
    P.reed.at(7.0, 0.16, 5.6); P.reed.set({ mood: 'worried', armL: [30, 10], armR: [20, 10], look: [-0.6, -0.4], blink: blink(t, 4) });
    if (v % 2) shoot(C.scene, [...cr, P.clint, P.reed], V3(lerp(12, 10.5, k), 1.4, lerp(11, 10.4, k)), null, V3(5.2, 1.6, 5), null, 0, { ...LKn, fov: 36, exposure: 1.3 });
    else shoot(C.scene, [...cr, P.clint, P.reed], V3(lerp(-2, 1.5, k), lerp(2.0, 1.6, k), 14), null, V3(2, 2.4, 4), null, 0, { ...LKn, fov: 38, exposure: 1.3 });
    blit(); O.shade(0.3, 240); o.ov && o.ov(k, lt, d, t); } });
  tpl.camcu = (o = {}, v = 0) => ({ note: 'ECU orbit on a security camera on the complex, red LED', draw(lt, d, t, blit) {
    const k = K(lt, d), sd = v % 2 ? -1 : 1; only(); cityUpd(t); const c = V3(10, 4.6, 0.4);
    shoot(C.scene, [], c.clone().add(V3(sd * lerp(1.6, 0.6, k), lerp(-0.2, 0.3, k), lerp(1.6, 2.0, k))), null, c.clone().add(V3(0, 0.1, 0)), null, 0, { ...LKn, fov: 34, aperture: 0.0004, maxblur: 0.008, exposure: 1.3 });
    blit(); O.shade(0.3, 240); o.ov && o.ov(k, lt, d, t); } });
  tpl.constr = (o = {}, v = 0) => ({ note: `CONSTRUCTION area beside the complex${o.cones ? ', 2 camera cones' : ''}`, draw(lt, d, t, blit) {
    const k = K(lt, d); only(); cityUpd(t); czUpdate(t, !!o.cones);
    if (v % 2) shoot(C.scene, [], V3(lerp(24, 21, k), lerp(9, 6, k), lerp(8, 4, k)), null, V3(14, 2.2, -3), null, 0, { ...LKn, fov: 40, exposure: 1.35 });
    else shoot(C.scene, [], V3(lerp(17, 19, k), 1.7, lerp(6, 3.5, k)), null, V3(13.2, 1.8, lerp(-1.5, -3, k)), null, 0, { ...LKn, fov: 40, exposure: 1.35 });
    czUpdate(t, false); blit(); O.shade(0.3, 240); o.ov && o.ov(k, lt, d, t); } });
  tpl.search = (o = {}, v = 0) => ({ note: 'STREET police search: flashing car, officers with flashlights at the dumpsters', draw(lt, d, t, blit) {
    const k = K(lt, d); cityUpd(t, true); only(P.cop, P.det2);
    P.cop.at(-14.2, 0.16, 3.2); P.cop.set({ mood: 'worried', armR: [70, -20], holdR: FLASH, v: 'fl', armL: [20, 10], lean: 6, look: [-0.6, 0.2], blink: blink(t) });
    P.det2.at(-19.4, 0.16, 3.5); P.det2.set({ mood: 'neutral', armL: [60, -10], holdL: FLASH, v: 'fl', armR: [20, 10], look: [0.5, 0.2], blink: blink(t, 2) });
    if (v % 2) shoot(C.scene, [P.cop, P.det2], V3(lerp(-6, -9, k), 2.2, lerp(11, 9, k)), null, V3(-16.5, 1.2, 2.2), null, 0, { ...LKn, fov: 38, exposure: 1.3 });
    else shoot(C.scene, [P.cop, P.det2], V3(lerp(-24, -21, k), lerp(4, 2, k), 10), null, V3(-16.5, 1.2, 2.5), null, 0, { ...LKn, fov: 38, exposure: 1.3 }, undefined, 0.03);
    blit(); O.shade(0.3, 240); o.ov && o.ov(k, lt, d, t); } });
  tpl.car = (o = {}, v = 0) => ({ note: 'night street: his car still parked by the curb under a lamp', draw(lt, d, t, blit) {
    const k = K(lt, d); only(); cityUpd(t);
    shoot(C.scene, [], V3(lerp(-28, -25, k) + (v % 2) * 8, lerp(1.4, 2.4, k), lerp(14, 12.5, k)), null, V3(-22, 0.9, 8.6), null, 0, { ...LKn, fov: 34, exposure: 1.35, aperture: 0.0003 });
    blit(); O.shade(0.3, 240); o.ov && o.ov(k, lt, d, t); } });
  tpl.walk = (o = {}, v = 0) => ({ note: `TRACK sidewalk walk ${o.two ? 'Brian + Clint' : 'Brian'}`, draw(lt, d, t, blit) {
    const k = K(lt, d); cityUpd(t); const two = !!o.two; only(P.brian, ...(two ? [P.clint] : []));
    const x = lerp(-20, -11, clamp(lt / Math.max(d, 3))) + (v % 2) * 6;
    P.brian.at(x, 0.16, 5.0); P.brian.set({ mood: 'happy', legs: 'walk', phase: t * 7, armR: [20, 10], armL: [20, 10], blink: blink(t), talk: two ? talk(t + 2) * 0.5 : 0 });
    P.clint.at(x - 1.3, 0.16, 5.6); P.clint.set({ mood: 'laugh', legs: 'walk', phase: t * 7 + 1, armR: [30, 10], blink: blink(t, 2), talk: talk(t) * 0.6 });
    shoot(C.scene, [P.brian, ...(two ? [P.clint] : [])], V3(x + (v % 2 ? -2 : 1.8), 1.5, 10.5), null, V3(x - 0.3, 1.4, 5), null, 0, { ...LKn, fov: 36, exposure: 1.3 });
    blit(); O.shade(0.3, 240); o.ov && o.ov(k, lt, d, t); } });
  tpl.drive = (o = {}, v = 0) => ({ note: 'night street: a car drives back toward the complex, tracking', draw(lt, d, t, blit) {
    const k = K(lt, d); only(); cityUpd(t); const x = lerp(-60, -8, clamp(lt / d)); car2.position.set(x, 0, 10.2); car2.rotation.y = Math.PI / 2;
    shoot(C.scene, [], V3(x - 8 + (v % 2) * 14, lerp(2.4, 1.8, k), 17), null, V3(x, 1, 10), null, 0, { ...LKn, fov: 38, exposure: 1.3 });
    car2.position.set(-40, 0, 10.2); car2.rotation.y = -Math.PI / 2; blit(); O.shade(0.3, 240); o.ov && o.ov(k, lt, d, t); } });
  tpl.bar = (o = {}, v = 0) => ({ note: `BAR interior: ${o.mode || 'shots'}`, draw(lt, d, t, blit) {
    const k = K(lt, d), mode = o.mode || 'shots';
    const ext = [B.c1, B.c2, B.c3, B.c4];
    if (mode === 'empty') { barOnly(B.cop); B.cop.at(lerp(-2.5, 0.5, k), 0, -4.4); B.cop.set({ mood: 'worried', legs: 'walk', phase: t * 5, armR: [80, -10], holdR: FLASH, v: 'fl', armL: [20, 10], look: [0.6, 0], blink: blink(t) }); }
    else if (mode === 'crowd') { barOnly(B.brian, ...ext); B.brian.at(0.8, 0, -3.0); B.brian.set({ mood: 'tired', armR: [20, 10], armL: [20, 10], look: [-0.5, 0], blink: blink(t) });
      ext.forEach((p, i) => { p.at(-3.2 + i * 1.5 + Math.sin(t * 0.6 + i) * 0.15, 0, -5.4 - (i % 2) * 0.9); p.set({ mood: ['laugh', 'happy', 'smug', 'happy'][i], armR: i % 2 ? [110, -60] : [40, -40], holdR: i % 2 ? SHOT : undefined, v: 'c' + i, talk: talk(t + i), blink: blink(t, i) }); }); }
    else { const trio = mode === 'trio'; barOnly(B.brian, B.clint, ...(trio ? [B.reed] : []), B.c1, B.c3);
      const toast = Math.sin(lt * 2.2) > 0.2; B.brian.at(1.9, 0, -3.6); B.brian.set({ mood: 'laugh', armR: toast ? [130, -10] : [80, -60], holdR: SHOT, v: 's', armL: [20, 10], talk: talk(t) * 0.5, blink: blink(t) });
      B.clint.at(0.5, 0, -4.6); B.clint.set({ mood: 'happy', armL: toast ? [130, -10] : [80, -60], holdL: SHOT, v: 's', armR: [20, 10], talk: talk(t + 1), blink: blink(t, 1) });
      B.reed.at(-0.8, 0, -3.8); B.reed.set({ mood: 'happy', armR: [60, -60], armL: [20, 10], talk: talk(t + 3), blink: blink(t, 2) });
      B.c1.at(-3.0, 0, -6.2); B.c1.set({ mood: 'laugh', armR: [60, -60], blink: blink(t, 3) }); B.c3.at(-1.6, 0, -6.8); B.c3.set({ mood: 'happy', armL: [70, -80], blink: blink(t, 4) }); }
    const vis = Object.values(B).filter((p) => p.group.visible);
    if (mode === 'empty') shoot(BAR.scene, vis, V3(lerp(-3, -1, k), 1.7, lerp(0.8, 0.2, k)), null, V3(0.5, 1.4, -5), null, 0, { ...LKr, fov: 44, exposure: 0.85 });
    else if (v % 2) shoot(BAR.scene, vis, V3(lerp(-3.4, -2.4, k), 1.6, lerp(0.6, 0.0, k)), null, V3(1.0, 1.4, -4.4), null, 0, { ...LKr, fov: 42 }, undefined, 0.03);
    else shoot(BAR.scene, vis, V3(lerp(3.0, 2.0, k), lerp(1.9, 1.6, k), lerp(1.4, 0.6, k)), null, V3(0.4, 1.4, -4.4), null, 0, { ...LKr, fov: 42 });
    blit(); if (mode === 'empty') O.tint(0.35, '#050A18'); O.shade(0.3, 240); o.ov && o.ov(k, lt, d, t); } });
  tpl.dinner = (o = {}, v = 0) => ({ note: 'DINER booth: Brian and his father at dinner, talking', draw(lt, d, t, blit) {
    const k = K(lt, d); dB.at(-2.4, 0, -3.3); dB.set({ mood: 'happy', legs: 'sit', armR: [70, -70], armL: [20, 10], talk: talk(t) * 0.7, blink: blink(t), look: [-0.3, 0] });
    dR.at(-2.4, 0, -5.5); dR.set({ mood: 'happy', legs: 'sit', armL: [60, -60], armR: [20, 10], talk: talk(t + 2) * 0.6, blink: blink(t, 1), look: [0.3, 0] });
    shoot(DN.scene, [dB, dR], V3(lerp(1.4, 0.8, k), lerp(1.5, 1.3, k), lerp(-4.0, -4.6, k) + (v % 2) * 0.8), null, V3(-2.4, 1.0, -4.4), null, 0, { ...LKr, fov: 40, warm: 0.08 });
    blit(); O.shade(0.3, 240); o.ov && o.ov(k, lt, d, t); } });
  tpl.home = (o = {}, v = 0) => ({ note: `LIVING ROOM night: ${o.who === 'randy' ? 'father alone, worried' : 'Alexis on the phone'}`, draw(lt, d, t, blit) {
    const k = K(lt, d), r = o.who === 'randy'; lA.group.visible = !r; lR.group.visible = r;
    lA.at(-0.6, 0, -3.0); lA.set({ mood: o.mood || 'worried', armR: [100, -120], holdR: P2.phone, v: 'ph', armL: [20, 10], look: [0.5, 0.2], blink: blink(t), tears: o.tears ? 1 : 0 });
    lR.at(-0.6, 0, -3.0); lR.set({ mood: 'sad', armR: [20, 10], armL: [40, -40], look: [0.4, 0.3], blink: blink(t) });
    shoot(LR.scene, r ? [lR] : [lA], V3(lerp(1.4, 0.6, k) * (v % 2 ? -1 : 1), lerp(1.7, 1.5, k), lerp(1.2, 0.4, k)), null, V3(-0.5, 1.4, -3.2), null, 0, { ...LKr, fov: 42, exposure: 0.8, warm: 0.02 });
    blit(); O.tint(0.2, '#0A1430'); O.shade(0.3, 240); o.ov && o.ov(k, lt, d, t); } });
  tpl.gate = (o = {}, v = 0) => ({ note: `AIRPORT GATE: Alexis ${o.alone ? 'sits alone' : 'waits'}`, draw(lt, d, t, blit) {
    const k = K(lt, d);
    if (o.alone) { gA.at(-1.2, 0, -3.5); gA.set({ mood: 'worried', legs: 'sit', armR: [30, -40], armL: [20, 10], look: [0.6, 0], blink: blink(t) });
      shoot(AG.scene, [gA], V3(lerp(-0.2, -0.6, k), 1.3, lerp(1.6, 0.8, k)), null, V3(-0.6, 1.0, -3.6), null, 0, { ...LKr, fov: 40 }); }
    else { gA.at(-0.6, 0, -2.6); gA.set({ mood: 'worried', armR: [60, -120], armL: [20, 10], look: [0.5, 0.4], blink: blink(t) });
      shoot(AG.scene, [gA], V3(lerp(2.4, 1.4, k), 1.5, lerp(2.0, 1.2, k)), null, V3(-0.3, 1.4, -3.2), null, 0, { ...LKr, fov: 40 }); }
    blit(); O.shade(0.3, 240); o.ov && o.ov(k, lt, d, t); } });
  tpl.monitors = (o = {}, v = 0) => ({ note: `VIDEO ROOM ${o.mode || 'wide'}: detectives review the footage`, draw(lt, d, t, blit) {
    const k = K(lt, d), mode = o.mode || 'wide'; VR.update(t);
    vD.at(-1.4, 0, -4.0); vD.set({ mood: 'worried', armR: [80, -40], armL: [60, -120], lean: 8, blink: blink(t), look: [0, -0.4] });
    vD2.at(0.9, 0, -3.6); vD2.set({ mood: 'neutral', armR: [95, 0], armL: [20, 10], talk: talk(t) * 0.5, blink: blink(t, 1), look: [-0.3, -0.3] });
    if (mode === 'cu') shoot(VR.scene, [], V3(lerp(0.6, 0.2, k), lerp(1.7, 1.9, k), lerp(-3.2, -4.2, k)), null, V3(-0.2, 1.6, -5.7), null, 0, { ...LKr, fov: 40 }, undefined, lerp(0.05, -0.03, k));
    else if (mode === 'ots') shoot(VR.scene, [vD, vD2], V3(lerp(0.4, 0.0, k), 1.9, lerp(-0.6, -1.4, k)), null, V3(-0.4, 1.9, -5.7), null, 0, { ...LKr, fov: 44 });
    else shoot(VR.scene, [vD, vD2], V3(lerp(2.4, 1.6, k) * (v % 2 ? -1 : 1), 1.7, lerp(1.4, 0.6, k)), null, V3(-0.2, 1.7, -4.4), null, 0, { ...LKr, fov: 44 });
    blit(); O.shade(0.3, 240); o.ov && o.ov(k, lt, d, t); } });
  tpl.interview = (o = {}, v = 0) => ({ note: 'INTERVIEW room: polygraph chart on the wall screen; detective and attorney stand behind the table', draw(lt, d, t, blit) {
    const k = K(lt, d); polyDraw(t, o.empty ? 0.2 : k);
    iL.group.visible = !o.empty; iD.at(-1.4, 0, -2.6); iD.set({ mood: 'neutral', armR: [60, -60], armL: [20, 10], talk: talk(t) * 0.4, blink: blink(t) });
    iL.at(1.4, 0, -2.6); iL.set({ mood: 'smug', armL: [70, -110], armR: [20, 10], blink: blink(t, 1), look: [-0.4, 0] });
    if (v % 2) shoot(BRm.scene, [iD, iL], V3(lerp(-1.6, -0.6, k), 1.8, lerp(4.0, 3.2, k)), null, V3(0.2, 1.8, -4.0), null, 0, { ...LKr, fov: 40 });
    else shoot(BRm.scene, [iD, iL], V3(lerp(1.6, 0.8, k), 1.6, lerp(3.6, 2.6, k)), null, V3(0, 1.6, -3.5), null, 0, { ...LKr, fov: 40 });
    blit(); O.shade(0.3, 240); o.ov && o.ov(k, lt, d, t); } });
  tpl.river = (o = {}, v = 0) => ({ note: 'RIVER at dusk: father, brother and a volunteer wade beside a bridge pier', draw(lt, d, t, blit) {
    const k = K(lt, d); RV.update(t);
    [[rR, 20, 98], [rD, 22.4, 101], [rV, 24.8, 97]].forEach(([p, x, z], i) => { p.at(x, -0.75 + Math.sin(t * 1.4 + i) * 0.04, z); p.set({ mood: i === 0 ? 'sad' : 'worried', armR: [40 + Math.sin(t + i) * 10, -20], armL: [30, 10], look: [0.2, 0.6], blink: blink(t, i) }); });
    if (v % 2) shoot(RV.scene, [rR, rD, rV], V3(lerp(31, 29, k), lerp(2.6, 1.8, k), lerp(90, 92, k)), null, V3(21, 0.9, 100), null, 0, { ...LKn, fov: 34, exposure: 1.15, warm: 0.1 });
    else shoot(RV.scene, [rR, rD, rV], V3(lerp(16, 19, k), 1.3, lerp(91, 92, k)), null, V3(22.4, 0.8, 99.5), null, 0, { ...LKn, fov: 34, exposure: 1.15, warm: 0.1 });
    blit(); O.shade(0.3, 240); o.ov && o.ov(k, lt, d, t); } });
  tpl.storm = (o = {}, v = 0) => ({ note: 'STORM: dark sky, rain and wind over a quiet small-town home', draw(lt, d, t, blit) {
    const k = K(lt, d); const h = TW.home.position;
    shoot(TW.scene, [], V3(h.x + lerp(14, 9, k) * (v % 2 ? -1 : 1), lerp(5, 3.5, k), h.z + lerp(16, 11, k)), null, V3(h.x, 2.5, h.z), null, 0, { ...LKn, fov: 40, exposure: 0.55, sat: 0.6 });
    blit(); O.tint(0.4, '#0A1020'); O.rain(t, 1); if (((t * 0.43) % 1) < 0.04) O.flash(0.45, '#C8D8FF'); O.shade(0.3, 240); o.ov && o.ov(k, lt, d, t); } });
  tpl.card = (o = {}, v = 0) => ({ note: `CARD: ${o.name || ''}`, draw(lt, d, t, blit) {
    const k = K(lt, d), ka = clamp(lt / 0.5), sd = v % 2 ? -1 : 1;
    if (o.bg === 'vr') { VR.update(t); shoot(VR.scene, [], V3(lerp(1.2, 0.4, k) * sd, 1.8, lerp(0.8, -0.4, k)), null, V3(0, 1.8, -5.7), null, 0, { ...LKr, fov: 44, aperture: 0.002, maxblur: 0.01 }); }
    else { only(); cityUpd(t); shoot(C.scene, [], V3(lerp(-30, -10, k) * sd, lerp(40, 30, k), lerp(50, 44, k)), null, V3(0, 3, 0), null, 0, { ...LKn, fov: 46, aperture: 0.002, maxblur: 0.01 }); }
    blit(); O.tint(0.55, '#050A16'); ctx.save(); const s = lerp(1.0, 1.03, k); ctx.translate(960, 480); ctx.scale(s, s); ctx.translate(-960, -480); o.ov && o.ov(ka, lt, d, t, k); ctx.restore(); } });

  // ═══ SHOT TABLE ═══
  const sub = (k, a) => clamp((k - a) / 0.3);
  const st = (txt, x = 1400, y = 300, rot = -0.08, col = '#D8283A', size = 90) => (k) => O.stamp([txt], k > 0.35 ? (k - 0.35) * 3 : 0, { x, y, rot, col, size });
  const pl = (txt, x = 960, y = 120, o = {}) => (k) => O.pill(txt, k * 2, x, y, { size: 40, ...o });
  const tt = (time, sub2 = 'APRIL 1, 2006') => (k) => O.timeTag(time, k * 2, sub2);
  const lo = (n, r) => (k) => O.lowerThird(n, r, k * 2, { y: 760 });
  const both = (...fs) => (k, lt, d, t) => fs.forEach((f) => f(k, lt, d, t));
  const POSTER = (k, o = {}) => O.docCard(k, { x: 960, y: 450, w: 520, h: 700, head: 'MISSING', headBg: '#B8283A', title: ['BRIAN SHAFFER'], sub: 'LAST SEEN APRIL 1, 2006', foot: 'COLUMBUS, OHIO', art: posterArt, ...o });
  const TABLE = [
    [0, ['esc', { cctv: 1, who: 'b', u0: 0.3, u1: 0.55, time: 75 }]],
    [1, ['drone', { to: 'door', ov: st('NEVER SEEN LEAVING', 1300, 300, -0.07, '#D8283A', 84) }]],
    [2, ['drone', { to: 'city', ov: both(tt('1:15 AM'), pl('COLUMBUS, OHIO', 1500, 110)) }], ['esc', { who: 'b', u0: 0.1, u1: 0.4 }]],
    [3, ['balc', { cctv: 1, mode: 'talk', time: 115 }], ['balc', { mode: 'talk' }]],
    [4, ['balc', { cctv: 1, mode: 'bye', time: 116 }]],
    [5, ['crowd', {}], ['esc', { cctv: 1, who: 'none', time: 120 }]],
    [6, ['esc', { cctv: 1, who: 'none', time: 125, ov: st('NEVER CAME DOWN', 1380, 320) }]],
    [7, ['walk', { ov: lo('BRIAN SHAFFER', 'AGE 27 · OHIO STATE MED STUDENT') }], ['gate', { ov: pl('MIAMI · APRIL 3', 1500, 110) }]],
    [8, ['card', { name: 'missing poster', ov: (k) => POSTER(k * 1.5, { stampTxt: '20 YEARS', stampK: sub(k, 0.5) }) }]],
    [9, ['drone', { to: 'complex', ov: (k) => O.pill('WHAT HAPPENED TO BRIAN SHAFFER?', k * 2, 960, 140, { size: 52 }) }]],
    [10, ['camcu', {}], ['esc', { cctv: 1, who: 'none', time: 140 }]],
    [11, ['card', { name: 'timeline', ov: (k) => timeline(k, 0) }], ['balc', { mode: 'empty' }]],
    [12, ['card', { name: 'Ohio map', ov: (k) => ohioMap(k, { pins: ['col'] }) }]],
    [13, ['card', { name: 'Ohio map Pickerington', ov: (k, lt, d, t, kk) => ohioMap(1, { zoom: lerp(1, 1.9, kk), cx: lerp(-82.65, -82.85, kk), cy: lerp(40.2, 39.95, kk), pins: ['col', 'pick'] }) }]],
    [14, ['walk', { ov: pl('MICROBIOLOGY → MEDICAL SCHOOL', 960, 120) }], ['walk', { ov: pl('OHIO STATE · 2004', 960, 120) }]],
    [15, ['walk', { ov: lo('BRIAN SHAFFER', '2ND-YEAR MEDICAL STUDENT') }]],
    [16, ['walk', { two: 1 }], ['card', { name: 'fan', ov: (k) => O.pill('BIG PEARL JAM FAN', k * 2, 960, 420, { size: 60 }) }]],
    [17, ['home', { mood: 'happy', ov: lo('ALEXIS WAGGONER', 'HIS GIRLFRIEND · MED STUDENT') }]],
    [18, ['gate', { ov: pl('MIAMI · MONDAY, APRIL 3', 1400, 120) }]],
    [19, ['home', { who: 'randy' }]],
    [20, ['home', { who: 'randy', ov: pl('HIS MOTHER, RENEE · DIED MARCH 2006', 960, 120) }]],
    [21, ['walk', { ov: pl('SPRING BREAK', 1500, 110) }]],
    [22, ['dinner', { ov: tt('EVENING', 'FRIDAY, MARCH 31') }], ['dinner', {}]],
    [23, ['walk', {}]],
    [24, ['bar', { mode: 'shots', ov: tt('9:00 PM', 'FRIDAY, MARCH 31') }], ['bar', { mode: 'shots', ov: lo('WILLIAM "CLINT" FLORENCE', 'HIS FRIEND') }]],
    [25, ['drone', { to: 'complex', ov: pl('SOUTH CAMPUS GATEWAY · HIGH STREET', 960, 120) }], ['balc', { mode: 'empty' }]],
    [26, ['bar', { mode: 'shots' }], ['home', { ov: (k, lt, d, t) => phoneCard(k * 2, t, { mode: 'calling' }) }]],
    [27, ['walk', { two: 1 }], ['card', { name: 'timeline 1', ov: (k) => timeline(k, 1) }]],
    [28, ['bar', { mode: 'shots' }]],
    [29, ['drive', {}]],
    [30, ['drive', {}], ['card', { name: 'timeline 2', ov: (k) => timeline(k, 2) }]],
    [31, ['camcu', {}]],
    [32, ['camcu', {}], ['drone', { to: 'door' }]],
    [33, ['esc', { cctv: 1, who: 'trio', u0: 0.05, u1: 0.6, time: 75 }], ['esc', { who: 'trio', u0: 0.4, u1: 0.8, ov: tt('1:15 AM') }]],
    [34, ['esc', { who: 'none', ov: pl('THE ONLY PUBLIC WAY IN AND OUT', 960, 120) }]],
    [35, ['balc', { mode: 'empty', ov: pl('+ ONE SERVICE DOOR', 1400, 120) }]],
    [36, ['bar', { mode: 'crowd' }]],
    [37, ['balc', { cctv: 1, mode: 'talk', time: 114.5 }], ['card', { name: 'timeline 1:55', ov: (k) => timeline(k, 4) }]],
    [38, ['balc', { mode: 'talk' }]],
    [39, ['balc', { mode: 'bye', cctv: 1, time: 115.5 }]],
    [40, ['card', { name: 'timeline 2:00', ov: (k) => timeline(k, 5) }]],
    [41, ['crowd', {}]],
    [42, ['crowd', { phone: 1, ov: (k, lt, d, t) => phoneCard(k * 2, t, { mode: 'calling', x: 1500 }) }]],
    [43, ['drone', { to: 'street' }]],
    [44, ['camcu', {}]],
    [45, ['monitors', { mode: 'wide' }], ['monitors', { mode: 'ots' }]],
    [46, ['monitors', { mode: 'cu' }], ['card', { name: '100%', bg: 'vr', ov: (k) => O.bigNum('100%', k * 1.5, { y: 420, label: 'NOT BY THE ESCALATOR' }) }]],
    [47, ['monitors', { mode: 'wide', ov: (k) => O.pill('3 OTHER BARS CHECKED · NO SIGN', k * 2, 960, 120) }]],
    [48, ['drone', { to: 'complex' }], ['monitors', { mode: 'ots' }]],
    [49, ['esc', { cctv: 1, who: 'none', time: 160 }]],
    [50, ['home', { ov: (k, lt, d, t) => phoneCard(k * 2, t, { mode: 'voicemail' }) }], ['home', { who: 'randy' }]],
    [51, ['car', { ov: pl('KING AVENUE · 6 BLOCKS AWAY', 960, 120) }]],
    [52, ['gate', { ov: (k) => O.pill('MIAMI · BOARDING', k * 2, 1400, 120, { bg: '#1F5FB8' }) }]],
    [53, ['gate', { alone: 1, ov: st('NEVER SHOWED', 1400, 320) }]],
    [54, ['search', { ov: pl('REPORTED MISSING · APRIL 3, 2006', 960, 120) }]],
    [55, ['gate', { alone: 1 }], ['home', { mood: 'sad' }]],
    [56, ['dinner', {}], ['gate', { alone: 1 }]],
    [57, ['home', { who: 'randy' }]],
    [58, ['bar', { mode: 'empty' }]],
    [59, ['search', {}], ['search', {}]],
    [60, ['search', { ov: pl('SEWERS SEARCHED: NOTHING', 960, 120) }]],
    [61, ['bar', { mode: 'empty' }], ['constr', {}]],
    [62, ['card', { name: 'poster', ov: (k) => POSTER(k * 1.5, { x: 760, sub: '6\'2" · 27 · MED STUDENT', foot: 'PEARL JAM TATTOO' }) }], ['card', { name: 'poster 2', ov: (k) => { POSTER(1, { x: 760, sub: '6\'2" · 27 · MED STUDENT', foot: 'PEARL JAM TATTOO' }); O.pill('A SMALL FLECK IN ONE EYE', k * 2, 1440, 300, { size: 44 }); } }]],
    [63, ['home', { who: 'randy', ov: lo('RANDY SHAFFER', "BRIAN'S FATHER") }]],
    [64, ['river', {}], ['river', {}], ['river', { ov: pl('OLENTANGY RIVER', 960, 120) }]],
    [65, ['river', { ov: st('NOTHING', 1300, 320) }]],
    [66, ['card', { name: 'tips', ov: (k) => { O.pill('MICHIGAN', k * 3, 600, 300, { size: 50 }); O.pill('TEXAS', k * 3 - 0.6, 1000, 420, { size: 50 }); O.pill('SWEDEN', k * 3 - 1.2, 1400, 300, { size: 50 }); O.stamp(['NOT HIM'], (k - 0.7) * 4, { x: 1000, y: 650, size: 90 }); } }]],
    [67, ['card', { name: 'concert', ov: (k) => O.pill('CINCINNATI CONCERT: "HELP FIND BRIAN"', k * 2, 960, 420, { size: 52 }) }]],
    [68, ['esc', { cctv: 1, who: 'none', time: 170 }]],
    [69, ['monitors', { mode: 'wide', ov: (k, lt) => O.subscribe(lt / 1.4, { x: 1460, y: 220 }) }]],
    [70, ['home', { ov: pl('SEPTEMBER 2006', 960, 120) }]],
    [71, ['home', { tears: 1, ov: (k, lt, d, t) => phoneCard(k * 2, t, { mode: 'calling' }) }]],
    [72, ['home', { ov: (k, lt, d, t) => phoneCard(k * 2, t, { mode: 'voicemail' }) }]],
    [73, ['home', { mood: 'shock', ov: (k, lt, d, t) => phoneCard(1, t, { mode: 'ringing', rings: Math.floor(clamp(lt / d) * 3.6) }) }]],
    [74, ['drone', { to: 'city' }]],
    [75, ['card', { name: 'glitch', ov: (k) => O.quoteCard(['The ring was probably', 'a computer glitch.'], k * 2, { who: 'THE CARRIER, CINGULAR', y: 400, w: 1200, note: 'AS REPORTED' }) }]],
    [76, ['card', { name: 'Hilliard ping', ov: (k, lt, d, t, kk) => ohioMap(1, { zoom: lerp(1.2, 3.6, kk), cx: lerp(-82.65, -83.07, kk), cy: lerp(40.2, 40.0, kk), pins: ['col', 'hil'], ping: lt, route: ['col', 'hil'], routeK: k * 1.5 }) }], ['card', { name: '14 miles', ov: (k, lt) => { ohioMap(1, { zoom: 3.6, cx: -83.07, cy: 40.0, pins: ['col', 'hil'], ping: lt, route: ['col', 'hil'], routeK: 1 }); O.bigNum('14 MILES', k * 1.5, { y: 800, size: 130 }); } }]],
    [77, ['card', { name: 'date unknown', ov: (k) => O.stamp(['DATE UNKNOWN'], k * 2, { x: 960, y: 420, size: 100, col: '#E8742A' }) }]],
    [78, ['card', { name: 'unused', ov: (k) => { O.pill('PHONE: NOT USED', k * 3, 960, 300, { size: 50 }); O.pill('CARDS: NOT USED', k * 3 - 0.6, 960, 420, { size: 50 }); O.pill('BANK: NOT USED', k * 3 - 1.2, 960, 540, { size: 50 }); } }]],
    [79, ['esc', { cctv: 1, who: 'none', time: 180 }]],
    [80, ['interview', {}]],
    [81, ['interview', { ov: (k) => { O.pill('FATHER: PASSED', k * 3, 960, 140, { size: 44 }); O.pill('MEREDITH REED: PASSED', k * 3 - 0.8, 960, 240, { size: 44 }); } }]],
    [82, ['interview', { ov: (k) => O.pill('CLINT FLORENCE: DECLINED', k * 2, 960, 140, { size: 48, accent: '#FF4A4A' }) }]],
    [83, ['interview', { ov: lo('HIS ATTORNEY', 'STATEMENT, 2008') }], ['interview', {}]],
    [84, ['card', { name: 'derek quote', bg: 'vr', ov: (k) => O.quoteCard(['He believes Florence knows', 'more than he has said.'], k * 2, { who: 'DEREK SHAFFER, BRIAN\'S BROTHER', y: 400, w: 1200, note: 'AS REPORTED' }) }]],
    [85, ['card', { name: 'never charged', bg: 'vr', ov: (k) => { O.pill('NEVER CHARGED', k * 2, 960, 340, { size: 70 }); O.pill('NO SUSPECT NAMED', k * 2 - 0.6, 960, 500, { size: 70 }); } }]],
    [86, ['interview', { empty: 1 }]],
    [87, ['balc', { mode: 'talk' }]],
    [88, ['balc', { cctv: 1, mode: 'talk', time: 115, ov: st('NEVER POLYGRAPHED', 1400, 300, -0.07, '#E8742A', 70) }]],
    [89, ['storm', {}]],
    [90, ['storm', { ov: pl('SEPTEMBER 2008', 960, 120) }]],
    [91, ['storm', {}], ['home', { who: 'randy', ov: lo('RANDY SHAFFER', 'DIED SEPTEMBER 2008') }]],
    [92, ['card', { name: 'law', ov: (k) => O.docCard(k * 1.5, { x: 960, y: 450, w: 620, h: 600, head: 'OHIO LAW', headBg: '#1E3A6E', title: ['MISSING ADULTS'], sub: 'HOW POLICE RESPOND', stampTxt: 'PASSED', stampK: sub(k, 0.5) }) }]],
    [93, ['card', { name: 'guest book', ov: (k) => O.docCard(k * 1.5, { x: 960, y: 440, w: 760, h: 560, rot: 0.02, head: 'ONLINE GUEST BOOK', headBg: '#3A2A22', title: ['Condolences'], sub: 'RANDY SHAFFER, 2008', foot: '' }) }]],
    [94, ['card', { name: 'to dad', ov: (k) => O.quoteCard(['"To Dad, love Brian."', '(U.S. Virgin Islands)'], k * 2, { who: 'GUEST BOOK ENTRY', y: 400, w: 1100, red: true, note: 'AS REPORTED' }) }]],
    [95, ['monitors', { mode: 'wide', ov: st('HOAX', 1400, 300, -0.08, '#D8283A', 130) }]],
    [96, ['drone', { to: 'complex' }]],
    [97, ['constr', { ov: (k) => theoryCard(1, 'A WAY NOBODY WATCHED', k * 2) }]],
    [98, ['constr', {}], ['constr', {}]],
    [99, ['constr', {}]],
    [100, ['constr', { cones: 1, ov: pl('2 CAMERAS: 1 PANNING, 1 AIMED BY HAND', 960, 120) }], ['constr', { cones: 1 }]],
    [101, ['constr', { cones: 1 }]],
    [102, ['crowd', { ov: (k) => theoryCard(2, 'HE CHANGED HIS LOOK', k * 2) }]],
    [103, ['crowd', {}], ['crowd', {}]],
    [104, ['gate', { ov: pl('3 DAYS BEFORE MIAMI', 960, 120) }]],
    [105, ['walk', { ov: (k) => theoryCard(3, 'HE LEFT TO START OVER', k * 2) }]],
    [106, ['home', { who: 'randy' }]],
    [107, ['card', { name: 'untouched', ov: (k) => { O.pill('MONEY: UNTOUCHED', k * 3, 960, 340, { size: 60 }); O.pill('FAMILY: "HE WOULDN\'T"', k * 3 - 0.8, 960, 480, { size: 60 }); } }]],
    [108, ['monitors', { mode: 'wide' }], ['card', { name: 'tijuana', bg: 'vr', ov: (k) => O.pill('~2019 · A LOOKALIKE IN TIJUANA', k * 2, 960, 420, { size: 60 }) }]],
    [109, ['monitors', { mode: 'cu', ov: st('NOT HIM', 1300, 320) }]],
    [110, ['search', { ov: (k) => theoryCard(4, 'FOUL PLAY', k * 2) }]],
    [111, ['monitors', { mode: 'wide', ov: lo('JOHN HURST', 'RETIRED COLUMBUS POLICE SERGEANT') }], ['constr', {}]],
    [112, ['card', { name: 'hurst quote', ov: (k) => O.quoteCard(['"We just don\'t know where."'], k * 2, { who: 'JOHN HURST, TO WSYX ABC6 (2026)', y: 400, w: 1100, note: 'QUOTED' }) }]],
    [113, ['monitors', { mode: 'ots' }]],
    [114, ['card', { name: 'homicide', bg: 'vr', ov: (k) => O.stamp(['UNSOLVED HOMICIDE?'], k * 2, { x: 960, y: 420, size: 96 }) }]],
    [115, ['monitors', { mode: 'wide', ov: pl("ONE INVESTIGATOR'S VIEW · NOT PROOF", 960, 120) }], ['drone', { to: 'street' }]],
    [116, ['drone', { to: 'complex' }]],
    [117, ['camcu', {}]],
    [118, ['esc', { cctv: 1, who: 'b', u0: 0.2, u1: 0.6, time: 75 }], ['balc', { cctv: 1, mode: 'bye', time: 115.5 }]],
    [119, ['card', { name: 'timeline end', ov: (k) => timeline(k, 4) }], ['balc', { mode: 'empty', cctv: 1, time: 130 }]],
    [120, ['constr', {}], ['constr', { cones: 1 }]],
    [121, ['drone', { to: 'city' }]],
    [122, ['card', { name: 'age progression', ov: (k) => POSTER(k * 1.5, { head: 'AGE-PROGRESSED', headBg: '#1E3A6E', title: ['BRIAN AT 42'], sub: 'OHIO BCI · 2021', foot: 'ILLUSTRATIVE SILHOUETTE' }) }]],
    [123, ['card', { name: '$100,000', ov: (k) => O.bigNum('$100,000', k * 1.5, { y: 420, label: 'REWARD' }) }]],
    [124, ['monitors', { mode: 'wide', ov: st('CASE OPEN', 1400, 300, -0.08, '#2E7A4A', 100) }]],
    [125, ['esc', { cctv: 1, who: 'none', time: 200, ov: (k) => O.bigNum('20 YEARS', k * 1.5, { y: 420, size: 180 }) }]],
    [126, ['home', { who: 'randy' }], ['river', {}]],
    [127, ['search', { ov: pl('TIPS: COLUMBUS POLICE', 960, 120) }]],
    [128, ['esc', { cctv: 1, who: 'b', u0: 0.4, u1: 0.62, time: 75 }], ['balc', { mode: 'bye' }], ['drone', { to: 'city' }]],
    [129, ['card', { name: 'flight 19 end', ov: (k) => O.pill('NEXT: WHAT HAPPENED TO FLIGHT 19?', k * 2, 960, 420, { size: 56 }) }]],
    [130, ['drone', { to: 'door', ov: (k, lt) => O.subscribe(lt / 1.4, { x: 960, y: 300 }) }]],
  ];

  const cutAt = (i) => (i === 0 ? 0 : L(i) - 0.08);
  TABLE.forEach(([i, ...parts0], j) => {
    const parts = parts0.slice();
    const s0 = cutAt(i), s1 = j < TABLE.length - 1 ? cutAt(TABLE[j + 1][0]) : T.dur, dur = s1 - s0;
    const need = Math.min(4, Math.ceil(dur / 4.0)); while (parts.length < need) { const last = parts[parts.length - 1]; parts.push([last[0], { ...last[1], ov: last[0] === 'card' ? last[1].ov : undefined, _v: parts.length }]); }
    const n = parts.length, ws = lineWords(i); let prev = s0;
    parts.forEach(([name, o], p) => {
      let at = s0;
      if (p > 0) { const target = s0 + dur * p / n; const w = ws.reduce((b, w) => (Math.abs(w.s - target) < Math.abs(b - target) ? w.s : b), target); at = Math.max(prev + 1.2, Math.min(w - 0.05, s1 - 1.2)); }
      prev = at;
      const sh = tpl[name](o, (o._v ?? p) + j); S.push({ id: `S${String(S.length).padStart(3, '0')}`, at, note: `L${i}: ${sh.note}`, draw: sh.draw });
      cue(at, p === 0 && CH_LINES.has(i) ? 'riser' : (name === 'drone' ? 'whoosh' : 'slide'), { gain: name === 'drone' ? 0.6 : 0.22 });
      if (o.ov && /stamp|st\(/.test(String(o.ov))) cue(at + 0.45, 'stamp', { gain: 0.5 });
    });
  });
  cue(0.05, 'boom', { gain: 0.8 });
  return { shots: S, cues: CUES };
}
