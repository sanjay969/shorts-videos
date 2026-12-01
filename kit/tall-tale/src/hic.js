// Hiccup what-if pieces (1 Dec 2026): a 1920s Midwest farm (red barn, farmhouse, silo, crop rows for drone shots,
// hog pen + a wooden hanging frame), a farmhouse kitchen, a cartoon hog cut-out, and the 2D graphics:
// diaphragm x-ray card, brain card with a red dot, a broken OFF switch, HIC! pops, torn-paper collage pieces.
import * as THREE from 'three';
import * as WD from './core/world.js';
import { ctx, clamp, lerp, eo, eio, eob, rnd } from './core/lib.js';
import { INK } from './core/toon.js';
import { Cut } from './xtra.js';
import { house, desk } from './core/props.js';

const M = (o) => WD.mat(o);
const bx = (w, h, d, m, x, y, z, p) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; p.add(o); return o; };

export function barn() {
  const g = new THREE.Group(), W = 7, D = 9, H = 4.2;
  const red = M({ map: WD.T.planks('#A8322E', [3, 2]) });
  bx(W, H, D, red, 0, H / 2, 0, g);
  const sh = new THREE.Shape(); sh.moveTo(-W / 2 - 0.3, 0); sh.lineTo(-W / 2 + 0.6, 1.6); sh.lineTo(0, 2.6); sh.lineTo(W / 2 - 0.6, 1.6); sh.lineTo(W / 2 + 0.3, 0); sh.lineTo(-W / 2 - 0.3, 0);
  const gab = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: D + 0.6, bevelEnabled: false }), M({ color: '#4A4A52', roughness: 0.7 })); gab.position.set(0, H, -D / 2 - 0.3); gab.castShadow = true; g.add(gab);
  const trim = M({ color: '#F4EFE4' });
  // big doors with white X trim
  bx(3.0, 3.2, 0.1, M({ map: WD.T.planks('#8E2A26', [1.5, 1.5]) }), 0, 1.6, D / 2 + 0.05, g);
  [[0, 3.25, 3.2, 0.14], [0, 0.05, 3.2, 0.14]].forEach(([x, y, w, h]) => bx(w, h, 0.14, trim, x, y, D / 2 + 0.1, g));
  [-1, 1].forEach((s) => { const d = bx(0.12, 4.2, 0.12, trim, 0, 1.6, D / 2 + 0.12, g); d.rotation.z = s * 0.75; });
  bx(1.2, 1.0, 0.1, M({ color: '#2A1E1A' }), 0, H + 0.9, D / 2 + 0.32, g);
  return g;
}
export function silo() { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 8, 24), M({ color: '#B8B4A8', roughness: 0.6, metalness: 0.2 })); c.position.y = 4; c.castShadow = true; g.add(c);
  const d = new THREE.Mesh(new THREE.SphereGeometry(1.32, 24, 12, 0, 6.3, 0, 1.57), M({ color: '#8A8E96', metalness: 0.4, roughness: 0.4 })); d.position.y = 8; g.add(d); return g; }
/** the wooden frame used to hang a hog (no gore: just posts, a beam, a rope) */
export function hangFrame() { const g = new THREE.Group(); const w = M({ map: WD.T.planks('#7A5236', [0.4, 1]) });
  [-1.1, 1.1].forEach((x) => bx(0.2, 2.6, 0.2, w, x, 1.3, 0, g)); bx(2.6, 0.2, 0.24, w, 0, 2.6, 0, g);
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.9, 6), M({ color: '#C9B48A' })); rope.position.set(0.3, 2.1, 0); g.add(rope); g.rope = rope; return g; }

export function farm(E) {
  const F = WD.meadow(E, { fenceOn: false, flowers: true, treesOn: true }); const s = F.scene;
  const b = barn(); b.position.set(-7, 0, -13); b.rotation.y = 0.35; s.add(b);
  const si = silo(); si.position.set(-12.5, 0, -16); s.add(si);
  const home = house({ wall: '#F2E6CF', roof: '#5A4A44', door: '#3C6FB6' }); home.position.set(7, 0, -14); home.rotation.y = -0.3; s.add(home);
  const pen = WD.fence(7, '#C9B48A'); pen.position.set(-3.5, 0, -6.5); s.add(pen);
  const pen2 = WD.fence(7, '#C9B48A'); pen2.position.set(-3.5, 0, -6.5); pen2.rotation.y = -Math.PI / 2; s.add(pen2);
  const fr = hangFrame(); fr.position.set(1.8, 0, -7.2); s.add(fr);
  const hay = new THREE.Group(); [[-2.2, -9.5], [-1.2, -10.2], [-2.8, -10.6]].forEach(([x, z], i) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.1, 16), M({ color: '#D9B65A', roughness: 1 })); c.rotation.z = Math.PI / 2; c.rotation.y = i; c.position.set(x, 0.55, z); c.castShadow = true; hay.add(c); }); s.add(hay);
  const bar = WD.barrel(); bar.position.set(3.2, 0, -6.4); s.add(bar);
  // crop rows out in the fields (drone shots): long low green / gold strips
  const rowM = [M({ color: '#5E9E3A' }), M({ color: '#C9A84A' }), M({ color: '#7DB04A' })];
  for (let f = 0; f < 6; f++) { const fx = [-40, 30, -30, 45, -60, 60][f], fz = [-40, -50, 25, 10, -10, -20][f], m = rowM[f % 3];
    for (let i = 0; i < 14; i++) { const r = new THREE.Mesh(new THREE.BoxGeometry(22, 0.35, 0.6), m); r.position.set(fx, -0.1, fz + i * 1.4); r.receiveShadow = true; s.add(r); } }
  const road = new THREE.Mesh(new THREE.PlaneGeometry(3, 200), M({ color: '#B8946A' })); road.rotation.x = -Math.PI / 2; road.position.set(16, 0.02, -20); s.add(road);
  F.sun.key.target.position.set(0, 0, -6); F.sun.key.position.set(10, 14, 4);
  return { ...F, barn: b, home, frame: fr };
}

export function kitchen(E) {
  const R = WD.interior(E, { w: 8, depth: 6, h: 3.4, wall: '#E8D9B0', motif: '#D8C690', floor: '#9A6A43', ceiling: '#F2E6CF', signText: null, picture: true, counterOn: false, litter: false, bulbs: true });
  const t = desk(2.0); t.position.set(0, 0, -3.6); R.scene.add(t);
  const stove = new THREE.Group(); bx(1.2, 0.9, 0.7, M({ color: '#2A2A30', metalness: 0.3, roughness: 0.5 }), 0, 0.45, 0, stove); bx(0.25, 1.6, 0.25, M({ color: '#2A2A30' }), 0.3, 1.7, -0.2, stove); stove.position.set(-2.8, 0, -5.4); R.scene.add(stove);
  R.window.material.color.set('#FFE6B8'); R.sun.key.target.position.set(0, 0, -3);
  return { ...R, table: t };
}

/** cartoon hog, canvas 512x384 (w 1.3 m). st: { mood, wiggle } */
export function drawHog(g, W, H, st = {}) {
  const s = W / 512; g.save(); g.scale(s, s); const w = Math.sin((st.wiggle || 0)) * 6;
  g.lineWidth = 10; g.strokeStyle = INK; g.lineJoin = 'round';
  // legs
  [[150, 0], [210, 4], [330, 0], [380, 4]].forEach(([x, d]) => { g.fillStyle = '#E58A9A'; g.beginPath(); g.roundRect(x - 20, 290 + d, 40, 80 - d, 10); g.fill(); g.stroke(); });
  // body
  g.fillStyle = '#F4A7B5'; g.beginPath(); g.ellipse(260, 230 + w * 0.3, 190, 120, 0, 0, 7); g.fill(); g.stroke();
  // tail
  g.beginPath(); g.moveTo(450, 200); g.bezierCurveTo(500, 170 + w, 470, 140, 490, 130); g.stroke();
  // head
  g.fillStyle = '#F4A7B5'; g.beginPath(); g.arc(110, 200, 95, 0, 7); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(70, 120); g.lineTo(55, 60); g.lineTo(110, 110); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(140, 112); g.lineTo(175, 60); g.lineTo(178, 130); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#E58A9A'; g.beginPath(); g.ellipse(70, 235, 46, 34, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = INK; [55, 85].forEach((x) => { g.beginPath(); g.ellipse(x, 235, 7, 11, 0, 0, 7); g.fill(); });
  const sh = st.mood === 'shock'; g.fillStyle = '#FFFFFF'; [[95, 170], [150, 168]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, sh ? 20 : 15, 0, 7); g.fill(); g.lineWidth = 6; g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(x - 3, y + 2, sh ? 8 : 7, 0, 7); g.fill(); g.fillStyle = '#FFFFFF'; });
  g.restore();
}
export const hog = (size = 1) => new Cut(drawHog, { w: 1.3 * size, h: 0.975 * size, px: 512 });

// ── hiccup timing: a jolt roughly every 1.3 s ──
export const hicK = (t, per = 1.3, off = 0) => { const p = ((t + off) % per) / per; return p < 0.12 ? Math.sin(p / 0.12 * Math.PI) : 0; };

// ── 2D graphics (above the caption zone, y < 1150) ──
const outlineText = (txt, x, y, size, fill, lw = 18, rot = 0) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.strokeText(txt, 0, 0); ctx.fillStyle = fill; ctx.fillText(txt, 0, 0); ctx.restore(); };
/** HIC! pop: scale 0 -> 110% -> 100%, then fades */
export function hicPop(x, y, k, { size = 120, col = '#FFD43B', rot = -0.12 } = {}) {
  if (k <= 0 || k > 1.6) return; const q = k < 0.35 ? eob(k / 0.35) : 1; ctx.save(); ctx.globalAlpha = k > 1.1 ? clamp(1 - (k - 1.1) / 0.5) : 1; ctx.translate(x, y); ctx.scale(q, q);
  ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, r = i % 2 ? size * 1.05 : size * 1.4; ctx.lineTo(Math.cos(a) * r * 1.25, Math.sin(a) * r * 0.85); } ctx.closePath(); ctx.fill(); ctx.stroke();
  outlineText('HIC!', 0, 4, size * 0.75, col, 14, rot); ctx.restore();
}
/** dark navy dossier ground with halftone dots + orange glow (the channel's motion-graphic look) */
export function navyGround(a = 1, t = 0) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; const g = ctx.createRadialGradient(540, 700, 60, 540, 800, 1200); g.addColorStop(0, '#22284A'); g.addColorStop(0.55, '#141A33'); g.addColorStop(1, '#0B1024'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920);
  const o = ctx.createRadialGradient(900, 260, 10, 900, 260, 700); o.addColorStop(0, 'rgba(242,121,58,0.35)'); o.addColorStop(1, 'rgba(242,121,58,0)'); ctx.fillStyle = o; ctx.fillRect(0, 0, 1080, 1920);
  ctx.fillStyle = 'rgba(255,255,255,0.05)'; for (let y = 0; y < 1920; y += 26) for (let x = (y / 26) % 2 ? 13 : 0; x < 1080; x += 26) { const r = 2.2 + Math.sin(x * 0.01 + y * 0.004 + t * 0.6) * 1.4; ctx.beginPath(); ctx.arc(x, y, Math.max(0.3, r), 0, 7); ctx.fill(); }
  ctx.restore();
}
/** torn-paper card with typewriter lines; k = slide/flip-in progress */
export function tornPaper(x, y, w, h, k, lines, { rot = -0.04, seed = 1, col = '#F2EDE0', size = 46, head = '' } = {}) {
  const q = eob(clamp(k)); if (q <= 0) return; ctx.save(); ctx.translate(x, y + (1 - q) * 120); ctx.rotate(rot + (1 - q) * 0.3); ctx.scale(q, q);
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(-w / 2 + 14, -h / 2 + 18, w, h);
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2); for (let i = 0; i <= 24; i++) ctx.lineTo(-w / 2 + w * i / 24, -h / 2 + (rnd(seed + i) - 0.5) * 16); for (let i = 0; i <= 24; i++) ctx.lineTo(w / 2 - w * i / 24, h / 2 + (rnd(seed * 7 + i) - 0.5) * 16); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(60,40,20,0.06)'; for (let i = 0; i < 300; i++) ctx.fillRect(-w / 2 + rnd(seed * 3 + i) * w, -h / 2 + rnd(seed * 5 + i) * h, 3, 3);
  ctx.textAlign = 'left'; ctx.textBaseline = 'top'; let yy = -h / 2 + 34;
  if (head) { ctx.fillStyle = INK; ctx.font = `900 ${size * 1.25}px Inter`; ctx.fillText(head, -w / 2 + 36, yy); yy += size * 1.6; ctx.fillRect(-w / 2 + 36, yy - 14, w - 72, 5); yy += 8; }
  ctx.fillStyle = '#2A2630'; ctx.font = `700 ${size}px "Courier New", monospace`; lines.forEach((l) => { ctx.fillText(l, -w / 2 + 36, yy); yy += size * 1.3; });
  // tape strips
  ctx.fillStyle = 'rgba(242,212,120,0.75)'; [[-w / 2 + 30, -h / 2 - 6, -0.5], [w / 2 - 30, -h / 2 - 6, 0.5]].forEach(([tx, ty, r]) => { ctx.save(); ctx.translate(tx, ty); ctx.rotate(r); ctx.fillRect(-60, -18, 120, 36); ctx.restore(); });
  ctx.restore();
}
/** yellow label chip */
export function chip(text, x, y, k, { size = 54, bg = '#FFD43B', fg = INK, rot = -0.03 } = {}) {
  const q = eob(clamp(k)); if (q <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(q, q); ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + 56;
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 8, -size * 0.7 + 10, w, size * 1.4, 14); ctx.fill();
  ctx.fillStyle = bg; ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.roundRect(-w / 2, -size * 0.7, w, size * 1.4, 14); ctx.fill(); ctx.stroke();
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 3); ctx.restore();
}
/** a cut-out sticker of the current 3D frame (white border), drawn from the GL canvas */
export function sticker(cv, sx, sy, sw, sh, x, y, w, k, rot = 0.04) {
  const q = eob(clamp(k)); if (q <= 0) return; const h = w * sh / sw; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(q, q);
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(-w / 2 - 4, -h / 2 + 10, w + 28, h + 28); ctx.fillStyle = '#FFFFFF'; ctx.fillRect(-w / 2 - 14, -h / 2 - 14, w + 28, h + 28);
  const rx = cv.width / 1080, ry = cv.height / 1920; ctx.drawImage(cv, sx * rx, sy * ry, sw * rx, sh * ry, -w / 2, -h / 2, w, h); ctx.restore();
}

/** x-ray torso card: lungs + diaphragm dome; jerk (0..1) pulls the dome down; shut (0..1) closes the throat flap */
export function diaphragmCard(k, jerk, shut, t, { x = 540, y = 640, s = 1 } = {}) {
  const q = eob(clamp(k)); if (q <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(q * s, q * s);
  ctx.fillStyle = 'rgba(8,18,40,0.92)'; ctx.strokeStyle = '#7FE0FF'; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(-400, -470, 800, 900, 40); ctx.fill(); ctx.stroke();
  ctx.save(); ctx.globalAlpha = 0.12; ctx.strokeStyle = '#7FE0FF'; ctx.lineWidth = 2; for (let i = -380; i < 400; i += 40) { ctx.beginPath(); ctx.moveTo(i, -450); ctx.lineTo(i, 410); ctx.stroke(); } ctx.restore();
  const cy = '#7FE0FF'; ctx.strokeStyle = cy; ctx.lineWidth = 8; ctx.lineJoin = 'round';
  // body outline: head, neck, torso
  ctx.beginPath(); ctx.arc(0, -370, 70, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-40, -300); ctx.lineTo(-40, -250); ctx.lineTo(-240, -200); ctx.lineTo(-260, 380); ctx.moveTo(40, -300); ctx.lineTo(40, -250); ctx.lineTo(240, -200); ctx.lineTo(260, 380); ctx.stroke();
  // windpipe + flap (glottis)
  ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-14, -300); ctx.lineTo(-14, -120); ctx.moveTo(14, -300); ctx.lineTo(14, -120); ctx.stroke();
  const fa = lerp(-1.2, 0, eob(clamp(shut))); ctx.save(); ctx.translate(-14, -250); ctx.rotate(-fa); ctx.strokeStyle = shut > 0.5 ? '#FF3B30' : '#FFD43B'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(28, 0); ctx.stroke(); ctx.restore();
  // lungs (fill with breath when jerk)
  const inh = 1 + jerk * 0.1; ctx.fillStyle = 'rgba(127,224,255,0.18)'; ctx.strokeStyle = cy; ctx.lineWidth = 6;
  [-1, 1].forEach((sd) => { ctx.save(); ctx.translate(sd * 100, -10); ctx.scale(inh, inh); ctx.beginPath(); ctx.ellipse(0, 0, 90, 150, sd * 0.12, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); });
  // diaphragm dome
  const dy = 150 + jerk * 70, dome = lerp(-90, -30, jerk); ctx.strokeStyle = jerk > 0.3 ? '#FF3B30' : '#FFD43B'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(-240, dy + 40); ctx.quadraticCurveTo(0, dy + dome * 2, 240, dy + 40); ctx.stroke();
  if (jerk > 0.3) { ctx.fillStyle = '#FF3B30'; [-1, 1].forEach((sd) => { ctx.save(); ctx.translate(sd * 300, dy + 10); ctx.beginPath(); ctx.moveTo(0, 40); ctx.lineTo(-24, 0); ctx.lineTo(24, 0); ctx.fill(); ctx.restore(); }); }
  ctx.restore();
}
/** brain card: pink brain cut-out with the brainstem and a pulsing red dot */
export function brainCard(k, t, dot, { x = 540, y = 620, s = 1, rot = 0.03 } = {}) {
  const q = eob(clamp(k)); if (q <= 0) return; ctx.save(); ctx.translate(x, y + (1 - q) * 80); ctx.rotate(rot); ctx.scale(q * s, q * s);
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.beginPath(); ctx.ellipse(16, 30, 330, 250, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.ellipse(0, 0, 340, 260, 0, 0, 7); ctx.fill(); // sticker border
  ctx.fillStyle = '#F4A7B5'; ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath(); ctx.ellipse(0, -20, 300, 210, 0, 0, 7); ctx.fill(); ctx.stroke();
  ctx.lineWidth = 7; ctx.strokeStyle = '#C8586E'; for (let i = 0; i < 9; i++) { ctx.beginPath(); const yy = -170 + i * 40; ctx.moveTo(-250 + Math.abs(i - 4) * 18, yy); for (let x2 = -240; x2 < 250; x2 += 40) ctx.quadraticCurveTo(x2 + 20, yy + (x2 / 40 % 2 ? 22 : -22), x2 + 40, yy); ctx.stroke(); }
  ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.fillStyle = '#E58A9A'; ctx.beginPath(); ctx.roundRect(40, 140, 70, 150, 26); ctx.fill(); ctx.stroke();
  if (dot > 0) { const p = 1 + Math.sin(t * 10) * 0.18; ctx.fillStyle = '#FF2A2A'; ctx.shadowColor = '#FF2A2A'; ctx.shadowBlur = 30; ctx.beginPath(); ctx.arc(75, 170, 22 * p * eob(clamp(dot)), 0, 7); ctx.fill(); }
  ctx.restore();
}
/** a big toggle switch labelled HICCUPS; broken (0..1) snaps the lever and sparks */
export function switchCard(k, broken, t, { x = 540, y = 620 } = {}) {
  const q = eob(clamp(k)); if (q <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(q, q);
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.roundRect(-220, -300, 460, 620, 40); ctx.fill();
  ctx.fillStyle = '#E8E4DA'; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.roundRect(-230, -310, 460, 620, 40); ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK; ctx.font = '900 64px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('HICCUPS', 0, -235); ctx.font = '900 56px Inter'; ctx.fillStyle = '#2FB35A'; ctx.fillText('ON', 0, -150); ctx.fillStyle = '#8A8A96'; ctx.fillText('OFF', 0, 240);
  ctx.fillStyle = '#2A2A30'; ctx.beginPath(); ctx.roundRect(-70, -90, 140, 260, 30); ctx.fill(); ctx.stroke();
  const b = eo(clamp(broken)); ctx.save(); ctx.translate(0, 40); ctx.rotate(lerp(0.0, 1.1, b)); ctx.translate(b * 120, b * -40); ctx.fillStyle = '#C8C8D0'; ctx.beginPath(); ctx.roundRect(-30, -150, 60, 160, 20); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#FF3B30'; ctx.beginPath(); ctx.arc(0, -150, 46, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
  if (broken > 0 && broken < 1.6) { ctx.strokeStyle = '#FFD43B'; ctx.lineWidth = 8; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + t * 3, r0 = 30 + broken * 60, r1 = r0 + 50; ctx.globalAlpha = clamp(1.6 - broken); ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, 40 + Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * r1, 40 + Math.sin(a) * r1); ctx.stroke(); } }
  ctx.restore();
}
/** flipping year counter */
export function yearFlip(y0, y1, k, { x = 540, y = 330, label = '' } = {}) {
  if (k <= 0) return; const yr = Math.round(lerp(y0, y1, eio(clamp(k)))); const a = eob(clamp(k * 4)); ctx.save(); ctx.translate(x, y); ctx.scale(a, a);
  ctx.fillStyle = 'rgba(16,22,40,0.9)'; ctx.strokeStyle = '#FFD43B'; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(-250, -95, 500, 190, 26); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FFFFFF'; ctx.font = '900 120px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(yr), 0, label ? -14 : 6); if (label) { ctx.font = '800 36px Inter'; ctx.fillStyle = '#FFD43B'; ctx.fillText(label, 0, 66); } ctx.restore();
}
export { outlineText };
