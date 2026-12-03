// Human-cargo pieces (3 Dec 2026, "$550 to Fly Home in a Wooden Crate (Part 1)"): the 42x36x15-inch wooden crate (front
// panel can turn see-through for an x-ray look, slats for the eyes), a dark cargo-plane hold (ribbed fuselage, roller
// floor, netted pallets, amber lights), a New York warehouse, a night tarmac with a generic cargo jet, a sunny Texas
// house (porch, white delivery van, hand truck), and the 2D layer: shipping label, airport-code route board + hour
// counter, freight bill, stencil cover text, eyes in the slats. Generic toons, no airline/courier logos.
import * as THREE from 'three';
import * as WD from './core/world.js';
import { ctx, clamp, lerp, eo, eio, eob, rnd } from './core/lib.js';
import { INK } from './core/toon.js';
import { house } from './core/props.js';

const M = (o) => WD.mat(o);
const bx = (w, h, d, m, x, y, z, p) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; p.add(o); return o; };
const tex = (key, w, h, fn, rep) => WD.canvasTex(key, w, h, fn, rep);
export const CR = { w: 0.91, h: 1.07, d: 0.38 };    // 36 in wide, 42 in tall, 15 in deep (standing upright)

const slatT = (label) => tex('slat' + label, 512, 600, (c) => { c.fillStyle = '#B68A58'; c.fillRect(0, 0, 512, 600); for (let i = 0; i < 6; i++) { const y = i * 100; c.fillStyle = i % 2 ? '#B07E4C' : '#BE9262'; c.fillRect(0, y + 4, 512, 92); c.fillStyle = 'rgba(70,40,20,0.85)'; c.fillRect(0, y + 94, 512, 8);
  for (let k = 0; k < 6; k++) { c.strokeStyle = 'rgba(110,70,40,0.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, y + 14 + k * 14 + rnd(i * 9 + k) * 6); c.bezierCurveTo(170, y + 10 + k * 14, 340, y + 22 + k * 14, 512, y + 14 + k * 14); c.stroke(); } }
  c.fillStyle = '#5A3A22'; [[30, 30], [482, 30], [30, 570], [482, 570]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 7, 0, 7); c.fill(); });
  c.strokeStyle = '#6A4428'; c.lineWidth = 26; c.strokeRect(13, 13, 486, 574);
  if (label) { c.save(); c.translate(150, 420); c.rotate(-0.06); c.fillStyle = '#F4F1E6'; c.fillRect(-90, -60, 200, 130); c.fillStyle = '#D62839'; c.fillRect(-90, -60, 200, 26); c.fillStyle = '#2A2A30'; c.font = '700 15px Courier New'; ['SHIP TO: DeSOTO TX', 'CONTENTS:', 'COMPUTER, CLOTHES'].forEach((l, i) => c.fillText(l, -80, -12 + i * 24)); c.restore();
    c.fillStyle = 'rgba(30,24,20,0.8)'; c.font = '900 40px Courier New'; c.textAlign = 'center'; c.fillText('THIS SIDE UP', 256, 110); c.beginPath(); c.moveTo(256, 140); c.lineTo(236, 180); c.lineTo(276, 180); c.fill(); } });

/** the crate: group; .front (front panel mesh), .xray(a) makes the front see-through; .lid (top) */
export function crate() {
  const g = new THREE.Group(); const side = M({ map: slatT(false), roughness: 0.85 }); const fr = new THREE.MeshStandardMaterial({ map: slatT(true), roughness: 0.85, transparent: true });
  const { w, h, d } = CR; bx(w, h, 0.03, side, 0, h / 2, -d / 2, g); bx(0.03, h, d, side, -w / 2, h / 2, 0, g); bx(0.03, h, d, side, w / 2, h / 2, 0, g); bx(w, 0.03, d, side, 0, 0.015, 0, g);
  const front = bx(w, h, 0.03, fr, 0, h / 2, d / 2, g); const lidP = new THREE.Group(); lidP.position.set(0, h, -d / 2); g.add(lidP); const lid = bx(w, 0.03, d, side, 0, 0, d / 2, lidP);
  const dark = new THREE.Mesh(new THREE.BoxGeometry(w - 0.06, h - 0.06, d - 0.06), new THREE.MeshBasicMaterial({ color: '#120C08' })); dark.position.y = h / 2; g.add(dark);
  g.front = front; g.lidP = lidP; g.dark = dark; g.xray = (a) => { fr.opacity = 1 - a * 0.85; fr.depthWrite = a < 0.5; dark.visible = a < 0.3; }; g.open = (k) => { lidP.rotation.x = -k * 1.9; };
  return g;
}

/** cargo hold: fuselage along z, floor y 0, radius 2.7; crate at origin; returns lights for a swing */
export function cargoHold(E) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#07050A'); scene.environment = E.envMap; scene.environmentIntensity = 0.25; scene.fog = new THREE.Fog('#120C08', 6, 22);
  const skin = new THREE.Mesh(new THREE.CylinderGeometry(2.7, 2.7, 30, 40, 1, true), M({ color: '#5A5650', roughness: 0.6, metalness: 0.4, side: THREE.BackSide })); skin.rotation.x = Math.PI / 2; skin.position.y = 1.0; scene.add(skin);
  for (let z = -14; z <= 14; z += 0.9) { const r = new THREE.Mesh(new THREE.TorusGeometry(2.62, 0.05, 6, 40, Math.PI * 1.3), M({ color: '#3A3836', metalness: 0.6, roughness: 0.4 })); r.position.set(0, 1.0, z); r.rotation.z = -0.15 * Math.PI; scene.add(r); }
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 30), M({ map: tex('rollerfloor', 256, 256, (c) => { c.fillStyle = '#3A3A3E'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#6A6A70'; for (let x of [40, 128, 216]) for (let y = 0; y < 256; y += 32) { c.beginPath(); c.roundRect(x - 10, y + 4, 20, 22, 6); c.fill(); } }, [2, 14]), roughness: 0.7, metalness: 0.3 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; scene.add(fl);
  // pallets of boxes wrapped + nets
  const wrap = M({ color: '#C8B898', roughness: 0.5 }), boxM = [M({ map: WD.T.planks('#9A7A58', [1, 1]) }), M({ color: '#B89A70' })];
  [[-1.1, -2.2], [1.1, -2.6], [-1.1, 2.6], [1.0, 3.2], [-1.0, -5.2], [1.1, -6.0], [0, -8.5], [-1, 6]].forEach(([x, z], i) => { const g = new THREE.Group(); bx(1.3, 0.14, 1.3, M({ map: WD.T.planks('#7A5A3A', [1, 1]) }), 0, 0.07, 0, g); for (let k = 0; k < 4 + (i % 3); k++) bx(0.55 + rnd(i * 5 + k) * 0.2, 0.4 + rnd(k + i) * 0.25, 0.55, boxM[k % 2], -0.32 + (k % 2) * 0.62, 0.38 + Math.floor(k / 2) * 0.5, -0.3 + ((k >> 1) % 2) * 0.5, g);
    const net = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.36, 1.5, 1.36, 3, 4, 3)), new THREE.LineBasicMaterial({ color: '#2A2A2A' })); net.position.y = 0.78; g.add(net); g.position.set(x, 0, z); g.rotation.y = (rnd(i) - 0.5) * 0.2; scene.add(g); });
  scene.add(new THREE.HemisphereLight('#FFD8A0', '#2A1A10', 0.55));
  const lights = []; for (let z = -9; z <= 9; z += 4.5) { const l = new THREE.PointLight('#FFB45A', 7, 7, 1.6); l.position.set(0, 3.1, z); scene.add(l); lights.push(l); const b = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.06, 0.2), new THREE.MeshStandardMaterial({ color: '#111', emissive: '#FFB45A', emissiveIntensity: 1.6 })); b.position.set(0, 3.25, z); scene.add(b); }
  const key = new THREE.SpotLight('#FFC070', 22, 10, 0.6, 0.6, 1.4); key.position.set(0.6, 3.1, 1.2); key.target.position.set(0, 0.5, 0); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); scene.add(key, key.target);
  return { scene, lights, key };
}

/** New York warehouse: shelves of boxes, packing table, cold fluorescent light */
export function warehouse(E) {
  const R = WD.interior(E, { w: 9, depth: 8, h: 4.2, wall: '#7A8494', motif: '#6E7888', floor: '#6A6A70', ceiling: '#3A3E48', signText: 'SHIPPING · RECEIVING', picture: false, counterOn: false, litter: false, bulbs: false });
  const s = R.scene; R.window.material.color.set('#9FB0C8'); R.sun.key.intensity = 1.2; R.sun.key.color.set('#C8D4E8');
  [[-3.6, -4], [3.6, -4], [-3.6, -6.5], [3.6, -6.5]].forEach(([x, z], j) => { const sh = new THREE.Group(); const st = M({ color: '#3A4A6A', metalness: 0.5, roughness: 0.4 }); [-0.9, 0.9].forEach((dx) => bx(0.08, 3, 0.08, st, dx, 1.5, 0, sh)); [0.4, 1.4, 2.4].forEach((y, l) => { bx(1.9, 0.06, 0.8, st, 0, y, 0, sh); for (let k = 0; k < 3; k++) bx(0.5, 0.45 + rnd(j + k + l) * 0.2, 0.55, M({ map: WD.T.planks(['#B89A70', '#A8865C', '#C8A878'][k], [1, 1]) }), -0.6 + k * 0.6, y + 0.28, 0, sh); }); sh.position.set(x, 0, z); sh.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; s.add(sh); });
  [[-1, 3.2], [1, 3.2], [0, 3.2]].forEach(([x, y]) => { const f = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.05, 0.2), new THREE.MeshStandardMaterial({ color: '#111', emissive: '#E8F0FF', emissiveIntensity: 1.4 })); f.position.set(x * 2.2, 4.1, -3 + x); s.add(f); const l = new THREE.PointLight('#DDE8FF', 5, 9, 1.4); l.position.set(x * 2.2, 3.8, -3 + x); s.add(l); });
  return R;
}

/** night tarmac: cargo jet (generic white), runway lights, a tug */
export function tarmac(E) {
  const scene = new THREE.Scene(); const sky = WD.sky(scene, { top: '#05070F', horizon: '#2A2440', ground: '#0A0A10', r: 450 }); scene.fog = new THREE.Fog('#1A1830', 40, 380);
  scene.add(new THREE.HemisphereLight('#7A86C0', '#141018', 1.0)); const moon = new THREE.DirectionalLight('#B8C4F0', 1.2); moon.position.set(-30, 40, 20); moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024); Object.assign(moon.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40 }); scene.add(moon);
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), M({ color: '#22242A', roughness: 0.9 })); gr.rotation.x = -Math.PI / 2; gr.receiveShadow = true; scene.add(gr);
  const stripe = M({ color: '#D8D4C0' }); for (let x = -300; x < 300; x += 12) bx(6, 0.02, 0.4, stripe, x, 0.01, 0, scene);
  const lt = new THREE.InstancedMesh(new THREE.SphereGeometry(0.18, 8, 6), new THREE.MeshStandardMaterial({ color: '#111', emissive: '#FFD27A', emissiveIntensity: 2.2 }), 200); const m4 = new THREE.Matrix4(); for (let i = 0; i < 200; i++) { m4.makeTranslation(-400 + (i % 100) * 8, 0.2, i < 100 ? -14 : 14); lt.setMatrixAt(i, m4); } scene.add(lt);
  const jet = new THREE.Group(); const body = M({ color: '#E8E8EC', roughness: 0.35, metalness: 0.2 }); const fus = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 34, 28), body); fus.rotation.z = Math.PI / 2; fus.position.y = 3.6; fus.castShadow = true; jet.add(fus);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(2.2, 24, 16), body); nose.scale.set(2, 1, 1); nose.position.set(17, 3.6, 0); jet.add(nose); const tl = new THREE.Mesh(new THREE.ConeGeometry(2.2, 8, 24), body); tl.rotation.z = Math.PI / 2; tl.position.set(-21, 4.2, 0); jet.add(tl);
  bx(8, 0.4, 36, body, 1, 2.6, 0, jet); const fin = bx(5, 7, 0.4, M({ color: '#3A5A8A' }), -21, 8.5, 0, jet); fin.rotation.z = 0.35; bx(4, 0.3, 12, body, -21, 5, 0, jet);
  [-7, 7].forEach((z) => { const e = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 4.4, 20), M({ color: '#B8B8C0', metalness: 0.5 })); e.rotation.z = Math.PI / 2; e.position.set(3, 1.6, z); jet.add(e); });
  bx(34, 0.5, 4.42, M({ color: '#3A5A8A' }), 0, 3.0, 0, jet); for (let x = -12; x < 14; x += 1.1) [-1, 1].forEach((s) => { const w = new THREE.Mesh(new THREE.CircleGeometry(0.22, 10), new THREE.MeshStandardMaterial({ color: '#111', emissive: '#FFE0A0', emissiveIntensity: 0.9 })); w.position.set(x, 4.4, s * 2.21); w.rotation.y = s > 0 ? 0 : Math.PI; jet.add(w); });
  const door = bx(2.6, 2.2, 0.04, new THREE.MeshStandardMaterial({ color: '#2A1A10', emissive: '#C8823A', emissiveIntensity: 0.35 }), -6, 3.8, 2.2, jet);
  jet.position.set(0, 0, 0); scene.add(jet);
  const tug = new THREE.Group(); bx(2.4, 1.0, 1.6, M({ color: '#F2C230' }), 0, 0.7, 0, tug); bx(0.9, 0.9, 1.4, M({ color: '#1E2430' }), -0.6, 1.6, 0, tug); tug.position.set(-6, 0, 7); scene.add(tug);
  return { scene, sky, jet };
}

/** sunny Texas house: porch, lawn, driveway, white van, hand truck */
export function texasHouse(E) {
  const scene = new THREE.Scene(); const sky = WD.sky(scene, { top: '#2E7FD8', horizon: '#CDE8F6', ground: '#C9B48A', r: 440 }); WD.clouds(scene, [[-40, 40, -120, 18], [50, 55, -150, 24]]);
  const sun = WD.sunlight(scene, E, { pos: [10, 14, 10], box: 14, hemi: 1.25 }); sun.key.target.position.set(0, 0, 2);
  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), M({ map: WD.T.grass('#7DB24A', [80, 80]) })); lawn.rotation.x = -Math.PI / 2; lawn.receiveShadow = true; scene.add(lawn);
  const drive = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 14), M({ color: '#C8C2B4', roughness: 0.9 })); drive.rotation.x = -Math.PI / 2; drive.position.set(4.8, 0.02, 7); drive.receiveShadow = true; scene.add(drive);
  const walk = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 6), M({ color: '#D8D2C4' })); walk.rotation.x = -Math.PI / 2; walk.position.set(0, 0.02, 7.5); scene.add(walk);
  const h = house({ wall: '#E8D8C0', roof: '#7A4A3A', door: '#8A2E2E' }); scene.add(h);
  const van = new THREE.Group(); bx(2.0, 2.2, 4.6, M({ color: '#F4F4F2', roughness: 0.4 }), 0, 1.4, 0, van); bx(1.9, 1.0, 1.2, M({ color: '#F4F4F2' }), 0, 0.9, 2.8, van); bx(1.7, 0.6, 0.05, M({ color: '#7FA8C8', roughness: 0.1 }), 0, 1.65, 2.3, van);
  [[-0.95, 1.6], [0.95, 1.6], [-0.95, -1.4], [0.95, -1.4]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.28, 16), M({ color: '#1E1E24' })); w.rotation.z = Math.PI / 2; w.position.set(x, 0.42, z); van.add(w); });
  van.position.set(4.8, 0, 9.5); van.rotation.y = Math.PI; scene.add(van);
  [[-4, 6], [-6, 3], [7, 2]].forEach(([x, z], i) => { const t = WD.tree(1.2, '#4E9A3C', 'round'); t.position.set(x, 0, z - 4); scene.add(t); });
  return { scene, sky, house: h, van };
}

// ── 2D layer ──
const oText = (txt, x, y, size, fill, lw = 18, font = 'Inter', w = 900) => { ctx.save(); ctx.font = `${w} ${size}px ${font}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = lw; ctx.strokeStyle = '#0A0806'; ctx.strokeText(txt, x, y); ctx.fillStyle = fill; ctx.fillText(txt, x, y); ctx.restore(); };
/** stencil spray-paint text (cover) */
export function stencil(txt, x, y, size, k, { col = '#F2EEE4', rot = -0.03 } = {}) {
  const q = eob(clamp(k)); if (q <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(q, q); ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillText(txt, 6, 10); ctx.fillStyle = col; ctx.fillText(txt, 0, 0);
  ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = '#000'; const w = ctx.measureText(txt).width; for (let i = 0; i < 9; i++) ctx.fillRect(-w / 2 + (i + 0.5) * w / 9.4, -size * 0.55, size * 0.06, size * 0.22); ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 0.25; ctx.fillStyle = col; for (let i = 0; i < 60; i++) { ctx.beginPath(); ctx.arc((rnd(i) - 0.5) * w * 1.1, (rnd(i * 3) - 0.5) * size * 1.2, 1 + rnd(i * 7) * 3, 0, 7); ctx.fill(); } ctx.restore();
}
/** shipping label (document close-up) */
export function shipLabel(k, tick, { x = 540, y = 760, s = 1, rot = -0.03 } = {}) {
  const q = eob(clamp(k)); if (q <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(q * s, q * s);
  const W = 860, H = 1000; ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(-W / 2 + 16, -H / 2 + 22, W, H); ctx.fillStyle = '#F4F1E6'; ctx.fillRect(-W / 2, -H / 2, W, H);
  ctx.fillStyle = '#D62839'; ctx.fillRect(-W / 2, -H / 2, W, 120); oText('AIR FREIGHT', 0, -H / 2 + 62, 70, '#FFFFFF', 0);
  ctx.fillStyle = '#2A2A30'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.font = '700 40px "Courier New", monospace';
  [['FROM:', 'NEW YORK, NY'], ['TO:', 'DeSOTO, TX'], ['PIECES:', '1 WOODEN CRATE'], ['SIZE:', '42 x 36 x 15 IN']].forEach(([a, b], i) => { ctx.fillStyle = '#6A6A72'; ctx.fillText(a, -W / 2 + 50, -H / 2 + 200 + i * 80); ctx.fillStyle = '#2A2A30'; ctx.fillText(b, -W / 2 + 260, -H / 2 + 200 + i * 80); });
  ctx.fillStyle = '#2A2A30'; ctx.font = '900 46px Inter'; ctx.fillText('CONTENTS:', -W / 2 + 50, 40); ctx.fillRect(-W / 2 + 50, 75, W - 100, 4);
  ctx.font = '700 70px "Courier New", monospace'; ctx.fillStyle = '#1A3A8A'; ctx.fillText('COMPUTER', -W / 2 + 120, 160); ctx.fillText('& CLOTHES', -W / 2 + 120, 250);
  [[0, 160], [0, 250]].forEach(([_, yy], i) => { ctx.strokeStyle = '#2A2A30'; ctx.lineWidth = 5; ctx.strokeRect(-W / 2 + 50, yy - 26, 52, 52); const c = clamp(tick * 2 - i); if (c > 0) { ctx.strokeStyle = '#1A3A8A'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-W / 2 + 58, yy); ctx.lineTo(-W / 2 + 58 + 14 * Math.min(1, c * 2), yy + 16 * Math.min(1, c * 2)); if (c > 0.5) ctx.lineTo(-W / 2 + 72 + 30 * (c - 0.5) * 2, yy + 16 - 40 * (c - 0.5) * 2); ctx.stroke(); } });
  ctx.fillStyle = '#2A2A30'; for (let i = 0; i < 40; i++) ctx.fillRect(-W / 2 + 60 + i * 18, H / 2 - 150, rnd(i) > 0.5 ? 10 : 5, 90); ctx.restore();
}
/** airport-code route: stops light up in turn; a plane icon travels; hour counter */
export function routeBoard(k, prog, hours, t, { y = 640 } = {}) {
  const q = eob(clamp(k)); if (q <= 0) return; ctx.save(); ctx.translate(540, y); ctx.scale(q, q);
  const stops = [['JFK', 'NEW YORK'], ['EWR', 'NEWARK'], ['IAG', 'NIAGARA FALLS'], ['FWA', 'FORT WAYNE'], ['DFW', 'DALLAS']];
  const P = stops.map((_, i) => [-330 + (i % 2) * 660 * 0 + [-330, 330, -330, 330, -330][i] + 330, -420 + i * 210]).map(([x, yy], i) => [[-300, 300, -300, 300, -300][i] * 0.85, yy]);
  ctx.strokeStyle = 'rgba(255,180,90,0.35)'; ctx.lineWidth = 10; ctx.setLineDash([24, 18]); ctx.beginPath(); P.forEach(([x, yy], i) => (i ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy))); ctx.stroke(); ctx.setLineDash([]);
  const seg = prog * (P.length - 1), si = Math.min(P.length - 2, Math.floor(seg)), f = seg - si; ctx.strokeStyle = '#FFB45A'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]); for (let i = 1; i <= si; i++) ctx.lineTo(P[i][0], P[i][1]); const cx = lerp(P[si][0], P[si + 1][0], f), cy = lerp(P[si][1], P[si + 1][1], f); ctx.lineTo(cx, cy); ctx.stroke();
  stops.forEach(([code, city], i) => { const on = seg >= i - 0.02; const [x, yy] = P[i]; ctx.fillStyle = on ? '#FFB45A' : '#2A2420'; ctx.strokeStyle = '#0A0806'; ctx.lineWidth = 7; ctx.beginPath(); ctx.roundRect(x - 120, yy - 52, 240, 104, 18); ctx.fill(); ctx.stroke(); oText(code, x, yy - 4, 64, on ? '#1A1006' : '#8A7A6A', 0); ctx.fillStyle = on ? '#F2EEE4' : '#7A6A5A'; ctx.font = '800 26px Inter'; ctx.textAlign = 'center'; ctx.fillText(city + (i === 0 ? ' (TRUCK)' : ''), x, yy + 72); });
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(Math.atan2(P[si + 1][1] - P[si][1], P[si + 1][0] - P[si][0])); ctx.fillStyle = '#F2EEE4'; ctx.strokeStyle = '#0A0806'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(40, 0); ctx.lineTo(-30, -12); ctx.lineTo(-20, 0); ctx.lineTo(-30, 12); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillRect(-10, -34, 16, 68); ctx.strokeRect(-10, -34, 16, 68); ctx.restore();
  ctx.restore(); if (hours >= 0) { ctx.save(); ctx.fillStyle = 'rgba(10,8,6,0.85)'; ctx.beginPath(); ctx.roundRect(300, 1130, 480, 130, 20); ctx.fill(); oText(`${Math.round(hours)} HRS`, 540, 1196, 96, '#FFB45A', 0); ctx.restore(); }
}
/** freight bill with $550 + BILLED TO EMPLOYER stamp */
export function freightBill(k, stampK, { y = 740 } = {}) {
  const q = eob(clamp(k)); if (q <= 0) return; ctx.save(); ctx.translate(540, y + (1 - q) * 100); ctx.rotate(0.03); ctx.scale(q, q);
  const W = 760, H = 820; ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(-W / 2 + 16, -H / 2 + 20, W, H); ctx.fillStyle = '#EEF0E8'; ctx.fillRect(-W / 2, -H / 2, W, H); ctx.fillStyle = '#2A2A30'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.font = '900 56px Inter'; ctx.fillText('FREIGHT BILL', -W / 2 + 50, -H / 2 + 80); ctx.fillRect(-W / 2 + 50, -H / 2 + 125, W - 100, 5); ctx.font = '700 36px "Courier New", monospace';
  [['ITEM', '1 CRATE'], ['ROUTE', 'NY → DALLAS'], ['SERVICE', 'OVERNIGHT AIR']].forEach(([a, b], i) => { ctx.fillStyle = '#6A6A72'; ctx.fillText(a, -W / 2 + 50, -H / 2 + 200 + i * 70); ctx.fillStyle = '#2A2A30'; ctx.fillText(b, -W / 2 + 280, -H / 2 + 200 + i * 70); });
  ctx.fillStyle = '#2A2A30'; ctx.fillRect(-W / 2 + 50, 40, W - 100, 4); ctx.font = '900 50px Inter'; ctx.fillText('TOTAL', -W / 2 + 50, 120); oText('$550', W / 2 - 170, 120, 130, '#1A8A4A', 0);
  const s = eob(clamp(stampK)); if (s > 0) { ctx.save(); ctx.translate(0, 290); ctx.rotate(-0.12); const sc = lerp(2.2, 1, s); ctx.scale(sc, sc); ctx.globalAlpha = clamp(s * 1.5); ctx.strokeStyle = '#C8283A'; ctx.lineWidth = 9; ctx.strokeRect(-300, -60, 600, 120); ctx.fillStyle = '#C8283A'; ctx.font = '900 48px Inter'; ctx.textAlign = 'center'; ctx.fillText('BILLED TO EMPLOYER', 0, 4); ctx.restore(); }
  ctx.restore();
}
/** eyes glinting in a dark slat gap (2D, screen space) */
export function slatEyes(x, y, k, t, s = 1) { if (k <= 0) return; const bl = ((t % 2.6) < 0.12) ? 0.1 : 1; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = clamp(k); ctx.fillStyle = '#0E0806'; ctx.beginPath(); ctx.roundRect(-150, -26, 300, 52, 10); ctx.fill();
  [-44, 44].forEach((dx) => { const g = ctx.createRadialGradient(dx, 0, 2, dx, 0, 40); g.addColorStop(0, 'rgba(255,240,210,0.5)'); g.addColorStop(1, 'rgba(255,240,210,0)'); ctx.fillStyle = g; ctx.fillRect(dx - 40, -40, 80, 80); ctx.fillStyle = '#F4EEE0'; ctx.beginPath(); ctx.ellipse(dx, 0, 22, 13 * bl, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#1A1210'; ctx.beginPath(); ctx.arc(dx + Math.sin(t * 1.3) * 5, 0, 8 * bl, 0, 7); ctx.fill(); ctx.fillStyle = '#FFF'; ctx.beginPath(); ctx.arc(dx + 3, -3, 3 * bl, 0, 7); ctx.fill(); }); ctx.restore(); }
export { oText };
