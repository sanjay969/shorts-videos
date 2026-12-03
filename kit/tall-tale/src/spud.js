// Potato what-if pieces (3 Dec 2026, "What Happens If You Eat Only Potatoes"): a bright daylight farm kitchen (butter-
// yellow wallpaper, red-check tablecloth, a wooden table piled with 20 cartoon potatoes, stove + steaming pot, wall
// calendar), a Washington potato-field set for the drone shot (green rows on brown soil, farmhouse, far blue mountains),
// and the 2D layer on a warm dark-brown ground: DAY chips, the 1,200-potato grid, scale dial, lab card, nutrient card.
// Generic toon, no likeness, no logos.
import * as THREE from 'three';
import * as WD from './core/world.js';
import { ctx, clamp, lerp, eo, eio, eob, rnd } from './core/lib.js';
import { INK } from './core/toon.js';
import { house } from './core/props.js';
import { barn } from './hic.js';

const M = (o) => WD.mat(o);
const bx = (w, h, d, m, x, y, z, p) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; p.add(o); return o; };
const cy = (r1, r2, h, m, x, y, z, p, s = 24) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, s), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; p.add(o); return o; };

let potT = null;
const potatoTex = () => potT || (potT = WD.canvasTex('potskin', 256, 128, (c) => { c.fillStyle = '#C08A52'; c.fillRect(0, 0, 256, 128);
  for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(${rnd(i) > 0.5 ? '120,78,40' : '230,190,130'},${0.15 + rnd(i * 3) * 0.25})`; c.beginPath(); c.ellipse(rnd(i * 7) * 256, rnd(i * 11) * 128, 2 + rnd(i * 5) * 6, 1 + rnd(i * 2) * 3, rnd(i) * 3, 0, 7); c.fill(); }
  c.fillStyle = 'rgba(80,50,25,0.7)'; for (let i = 0; i < 14; i++) { c.beginPath(); c.arc(rnd(i * 13) * 256, rnd(i * 17) * 128, 2.5, 0, 7); c.fill(); } }));
/** one cartoon potato (lumpy ellipsoid), ~0.17 m long */
export function potato(seed = 1, s = 1) {
  const g = new THREE.SphereGeometry(0.085, 20, 14); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const n = 1 + 0.12 * Math.sin(x * 40 + seed) * Math.cos(z * 37 + seed * 2) + 0.06 * Math.sin(y * 55 + seed * 3); p.setXYZ(i, x * n * 1.25, y * n * 0.78, z * n * 0.95); }
  g.computeVertexNormals(); const m = new THREE.Mesh(g, M({ map: potatoTex(), roughness: 0.9 })); m.scale.setScalar(s * (0.9 + rnd(seed) * 0.25)); m.castShadow = true; m.receiveShadow = true; m.rotation.set(rnd(seed * 3) * 0.6, rnd(seed * 5) * 6.3, rnd(seed * 7) * 0.5); return m;
}
const checkT = () => WD.canvasTex('redcheck', 256, 256, (c) => { c.fillStyle = '#FFF6E8'; c.fillRect(0, 0, 256, 256); c.fillStyle = 'rgba(214,40,57,0.55)'; for (let i = 0; i < 8; i += 2) { c.fillRect(i * 32, 0, 32, 256); c.fillRect(0, i * 32, 256, 32); } c.fillStyle = 'rgba(160,20,40,0.35)'; for (let i = 0; i < 8; i += 2) for (let j = 0; j < 8; j += 2) c.fillRect(i * 32, j * 32, 32, 32); }, [3, 2]);

/** live canvas plane (wall calendar etc.) */
function livePlane(w, h, px = 256) { const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * h / w); const g = c.getContext('2d'); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 })); m.draw = (fn) => { fn(g, c.width, c.height); t.needsUpdate = true; }; return m; }

/** kitchen: table centre (0, 0.8, -2.6) spans x -1.1..1.1, z -3.2..-2.0; cook stands at z -3.75; stove (-2.7, 0, -5.3) */
export function farmKitchen(E) {
  const R = WD.interior(E, { w: 8, depth: 6, h: 3.4, wall: '#F2CF72', motif: '#E7B94E', floor: '#A0693E', ceiling: '#FFF1CF', signText: null, picture: true, counterOn: false, litter: false, bulbs: true });
  const s = R.scene; R.window.material.color.set('#FFF4C8'); R.sun.key.intensity = 3.0; R.sun.key.color.set('#FFE7B0'); R.sun.key.target.position.set(0, 0.8, -2.6);
  s.environmentIntensity = 0.45;
  const wood = M({ map: WD.T.planks('#8A5A34', [1, 1]) }), T = new THREE.Group(); T.position.set(0, 0, -2.6); s.add(T);
  bx(2.3, 0.06, 1.3, M({ map: checkT() }), 0, 0.79, 0, T); { const sk = M({ map: checkT() }); bx(2.3, 0.42, 0.02, sk, 0, 0.58, 0.66, T); bx(2.3, 0.42, 0.02, sk, 0, 0.58, -0.66, T); bx(0.02, 0.42, 1.32, sk, 1.16, 0.58, 0, T); bx(0.02, 0.42, 1.32, sk, -1.16, 0.58, 0, T); } bx(2.2, 0.05, 1.2, wood, 0, 0.74, 0, T);
  [[-1, -0.5], [1, -0.5], [-1, 0.5], [1, 0.5]].forEach(([x, z]) => bx(0.08, 0.72, 0.08, wood, x, 0.36, z, T));
  // the pile: 20 potatoes in a mound
  const pile = new THREE.Group(); pile.position.set(0, 0.82, 0); T.add(pile); const P = [];
  for (let i = 0; i < 20; i++) { const ring = i < 9 ? 0 : i < 16 ? 1 : 2; const a = (i * 2.399) + ring; const r = [0.32, 0.18, 0.05][ring] + rnd(i) * 0.07; const p = potato(i + 1); p.position.set(Math.cos(a) * r * 1.4, 0.05 + ring * 0.09, Math.sin(a) * r); pile.add(p); P.push(p); }
  P.forEach((p) => (p.home = p.position.clone()));
  // plate + baked potato, butter dish, sour cream tub, oil bottle, salt shaker (left/front of the table)
  const plate = cy(0.17, 0.15, 0.025, M({ color: '#F8F6F0', roughness: 0.35 }), 0.75, 0.835, 0.3, T, 32); const bake = potato(99, 1.1); bake.position.set(0.75, 0.88, 0.3); T.add(bake);
  const butter = new THREE.Group(); cy(0.11, 0.1, 0.02, M({ color: '#DDE6EE', roughness: 0.3 }), 0, 0.01, 0, butter, 24); bx(0.14, 0.06, 0.08, M({ color: '#FFE48A', roughness: 0.5 }), 0, 0.05, 0, butter); butter.position.set(-0.75, 0.83, 0.32); T.add(butter);
  const sour = new THREE.Group(); cy(0.07, 0.06, 0.1, M({ color: '#FFFFFF', roughness: 0.4 }), 0, 0.05, 0, sour); cy(0.075, 0.075, 0.015, M({ color: '#3C6FB6' }), 0, 0.105, 0, sour); sour.position.set(-0.45, 0.83, 0.42); T.add(sour);
  const oil = new THREE.Group(); cy(0.04, 0.045, 0.22, new THREE.MeshStandardMaterial({ color: '#E8C040', roughness: 0.15, transparent: true, opacity: 0.85 }), 0, 0.11, 0, oil); cy(0.015, 0.015, 0.06, M({ color: '#D8343F' }), 0, 0.25, 0, oil); oil.position.set(0.95, 0.83, -0.35); T.add(oil);
  const salt = new THREE.Group(); cy(0.025, 0.03, 0.08, M({ color: '#F4F4F4' }), 0, 0.04, 0, salt); cy(0.027, 0.027, 0.02, M({ color: '#B8BCC4', metalness: 0.6 }), 0, 0.09, 0, salt); salt.position.set(1.0, 0.83, -0.12); T.add(salt);
  // stove + pot with steam, shelf, wall calendar (right of the window)
  const st = new THREE.Group(); bx(1.2, 0.9, 0.7, M({ color: '#F0EDE4', roughness: 0.4 }), 0, 0.45, 0, st); bx(1.2, 0.04, 0.7, M({ color: '#2A2A30' }), 0, 0.91, 0, st); st.position.set(-2.6, 0, -5.4); s.add(st);
  const pot = new THREE.Group(); cy(0.24, 0.22, 0.28, M({ color: '#B8402E', roughness: 0.4, metalness: 0.2 }), 0, 0.14, 0, pot); cy(0.25, 0.25, 0.02, M({ color: '#2A2A30' }), 0, 0.29, 0, pot); pot.position.set(-2.45, 0.93, -5.35); s.add(pot);
  const shelf = new THREE.Group(); bx(1.6, 0.05, 0.3, wood, 0, 0, 0, shelf); [[-0.5, '#C9603F'], [-0.2, '#3C6FB6'], [0.15, '#F2C230'], [0.5, '#5DA83E']].forEach(([x, c]) => cy(0.08, 0.08, 0.2, M({ color: c }), x, 0.12, 0, shelf, 16)); shelf.position.set(-2.6, 2.1, -5.82); s.add(shelf);
  const cal = livePlane(0.7, 0.9); cal.position.set(2.6, 2.05, -5.88); s.add(cal);
  // sacks of potatoes by the wall
  [[2.9, -4.9], [3.25, -4.4]].forEach(([x, z], i) => { const sk = new THREE.Mesh(new THREE.SphereGeometry(0.38, 16, 12), M({ map: WD.T.planks('#C9B48A', [1, 1]), roughness: 1 })); sk.scale.set(1, 1.3, 0.9); sk.position.set(x, 0.45, z); sk.castShadow = true; s.add(sk); for (let k = 0; k < 4; k++) { const p = potato(40 + i * 5 + k); p.position.set(x + (rnd(k + i) - 0.5) * 0.3, 0.95 + rnd(k * 3) * 0.05, z + (rnd(k * 7) - 0.5) * 0.2); s.add(p); } });
  return { ...R, table: T, pile: P, pileG: pile, plate, bake, butter, sour, oil, salt, pot, cal };
}

/** potato field for the drone shot: green plant rows on brown soil, a white farmhouse + red barn, far blue mountains */
export function spudField(E) {
  const scene = new THREE.Scene(); const skyM = WD.sky(scene, { top: '#3A86D8', horizon: '#D6ECF8', ground: '#C9B48A', r: 450 });
  scene.fog = new THREE.Fog('#CFE3F0', 120, 430);
  const sun = WD.sunlight(scene, E, { pos: [40, 60, 30], box: 60, hemi: 1.3 }); sun.key.shadow.mapSize.set(1024, 1024);
  const soil = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), M({ color: '#8A6440', roughness: 1 })); soil.rotation.x = -Math.PI / 2; soil.receiveShadow = true; scene.add(soil);
  const ridge = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.35, 0.9), M({ color: '#7A5634', roughness: 1 }), 120); const bush = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.55, 1), M({ color: '#4E9A3C', roughness: 0.9 }), 5200);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), S = new THREE.Vector3(); let b = 0;
  for (let r = 0; r < 120; r++) { const z = -150 + r * 2.4; m4.compose(new THREE.Vector3(0, 0.1, z), q, S.set(300, 1, 1)); ridge.setMatrixAt(r, m4);
    for (let k = 0; k < 43 && b < 5200; k++) { const x = -150 + k * 7 + (rnd(r * 50 + k) - 0.5) * 3; if (Math.abs(x - 34) < 7 && Math.abs(z - 20) < 16) continue; m4.compose(new THREE.Vector3(x, 0.55, z), q, S.set(1.6 + rnd(k + r) * 0.6, 0.8 + rnd(k * 3 + r) * 0.4, 1.0)); bush.setMatrixAt(b, m4); bush.setColorAt(b, new THREE.Color(rnd(b) > 0.5 ? '#4E9A3C' : '#5DAA44')); b++; } }
  bush.count = b; ridge.receiveShadow = true; bush.castShadow = false; bush.receiveShadow = true; scene.add(ridge, bush);
  const home = house({ wall: '#F4EFE4', roof: '#5A4A44', door: '#3C6FB6' }); home.scale.setScalar(2.2); home.position.set(30, 0, 18); home.rotation.y = -0.5; scene.add(home);
  const br = barn(); br.position.set(42, 0, 28); br.rotation.y = -0.9; scene.add(br);
  const yard = new THREE.Mesh(new THREE.CircleGeometry(16, 32), M({ color: '#7DB55A' })); yard.rotation.x = -Math.PI / 2; yard.position.set(36, 0.05, 22); yard.receiveShadow = true; scene.add(yard);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(6, 900), M({ color: '#B8A27A' })); road.rotation.x = -Math.PI / 2; road.position.set(20, 0.06, 0); scene.add(road);
  // far blue mountains (fog-free silhouettes, 2 tones)
  [['#8FA8C8', 380, 60], ['#A9BED8', 420, 46]].forEach(([c, d, h], j) => { for (let i = 0; i < 9; i++) { const a = -1.3 + i * 0.32 + j * 0.15, m = new THREE.Mesh(new THREE.ConeGeometry(70 + rnd(i + j) * 40, h + rnd(i * 3) * 30, 5), new THREE.MeshBasicMaterial({ color: c, fog: false })); m.position.set(Math.sin(a) * d, (h) / 2 - 8, -Math.cos(a) * d); scene.add(m); } });
  WD.clouds(scene, [[-80, 70, -260, 30], [60, 90, -300, 40], [160, 60, -220, 26]]);
  return { scene, sky: skyM, home };
}

// ── 2D layer ──
const oText = (txt, x, y, size, fill, lw = 18, align = 'center', font = 'Inter') => { ctx.save(); ctx.font = `900 ${size}px ${font}`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.strokeText(txt, x, y); ctx.fillStyle = fill; ctx.fillText(txt, x, y); ctx.restore(); };
/** warm dark-brown ground with a yellow glow + faint potato-skin speckle */
export function brownGround(a = 1, t = 0) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; const g = ctx.createRadialGradient(540, 760, 80, 540, 860, 1250); g.addColorStop(0, '#4A3220'); g.addColorStop(0.55, '#2C1D12'); g.addColorStop(1, '#170E08'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920);
  const o = ctx.createRadialGradient(200, 300, 10, 200, 300, 760); o.addColorStop(0, 'rgba(255,200,61,0.30)'); o.addColorStop(1, 'rgba(255,200,61,0)'); ctx.fillStyle = o; ctx.fillRect(0, 0, 1080, 1920);
  ctx.fillStyle = 'rgba(255,230,180,0.05)'; for (let i = 0; i < 180; i++) { const x = rnd(i) * 1080, y = (rnd(i * 3) * 1920 + t * 18 * (0.5 + rnd(i * 5))) % 1920; ctx.beginPath(); ctx.ellipse(x, y, 4 + rnd(i * 7) * 8, 2 + rnd(i) * 4, rnd(i * 9) * 3, 0, 7); ctx.fill(); }
  ctx.restore();
}
/** 2D cartoon potato icon */
export function spud2D(x, y, s = 1, rot = 0, a = 1) { if (a <= 0 || s <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.fillStyle = '#C8925A'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-50, 0); ctx.bezierCurveTo(-52, -34, -10, -38, 10, -30); ctx.bezierCurveTo(40, -34, 56, -14, 52, 6); ctx.bezierCurveTo(50, 32, 10, 36, -12, 30); ctx.bezierCurveTo(-40, 32, -50, 20, -50, 0); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(110,70,35,0.8)'; [[-22, -10], [14, 8], [30, -14], [-6, 16]].forEach(([dx, dy]) => { ctx.beginPath(); ctx.arc(dx, dy, 3.5, 0, 7); ctx.fill(); }); ctx.fillStyle = 'rgba(255,240,200,0.5)'; ctx.beginPath(); ctx.ellipse(-16, -16, 14, 6, -0.3, 0, 7); ctx.fill(); ctx.restore(); }
/** tear-off calendar chip: DAY n */
export function dayChip(n, k, { x = 540, y = 300, s = 1, rot = -0.04, flip = 0 } = {}) {
  const q = eob(clamp(k)); if (q <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(q * s, q * s * (1 - 0.6 * Math.sin(clamp(flip) * Math.PI)));
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.beginPath(); ctx.roundRect(-140 + 10, -150 + 14, 280, 300, 22); ctx.fill();
  ctx.fillStyle = '#FFFDF4'; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-140, -150, 280, 300, 22); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#D62839'; ctx.beginPath(); ctx.roundRect(-140, -150, 280, 92, [22, 22, 0, 0]); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FFFFFF'; ctx.font = '900 62px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('DAY', 0, -102);
  ctx.fillStyle = INK; ctx.font = `900 ${n >= 10 ? 150 : 170}px Inter`; ctx.fillText(String(n), 0, 50);
  [-80, 80].forEach((rx) => { ctx.fillStyle = '#6A6A72'; ctx.beginPath(); ctx.arc(rx, -150, 14, 0, 7); ctx.fill(); }); ctx.restore();
}
/** grid of potato icons filling up (count = how many shown of total) */
export function spudGrid(count, total, t, { y = 820, cols = 20, size = 0.42 } = {}) {
  const rows = Math.ceil(total / cols), w = 1000, gx = w / cols, gy = gx * 0.7, x0 = 540 - w / 2 + gx / 2, y0 = y - rows * gy / 2;
  for (let i = 0; i < Math.min(count, total); i++) { const c = i % cols, r = Math.floor(i / cols); const age = clamp((count - i) / 30); spud2D(x0 + c * gx, y0 + r * gy, size * eob(age), (rnd(i) - 0.5) * 0.8, 1); }
}
/** bathroom-scale dial: needle from 197 -> 176 */
export function scaleCard(k, v, t, { x = 540, y = 760 } = {}) {
  const q = eob(clamp(k)); if (q <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(q, q);
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.beginPath(); ctx.roundRect(-330 + 14, -330 + 20, 660, 660, 90); ctx.fill();
  ctx.fillStyle = '#F4F1EA'; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.roundRect(-330, -330, 660, 660, 90); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#2C3440'; ctx.beginPath(); ctx.arc(0, -40, 220, 0, 7); ctx.fill(); ctx.fillStyle = '#FFFDF4'; ctx.beginPath(); ctx.arc(0, -40, 200, 0, 7); ctx.fill();
  const ang = (val) => -Math.PI / 2 + (val - 186) / 30 * 1.9; ctx.strokeStyle = INK; ctx.fillStyle = INK; ctx.font = '800 30px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (let val = 170; val <= 202; val += 2) { const a = ang(val), big = val % 10 === 0; ctx.lineWidth = big ? 6 : 3; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 190, -40 + Math.sin(a) * 190); ctx.lineTo(Math.cos(a) * (big ? 150 : 168), -40 + Math.sin(a) * (big ? 150 : 168)); ctx.stroke(); if (big) ctx.fillText(val, Math.cos(a) * 120, -40 + Math.sin(a) * 120); }
  const a = ang(v); ctx.strokeStyle = '#D62839'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(0, -40); ctx.lineTo(Math.cos(a) * 180, -40 + Math.sin(a) * 180); ctx.stroke(); ctx.fillStyle = '#D62839'; ctx.beginPath(); ctx.arc(0, -40, 18, 0, 7); ctx.fill();
  ctx.fillStyle = '#1F1C33'; ctx.beginPath(); ctx.roundRect(-170, 220, 340, 90, 16); ctx.fill(); ctx.fillStyle = '#7CFF9A'; ctx.font = '900 64px Inter'; ctx.fillText(`${Math.round(v)} LB`, 0, 267);
  ctx.restore();
}
/** clipboard lab card: rows appear with k1/k2 */
export function labCard(k, k1, k2, { x = 540, y = 760 } = {}) {
  const q = eob(clamp(k)); if (q <= 0) return; ctx.save(); ctx.translate(x, y + (1 - q) * 80); ctx.rotate(0.03); ctx.scale(q, q);
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(-360 + 16, -400 + 22, 720, 800);
  ctx.fillStyle = '#8A5A34'; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-360, -400, 720, 800, 26); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FFFDF4'; ctx.fillRect(-320, -330, 640, 700); ctx.strokeRect(-320, -330, 640, 700);
  ctx.fillStyle = '#B8BCC4'; ctx.beginPath(); ctx.roundRect(-120, -430, 240, 90, 18); ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK; ctx.font = '900 54px Inter'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('BLOOD WORK', -280, -255); ctx.fillRect(-280, -210, 560, 6);
  ctx.font = '700 30px "Courier New", monospace'; ctx.fillStyle = '#6A6A72'; ctx.fillText('DAY 60 vs DAY 1', -280, -170);
  const row = (kk, yy, label, val, col) => { const r = eob(clamp(kk)); if (r <= 0) return; ctx.save(); ctx.translate(0, yy); ctx.scale(r, r); ctx.fillStyle = INK; ctx.font = '900 46px Inter'; ctx.textAlign = 'left'; ctx.fillText(label, -280, -30);
    ctx.fillStyle = col; ctx.font = '900 76px Inter'; ctx.fillText(val, -280, 45); ctx.restore(); };
  row(k1, -40, 'CHOLESTEROL', '▼ 67 POINTS', '#D62839'); row(k2, 200, 'BLOOD SUGAR', '104 → 94', '#2F9E5A');
  ctx.restore();
}
/** nutrient card: HAS (C, potassium) vs LACKS (A, B12); kx = the red X stamps */
export function nutrientCard(k, kx, { x = 540, y = 740 } = {}) {
  const q = eob(clamp(k)); if (q <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(q, q);
  const col = (cx, head, hc, items, mark, mk) => { ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.beginPath(); ctx.roundRect(cx - 230 + 12, -330 + 16, 460, 640, 30); ctx.fill();
    ctx.fillStyle = '#FFFDF4'; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(cx - 230, -330, 460, 640, 30); ctx.fill(); ctx.stroke();
    ctx.fillStyle = hc; ctx.beginPath(); ctx.roundRect(cx - 230, -330, 460, 110, [30, 30, 0, 0]); ctx.fill(); ctx.stroke(); oText(head, cx, -275, 64, '#FFFFFF', 12);
    items.forEach((it, i) => { const yy = -120 + i * 200; ctx.fillStyle = INK; ctx.font = '900 56px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(it, cx, yy);
      const m = eob(clamp(mk * 2 - i * 0.6)); if (m > 0) { ctx.save(); ctx.translate(cx + 150, yy - 50); ctx.scale(m, m); oText(mark, 0, 0, 90, mark === '✓' ? '#2FE07A' : '#FF3B30', 14); ctx.restore(); } }); };
  col(-245, 'HAS', '#2F9E5A', ['VITAMIN C', 'POTASSIUM', 'PROTEIN'], '✓', clamp(k * 1.5 - 0.3)); col(245, 'LACKS', '#D62839', ['VITAMIN A', 'B12', 'CALCIUM'], '✗', kx);
  ctx.restore();
}
