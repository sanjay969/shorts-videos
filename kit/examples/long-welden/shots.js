// THE BENNINGTON TRIANGLE: WHAT HAPPENED TO PAULA WELDEN? — long-form (16:9, ~9 min). Golden-hour → blue-dusk Vermont
// forest grade (warm amber, 1946 feel). Investigation structure: each chapter = one clue (manila tag cards, ov2.js).
// Respectful: a missing person; generic toons, no likeness; theories labelled; nobody accused (Gaudette: "never charged").
// Camera never stops: every move = eased + constant drift (review-lessons 18). Every line gets 1-4 shots (<= ~4 s each).
import * as THREE from 'three';
import { ctx, clamp, lerp, eo, eio, eob, rnd } from './core/lib.js';
import { L, T, lineWords } from './core/timing.js';
import * as WD from './core/world.js';
import { Toon, INK } from './core/toon.js';
import { V3, talk, blink, makeShoot, diner } from './jh.js';
import { livingRoom } from './met.js';
import { forestSet, roadSet, campusSet } from './vt.js';
import * as O from './ov.js';
import * as Q from './ov2.js';

const LOOKS = {
  paula: { body: '#C8282E', pattern: 'plain', hat: 'hood', hatCol: '#C8282E', band: '#EFE6D2', neck: 'none' },
  room: { body: '#5A7A9A', pattern: 'plain', hat: 'bun', hatCol: '#3A2A22', neck: 'collar', neckCol: '#F4EFE4' },
  knapp: { body: '#6A5A44', pattern: 'jacket', patCol: '#C8B898', hat: 'cap', hatCol: '#3A3A3A', neck: 'none', extra: ['mustache'] },
  daughter: { body: '#7A5AA0', pattern: 'plain', hat: 'bun', hatCol: '#8A5A3A', neck: 'collar', neckCol: '#F4EFE4' },
  whitman: { body: '#4A6A4A', pattern: 'check', patCol: '#2E4A2E', hat: 'beanie', hatCol: '#8A2E2E', neck: 'none', extra: ['mustache'] },
  h1: { body: '#3C6FB6', pattern: 'plain', hat: 'cap', hatCol: '#2A3A5A', neck: 'scarf', neckCol: '#F2C230' },
  h2: { body: '#B88A3A', pattern: 'plain', hat: 'beanie', hatCol: '#2A3A2E', neck: 'none' },
  h3: { body: '#7A3A5A', pattern: 'plain', hat: 'bun', hatCol: '#2A2226', neck: 'scarf', neckCol: '#E8E0D0' },
  sheriff: { body: '#5A5248', pattern: 'vest', patCol: '#3A342E', hat: 'ranger', hatCol: '#6A5A44', neck: 'tie', neckCol: '#2E4E8A', extra: ['mustache'] },
  s1: { body: '#2E5A8A', pattern: 'plain', hat: 'cap', hatCol: '#1E2A44', neck: 'none' },
  s2: { body: '#8A3A2E', pattern: 'check', patCol: '#5A1E1A', hat: 'beanie', hatCol: '#2A2A30', neck: 'none' },
  s3: { body: '#4E6A4A', pattern: 'plain', hat: 'cap', hatCol: '#3A4A2E', neck: 'none' },
  s4: { body: '#C9A050', pattern: 'plain', hat: 'bun', hatCol: '#5A3A22', neck: 'scarf', neckCol: '#B8283A' },
  s5: { body: '#5A5A6A', pattern: 'stripes', patCol: '#3A3A4A', hat: 'beanie', hatCol: '#C9603F', neck: 'none' },
  schindler: { body: '#2A2A32', pattern: 'vest', patCol: '#1A1A20', hat: 'bowler', hatCol: '#1E1E24', neck: 'tie', neckCol: '#8A2E2E', extra: ['glasses'] },
  gaudette: { body: '#8A2E2E', pattern: 'check', patCol: '#3A1414', hat: 'beanie', hatCol: '#2A2A30', neck: 'none' },
  gf: { body: '#C98A4A', pattern: 'plain', hat: 'bun', hatCol: '#3A2A22', neck: 'none' },
  dad: { body: '#4A4560', pattern: 'vest', patCol: '#34304A', hat: 'hair', hatCol: '#9A9AA0', neck: 'tie', neckCol: '#8A2E2E', extra: ['glasses', 'mustache'] },
  waitress: { body: '#6A9AB8', pattern: 'apron', patCol: '#F4EFE4', hat: 'bun', hatCol: '#C98A4A', neck: 'none' },
  angry: { body: '#3A3A44', pattern: 'plain', hat: 'cap', hatCol: '#2A2A30', neck: 'none' },
  rivers: { body: '#6E5A44', pattern: 'check', patCol: '#8A2E2E', hat: 'cap', hatCol: '#5A3A22', neck: 'none', extra: ['mustache'] },
};
const mk = (k, o) => new Toon({ ...LOOKS[k], extra: [...(LOOKS[k].extra || [])] }, o);
const WARM = { warm: 0.05, sat: 1.02, vignette: 0.3 };
const LKo = { bloom: 0.12, bloomThreshold: 1.08, aperture: 0.00012, maxblur: 0.003, ...WARM };
const LKi = { bloom: 0.1, bloomThreshold: 1.08, aperture: 0.0002, maxblur: 0.003, ...WARM };
const GL = () => document.getElementById('gl');
// eased + linear blend: never stalls at the ends (lesson 18)
const K = (lt, d) => { const u = clamp(lt / d); return 0.72 * eio(u) + 0.28 * u; };
const CH_LINES = new Set([14, 25, 38, 53, 69, 85, 98]);
const LANTERN = (g, x, y) => { g.save(); g.translate(x, y + 30); g.strokeStyle = INK; g.lineWidth = 5; g.fillStyle = '#3A3A40'; g.fillRect(-16, -44, 32, 8); g.fillStyle = '#FFE08A'; g.beginPath(); g.roundRect(-16, -36, 32, 44, 6); g.fill(); g.stroke(); g.beginPath(); g.arc(0, -52, 12, Math.PI, 0); g.stroke(); g.restore(); };
const SHOVEL = (g, x, y) => { g.save(); g.translate(x, y); g.rotate(0.4); g.strokeStyle = INK; g.lineWidth = 5; g.fillStyle = '#8A6A43'; g.fillRect(-5, -110, 10, 150); g.strokeRect(-5, -110, 10, 150); g.fillStyle = '#8A8E98'; g.beginPath(); g.moveTo(-26, 40); g.lineTo(26, 40); g.lineTo(18, 90); g.lineTo(-18, 90); g.closePath(); g.fill(); g.stroke(); g.restore(); };
const PHONE = (g, x, y) => { g.save(); g.translate(x, y - 20); g.strokeStyle = INK; g.lineWidth = 5; g.fillStyle = '#1E1E24'; g.beginPath(); g.roundRect(-14, -40, 28, 80, 10); g.fill(); g.stroke(); g.restore(); };
const PAD = (g, x, y) => { g.save(); g.translate(x, y - 20); g.strokeStyle = INK; g.lineWidth = 5; g.fillStyle = '#F4EFE4'; g.fillRect(-28, -36, 56, 72); g.strokeRect(-28, -36, 56, 72); g.restore(); };

// the uncashed check (2D prop card, illustrative)
function checkCard(k, { x = 960, y = 430, stampK = 0 } = {}) {
  if (k <= 0) return; const q = eob(clamp(k)); ctx.save(); ctx.translate(x, y); ctx.rotate(-0.04); ctx.scale(q, q);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(-470, -190, 960, 400); ctx.fillStyle = '#E4EEE2'; ctx.fillRect(-480, -200, 960, 400); ctx.strokeStyle = '#6A8A70'; ctx.lineWidth = 6; ctx.strokeRect(-462, -182, 924, 364);
  ctx.strokeStyle = 'rgba(90,130,100,0.18)'; ctx.lineWidth = 2; for (let i = -460; i < 400; i += 14) { ctx.beginPath(); ctx.moveTo(i, -180); ctx.lineTo(i + 60, 180); ctx.stroke(); }
  ctx.fillStyle = '#2A3A30'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.font = '700 30px "Courier New", monospace'; ctx.fillText('PAY TO THE', -420, -40); ctx.fillText('ORDER OF', -420, -6); ctx.fillText('NOVEMBER 1946', 140, -130);
  ctx.font = 'italic 700 54px Caladea, Georgia, serif'; ctx.fillStyle = '#1E2A6A'; ctx.fillText('Paula J. Welden', -230, -22);
  ctx.fillStyle = '#2A3A30'; ctx.fillRect(-420, 40, 820, 3); ctx.font = '700 26px "Courier New", monospace'; ctx.fillText('FROM HER PARENTS', -420, 90); ctx.fillText('ILLUSTRATION', 230, 150);
  if (stampK > 0) O.stamp(['NEVER CASHED'], stampK, { x: 160, y: 10, size: 74, rot: -0.12 });
  ctx.restore();
}
function clipping(k, head, sub2, { x = 960, y = 440, rot = 0.03, w = 900 } = {}) {
  if (k <= 0) return; const q = eob(clamp(k)); ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(q, q);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(-w / 2 + 10, -230, w, 470); ctx.fillStyle = '#EDE6D2'; ctx.fillRect(-w / 2, -240, w, 470);
  ctx.fillStyle = '#2A2420'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; let fs = 78; ctx.font = `700 ${fs}px Caladea, Georgia, serif`; while (ctx.measureText(head).width > w - 80) { fs -= 4; ctx.font = `700 ${fs}px Caladea, Georgia, serif`; } ctx.fillText(head, 0, -150);
  ctx.fillRect(-w / 2 + 40, -96, w - 80, 4); ctx.font = '700 32px Caladea, Georgia, serif'; ctx.fillText(sub2, 0, -56);
  ctx.fillStyle = 'rgba(42,36,32,0.55)'; for (let c = 0; c < 3; c++) for (let r = 0; r < 7; r++) ctx.fillRect(-w / 2 + 50 + c * ((w - 100) / 3), -10 + r * 30, (w - 100) / 3 - 30, 10);
  ctx.font = '700 20px "Courier New", monospace'; ctx.fillStyle = '#6A4A2A'; ctx.fillText('TYPESET ILLUSTRATION · FACTS FROM PUBLISHED ACCOUNTS', 0, 214); ctx.restore();
}
const posterArt = (w, h) => { ctx.fillStyle = '#C8C2B4'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.fillStyle = '#B8282E'; ctx.beginPath(); ctx.arc(0, -h * 0.08, h * 0.26, 0, 7); ctx.fill(); ctx.fillStyle = '#E8DCC4'; ctx.beginPath(); ctx.arc(0, -h * 0.06, h * 0.17, 0, 7); ctx.fill();
  ctx.fillStyle = '#B8282E'; ctx.beginPath(); ctx.roundRect(-h * 0.34, h * 0.16, h * 0.68, h * 0.36, [h * 0.2, h * 0.2, 0, 0]); ctx.fill(); ctx.fillStyle = '#4A4A56'; ctx.font = `900 ${Math.round(h * 0.22)}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', 0, -h * 0.05); };

export function buildShots(E) {
  const S = [], CUES = [], cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const { shoot } = makeShoot(E);
  const cam0 = new THREE.PerspectiveCamera(40, 16 / 9, 0.05, 900);

  // ═══ SETS ═══
  const F = forestSet(E); const fs = F.scene;
  const FP = {}; ['paula', 'whitman', 'h1', 'h2', 'h3', 's1', 's2', 's3', 's4', 's5', 'gaudette', 'gf', 'rivers'].forEach((k) => { FP[k] = mk(k); fs.add(FP[k].group); });
  const fonly = (...ps) => Object.values(FP).forEach((p) => (p.group.visible = ps.includes(p)));
  const R = roadSet(E); const RP = {}; ['paula', 'knapp', 'daughter', 's1', 's2', 's3', 's4'].forEach((k) => { RP[k] = mk(k); R.scene.add(RP[k].group); });
  const ronly = (...ps) => Object.values(RP).forEach((p) => (p.group.visible = ps.includes(p)));
  const CP = campusSet(E); const cP = mk('paula'); CP.scene.add(cP.group);
  const DORM = WD.interior(E, { w: 6, depth: 5, h: 3.2, wall: '#D8CCB0', motif: '#C8B890', floor: '#8A5A3A', ceiling: '#EDE4D0', signText: null, picture: true, counterOn: false, litter: false, bulbs: false });
  if (DORM.window) DORM.window.material.color.set('#E8B070');
  { const bed = new THREE.Group(); const fr = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.5, 2.0), WD.mat({ color: '#6A4A30' })); fr.position.y = 0.25; bed.add(fr); const mt = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.18, 1.9), WD.mat({ color: '#6A8AA8' })); mt.position.y = 0.58; bed.add(mt); bed.position.set(-2.3, 0, -3.6); bed.traverse((m) => { m.castShadow = m.receiveShadow = true; }); DORM.scene.add(bed);
    const desk = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.08, 0.7), WD.mat({ map: WD.T.planks('#7A5A3A') })); desk.position.set(1.6, 0.78, -4.4); desk.castShadow = true; DORM.scene.add(desk); [[-0.6, -0.3], [0.6, -0.3], [-0.6, 0.3], [0.6, 0.3]].forEach(([x, z]) => { const l = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.78, 0.06), WD.mat({ color: '#5A3A22' })); l.position.set(1.6 + x, 0.39, -4.4 + z); DORM.scene.add(l); });
    const lampL = new THREE.PointLight('#FFD08A', 4, 6, 1.6); lampL.position.set(1.9, 1.4, -4.3); DORM.scene.add(lampL); const books = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.2, 0.3), WD.mat({ color: '#8A2E2E' })); books.position.set(1.2, 0.92, -4.5); DORM.scene.add(books);
    const env = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.01, 0.18), WD.mat({ color: '#E4EEE2' })); env.position.set(1.85, 0.83, -4.3); env.rotation.y = 0.3; DORM.scene.add(env); }
  const dP = mk('paula'), dR = mk('room'); DORM.scene.add(dP.group, dR.group);
  const OFF = WD.interior(E, { w: 8, depth: 6, h: 3.6, wall: '#8A7A62', motif: '#7A6A52', floor: '#5A4030', ceiling: '#3A3026', signText: 'COUNTY SHERIFF', picture: false, counterOn: false, litter: false, bulbs: true });
  if (OFF.window) OFF.window.material.color.set('#2A3050');
  { const desk = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.1, 1.1), WD.mat({ map: WD.T.planks('#5A3A22') })); desk.position.set(0, 0.8, -4.8); desk.castShadow = true; OFF.scene.add(desk);
    const mapT = WD.canvasTex('offmap', 512, 384, (g) => { g.fillStyle = '#E9DFC6'; g.fillRect(0, 0, 512, 384); g.strokeStyle = '#4A3A26'; g.lineWidth = 4; g.beginPath(); g.moveTo(140, 20); g.lineTo(380, 20); g.lineTo(400, 360); g.lineTo(160, 364); g.closePath(); g.stroke(); g.strokeStyle = '#B8283A'; g.setLineDash([10, 8]); g.beginPath(); g.moveTo(250, 360); g.lineTo(270, 200); g.lineTo(300, 30); g.stroke(); g.setLineDash([]); g.fillStyle = '#B8283A'; [[262, 300], [270, 250], [240, 320]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); }); g.fillStyle = '#2A2420'; g.font = '900 28px Inter'; g.fillText('GLASTENBURY', 280, 250); });
    const mp = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.5), WD.mat({ map: mapT })); mp.position.set(-2.85, 2.0, -5.88); OFF.scene.add(mp);
    const pT = WD.canvasTex('offposter', 256, 340, (g) => { g.fillStyle = '#F2EBDA'; g.fillRect(0, 0, 256, 340); g.fillStyle = '#B8283A'; g.fillRect(0, 0, 256, 60); g.fillStyle = '#FFF'; g.font = '900 40px Inter'; g.textAlign = 'center'; g.fillText('MISSING', 128, 44); g.fillStyle = '#B8282E'; g.beginPath(); g.arc(128, 140, 50, 0, 7); g.fill(); g.fillRect(70, 190, 116, 70); g.fillStyle = '#2A2420'; g.font = '900 26px Inter'; g.fillText('REWARD', 128, 300); });
    const pp = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.2), WD.mat({ map: pT })); pp.position.set(2.8, 2.0, -5.88); OFF.scene.add(pp); }
  const oS = mk('sheriff'), oD = mk('dad'), oX = mk('schindler'); OFF.scene.add(oS.group, oD.group, oX.group);
  const DN = diner(E); const nW = mk('waitress'), nA = mk('angry'), nG = mk('paula'); DN.scene.add(nW.group, nA.group, nG.group);
  const LR = livingRoom(E); const lD = mk('dad'); LR.scene.add(lD.group);

  // ═══ SHOT TEMPLATES ═══ (o.tod: 0 golden 4 PM → 1 blue dusk → 2 night; o.snow falling; o.gs ground snow)
  const tpl = {};
  const look = (exp, extra) => ({ ...LKo, exposure: exp, ...extra });
  const fUp = (c, t, o, d0 = {}) => { cam0.position.copy(c); return F.update(t, cam0, { tod: o.tod ?? d0.tod ?? 0, snow: o.snow ?? d0.snow ?? 0, ground: o.gs ?? d0.gs ?? 0 }); };
  const rUp = (c, t, o, tod) => { cam0.position.copy(c); return R.update(t, cam0, { tod: o.tod ?? tod, ground: o.gs ?? 0 }); };
  tpl.drone = (o = {}, v = 0) => ({ note: `DRONE ${o.mode || 'dive'} over the forest (tod ${o.tod ?? 0})`, draw(lt, d, t, blit) {
    const k = K(lt, d), sd = v % 2 ? -1 : 1; fonly(); const tgt = F.trail(o.u ?? 0.3);
    let c, at;
    if (o.mode === 'orbit') { const a = lerp(-0.7, 0.2, k) * sd + 0.4; c = V3(tgt.x + Math.sin(a) * 70, lerp(52, 44, k), tgt.z + Math.cos(a) * 70); at = V3(tgt.x, 4, tgt.z); }
    else if (o.mode === 'rise') { c = V3(tgt.x + sd * 6, lerp(3, 46, k), tgt.z + lerp(10, 40, k)); at = V3(tgt.x, lerp(2, 30, k), tgt.z - lerp(10, 120, k)); }
    else if (o.mode === 'ridge') { c = V3(lerp(-60, -20, k) * sd, lerp(34, 26, k), lerp(30, -50, k)); at = V3(-30 * sd, 22, -420); }
    else { c = V3(tgt.x + sd * lerp(-50, -12, k), lerp(95, 14, k), tgt.z + lerp(90, 22, k)); at = V3(tgt.x, lerp(0, 2, k), tgt.z - lerp(30, 4, k)); }
    const exp = fUp(c, t, o);
    shoot(fs, [], c, null, at, null, 0, look(exp, { fov: 46, aperture: 0 }), undefined, sd * lerp(0.05, 0, k));
    blit(); O.zoomBlur(GL(), (1 - clamp(lt / 0.5)) * 0.6); Q.grade(); o.ov && o.ov(k, lt, d, t); } });
  tpl.trail = (o = {}, v = 0) => ({ note: `TRAIL Paula climbing (${o.cam || ['side', 'behind', 'front', 'low'][v % 4]}) tod ${o.tod ?? 0}`, draw(lt, d, t, blit) {
    const k = K(lt, d), mode = o.cam || ['side', 'behind', 'front', 'low'][v % 4]; fonly(FP.paula);
    const u = (o.u ?? 0.08) + lt * 0.0075 * (o.stop ? 0.1 : 1), p = F.trail(u), p2 = F.trail(u + 0.01), dir = p2.clone().sub(p).normalize(), nrm = V3(-dir.z, 0, dir.x);
    FP.paula.at(p.x, 0.02, p.z); FP.paula.set({ mood: o.mood || 'neutral', legs: o.stop ? 'stand' : 'walk', phase: t * 6.5, armR: o.stop ? [70, -60] : [18 + Math.sin(t * 6.5) * 10, 10], armL: [18 - Math.sin(t * 6.5) * 10, 10], look: o.look || [0.3, -0.2], blink: blink(t), lean: o.stop ? 0 : 4 });
    let c, at = p.clone().add(V3(0, 1.2, 0));
    if (mode === 'side') c = p.clone().add(nrm.clone().multiplyScalar(lerp(5.5, 4.6, k))).add(dir.clone().multiplyScalar(lerp(-1.5, 1.2, k))).add(V3(0, 1.6, 0));
    else if (mode === 'behind') c = p.clone().add(dir.clone().multiplyScalar(-lerp(6.5, 5, k))).add(nrm.clone().multiplyScalar(1.2)).add(V3(0, lerp(2.2, 1.8, k), 0));
    else if (mode === 'front') c = p.clone().add(dir.clone().multiplyScalar(lerp(5.5, 4.2, k))).add(nrm.clone().multiplyScalar(-1.0)).add(V3(0, 1.5, 0));
    else { c = p.clone().add(dir.clone().multiplyScalar(4.5)).add(nrm.clone().multiplyScalar(lerp(2.2, -1.2, k))).add(V3(0, 0.45, 0)); at = p.clone().add(V3(0, 1.6, 0)); }
    const exp = fUp(c, t, o);
    shoot(fs, [FP.paula], c, null, at, null, 0, look(exp, { fov: 40 }), undefined, mode === 'low' ? 0.03 : 0);
    blit(); Q.grade(); o.ov && o.ov(k, lt, d, t); } });
  tpl.empty = (o = {}, v = 0) => ({ note: `TRAIL empty, ${o.snow ? 'snow falling' : 'dusk'} (tod ${o.tod ?? 1.6})`, draw(lt, d, t, blit) {
    const k = K(lt, d), sd = v % 2 ? -1 : 1; fonly(); const u = (o.u ?? 0.3) + (v % 3) * 0.06, p = F.trail(u), p2 = F.trail(u + 0.05);
    const c = p.clone().lerp(p2, lerp(-0.25, 0.08, k)).add(V3(sd * 1.4, lerp(1.7, 1.5, k), 0)); const at = p2.clone().add(V3(0, 1.4, 0));
    const exp = fUp(c, t, o, { tod: 1.6 });
    shoot(fs, [], c, null, at, null, 0, look(exp, { fov: 42 }), undefined, sd * 0.02);
    blit(); Q.grade(); if ((o.tod ?? 1.6) > 1.2) O.tint(0.12, '#0A1430'); o.ov && o.ov(k, lt, d, t); } });
  tpl.blaze = (o = {}, v = 0) => ({ note: v % 2 ? 'ECU LONG TRAIL sign' : 'ECU white trail blaze on a trunk', draw(lt, d, t, blit) {
    const k = K(lt, d), sd = v % 2 ? -1 : 1; fonly();
    let c, at; if (v % 2) { const s = F.sign.position; at = V3(s.x, 1.9, s.z); c = at.clone().add(V3(sd * lerp(2.6, 1.6, k), lerp(-0.2, 0.2, k), lerp(3.2, 2.4, k))); }
    else { const tr = F.blazed[(v + 2) % F.blazed.length], wp = new THREE.Vector3(); tr.updateMatrixWorld(); tr.children[tr.children.length - 1].getWorldPosition(wp); at = wp; const n = V3(0, 0, 1).applyQuaternion(tr.quaternion).normalize(); c = wp.clone().add(n.multiplyScalar(lerp(1.8, 1.1, k))).add(V3(sd * lerp(0.6, 0.2, k), 0.1, 0)); }
    const exp = fUp(c, t, o);
    shoot(fs, [], c, null, at, null, 0, look(exp, { fov: 36, aperture: 0.0002, maxblur: 0.006 }));
    blit(); Q.grade(); o.ov && o.ov(k, lt, d, t); } });
  tpl.cabin = (o = {}, v = 0) => ({ note: `CABIN: Whitman ${o.two === false ? 'at his cabin' : 'talks to Paula'}`, draw(lt, d, t, blit) {
    const k = K(lt, d), sd = v % 2 ? -1 : 1; const two = o.two !== false; fonly(FP.whitman, ...(two ? [FP.paula] : []));
    const base = V3(4.2, 0, 8.6); FP.whitman.at(base.x + 0.9, 0, base.z); FP.whitman.set({ mood: o.warn ? 'worried' : 'neutral', armR: o.warn ? [100, -40] : [40, -20], armL: [20, 10], talk: talk(t) * (o.warn ? 0.8 : 0.4), look: [-0.5, 0], blink: blink(t, 1) });
    FP.paula.at(base.x - 0.9, 0, base.z + 0.4); FP.paula.set({ mood: 'happy', armR: [60, -90], armL: [20, 10], talk: talk(t + 2) * (o.warn ? 0 : 0.5), look: [0.5, 0], blink: blink(t) });
    const c = base.clone().add(V3(sd * lerp(3.0, 1.6, k), lerp(1.8, 1.5, k), lerp(6.8, 5.4, k))); const at = base.clone().add(V3(0, 1.2, -0.4));
    const exp = fUp(c, t, o, { tod: 0.15 });
    shoot(fs, two ? [FP.whitman, FP.paula] : [FP.whitman], c, null, at, null, 0, look(exp, { fov: 40 }));
    blit(); Q.grade(); o.ov && o.ov(k, lt, d, t); } });
  tpl.hikers = (o = {}, v = 0) => ({ note: 'HIKERS coming down pass Paula going up; one points north', draw(lt, d, t, blit) {
    const k = K(lt, d), sd = v % 2 ? -1 : 1; fonly(FP.paula, FP.h1, FP.h2, FP.h3);
    const u0 = 0.2, pp = F.trail(u0 + (o.stop ? 0 : lt * 0.004)), hp = (j) => F.trail(u0 + 0.03 + j * 0.016 - (o.stop ? 0 : lt * 0.004));
    FP.paula.at(pp.x - 0.7, 0.02, pp.z); FP.paula.set({ mood: 'neutral', legs: o.stop ? 'stand' : 'walk', phase: t * 6, armR: [70, -100], armL: [20, 10], talk: o.ask ? talk(t) * 0.6 : 0, look: [0.4, -0.2], blink: blink(t) });
    [FP.h1, FP.h2, FP.h3].forEach((h, j) => { const q = hp(j); h.at(q.x + 0.6, 0.02, q.z); h.set({ mood: j === 0 ? 'happy' : 'neutral', legs: o.stop ? 'stand' : 'walk', phase: t * 6 + j, armR: j === 0 && o.point ? [150, 10] : [20, 10], armL: [20, 10], talk: j === 0 ? talk(t + 1) * 0.5 : 0, look: [-0.4, 0], blink: blink(t, j + 1) }); });
    const mid = pp.clone().lerp(hp(1), 0.5); const c = mid.clone().add(V3(sd * lerp(8.5, 7.0, k), lerp(2.2, 1.7, k), lerp(2, 3, k))); const at = mid.clone().add(V3(0, 1.1, 0));
    const exp = fUp(c, t, o, { tod: 0.35 });
    shoot(fs, [FP.paula, FP.h1, FP.h2, FP.h3], c, null, at, null, 0, look(exp, { fov: 42 }));
    blit(); Q.grade(); o.ov && o.ov(k, lt, d, t); } });
  tpl.search = (o = {}, v = 0) => ({ note: `SEARCH line in the woods${o.confetti ? ' + confetti markers' : ''}`, draw(lt, d, t, blit) {
    const k = K(lt, d), sd = v % 2 ? -1 : 1; const crew = [FP.s1, FP.s2, FP.s3, FP.s4, FP.s5]; fonly(...crew);
    const u = 0.42 + (v % 3) * 0.05, p = F.trail(u + lt * 0.003);
    crew.forEach((h, j) => { h.at(p.x - 5 + j * 2.4, 0.02, p.z + Math.sin(j * 2.1) * 1.2); h.set({ mood: j % 2 ? 'worried' : 'sad', legs: 'walk', phase: t * 5 + j, armR: j % 2 ? [70, -20] : [30, 10], holdR: j % 2 ? LANTERN : undefined, v: j % 2 ? 'l' : '', armL: j === 2 ? [110, -20] : [20, 10], look: [Math.sin(t * 0.7 + j) * 0.6, 0.3], blink: blink(t, j) }); });
    const c = p.clone().add(V3(sd * lerp(4, 1, k), lerp(2.6, 2.0, k), lerp(-10, -8.5, k))); const at = p.clone().add(V3(0, 1.1, 0));
    const exp = fUp(c, t, o, { tod: 0.5, gs: 0.55 });
    shoot(fs, crew, c, null, at, null, 0, look(exp, { fov: 44 }), undefined, sd * 0.015);
    blit(); Q.grade(); if (o.confetti) { ctx.save(); for (let i = 0; i < 60; i++) { const x = (rnd(i) * 1920 + t * 30 * (rnd(i * 2) - 0.5) + 1920) % 1920, y = 660 + rnd(i * 3) * 230; ctx.fillStyle = ['#F2E8D2', '#FFC46A', '#E86A6A', '#8AC0F0'][i % 4]; ctx.fillRect(x, y, 7, 4); } ctx.restore(); } o.ov && o.ov(k, lt, d, t); } });
  tpl.shelter = (o = {}, v = 0) => ({ note: 'TRAIL SHELTER: three-walled log lean-to, food cans untouched', draw(lt, d, t, blit) {
    const k = K(lt, d), sd = v % 2 ? -1 : 1; fonly(...(o.who ? [FP.s1] : [])); const sh = F.shelter.position;
    const fwd = V3(0, 0, 1).applyQuaternion(F.shelter.quaternion).normalize(), side = V3(-fwd.z, 0, fwd.x);
    FP.s1.at(sh.x + fwd.x * 2.6 + side.x * 1.6, 0.02, sh.z + fwd.z * 2.6 + side.z * 1.6); FP.s1.set({ mood: 'worried', armR: [80, -20], holdR: LANTERN, v: 'l', look: [0.6, 0], blink: blink(t) });
    const c = sh.clone().add(fwd.clone().multiplyScalar(lerp(6.5, 4.8, k))).add(side.clone().multiplyScalar(sd * lerp(-2.4, -1.2, k))).add(V3(0, lerp(2.0, 1.4, k), 0)); const at = sh.clone().add(V3(0, 0.8, 0));
    const exp = fUp(c, t, o, { tod: 0.5, gs: 0.5 });
    shoot(fs, o.who ? [FP.s1] : [], c, null, at, null, 0, look(exp, { fov: 40 }));
    blit(); Q.grade(); o.ov && o.ov(k, lt, d, t); } });
  tpl.argue = (o = {}, v = 0) => ({ note: 'HARBOUR ROAD: a lumberjack argues with his girlfriend; Paula walks past', draw(lt, d, t, blit) {
    const k = K(lt, d), sd = v % 2 ? -1 : 1; fonly(FP.gaudette, FP.gf, ...(o.paula ? [FP.paula] : []));
    const b = F.trail(0.1);
    FP.gaudette.at(b.x + 3.4, 0.02, b.z); FP.gaudette.set({ mood: 'angry', armR: [110 + Math.sin(t * 4) * 15, -40], armL: [30, 10], talk: talk(t), look: [0.5, 0], blink: blink(t) });
    FP.gf.at(b.x + 4.8, 0.02, b.z - 0.3); FP.gf.set({ mood: 'angry', armL: [60, -110], armR: [20, 10], talk: talk(t + 1.5) * 0.6, look: [-0.5, 0], blink: blink(t, 2) });
    const pp = F.trail(0.085 + lt * 0.006); FP.paula.at(pp.x, 0.02, pp.z); FP.paula.set({ mood: 'neutral', legs: 'walk', phase: t * 6.5, armR: [20, 10], armL: [20, 10], look: [0.6, 0], blink: blink(t, 1) });
    const c = b.clone().add(V3(lerp(-3, -1.5, k) * sd + 2.4, lerp(1.9, 1.6, k), lerp(9.5, 8, k))); const at = b.clone().add(V3(2.4, 1.2, 0));
    const exp = fUp(c, t, o, { tod: 0.3 });
    shoot(fs, [FP.gaudette, FP.gf, ...(o.paula ? [FP.paula] : [])], c, null, at, null, 0, look(exp, { fov: 40 }));
    blit(); Q.grade(); O.tint(0.08, '#3A1A10'); o.ov && o.ov(k, lt, d, t); } });
  tpl.rivers = (o = {}, v = 0) => ({ note: 'SNOWY WOODS: an old hunting guide walks into falling snow (1945)', draw(lt, d, t, blit) {
    const k = K(lt, d), sd = v % 2 ? -1 : 1; fonly(FP.rivers); const p = F.trail(0.7 + lt * 0.006);
    FP.rivers.at(p.x, 0.02, p.z); FP.rivers.set({ mood: 'neutral', legs: 'walk', phase: t * 5, armR: [20, 10], armL: [20, 10], look: [0.3, 0], blink: blink(t), lean: 5 });
    const c = p.clone().add(V3(sd * lerp(5, 3.5, k), 1.7, lerp(6, 4.5, k))); const at = p.clone().add(V3(0, 1.2, -1));
    const exp = fUp(c, t, o, { tod: 0.9, snow: 1, gs: 0.8 });
    shoot(fs, [FP.rivers], c, null, at, null, 0, look(exp, { fov: 40, sat: 0.7 }));
    blit(); Q.grade(); O.tint(0.12, '#C8D0E0'); o.ov && o.ov(k, lt, d, t); } });
  tpl.road = (o = {}, v = 0) => ({ note: `ROUTE 9: ${o.mode || 'thumb'}`, draw(lt, d, t, blit) {
    const k = K(lt, d), sd = v % 2 ? -1 : 1, mode = o.mode || 'thumb'; ronly(); const tk = R.truck;
    if (mode === 'thumb') { ronly(RP.paula); RP.paula.at(-30, 0.02, 4.6); RP.paula.set({ mood: 'happy', armR: [120, -70], armL: [20, 10], look: [0.8, 0], blink: blink(t) });
      tk.position.set(lerp(10, -22, clamp(lt / d)), 0, 1.8); tk.rotation.y = -Math.PI / 2;
      const c = V3(-30 + sd * lerp(6, 4, k), lerp(1.6, 1.4, k), lerp(11, 9, k)); shoot(R.scene, [RP.paula], c, null, V3(-30 + sd * 1.5, 1.2, 3), null, 0, look(rUp(c, t, o, 0), { fov: 40 })); }
    else if (mode === 'drive') { const x = lerp(-60, 10, clamp(lt / d)) + (v % 3) * 20; tk.position.set(x, 0, -1.8); tk.rotation.y = Math.PI / 2;
      const c = V3(x + lerp(-9, 4, k), lerp(2.4, 1.8, k), lerp(9, 8, k)); shoot(R.scene, [], c, null, V3(x, 1, -1.8), null, 0, look(rUp(c, t, o, 0.05), { fov: 40 })); }
    else if (mode === 'drop') { ronly(RP.paula, RP.knapp); tk.position.set(-1, 0, -1.8); tk.rotation.y = Math.PI / 2;
      const kw = clamp((lt - 0.8) / d); RP.paula.at(lerp(1.6, 5, kw), 0.02, 4.6); RP.paula.set({ mood: 'happy', legs: kw > 0 ? 'walk' : 'stand', phase: t * 6.5, armR: lt < 1.2 ? [130, -20] : [20, 10], armL: [20, 10], look: [-0.6, 0], blink: blink(t) });
      RP.knapp.at(-1.6, 0.02, 4.4); RP.knapp.set({ mood: 'happy', armR: [110, -30], armL: [20, 10], look: [0.6, 0], blink: blink(t, 2) });
      const c = V3(lerp(-5, -2, k) * sd + 1.5, lerp(1.7, 1.5, k), lerp(14, 12, k)); shoot(R.scene, [RP.paula, RP.knapp], c, null, V3(1.0, 1.2, 3.4), null, 0, look(rUp(c, t, o, 0.1), { fov: 40 })); }
    else if (mode === 'look') { ronly(RP.daughter); tk.position.set(-1, 0, -30); RP.daughter.at(-2.5, 0.02, -4.4); RP.daughter.set({ mood: 'worried', armR: [130, -120], armL: [20, 10], look: [Math.sin(lt * 1.4) * 0.9, 0], blink: blink(t) });
      const c = V3(lerp(-8, -5, k), lerp(1.8, 1.6, k), lerp(6, 4, k)); shoot(R.scene, [RP.daughter], c, null, V3(-2.5, 1.3, -4.4), null, 0, look(rUp(c, t, o, 0.15), { fov: 40 })); }
    else { tk.position.set(-1, 0, -30); const c = V3(-2 + sd * lerp(0, 2, k), lerp(1.6, 1.9, k), lerp(-3, -2, k)); shoot(R.scene, [], c, null, V3(sd * 120, 1.0, 0.5), null, 0, look(rUp(c, t, o, 0.15), { fov: 38 })); }
    blit(); Q.grade(); o.ov && o.ov(k, lt, d, t); } });
  tpl.pit = (o = {}, v = 0) => ({ note: 'GRAVEL PIT: searchers shovel the heaps', draw(lt, d, t, blit) {
    const k = K(lt, d), sd = v % 2 ? -1 : 1; const cr = [RP.s1, RP.s2, RP.s3, RP.s4]; ronly(...cr); const pc = R.pit.position;
    cr.forEach((h, j) => { h.at(pc.x - 4.5 + j * 3, 0.06, pc.z + 5 + (j % 2) * 1.4); h.set({ mood: 'tired', armR: [60 + Math.sin(t * 3 + j) * 40, -30], holdR: SHOVEL, v: 'sh', armL: [50, -20], lean: 8 + Math.sin(t * 3 + j) * 4, blink: blink(t, j) }); });
    const c = V3(pc.x + sd * lerp(8, 4, k), lerp(5, 3.4, k), pc.z + lerp(15, 12, k));
    shoot(R.scene, cr, c, null, V3(pc.x, 1.2, pc.z + 3), null, 0, look(rUp(c, t, o, 0.4), { fov: 42 }));
    blit(); Q.grade(); o.ov && o.ov(k, lt, d, t); } });
  tpl.campus = (o = {}, v = 0) => ({ note: `CAMPUS: ${o.mode || 'walk'} (white clapboard houses, lawn)`, draw(lt, d, t, blit) {
    const k = K(lt, d), sd = v % 2 ? -1 : 1, mode = o.mode || 'walk'; cP.group.visible = mode !== 'drone' && mode !== 'empty';
    let c, at; const z = lerp(-26, 4, clamp((lt + (v % 3) * 3) / (d + 6)));
    cP.at(0.2, 0.03, z); cP.set({ mood: 'happy', legs: 'walk', phase: t * 6.5, armR: [20, 10], armL: [20, 10], look: [0.3, 0], blink: blink(t) });
    if (mode === 'drone') { c = V3(sd * lerp(-40, -14, k), lerp(42, 18, k), lerp(50, 22, k)); at = V3(0, 3, -24); }
    else if (mode === 'gate') { cP.at(lerp(-0.4, 0.4, clamp(lt / d)), 0.03, lerp(3, 9.5, clamp(lt / d))); c = V3(sd * lerp(4, 2.5, k), lerp(1.6, 1.5, k), lerp(17, 15, k)); at = V3(0, 1.8, 6); }
    else if (mode === 'empty') { c = V3(sd * lerp(6, 3, k), lerp(3, 2.2, k), lerp(4, 0, k)); at = V3(0, 3.5, -38); }
    else { c = V3(sd * lerp(5.5, 4.5, k), 1.7, z + lerp(4.5, 3.5, k)); at = V3(0.2, 1.3, z - 1); }
    cam0.position.copy(c); const exp = CP.update(t, cam0, { tod: o.tod ?? 0 });
    shoot(CP.scene, cP.group.visible ? [cP] : [], c, null, at, null, 0, look(exp, { fov: mode === 'drone' ? 46 : 40, aperture: mode === 'drone' ? 0 : 0.00012 }));
    blit(); if (mode === 'drone') O.zoomBlur(GL(), (1 - clamp(lt / 0.5)) * 0.5); Q.grade(); o.ov && o.ov(k, lt, d, t); } });
  tpl.dorm = (o = {}, v = 0) => ({ note: `DORM ROOM (Dewey House): ${o.mode || 'talk'}`, draw(lt, d, t, blit) {
    const k = K(lt, d), sd = v % 2 ? -1 : 1, mode = o.mode || 'talk';
    dP.group.visible = mode === 'talk'; dR.group.visible = mode !== 'desk';
    dP.at(-0.7, 0, -3.0); dP.set({ mood: 'happy', armR: [70, -100], armL: [20, 10], talk: talk(t) * 0.6, look: [0.5, 0], blink: blink(t) });
    dR.at(0.9, 0, -3.3); dR.set({ mood: mode === 'night' ? 'tired' : 'happy', armL: mode === 'night' ? [20, 10] : [40, -40], armR: mode === 'night' ? [80, -110] : [20, 10], holdR: mode === 'night' ? PAD : undefined, v: 'pd', talk: mode === 'night' ? 0 : talk(t + 2) * 0.4, look: mode === 'night' ? [0.2, 0.5] : [-0.5, 0], blink: blink(t, 1) });
    if (mode === 'desk') shoot(DORM.scene, [], V3(1.6 + sd * lerp(0.9, 0.4, k), lerp(1.6, 1.3, k), lerp(-2.9, -3.4, k)), null, V3(1.75, 0.84, -4.3), null, 0, { ...LKi, fov: 36, aperture: 0.0002, maxblur: 0.006, exposure: 1.0 });
    else shoot(DORM.scene, [dP, dR].filter((p) => p.group.visible), V3(lerp(1.8, 1.0, k) * sd, lerp(1.7, 1.5, k), lerp(1.0, 0.2, k)), null, V3(0.1, 1.3, -3.2), null, 0, { ...LKi, fov: 44, exposure: mode === 'night' ? 0.75 : 1.0 });
    blit(); if (mode === 'night') O.tint(0.25, '#0A1430'); Q.grade(); o.ov && o.ov(k, lt, d, t); } });
  tpl.office = (o = {}, v = 0) => ({ note: `SHERIFF'S OFFICE: ${o.mode || 'pair'}`, draw(lt, d, t, blit) {
    const k = K(lt, d), sd = v % 2 ? -1 : 1, mode = o.mode || 'pair';
    oS.group.visible = mode === 'pair'; oD.group.visible = mode === 'pair' || mode === 'dad'; oX.group.visible = mode === 'schindler';
    oS.at(-1.3, 0, -3.3); oS.set({ mood: 'worried', armR: [60, -60], armL: [20, 10], talk: talk(t) * 0.4, look: [0.5, 0], blink: blink(t) });
    oD.at(mode === 'dad' ? 0 : 1.3, 0, -3.1); oD.set({ mood: mode === 'dad' ? 'angry' : 'worried', armR: mode === 'dad' ? [120, -30] : [30, 10], armL: [20, 10], talk: talk(t + 1) * 0.7, look: [-0.5, 0], blink: blink(t, 1) });
    oX.at(-0.2, 0, -3.2); oX.set({ mood: 'sly', armR: [90, -120], armL: [20, 10], talk: talk(t) * 0.5, look: [-0.6, -0.2], blink: blink(t, 2) });
    if (mode === 'map') shoot(OFF.scene, [], V3(-2.2 + sd * lerp(0.6, 0.2, k), lerp(2.1, 1.9, k), lerp(-2.6, -3.4, k)), null, V3(-2.85, 1.95, -5.88), null, 0, { ...LKi, fov: 48 });
    else shoot(OFF.scene, [oS, oD, oX].filter((p) => p.group.visible), V3(lerp(2.2, 1.2, k) * sd, lerp(1.8, 1.6, k), lerp(1.6, 0.6, k)), null, V3(0, 1.4, -3.6), null, 0, { ...LKi, fov: 44 });
    blit(); Q.grade(); o.ov && o.ov(k, lt, d, t); } });
  tpl.diner = (o = {}, v = 0) => ({ note: 'FALL RIVER DINER: a waitress, an angry man, a young woman (as the waitress described)', draw(lt, d, t, blit) {
    const k = K(lt, d), sd = v % 2 ? -1 : 1;
    nW.at(1.4, 0, -2.6); nW.set({ mood: 'worried', armR: [80, -110], holdR: PAD, v: 'pd', armL: [20, 10], look: [-0.6, 0], blink: blink(t) });
    nA.at(-2.6, 0, -2.9); nA.set({ mood: 'angry', armR: [100, -40], armL: [20, 10], talk: talk(t) * 0.7, look: [0.4, 0], blink: blink(t, 1) });
    nG.at(-1.2, 0, -2.6); nG.set({ mood: 'tired', armL: [40, -40], armR: [20, 10], talk: talk(t + 2) * 0.3, look: [0.6, 0], blink: blink(t, 2) });
    shoot(DN.scene, [nW, nA, nG], V3(lerp(1.8, 0.6, k) * sd - 0.4, lerp(1.7, 1.5, k), lerp(2.8, 1.8, k)), null, V3(-0.6, 1.3, -3.2), null, 0, { ...LKi, fov: 46, exposure: 0.9 });
    blit(); O.tint(0.12, '#3A2A1A'); Q.grade(); o.ov && o.ov(k, lt, d, t); } });
  tpl.home = (o = {}, v = 0) => ({ note: `LIVING ROOM: her father ${o.phone ? 'on the phone' : 'alone'}`, draw(lt, d, t, blit) {
    const k = K(lt, d), sd = v % 2 ? -1 : 1;
    lD.at(-0.6, 0, -3.0); lD.set({ mood: o.mood || 'sad', armR: o.phone ? [100, -120] : [20, 10], holdR: o.phone ? PHONE : undefined, v: o.phone ? 'ph' : '', armL: [30, -20], look: [0.4, 0.3], blink: blink(t) });
    shoot(LR.scene, [lD], V3(lerp(1.6, 0.6, k) * sd, lerp(1.7, 1.5, k), lerp(1.2, 0.3, k)), null, V3(-0.5, 1.4, -3.2), null, 0, { ...LKi, fov: 42, exposure: 0.85 });
    blit(); O.tint(0.15, '#0A1430'); Q.grade(); o.ov && o.ov(k, lt, d, t); } });
  tpl.card = (o = {}, v = 0) => ({ note: `CARD: ${o.name || ''}`, draw(lt, d, t, blit) {
    const k = K(lt, d), ka = clamp(lt / 0.55), sd = v % 2 ? -1 : 1; fonly();
    if (!o.flat) { const p = F.trail(0.25); const c = V3(p.x + lerp(-30, -14, k) * sd, lerp(30, 24, k), p.z + 40); const exp = fUp(c, t, o, { tod: 0.8 }); shoot(fs, [], c, null, V3(p.x, 3, p.z - 20), null, 0, look(exp, { fov: 46, aperture: 0.002, maxblur: 0.012 })); blit(); O.tint(0.5, '#140C08'); }
    ctx.save(); const s = lerp(1.0, 1.04, k), dx = lerp(-14, 14, k) * sd; ctx.translate(960 + dx, 500); ctx.scale(s, s); ctx.translate(-960, -500); o.ov && o.ov(ka, lt, d, t, k); ctx.restore(); Q.grade(0.6); } });

  // ═══ SHOT TABLE ═══
  const sub = (k, a) => clamp((k - a) / 0.3);
  const st = (txt, x = 1400, y = 300, rot = -0.08, col = '#B8283A', size = 84) => (k) => O.stamp([txt], k > 0.35 ? (k - 0.35) * 3 : 0, { x, y, rot, col, size });
  const nt = (txt, x = 960, y = 92) => (k) => Q.note(txt, k * 1.5, { x, y });
  const lo = (n, r) => (k) => Q.tagLower(n, r, k * 1.6);
  const dc = (m, dd, s2, time) => (k) => Q.dateCard(m, dd, s2, k * 2, { time });
  const map = (f) => (k, lt, d, t, kk) => Q.vtMap(1, typeof f === 'function' ? f(k, kk ?? k, lt) : f);
  const TRAIL2 = { pts: [[-73.065, 42.89], [-73.075, 42.905], [-73.09, 42.92]] };
  const TABLE = [
    [0, ['trail', { cam: 'front', u: 0.2, tod: 0.35, ov: (k, lt) => Q.note('WHAT HAPPENED TO PAULA WELDEN?', clamp(0.75 + lt * 0.5), { y: 80 }) }]],
    [1, ['drone', { mode: 'rise', u: 0.22, tod: 0.45 }], ['empty', { u: 0.24, tod: 0.7, ov: st('NEVER SEEN AGAIN', 1380, 300) }]],
    [2, ['empty', { u: 0.18, tod: 0.3 }]],
    [3, ['trail', { cam: 'side', u: 0.2, tod: 0.3, ov: dc('DEC', '1', 'SUNDAY · 1946', '4:00 PM') }]],
    [4, ['drone', { mode: 'ridge', tod: 0.4, ov: nt('GLASTENBURY MOUNTAIN · VERMONT') }], ['trail', { cam: 'low', u: 0.21, tod: 0.45 }]],
    [5, ['trail', { cam: 'front', u: 0.22, tod: 0.45, ov: lo('18 YEARS OLD', 'JEANS · SNEAKERS · RED PARKA') }], ['trail', { cam: 'side', u: 0.23, tod: 0.5, stop: 1, ov: (k) => { Q.note('NO PACK', k * 3, { x: 560, y: 150 }); Q.note('NO MONEY', k * 3 - 0.7, { x: 960, y: 150 }); Q.note('NO FLASHLIGHT', k * 3 - 1.4, { x: 1400, y: 150 }); } }]],
    [6, ['cabin', { tod: 0.4 }]],
    [7, ['cabin', { tod: 0.4, warn: 1 }]],
    [8, ['empty', { u: 0.3, tod: 1.5, snow: 1, gs: 0.2 }], ['drone', { mode: 'orbit', u: 0.3, tod: 1.8, snow: 1, gs: 0.4 }]],
    [9, ['empty', { u: 0.27, tod: 2, snow: 0.6, gs: 1, ov: (k) => O.bigNum('3 INCHES', k * 1.5, { y: 380, size: 170, label: 'OF SNOW BY MORNING', lcol: '#FFC46A' }) }]],
    [10, ['card', { name: 'missing poster', tod: 1.8, snow: 1, ov: (k) => O.docCard(k * 1.5, { x: 960, y: 440, w: 560, h: 720, head: 'MISSING', headBg: '#B8283A', title: ['PAULA JEAN', 'WELDEN'], sub: 'AGE 18 · LAST SEEN DEC. 1, 1946', foot: 'ILLUSTRATIVE POSTER', stampTxt: '80 YEARS', stampK: sub(k, 0.6), art: posterArt }) }]],
    [11, ['card', { name: 'VT map triangle', flat: 1, ov: map((k, kk) => ({ zoom: lerp(1, 2.6, eio(kk)), cx: lerp(-72.7, -73.05, eio(kk)), cy: lerp(43.9, 42.95, eio(kk)), pins: ['mont', 'ben'], hot: 'ben', trail: 1, tri: sub(kk, 0.55) * 3 })) }]],
    [12, ['drone', { mode: 'dive', u: 0.3, tod: 1.1 }]],
    [13, ['card', { name: 'evidence board intro', flat: 1, ov: (k) => Q.board(k, [{ x: 420, y: 330, head: 'CLUE 1', lines: ['The dorm'] }, { x: 960, y: 260, head: 'CLUE 2', lines: ['The ride'] }, { x: 1500, y: 330, head: 'CLUE 3', lines: ['The trail'] }, { x: 690, y: 690, head: 'CLUE 4', lines: ['The search'] }, { x: 1230, y: 690, head: 'THEORIES', lines: ['Weighed'] }], { strings: [[0, 1, 0.6], [1, 2, 0.7], [2, 4, 0.8], [0, 3, 0.9], [3, 4, 1.0]] }) }]],
    [14, ['card', { name: 'map Stamford', flat: 1, ov: map((k, kk) => ({ zoom: 0.9, cx: lerp(-72.9, -73.0, kk), cy: lerp(43.0, 42.6, kk), pins: ['stam', 'ben'], hot: 'stam', left: ['stam'], route: { pts: [[-73.54, 41.05], [-73.4, 41.9], [-73.25, 42.6], [-73.2, 42.88]], k: sub(kk, 0.3) * 1.5 } })) }]],
    [15, ['home', { mood: 'happy', ov: lo('W. ARCHIBALD WELDEN', 'HER FATHER · INDUSTRIAL DESIGNER') }]],
    [16, ['campus', { mode: 'drone', ov: nt('BENNINGTON COLLEGE · FALL 1946') }], ['campus', { mode: 'walk', ov: lo('PAULA JEAN WELDEN', 'SOPHOMORE · BENNINGTON COLLEGE') }]],
    [17, ['campus', { mode: 'walk' }], ['blaze', { tod: 0 }]],
    [18, ['drone', { mode: 'orbit', u: 0.15, tod: 0.1, ov: nt('ABOUT 2 WEEKS EARLIER: A CLASS TRIP') }]],
    [19, ['campus', { mode: 'empty' }]],
    [20, ['dorm', { mode: 'talk', ov: lo('DEWEY HOUSE', 'HER DORM · SUNDAY AFTER LUNCH') }], ['dorm', { mode: 'talk' }]],
    [21, ['card', { name: 'Long Trail map', flat: 1, ov: map((k, kk) => ({ zoom: 0.95, cx: -72.8, cy: lerp(43.4, 44.1, kk), pins: ['ben', 'can'], hot: 'can', trail: clamp(k * 0.8 + kk * 0.6) })) }], ['card', { name: '270 miles', ov: (k) => O.bigNum('~270 MILES', k * 1.5, { y: 420, size: 170, label: 'MASSACHUSETTS TO CANADA', lcol: '#FFC46A' }) }]],
    [22, ['trail', { cam: 'side', u: 0.05, tod: 0.1 }]],
    [23, ['dorm', { mode: 'desk', ov: (k) => checkCard(k * 1.5, { x: 1240, y: 440 }) }]],
    [24, ['card', { name: 'check', tod: 0.2, ov: (k) => checkCard(k * 1.5, { stampK: sub(k, 0.4) * 1.5 }) }]],
    [25, ['campus', { mode: 'gate', ov: dc('DEC', '1', 'SUNDAY · 1946', '~2:45 PM') }], ['campus', { mode: 'gate' }]],
    [26, ['road', { mode: 'thumb', ov: dc('DEC', '1', 'SUNDAY · 1946', '~3:00 PM') }], ['road', { mode: 'thumb' }]],
    [27, ['road', { mode: 'drive' }]],
    [28, ['road', { mode: 'thumb', ov: lo('LOUIS KNAPP', 'LOCAL BUILDING CONTRACTOR') }]],
    [29, ['road', { mode: 'drive' }], ['card', { name: 'Route 9 map', flat: 1, ov: map((k, kk) => ({ zoom: 6.5, cx: lerp(-73.18, -73.08, kk), cy: 42.9, pins: ['col', 'ben', 'wood', 'glas'], hot: 'glas', left: ['ben'], rt9: 1, trail: 1, route: { pts: [[-73.23, 42.92], [-73.2, 42.885], [-73.12, 42.885], [-73.07, 42.89]], k: kk * 1.3 } })) }]],
    [30, ['road', { mode: 'drop' }]],
    [31, ['road', { mode: 'drop' }]],
    [32, ['road', { mode: 'empty', ov: st('STRANGE DETAIL', 1400, 260, -0.06, '#B8283A', 76) }]],
    [33, ['road', { mode: 'look' }]],
    [34, ['road', { mode: 'empty', ov: nt('FLAT ROAD · ~1/2 MILE VIEW EACH WAY') }]],
    [35, ['road', { mode: 'look' }], ['road', { mode: 'empty' }]],
    [36, ['road', { mode: 'drive' }], ['trail', { cam: 'low', u: 0.03, tod: 0.2 }]],
    [37, ['blaze', { tod: 0.25 }], ['trail', { cam: 'behind', u: 0.05, tod: 0.25 }]],
    [38, ['cabin', { tod: 0.3, two: false, ov: lo('ERNEST WHITMAN', 'OWNED A CABIN NEAR THE TRAIL') }], ['cabin', { tod: 0.3 }]],
    [39, ['cabin', { tod: 0.3 }]],
    [40, ['cabin', { tod: 0.32, ov: nt('"ABOUT 4 MILES, TO A FORK NEAR THE SUMMIT"') }]],
    [41, ['cabin', { tod: 0.35, warn: 1 }]],
    [42, ['hikers', { tod: 0.4, ov: dc('DEC', '1', 'SUNDAY · 1946', '~4:00 PM') }], ['hikers', { tod: 0.4 }]],
    [43, ['hikers', { tod: 0.42, ask: 1, stop: 1 }]],
    [44, ['hikers', { tod: 0.45, point: 1, stop: 1, ov: nt('"ALL THE WAY TO CANADA"') }]],
    [45, ['card', { name: 'newspaper', tod: 0.6, ov: (k) => clipping(k * 1.5, 'Hiker Saw Missing Student', 'He recognized her photo in the local paper') }]],
    [46, ['trail', { cam: 'behind', u: 0.24, tod: 0.6, ov: st('LAST CONFIRMED SIGHTING', 1350, 260, -0.06, '#B8283A', 64) }]],
    [47, ['empty', { u: 0.25, tod: 0.8 }]],
    [48, ['card', { name: 'two answers', tod: 0.8, ov: (k) => { Q.note('"4 MILES, TO A FORK"', k * 2.5, { y: 330, size: 46 }); Q.note('"ALL THE WAY TO CANADA"', k * 2.5 - 0.8, { y: 470, size: 46 }); O.stamp(['TOO FAR BEFORE DARK'], (k - 0.65) * 3, { x: 960, y: 650, size: 70 }); } }]],
    [49, ['drone', { mode: 'ridge', tod: 0.95, ov: dc('DEC', '1', 'SUNDAY · 1946', '~5:00 PM') }], ['trail', { cam: 'behind', u: 0.3, tod: 1.0 }]],
    [50, ['trail', { cam: 'front', u: 0.31, tod: 1.1, mood: 'worried' }], ['trail', { cam: 'low', u: 0.32, tod: 1.2, stop: 1, look: [0.8, -0.3], mood: 'worried' }]],
    [51, ['dorm', { mode: 'night' }]],
    [52, ['empty', { u: 0.33, tod: 2, snow: 1, gs: 0.6 }]],
    [53, ['home', { phone: 1, mood: 'shock', ov: dc('DEC', '2', 'MONDAY · 1946') }]],
    [54, ['office', { mode: 'pair', ov: st('NO STATE POLICE', 1400, 280, -0.07, '#B8283A', 80) }]],
    [55, ['office', { mode: 'pair', ov: lo('THE COUNTY SHERIFF', 'CASE LEAD · 1946') }], ['office', { mode: 'map' }]],
    [56, ['campus', { mode: 'empty', ov: nt('COLLEGE CLOSED FOR DAYS') }]],
    [57, ['drone', { mode: 'dive', u: 0.45, tod: 0.5, gs: 0.6 }], ['search', {}]],
    [58, ['search', { confetti: 1 }], ['search', { confetti: 1 }]],
    [59, ['shelter', { who: 1, ov: nt('SHELTERS: FOOD UNTOUCHED') }], ['shelter', {}]],
    [60, ['pit', { ov: (k) => O.bigNum('500 TONS', k * 1.5, { y: 260, size: 150, label: 'OF GRAVEL MOVED (AS REPORTED)', lcol: '#FFC46A' }) }]],
    [61, ['card', { name: 'states map', flat: 1, ov: map((k, kk) => ({ zoom: 0.75, cx: lerp(-72.6, -72.4, kk), cy: 42.9, pins: ['ben', 'stam', 'fall'], hot: 'ben', left: ['stam'] })) }]],
    [62, ['card', { name: 'reward', ov: (k) => O.bigNum('$5,000', k * 1.5, { y: 400, size: 220, label: 'REWARD · 1946', lcol: '#FFC46A' }) }]],
    [63, ['office', { mode: 'schindler', ov: lo('RAYMOND SCHINDLER', 'PRIVATE DETECTIVE · HIRED BY A STAMFORD PAPER') }]],
    [64, ['office', { mode: 'schindler' }]],
    [65, ['road', { mode: 'empty' }], ['card', { name: 'second trail map', flat: 1, ov: map((k, kk) => ({ zoom: 9, cx: -73.08, cy: 42.9, pins: ['wood', 'glas'], hot: 'glas', rt9: 1, trail: 1, route: { ...TRAIL2, k: kk * 1.4 } })) }], ['empty', { u: 0.08, tod: 1.6, snow: 1, gs: 0.8 }]],
    [66, ['office', { mode: 'schindler', ov: (k) => O.quoteCard(['She was dead, and someone', 'else was involved.'], k * 2, { who: 'SCHINDLER\'S VIEW (PARAPHRASED)', y: 330, w: 1240, note: 'AS REPORTED' }) }]],
    [67, ['office', { mode: 'map', ov: (k) => { Q.note('NO BODY', k * 3, { y: 300, size: 54 }); Q.note('NO PROOF', k * 3 - 0.7, { y: 440, size: 54 }); } }]],
    [68, ['drone', { mode: 'orbit', u: 0.35, tod: 0.6, ov: (k, lt) => O.subscribe(lt / 1.4, { x: 1460, y: 200 }) }]],
    [69, ['card', { name: 'Harbour Road map', flat: 1, ov: map((k, kk) => ({ zoom: lerp(7, 10, kk), cx: -73.06, cy: 42.905, pins: ['wood', 'glas'], hot: 'wood', trail: 1, rt9: 1 })) }], ['argue', { paula: 1 }]],
    [70, ['argue', { ov: lo('FRED GAUDETTE', 'LUMBERJACK · LIVED ON HARBOUR ROAD') }]],
    [71, ['argue', { paula: 1 }], ['argue', { paula: 1 }]],
    [72, ['card', { name: 'two accounts', tod: 0.5, ov: (k) => { Q.note('ACCOUNT A: BACK TO HIS SHACK', k * 2.5, { y: 340, size: 44 }); Q.note('ACCOUNT B: DROVE UP THE TRAIL', k * 2.5 - 0.9, { y: 470, size: 44 }); } }], ['argue', {}]],
    [73, ['office', { mode: 'pair' }]],
    [74, ['card', { name: '100 feet', tod: 1.4, ov: (k) => O.bigNum('100 FEET', k * 1.5, { y: 400, size: 200, label: 'WHAT HE REPORTEDLY CLAIMED', lcol: '#FFC46A' }) }]],
    [75, ['argue', {}]],
    [76, ['office', { mode: 'pair', ov: dc('1952', '↺', 'CASE REOPENED') }], ['office', { mode: 'map' }]],
    [77, ['card', { name: 'never charged', tod: 0.8, ov: (k) => { O.pill('NOTHING FOUND', k * 2, 960, 340, { size: 64 }); O.pill('NEVER CHARGED', k * 2 - 0.6, 960, 500, { size: 64 }); } }]],
    [78, ['card', { name: 'sightings map', flat: 1, ov: map((k, kk) => ({ zoom: 0.75, cx: -72.3, cy: 42.8, pins: ['ben', 'fall'], hot: 'fall', route: { pts: [[-73.2, 42.88], [-72.2, 42.3], [-71.15, 41.7]], k: kk * 1.5 } })) }]],
    [79, ['diner', { ov: lo('A WAITRESS IN FALL RIVER', 'HER ACCOUNT, DAYS LATER') }], ['diner', {}], ['diner', {}]],
    [80, ['card', { name: 'house to house', tod: 0.8, ov: st('NOTHING', 960, 420, -0.06, '#B8283A', 150) }]],
    [81, ['card', { name: 'SC', tod: 0.8, ov: (k) => O.pill('SIGHTINGS AS FAR AS SOUTH CAROLINA', k * 2, 960, 420, { size: 56 }) }]],
    [82, ['card', { name: 'telegram', tod: 0.8, ov: (k) => clipping(k * 1.5, 'Signed: "Paula Welden"', 'New York City, 1950 · a messenger\'s report') }]],
    [83, ['home', { mood: 'sad', ov: (k) => O.bigNum('~200', k * 1.5, { x: 1350, y: 380, size: 200, label: 'TIPS. ALL DEAD ENDS.', lcol: '#FFC46A' }) }]],
    [84, ['home', { mood: 'sad' }], ['card', { name: 'no', tod: 2, ov: (k) => O.quoteCard(['"No."'], k * 2, { who: 'HER FATHER, ASKED IF HE STILL HOPED', y: 380, w: 900, note: 'AS REPORTED' }) }]],
    [85, ['drone', { mode: 'ridge', tod: 1.4 }]],
    [86, ['rivers', { ov: lo('MIDDIE RIVERS', 'HUNTING GUIDE · VANISHED NOV. 1945') }], ['rivers', {}]],
    [87, ['search', { gs: 0.8, snow: 1, tod: 0.9 }], ['empty', { u: 0.7, tod: 1.0, snow: 1, gs: 1 }]],
    [88, ['card', { name: 'Tedford', tod: 1.5, ov: (k) => O.docCard(k * 1.5, { x: 960, y: 450, w: 560, h: 640, head: 'MISSING · 1949', headBg: '#5A4A3A', title: ['JAMES', 'TEDFORD'], sub: 'ON HIS WAY HOME TO BENNINGTON', foot: 'NEVER FOUND' }) }]],
    [89, ['card', { name: '1950', tod: 1.5, ov: (k) => { O.docCard(k * 1.5, { x: 650, y: 450, w: 480, h: 600, head: 'MISSING · 1950', headBg: '#5A4A3A', title: ['PAUL', 'JEPSON'], sub: 'A YOUNG BOY', foot: '' }); O.docCard(k * 1.5 - 0.5, { x: 1270, y: 450, w: 480, h: 600, rot: 0.04, head: 'MISSING · 1950', headBg: '#5A4A3A', title: ['FRIEDA', 'LANGER'], sub: 'ON A HIKE NEAR GLASTENBURY', foot: '' }); } }]],
    [90, ['card', { name: 'board 5', flat: 1, ov: (k) => Q.board(1, [{ x: 330, y: 320, head: '1945', lines: ['Middie Rivers', 'never found'], fs: 36 }, { x: 750, y: 280, head: '1946', lines: ['Paula Welden', 'never found'], fs: 36, bg: '#F6E2C8' }, { x: 1170, y: 320, head: '1949', lines: ['James Tedford', 'never found'], fs: 36 }, { x: 540, y: 700, head: '1950', lines: ['Paul Jepson', 'never found'], fs: 36 }, { x: 1380, y: 700, head: '1950', lines: ['Frieda Langer', 'found 7 months later'], fs: 32 }], { strings: [[0, 1, 0], [1, 2, 0], [2, 4, 0], [0, 3, 0]] }) }]],
    [91, ['card', { name: 'triangle map', flat: 1, ov: map((k, kk) => ({ zoom: lerp(3, 5, kk), cx: -73.05, cy: 42.95, pins: ['ben', 'glas'], hot: 'glas', trail: 1, tri: k * 1.5 })) }]],
    [92, ['empty', { u: 0.5, tod: 1.9, snow: 0.5, gs: 0.7 }]],
    [93, ['campus', { mode: 'drone', tod: 0.9, ov: nt('SHIRLEY JACKSON · "HANGSAMAN" (1951)') }]],
    [94, ['card', { name: 'curse vs map', tod: 1.2, ov: (k) => { O.pill('5 PEOPLE · 5 YEARS', k * 2, 960, 320, { size: 64 }); O.stamp(['A CURSE?'], (k - 0.5) * 3, { x: 960, y: 520, size: 100, col: '#B8283A' }); } }]],
    [95, ['drone', { mode: 'ridge', tod: 0.7 }], ['drone', { mode: 'orbit', u: 0.6, tod: 0.7 }]],
    [96, ['card', { name: '1940s none', tod: 1, ov: (k) => { O.pill('NO HIKER RADIOS', k * 3, 960, 260, { size: 50 }); O.pill('NO HEAT CAMERAS', k * 3 - 0.6, 960, 390, { size: 50 }); O.pill('NO STATE POLICE', k * 3 - 1.2, 960, 520, { size: 50 }); } }]],
    [97, ['empty', { u: 0.75, tod: 1.2 }], ['drone', { mode: 'dive', u: 0.75, tod: 1.3 }]],
    [98, ['card', { name: 'theories board', flat: 1, ov: (k) => Q.board(k, [{ x: 480, y: 450, head: 'THEORY 1', lines: ['Ran away'] }, { x: 960, y: 420, head: 'THEORY 2', lines: ['Foul play'] }, { x: 1440, y: 450, head: 'THEORY 3', lines: ['Lost on the', 'mountain'] }]) }]],
    [99, ['campus', { mode: 'gate', ov: (k) => Q.theoryCard(1, 'She ran away', null, k * 1.5) }]],
    [100, ['dorm', { mode: 'desk', ov: (k) => Q.theoryCard(1, 'She ran away', ['WEAKEST', '#B8283A'], 1 + k * 1.5) }], ['card', { name: 'check 2', tod: 0.3, ov: (k) => checkCard(1, { stampK: 1 }) }]],
    [101, ['card', { name: 'check 3', tod: 0.3, ov: (k) => checkCard(1, { stampK: 1, y: 470 }) }]],
    [102, ['argue', { ov: (k) => Q.theoryCard(2, 'Foul play', null, k * 1.5) }], ['office', { mode: 'schindler' }]],
    [103, ['card', { name: 'no evidence', tod: 1.4, ov: (k) => { O.pill('NO BODY', k * 3, 700, 300, { size: 56 }); O.pill('NO CONFESSION', k * 3 - 0.6, 700, 430, { size: 56 }); O.pill('NO EVIDENCE FOR A COURT', k * 3 - 1.2, 700, 560, { size: 56 }); Q.theoryCard(2, 'Foul play', ['POSSIBLE', '#C9802A'], 2.5, { y: 600 }); } }]],
    [104, ['trail', { cam: 'behind', u: 0.34, tod: 1.2, ov: (k) => Q.theoryCard(3, 'Lost on the mountain', null, k * 1.5) }]],
    [105, ['trail', { cam: 'side', u: 0.35, tod: 1.3, mood: 'worried' }]],
    [106, ['trail', { cam: 'front', u: 0.36, tod: 1.45, mood: 'worried' }], ['empty', { u: 0.36, tod: 1.7, snow: 1, gs: 0.3 }]],
    [107, ['card', { name: 'second trail again', flat: 1, ov: map((k, kk) => ({ zoom: 9, cx: -73.08, cy: 42.9, pins: ['wood', 'glas'], hot: 'glas', rt9: 1, trail: 1, route: { ...TRAIL2, k: 1 } })) }], ['empty', { u: 0.38, tod: 2, snow: 1, gs: 1 }]],
    [108, ['drone', { mode: 'rise', u: 0.4, tod: 1.3, ov: (k) => Q.theoryCard(3, 'Lost on the mountain', ['MOST LIKELY', '#3A7A4A'], 1 + k * 2) }]],
    [109, ['search', { gs: 0.7 }], ['drone', { mode: 'orbit', u: 0.45, tod: 0.9, gs: 0.6 }]],
    [110, ['trail', { cam: 'side', u: 0.5, tod: 1.6, ov: dc('2008', '★', 'A MODERN CASE') }], ['empty', { u: 0.5, tod: 2 }]],
    [111, ['empty', { u: 0.55, tod: 0.2, ov: nt('FOUND THE NEXT DAY · VERMONT STATE POLICE') }]],
    [112, ['office', { mode: 'dad' }]],
    [113, ['card', { name: 'VSP 1947', tod: 0.6, ov: (k) => O.docCard(k * 1.5, { x: 960, y: 450, w: 640, h: 600, head: 'STATE OF VERMONT', headBg: '#2E4E3F', title: ['STATE POLICE', 'CREATED'], sub: 'JULY 1947', foot: 'ILLUSTRATIVE DOCUMENT', stampTxt: 'EST. 1947', stampK: sub(k, 0.5) }) }]],
    [114, ['card', { name: 'declared', tod: 1.5, ov: (k) => { O.pill('DECLARED DEAD: 1956', k * 2, 960, 340, { size: 62 }); O.stamp(['CASE OPEN'], (k - 0.5) * 3, { x: 960, y: 540, size: 110, col: '#3A7A4A' }); } }]],
    [115, ['drone', { mode: 'ridge', tod: 1.6, gs: 0.6 }], ['empty', { u: 0.3, tod: 1.8, snow: 0.6, gs: 0.9 }]],
    [116, ['trail', { cam: 'behind', u: 0.28, tod: 0.6 }], ['drone', { mode: 'rise', u: 0.3, tod: 0.9 }]],
    [117, ['drone', { mode: 'orbit', u: 0.3, tod: 1.2, ov: (k, lt) => Q.note('TIPS: VERMONT STATE POLICE', clamp(lt / 0.6), { y: 110 }) }], ['trail', { cam: 'behind', u: 0.27, tod: 1.3, ov: (k, lt) => O.subscribe(lt / 1.4, { x: 1500, y: 220 }) }], ['drone', { mode: 'rise', u: 0.3, tod: 1.5, ov: (k, lt) => O.subscribe(1 + lt / 1.4, { x: 1500, y: 220 }) }]],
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
      cue(at, p === 0 && CH_LINES.has(i) ? 'riser' : (name === 'drone' ? 'whoosh' : 'slide'), { gain: name === 'drone' ? 0.55 : 0.2 });
      if (o.ov && /stamp|st\(/.test(String(o.ov))) cue(at + 0.45, 'stamp', { gain: 0.45 });
    });
  });
  cue(0.05, 'boom', { gain: 0.7 });
  return { shots: S, cues: CUES };
}
