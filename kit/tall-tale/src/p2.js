// Mothman Part 2 (Silver Bridge, Point Pleasant WV - Gallipolis OH, Dec 15, 1967): a dusk river with a silver
// EYEBAR-CHAIN suspension bridge that can collapse (deck pieces drop and tilt into the river with splashes, the chain
// links fall, the towers topple), Christmas rush-hour traffic with presents on the roofs, a riverside town with string
// lights, and a winged red-eyed silhouette perched on the Ohio-side tower top. 2D: stopwatch, eyebar crack macro,
// memorial row, flashback frame, checklist.
import * as THREE from 'three';
import * as WD from './core/world.js';
import { creature, glowSprite } from './mm.js';
import { ctx, clamp, lerp, eo, eio, eob, rnd } from './core/lib.js';
import { INK } from './core/toon.js';

const M = (o) => WD.mat(o);
const add = (p, m, x = 0, y = 0, z = 0) => { m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; p.add(m); return m; };
const B = (w, h, d, m) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
const glow = (col, k = 1.6) => new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), toneMapped: false });

export const DECK = 16, SPAN = 300, TZ = 110;
export const cableY = (z) => { const a = Math.abs(z); if (a <= TZ) return 22 + 26 * Math.pow(a / TZ, 2); return 48 - (a - TZ) / (SPAN - TZ) * 30; };

export function silverBridge(E) {
  const scene = new THREE.Scene();
  const sky = WD.sky(scene, { top: '#1A2050', horizon: '#E07A4E', ground: '#2A2440', r: 480 });
  scene.fog = new THREE.Fog('#5A4660', 90, 560); scene.environment = E.envMap; scene.environmentIntensity = 0.2;
  const hemi = new THREE.HemisphereLight('#A898D8', '#2A2028', 1.3); scene.add(hemi);
  const sun = new THREE.DirectionalLight('#FFA070', 2.0); sun.position.set(-260, 60, -200); sun.target.position.set(0, 0, 0); scene.add(sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -60, right: 60, top: 60, bottom: -60, near: 10, far: 700 }); sun.shadow.bias = -0.001; sun.shadow.camera.updateProjectionMatrix();
  sun.aim = (x, y, z) => { sun.target.position.set(x, y, z); sun.position.set(x - 260, y + 60, z - 200); };
  // river (gentle animated normal-free sheen) + banks
  const water = new THREE.Mesh(new THREE.PlaneGeometry(4000, 560, 1, 1), new THREE.MeshStandardMaterial({ color: '#2A3A5E', roughness: 0.15, metalness: 0.55 }));
  water.rotation.x = -Math.PI / 2; water.rotation.z = Math.PI / 2; water.position.y = 0; scene.add(water);
  const ripM = new THREE.MeshBasicMaterial({ color: '#FFB890', transparent: true, opacity: 0.18, depthWrite: false, toneMapped: false });
  const rips = []; for (let i = 0; i < 70; i++) { const r = new THREE.Mesh(new THREE.PlaneGeometry(6 + rnd(i) * 14, 0.35), ripM); r.rotation.x = -Math.PI / 2; r.position.set((rnd(i * 3) - 0.5) * 500, 0.05, (rnd(i * 7) - 0.5) * 380); scene.add(r); rips.push(r); }
  [-1, 1].forEach((s) => { const bank = new THREE.Mesh(new THREE.PlaneGeometry(4000, 1400), M({ map: WD.T.grass('#3A4A34', [300, 140]) })); bank.rotation.x = -Math.PI / 2; bank.position.set(0, 1.5, s * 980); bank.receiveShadow = true; scene.add(bank);
    const slope = new THREE.Mesh(new THREE.BoxGeometry(4000, 3, 30), M({ color: '#5A4E40' })); slope.position.set(0, 0, s * 285); slope.rotation.x = s * 0.08; scene.add(slope); });
  // riverside towns: houses with warm windows + Christmas string lights + trees
  const town = new THREE.Group(); scene.add(town); const bulbs = [];
  [-1, 1].forEach((s) => { for (let i = 0; i < 46; i++) { const x = (rnd(i * 3 + s) - 0.5) * 700, z = s * (310 + rnd(i * 7 + s) * 160); if (Math.abs(x) < 16) continue;
      const h = 5 + rnd(i * 5) * 5; const hs = B(9, h, 8, M({ color: ['#8A6A5A', '#A89888', '#6A5A6A', '#9A7A60'][i % 4] })); hs.position.set(x, 1.5 + h / 2, z); town.add(hs);
      const rf = new THREE.Mesh(new THREE.ConeGeometry(7, 3.4, 4), M({ color: '#3A3038' })); rf.rotation.y = Math.PI / 4; rf.position.set(x, 1.5 + h + 1.7, z); rf.scale.set(1, 1, 0.85); town.add(rf);
      [-2.4, 2.4].forEach((wx) => { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.4), glow('#FFC870', 1.25)); w.position.set(x + wx, 1.5 + h * 0.55, z - s * 4.05); w.rotation.y = s > 0 ? Math.PI : 0; town.add(w); });
      if (i % 3 === 0) for (let b = 0; b < 7; b++) { const sp = new THREE.Mesh(new THREE.SphereGeometry(0.22, 6, 4), glow(['#FF3A3A', '#3AFF6A', '#FFD040', '#4AA8FF'][b % 4], 1.8)); sp.position.set(x - 4 + b * 1.33, 1.5 + h - 0.2 - Math.sin(b / 6 * Math.PI) * 0.5, z - s * 4.1); town.add(sp); bulbs.push(sp); } }
    for (let i = 0; i < 60; i++) { const t = WD.tree(3 + rnd(i) * 2, '#24382A'); t.position.set((rnd(i * 5 + s) - 0.5) * 1100, 1.5, s * (300 + rnd(i * 9) * 320)); scene.add(t); } });
  // ── the bridge ──
  const silver = M({ color: '#C8CCD4', metalness: 0.75, roughness: 0.3 }), conc = M({ color: '#7A7470', roughness: 0.9 }), deckM = M({ color: '#5A5A62', roughness: 0.8 });
  const root = new THREE.Group(); scene.add(root);
  // piers (stay)
  [-1, 1].forEach((s) => { add(root, B(14, DECK - 1, 5, conc), 0, (DECK - 1) / 2, s * TZ); add(root, B(14, DECK - 1, 5, conc), 0, (DECK - 1) / 2, s * SPAN); });
  // deck pieces: 10 pieces of 60 m; each its own group (pivot at its centre) so it can fall
  const pieces = []; const presentM = [M({ color: '#C8283A' }), M({ color: '#2E8A4A' }), M({ color: '#E2B33C' })], ribbon = M({ color: '#F4EFE4' });
  for (let j = 0; j < 10; j++) { const z0 = -SPAN + j * 60, zc = z0 + 30; const g = new THREE.Group(); g.position.set(0, DECK, zc); root.add(g);
    add(g, B(10, 1.2, 59.6, deckM), 0, 0, 0); [-1, 1].forEach((s) => add(g, B(0.3, 1.1, 59.6, silver), s * 5, 1.0, 0));
    for (let l = 0; l < 2; l++) { const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.4, 8, 6), glow('#FFD8A0', 1.8)); lamp.position.set(5.2, 4, -15 + l * 30); g.add(lamp); add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.6, 6), silver), 5.2, 2.2, -15 + l * 30);
      const bow = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.1, 6, 12), glow('#E03040', 1.1)); bow.position.set(5.2, 3.3, -15 + l * 30 + 0.1); g.add(bow); }
    // rush-hour cars, bumper to bumper, presents on some roofs
    for (let c = 0; c < 8; c++) { const lane = c % 2 ? 1 : -1, cz = -26 + Math.floor(c / 2) * 14 + lane * 3 + rnd(j * 9 + c) * 2; const car = new THREE.Group(); car.position.set(lane * 2.3, 0.6, cz); car.rotation.y = lane > 0 ? 0 : Math.PI; g.add(car);
      const col = ['#7A2E2E', '#2E4E7A', '#D8D2C2', '#3A5A3A', '#C8A040', '#5A3A6A'][(j * 3 + c) % 6];
      add(car, B(2, 0.75, 5, M({ color: col, roughness: 0.35, metalness: 0.3 })), 0, 0.55, 0); add(car, B(1.7, 0.65, 2.4, M({ color: col, roughness: 0.35, metalness: 0.3 })), 0, 1.2, -0.3);
      add(car, B(1.6, 0.5, 2.3, new THREE.MeshStandardMaterial({ color: '#2A3448', roughness: 0.1, metalness: 0.5 })), 0, 1.22, -0.3);
      [[-0.9, 1.6], [0.9, 1.6], [-0.9, -1.6], [0.9, -1.6]].forEach(([x, z]) => { const w = add(car, new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.25, 12), M({ color: '#141418' })), x, 0.36, z); w.rotation.z = Math.PI / 2; });
      [-0.6, 0.6].forEach((x) => { const h = new THREE.Mesh(new THREE.CircleGeometry(0.14, 12), glow('#FFF0C8', 2)); h.position.set(x, 0.65, 2.52); car.add(h); const sp = glowSprite('#FFE0A0', 1.2, 0.9); sp.position.set(x, 0.65, 2.7); car.add(sp);
        const tl = new THREE.Mesh(new THREE.CircleGeometry(0.11, 10), glow('#FF2A2A', 2)); tl.position.set(x, 0.7, -2.52); tl.rotation.y = Math.PI; car.add(tl); });
      if ((j + c) % 3 !== 1) for (let p = 0; p < 2; p++) { const pr = add(car, B(0.6 - p * 0.15, 0.4, 0.6 - p * 0.15, presentM[(c + p + j) % 3]), (p - 0.5) * 0.4, 1.75 + p * 0.4, -0.3 + p * 0.1); add(car, B(0.08, 0.42, 0.62 - p * 0.15, ribbon), (p - 0.5) * 0.4, 1.75 + p * 0.4, -0.3 + p * 0.1); } }
    pieces.push({ g, zc, j }); }
  // towers (each a group pivoting at its base so it can topple)
  const towers = [-1, 1].map((s) => { const tw = new THREE.Group(); tw.position.set(0, DECK - 1, s * TZ); root.add(tw);
    [-1, 1].forEach((x) => add(tw, B(1.4, 34, 1.8, silver), x * 5.5, 17, 0)); [6, 18, 30, 33].forEach((y) => add(tw, B(12.5, 0.9, 1.2, silver), 0, y, 0)); return tw; });
  // eyebar chains: individual links (long flat bars with round eyes), 2 bars side by side, along the catenary
  const linkGeo = new THREE.BoxGeometry(0.22, 0.55, 1), eyeGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.24, 16); eyeGeo.rotateZ(Math.PI / 2);
  const links = []; const LZ = 12;
  [-1, 1].forEach((x) => { for (let z = -SPAN; z < SPAN; z += LZ) { const za = z, zb = z + LZ, ya = cableY(za), yb = cableY(zb); const g = new THREE.Group(); const mz = (za + zb) / 2, my = (ya + yb) / 2; g.position.set(x * 5.5, my, mz); g.rotation.x = -Math.atan2(yb - ya, zb - za);
      const len = Math.hypot(zb - za, yb - ya); [-0.18, 0.18].forEach((dx) => { const bar = new THREE.Mesh(linkGeo, silver); bar.scale.z = len - 0.6; bar.position.x = dx; bar.castShadow = true; g.add(bar);
        [-1, 1].forEach((e) => { const eye = new THREE.Mesh(eyeGeo, silver); eye.position.set(dx, 0, e * (len / 2 - 0.3)); g.add(eye); }); });
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.9, 10), M({ color: '#8A8E96', metalness: 0.8, roughness: 0.3 })); pin.rotation.z = Math.PI / 2; pin.position.z = len / 2; g.add(pin);
      root.add(g); const hang = []; for (let hz = za + 4; hz < zb; hz += 4) { const h = cableY(hz) - DECK; if (h < 1) continue; const hg = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, h, 4), silver); hg.position.set(x * 5.5, DECK + h / 2, hz); root.add(hg); hang.push(hg); }
      links.push({ g, x, mz, my, rx: g.rotation.x, hang, len }); } });
  // the creature perched on the Ohio-side tower top (z = +110)
  const perch = creature(); perch.group.scale.setScalar(1.3); perch.at(0, DECK - 1 + 33.6, TZ); root.add(perch.group); perch.set({ wing: 0.1 }); perch.eyeScale = 2.5; perch.eyes(0);
  // splashes
  const spM = new THREE.MeshBasicMaterial({ color: '#E8F0FF', transparent: true, opacity: 0.8, depthWrite: false, toneMapped: false });
  const splashes = pieces.map((p) => { const g = new THREE.Group(); g.position.set(0, 0, p.zc); scene.add(g); const drops = [];
    for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), spM); g.add(m); drops.push({ m, a: rnd(i * 3 + p.j) * 6.283, v: 6 + rnd(i * 5 + p.j) * 10, up: 10 + rnd(i * 7) * 16, s: 0.6 + rnd(i) * 1.6 }); } return { g, drops }; });
  const ORDER = [6, 5, 7, 4, 8, 3, 9, 2, 1, 0]; // break starts near the Ohio-side tower and spreads
  const delay = (j) => ORDER.indexOf(j) * 0.07;
  /** k 0 = standing, 1 = everything in the river */
  const collapse = (k) => {
    pieces.forEach((p) => { const q = clamp((k - delay(p.j)) / 0.45); const f = q * q; p.g.position.y = lerp(DECK, -1.2, f); p.g.rotation.x = (p.j % 2 ? 1 : -1) * 0.35 * eo(q) + (p.j === 6 ? 0.2 * eo(q) : 0); p.g.rotation.z = (rnd(p.j) - 0.5) * 0.25 * eo(q);
      const sp = splashes[p.j]; const sq = clamp((q - 0.92) / 0.08) > 0 ? clamp((k - delay(p.j) - 0.41) / 0.25) : 0; sp.g.visible = sq > 0 && sq < 1;
      sp.drops.forEach((d) => { const tt = sq * 1.4; d.m.position.set(Math.cos(d.a) * d.v * tt, Math.max(0, d.up * tt - 14 * tt * tt), Math.sin(d.a) * d.v * tt * 1.6); d.m.scale.setScalar(d.s * (1 + tt)); }); spM.opacity = 0.75; });
    towers.forEach((tw, i) => { const q = clamp((k - 0.18 - i * 0.12) / 0.6); tw.rotation.x = (i ? 1 : -1) * 1.25 * q * q; tw.position.y = DECK - 1 - 6 * q * q; });
    links.forEach((L) => { const j = Math.floor((L.mz + SPAN) / 60), q = clamp((k - delay(Math.min(9, Math.max(0, j))) + 0.03) / 0.5); const f = q * q; L.g.position.y = lerp(L.my, 0.5, f); L.g.rotation.x = L.rx + (rnd(L.mz) - 0.5) * 1.4 * eo(q); L.g.position.x = L.x * 5.5 + L.x * 4 * eo(q);
      L.hang.forEach((h) => (h.visible = q < 0.02)); });
    perch.group.visible = k < 0.2;
  };
  const update = (t) => { rips.forEach((r, i) => { r.position.x = ((rnd(i * 3) - 0.5) * 500 + t * 3) % 300; }); bulbs.forEach((b, i) => (b.visible = Math.sin(t * 3 + i * 1.7) > -0.6)); };
  collapse(0);
  return { scene, sky, sun, collapse, update, perch, towers, links, pieces, root,
    /** world position of the cracked link (Ohio-side chain, just inside the tower, west side x = -5.5) */
    crackLink: () => links.find((L) => L.x === -1 && L.mz > TZ - LZ && L.mz < TZ),
    inspector: null };
}

// ── 2D ──
export function stopwatch(k, secs, { x = 540, y = 470, s = 1, label = '' } = {}) {
  if (k <= 0) return; const a = eob(clamp(k)) * s; ctx.save(); ctx.translate(x, y); ctx.scale(a, a);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.arc(10, 14, 200, 0, 7); ctx.fill();
  ctx.fillStyle = '#D8DCE2'; ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.beginPath(); ctx.roundRect(-34, -262, 68, 50, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FFFDF4'; ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(0, 0, 200, 0, 7); ctx.fill(); ctx.stroke();
  const f = clamp(secs / 60); ctx.fillStyle = 'rgba(216,52,63,0.85)'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 176, -Math.PI / 2, -Math.PI / 2 + f * 6.283); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 12; i++) { const b = i / 12 * 6.283; ctx.fillStyle = INK; ctx.fillRect(Math.cos(b) * 172 - 5, Math.sin(b) * 172 - 5, 10, 10); }
  const b = -Math.PI / 2 + f * 6.283; ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(b) * 160, Math.sin(b) * 160); ctx.stroke();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 0, 18, 0, 7); ctx.fill();
  if (label) { ctx.font = '900 92px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 22; ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.strokeText(label, 0, 285); ctx.fillStyle = '#FFD43B'; ctx.fillText(label, 0, 285); }
  ctx.restore();
}
/** the eyebar macro: one link with a tiny crack at the eye, a magnifier, label */
export function eyebarMacro(k, crack, t, { y = 560 } = {}) {
  if (k <= 0) return; const a = eob(clamp(k)); ctx.save(); ctx.translate(540, y); ctx.scale(a, a); ctx.rotate(-0.08);
  // bar
  const grd = ctx.createLinearGradient(0, -60, 0, 60); grd.addColorStop(0, '#E8ECF2'); grd.addColorStop(0.5, '#A8AEB8'); grd.addColorStop(1, '#7A808C');
  ctx.fillStyle = grd; ctx.strokeStyle = INK; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(-300, -55); ctx.lineTo(220, -55); ctx.arc(300, 0, 130, Math.PI + 0.45, Math.PI - 0.45, false); ctx.lineTo(-300, 55); ctx.arc(-380, 0, 120, 0.45, -0.45, false); ctx.closePath(); ctx.fill(); ctx.stroke();
  // pin holes
  [[300, 0, 58], [-380, 0, 52]].forEach(([x, yy, r]) => { ctx.fillStyle = '#3A3E48'; ctx.beginPath(); ctx.arc(x, yy, r, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#8A8E96'; ctx.beginPath(); ctx.arc(x, yy, r * 0.62, 0, 7); ctx.fill(); });
  // the crack (lower edge of the right eye)
  if (crack > 0) { ctx.save(); ctx.strokeStyle = '#1A0A0A'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); const pts = [[300, 58], [306, 78], [298, 96], [308, 114], [302, 128]]; const n = Math.max(1, Math.floor(crack * pts.length)); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < n; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.stroke();
    ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(255,60,40,${0.5 + 0.3 * Math.sin(t * 10)})`; ctx.lineWidth = 16; ctx.stroke(); ctx.restore(); }
  ctx.restore();
}
/** a magnifying glass at (x, y) */
export function magnifier(k, x, y, r = 150) {
  if (k <= 0) return; const a = eob(clamp(k)); ctx.save(); ctx.translate(x, y); ctx.scale(a, a);
  ctx.strokeStyle = INK; ctx.lineWidth = 40; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(r * 0.72, r * 0.72); ctx.lineTo(r * 1.5, r * 1.5); ctx.stroke(); ctx.strokeStyle = '#8A4A2A'; ctx.lineWidth = 26; ctx.stroke();
  ctx.fillStyle = 'rgba(190,230,255,0.18)'; ctx.strokeStyle = INK; ctx.lineWidth = 22; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#D8DCE2'; ctx.lineWidth = 10; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.ellipse(-r * 0.4, -r * 0.45, r * 0.18, r * 0.32, 0.6, 0, 7); ctx.fill(); ctx.restore();
}
/** flashback: sepia-ish wash + film frame + label */
export function flashback(a, t, label = 'YESTERDAY') {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = 0.28 * a; ctx.fillStyle = '#C89A5A'; ctx.globalCompositeOperation = 'color'; ctx.fillRect(0, 0, 1080, 1920); ctx.restore();
  ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = 'rgba(255,245,220,0.85)'; ctx.lineWidth = 14; ctx.strokeRect(36, 36, 1008, 1848);
  for (let i = 0; i < 6; i++) { const x = (rnd(i + Math.floor(t * 12)) * 1080); ctx.fillStyle = 'rgba(255,250,230,0.12)'; ctx.fillRect(x, 0, 2, 1920); }
  ctx.restore();
}
/** check list rows (inspection) */
export function checklist(k, rows, { y = 300 } = {}) {
  if (k <= 0) return; ctx.save(); ctx.translate(540, y); const a = eob(clamp(k)); ctx.scale(a, a);
  ctx.fillStyle = 'rgba(255,253,244,0.96)'; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-330, -60, 660, rows.length * 96 + 70, 22); ctx.fill(); ctx.stroke();
  ctx.font = '900 54px Inter'; ctx.textBaseline = 'middle';
  rows.forEach((r, i) => { const q = clamp(k * rows.length - i - 0.3); const yy = i * 96 + 6; ctx.fillStyle = INK; ctx.textAlign = 'left'; ctx.fillText(r, -200, yy);
    ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.strokeRect(-290, yy - 32, 64, 64); if (q > 0) { ctx.strokeStyle = '#2E9A4A'; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-282, yy); ctx.lineTo(-262, yy + 22 * eo(q)); if (q > 0.5) ctx.lineTo(-262 + 50 * (q - 0.5) * 2, yy + 22 - 52 * (q - 0.5) * 2); ctx.stroke(); } });
  ctx.restore();
}
/** memorial candles row, n lit of total */
export function candles(n, total, t, { y = 430 } = {}) {
  ctx.save(); const cols = 12, sp = 74, x0 = 540 - (cols - 1) * sp / 2;
  for (let i = 0; i < total; i++) { const q = clamp(n - i); if (q <= 0) continue; const r = Math.floor(i / cols), c = i % cols, x = x0 + c * sp, yy = y + r * 100;
    ctx.save(); ctx.translate(x, yy); ctx.scale(eob(q), eob(q)); ctx.fillStyle = '#F4EFE4'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(-14, -10, 28, 60, 4); ctx.fill(); ctx.stroke();
    const fl = 1 + 0.15 * Math.sin(t * 13 + i); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(0, -26, 2, 0, -26, 34); g.addColorStop(0, 'rgba(255,220,140,0.9)'); g.addColorStop(1, 'rgba(255,140,40,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -26, 34, 0, 7); ctx.fill();
    ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#FFC24A'; ctx.beginPath(); ctx.ellipse(0, -24, 8, 16 * fl, 0, 0, 7); ctx.fill(); ctx.restore(); }
  ctx.restore();
}
