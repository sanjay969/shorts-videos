// Vacuum-chamber pieces (2 Dec 2026, "What Happens If Your Spacesuit Fails"): a generic 1960s steel test chamber
// (cylindrical, ribbed, grated floor, porthole, hatch, cold strip lights, red warning beacon), a suit-hose umbilical that
// can pop loose, a generic night space-center campus for drone shots, a 1960s control room, a suited cut-out (Tall Tale
// toon + 2D bubble helmet), and the 2D layer: POV visor with gloves, countdown timer, steel ground, altitude meter,
// vessel card, myth card, clock card, bubbles, frost jet, air streaks. No NASA logos, nothing copied from real photos.
import * as THREE from 'three';
import * as WD from './core/world.js';
import { ctx, clamp, lerp, eo, eio, eob, rnd } from './core/lib.js';
import { Toon, drawToon, INK } from './core/toon.js';

const M = (o) => WD.mat(o);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const bx = (w, h, d, m, x, y, z, p) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; p.add(o); return o; };
const tex = (key, w, h, fn) => WD.canvasTex(key, w, h, fn);
const glow = (c, k = 1.2) => new THREE.MeshStandardMaterial({ color: '#111', emissive: c, emissiveIntensity: k });

const steelT = () => tex('steelpanel', 256, 256, (c) => { c.fillStyle = '#56687C'; c.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(${rnd(i) > 0.5 ? '220,235,255' : '10,20,30'},${0.03 + rnd(i * 3) * 0.04})`; c.fillRect(rnd(i * 7) * 256, rnd(i * 11) * 256, 1 + rnd(i) * 3, 6 + rnd(i * 5) * 20); }
  c.strokeStyle = '#2E3A48'; c.lineWidth = 5; c.strokeRect(2, 2, 252, 252); c.beginPath(); c.moveTo(0, 128); c.lineTo(256, 128); c.stroke();
  c.fillStyle = '#9FB2C6'; for (let k = 0; k < 8; k++) { [[12 + k * 33, 10], [12 + k * 33, 118], [12 + k * 33, 138], [12 + k * 33, 246]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 3, 0, 7); c.fill(); }); } });
const grateT = () => tex('grate', 256, 256, (c) => { c.fillStyle = '#20262E'; c.fillRect(0, 0, 256, 256); c.strokeStyle = '#6A7888'; c.lineWidth = 7; for (let i = 0; i <= 256; i += 32) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 256); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(256, i); c.stroke(); } });

/** the chamber: radius 6, height 9, centre at origin. Test stand at the centre; porthole at -z; hatch at +x; hose valve box at (2.6, 1.3, -1.2) */
export function chamber(E) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#05070C'); scene.environment = E.envMap; scene.environmentIntensity = 0.45;
  scene.fog = new THREE.Fog('#0B1622', 9, 26);
  const st = steelT(); st.wrapS = st.wrapT = THREE.RepeatWrapping; st.repeat.set(10, 4);
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, 9, 64, 1, true), M({ map: st, color: '#8EA2B8', metalness: 0.55, roughness: 0.42, side: THREE.BackSide })); wall.position.y = 4.5; wall.receiveShadow = true; scene.add(wall);
  [0.6, 2.6, 4.6, 6.6, 8.4].forEach((y) => { const r = new THREE.Mesh(new THREE.TorusGeometry(5.92, 0.09, 8, 72), M({ color: '#3A4858', metalness: 0.7, roughness: 0.35 })); r.rotation.x = Math.PI / 2; r.position.y = y; scene.add(r); });
  const gt = grateT(); gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(9, 9);
  const fl = new THREE.Mesh(new THREE.CircleGeometry(6, 64), M({ map: gt, metalness: 0.6, roughness: 0.5 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; scene.add(fl);
  const ceil = new THREE.Mesh(new THREE.CircleGeometry(6, 64), M({ color: '#2A3440', metalness: 0.5 })); ceil.rotation.x = Math.PI / 2; ceil.position.y = 9; scene.add(ceil);
  // vertical cold strip lights around the wall
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + 0.3; const s = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.2, 0.06), glow('#DDEBFF', 1.5)); s.position.set(Math.sin(a) * 5.8, 4.6, Math.cos(a) * 5.8); s.lookAt(0, 4.6, 0); scene.add(s); }
  // ring of ceiling lamps
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; const l = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.12, 20), glow('#E8F2FF', 1.6)); l.position.set(Math.sin(a) * 3, 8.9, Math.cos(a) * 3); scene.add(l); }
  // porthole to the control room (-z) and the big hatch (+x)
  const port = new THREE.Group(); port.position.set(0, 2.2, -5.85); scene.add(port);
  const pr = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.14, 12, 40), M({ color: '#7E8A96', metalness: 0.8, roughness: 0.3 })); port.add(pr);
  const portT = tex('portview', 256, 256, (c) => { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#3A5A7E'); g.addColorStop(1, '#8AB4D8'); c.fillStyle = g; c.fillRect(0, 0, 256, 256);
    c.fillStyle = '#2A3E54'; c.fillRect(0, 196, 256, 60); c.fillStyle = '#101820'; c.beginPath(); c.arc(168, 168, 19, 0, 7); c.fill(); c.beginPath(); c.ellipse(168, 236, 44, 46, 0, Math.PI, 0); c.fill(); c.fillStyle = '#FFE8B0'; c.beginPath(); c.arc(60, 150, 10, 0, 7); c.fill();
    for (let k = 0; k < 7; k++) { c.fillStyle = ['#FF5040', '#FFD43B', '#40E080'][k % 3]; c.fillRect(20 + k * 32, 236, 12, 8); } c.fillStyle = 'rgba(255,255,255,0.25)'; c.beginPath(); c.ellipse(80, 60, 70, 24, -0.5, 0, 7); c.fill(); });
  const pw = new THREE.Mesh(new THREE.CircleGeometry(0.72, 40), new THREE.MeshStandardMaterial({ color: '#FFFFFF', map: portT, emissive: '#FFFFFF', emissiveMap: portT, emissiveIntensity: 0.6, roughness: 0.05 })); pw.position.z = -0.03; port.add(pw);
  const hatch = new THREE.Group(); hatch.position.set(5.85, 1.9, 0); hatch.rotation.y = -Math.PI / 2; scene.add(hatch);
  const hd = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.2, 40), M({ color: '#6C7C8E', metalness: 0.7, roughness: 0.35 })); hd.rotation.x = Math.PI / 2; hatch.add(hd);
  const hr = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.16, 12, 48), M({ color: '#3A4858', metalness: 0.8 })); hatch.add(hr);
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.06, 8, 24), M({ color: '#B8342C', metalness: 0.4 })); wheel.position.z = 0.2; hatch.add(wheel);
  // red warning beacon on the wall near the porthole
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 10), glow('#FF2A1A', 0.2)); beacon.position.set(-1.6, 3.4, -5.7); scene.add(beacon);
  const redL = new THREE.PointLight('#FF3020', 0, 14, 1.4); redL.position.set(-1.4, 3.2, -5.2); scene.add(redL);
  // pipes + valve box (the hose comes from here)
  [[-3.5, -4.5], [3.8, -4.2], [-5.0, 2.8]].forEach(([x, z], i) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 9, 10), M({ color: ['#B8A040', '#8A96A4', '#8A96A4'][i], metalness: 0.6, roughness: 0.35 })); p.position.set(x, 4.5, z); scene.add(p); });
  const valve = bx(0.7, 0.9, 0.5, M({ color: '#4A5868', metalness: 0.6, roughness: 0.4 }), 2.7, 1.3, -1.4, scene);
  bx(0.2, 0.2, 0.12, glow('#2FE07A', 1.2), 2.7, 1.6, -1.12, scene);
  // air inlet vents (air rushes back in here)
  const vents = [[-4.6, 7.2, -3.6], [4.4, 7.2, -3.9], [0, 7.6, 5.4]].map(([x, y, z]) => { const v = bx(0.9, 0.5, 0.3, M({ color: '#3A4858', metalness: 0.7 }), x, y, z, scene); v.lookAt(0, y - 2, 0); return V(x, y, z); });
  // test stand
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.0, 0.25, 32), M({ color: '#5E6E80', metalness: 0.6, roughness: 0.4 })); stand.position.y = 0.125; stand.receiveShadow = true; stand.castShadow = true; scene.add(stand);
  // the hose (rebuilt per frame); a = valve end, b = suit end
  const hoseM = M({ color: '#C8B060', roughness: 0.6 });
  const hose = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, 1, 0), V(1, 1, 0)]), 8, 0.045, 6), hoseM); hose.castShadow = true; scene.add(hose);
  const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.2, 12), M({ color: '#C8C8C0', metalness: 0.8, roughness: 0.25 })); scene.add(nozzle);
  const A = V(2.7, 1.1, -1.15);
  /** loose: 0 = attached at the chest point c, 1 = lying on the floor; t = time for the whip */
  const setHose = (c, loose, t) => {
    const L = clamp(loose), w = Math.sin(t * 22) * (1 - L) * L * 4;
    const end = c.clone().lerp(V(1.2, 0.08, 0.9), eo(L)).add(V(Math.sin(t * 17) * 0.25 * w, Math.abs(Math.cos(t * 13)) * 0.2 * w, Math.cos(t * 19) * 0.25 * w));
    const mid = A.clone().lerp(end, 0.5).add(V(0, lerp(-0.25, -0.5, L), 0.4));
    hose.geometry.dispose(); hose.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([A, A.clone().add(V(-0.1, -0.3, 0.3)), mid, end]), 40, 0.045, 8);
    nozzle.position.copy(end); nozzle.lookAt(mid); nozzle.rotateX(Math.PI / 2);
  };
  // lights
  const hemi = new THREE.HemisphereLight('#B8D0FF', '#20262E', 1.1); scene.add(hemi);
  const key = new THREE.SpotLight('#E8F2FF', 60, 22, 0.55, 0.5, 1.2); key.position.set(1.5, 8.6, 2.5); key.target.position.set(0, 0.8, 0); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0005; scene.add(key, key.target);
  const rim = new THREE.DirectionalLight('#7FB2E0', 1.3); rim.position.set(-3, 4, -5); scene.add(rim);
  const setAlarm = (t, on) => { const p = on ? 0.5 + 0.5 * Math.sin(t * 9) : 0; redL.intensity = p * 26; beacon.material.emissiveIntensity = 0.2 + p * 2.2; };
  return { scene, setHose, setAlarm, port, hatch, valve, vents, stand, key, hemi };
}

/** night campus: low lab buildings, one tall chamber building with a dome, lamps, a far city glow */
export function campus(E) {
  const scene = new THREE.Scene();
  WD.sky(scene, { top: '#060B1C', horizon: '#2A3A62', ground: '#141A2E', r: 440 }); scene.fog = new THREE.Fog('#1A2A4E', 80, 420);
  scene.add(new THREE.HemisphereLight('#8AA4E0', '#1A1E2A', 1.3));
  const moon = new THREE.DirectionalLight('#C8D8FF', 1.7); moon.position.set(-60, 80, -40); moon.target.position.set(0, 0, 0); moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024); Object.assign(moon.shadow.camera, { left: -90, right: 90, top: 90, bottom: -90, near: 1, far: 300 }); moon.shadow.camera.updateProjectionMatrix(); scene.add(moon, moon.target);
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200), M({ color: '#2E3A30' })); gr.rotation.x = -Math.PI / 2; gr.receiveShadow = true; scene.add(gr);
  const winT = tex('labwin', 256, 64, (c) => { c.fillStyle = '#B8B4A8'; c.fillRect(0, 0, 256, 64); for (let x = 6; x < 256; x += 16) { c.fillStyle = rnd(x) > 0.45 ? '#FFE8B0' : '#2A3040'; c.fillRect(x, 18, 10, 26); } });
  const lit = (w, h, d, x, z) => { const t = winT.clone(); t.needsUpdate = true; t.wrapS = THREE.RepeatWrapping; t.repeat.set(w / 20, 1); const m = new THREE.MeshStandardMaterial({ map: t, emissive: '#FFFFFF', emissiveMap: t, emissiveIntensity: 0.35, roughness: 0.8 });
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [m, m, M({ color: '#8A8678' }), M({ color: '#8A8678' }), m, m]); b.position.set(x, h / 2, z); b.castShadow = true; b.receiveShadow = true; scene.add(b); return b; };
  for (let i = 0; i < 16; i++) { const x = ((i % 4) - 1.5) * 46 + (rnd(i) - 0.5) * 8, z = (Math.floor(i / 4) - 1.5) * 40 + (rnd(i * 3) - 0.5) * 6; if (Math.abs(x) < 26 && Math.abs(z) < 24) continue; lit(26 + rnd(i * 5) * 14, 7 + rnd(i * 7) * 6, 14 + rnd(i * 9) * 6, x, z); }
  // the chamber building: tall block + big steel cylinder rising out of the roof
  const cb = lit(30, 18, 22, 0, 0);
  const cyl = new THREE.Mesh(new THREE.CylinderGeometry(8, 8, 16, 40), M({ color: '#9AA8B6', metalness: 0.6, roughness: 0.35 })); cyl.position.set(0, 22, 0); cyl.castShadow = true; scene.add(cyl);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(8, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2), M({ color: '#A8B6C4', metalness: 0.6, roughness: 0.3 })); dome.position.set(0, 30, 0); scene.add(dome);
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.6, 12, 8), glow('#FF3020', 2)); beacon.position.set(0, 38.4, 0); scene.add(beacon);
  // roads + lamps + stars
  [[0, 34, 600, 8, 0], [34, 0, 8, 600, 0]].forEach(([x, z, w, d]) => { const r = new THREE.Mesh(new THREE.PlaneGeometry(w, d), M({ color: '#1E2026' })); r.rotation.x = -Math.PI / 2; r.position.set(x, 0.04, z); scene.add(r); });
  for (let i = 0; i < 30; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.5, 8, 6), glow('#FFD890', 2.2)); const a = i < 15; l.position.set(a ? -140 + i * 20 : 30, 6, a ? 30 : -140 + (i - 15) * 20); scene.add(l); }
  const sp = []; for (let i = 0; i < 400; i++) { const a = rnd(i) * Math.PI * 2, e = 0.15 + rnd(i * 3) * 1.2; sp.push(Math.cos(a) * Math.cos(e) * 400, Math.sin(e) * 400, Math.sin(a) * Math.cos(e) * 400); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: '#FFFFFF', size: 1.4, sizeAttenuation: false, fog: false })));
  return { scene, building: cb, beacon };
}

/** 1960s control room: steel consoles with round gauges, reel recorders, a big window onto the dark chamber */
export function controlRoom(E) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#06080C'); scene.environment = E.envMap; scene.environmentIntensity = 0.35;
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(14, 10), M({ map: tex('tile60', 128, 128, (c) => { c.fillStyle = '#5A6A62'; c.fillRect(0, 0, 128, 128); c.fillStyle = '#4E5E56'; c.fillRect(0, 0, 64, 64); c.fillRect(64, 64, 64, 64); }) })); fl.material.map.wrapS = fl.material.map.wrapT = THREE.RepeatWrapping; fl.material.map.repeat.set(7, 5); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; scene.add(fl);
  const wallM = M({ color: '#7A8A84' });
  bx(14, 1.0, 0.2, wallM, 0, 0.5, -4, scene); bx(14, 1.0, 0.2, wallM, 0, 3.5, -4, scene); [-5.5, 0, 5.5].forEach((x) => bx(0.3, 2.0, 0.25, M({ color: '#4A5650' }), x, 2.0, -4, scene));
  const win = new THREE.Mesh(new THREE.PlaneGeometry(14, 2.0), new THREE.MeshStandardMaterial({ color: '#0A1420', emissive: '#4A7AA8', emissiveIntensity: 0.6, roughness: 0.05, map: tex('chamberview', 512, 128, (c) => { const g = c.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, '#1A2A3C'); g.addColorStop(1, '#40607E'); c.fillStyle = g; c.fillRect(0, 0, 512, 128); c.strokeStyle = 'rgba(200,225,255,0.35)'; c.lineWidth = 3; for (let x = 20; x < 512; x += 48) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 128); c.stroke(); } c.fillStyle = 'rgba(220,235,255,0.9)'; c.beginPath(); c.ellipse(256, 100, 18, 28, 0, 0, 7); c.fill(); }) }));
  win.position.set(0, 2.0, -4.12); scene.add(win);
  bx(14, 0.2, 10, M({ color: '#3A4440' }), 0, 4.1, 1, scene); [-1, 1].forEach((s) => bx(0.2, 4.2, 10, wallM, s * 7, 2.1, 1, scene));
  const gaugeT = (i) => tex('gauges' + i, 256, 128, (c) => { c.fillStyle = '#C8C4B0'; c.fillRect(0, 0, 256, 128); for (let k = 0; k < 4; k++) { const x = 34 + k * 62; c.fillStyle = '#F4F0E0'; c.beginPath(); c.arc(x, 48, 24, 0, 7); c.fill(); c.strokeStyle = '#222'; c.lineWidth = 3; c.stroke(); c.beginPath(); c.moveTo(x, 48); c.lineTo(x + Math.cos(rnd(i * 9 + k) * 3 + 3.6) * 20, 48 + Math.sin(rnd(i * 9 + k) * 3 + 3.6) * 20); c.stroke(); }
    for (let k = 0; k < 10; k++) { c.fillStyle = ['#D8343F', '#F2C230', '#2FB35A', '#EEE'][(k + i) % 4]; c.beginPath(); c.arc(20 + k * 24, 100, 6, 0, 7); c.fill(); } });
  const consoles = []; [-3.2, 0, 3.2].forEach((x, i) => { const g = new THREE.Group(); g.position.set(x, 0, -2.4); scene.add(g); bx(2.8, 0.9, 0.9, M({ color: '#8A9690', metalness: 0.4 }), 0, 0.45, 0, g);
    const top = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 0.9), new THREE.MeshStandardMaterial({ map: gaugeT(i), emissive: '#FFFFFF', emissiveMap: gaugeT(i), emissiveIntensity: 0.25 })); top.position.set(0, 1.05, 0.2); top.rotation.x = -0.9; g.add(top); consoles.push(g); });
  const hemi = new THREE.HemisphereLight('#D8E8F0', '#2A3430', 1.2); scene.add(hemi);
  const key = new THREE.DirectionalLight('#E8F0FF', 1.6); key.position.set(3, 6, 4); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 0.5, far: 20 }); key.shadow.camera.updateProjectionMatrix(); scene.add(key);
  const redL = new THREE.PointLight('#FF3020', 0, 10, 1.4); redL.position.set(0, 3.6, -1); scene.add(redL);
  const setAlarm = (t, on) => { redL.intensity = on ? (0.5 + 0.5 * Math.sin(t * 9)) * 18 : 0; };
  return { scene, consoles, setAlarm };
}

/** a Tall Tale toon in a 1960s pressure suit: white suit, grey neck ring, chest unit, bubble helmet drawn over the head */
export class SuitToon extends Toon {
  constructor(o) { super({ body: '#ECE8DE', pattern: 'plain', hat: 'none', neck: 'none', head: '#F7F7FA', shade: '#CFCAC0' }, o); }
  set(st = {}) {
    const before = this.key; super.set(st); if (this.key === before) return this;
    const g = this.g, by = (st.legs === 'sit' ? 210 : 0) + (st.bob || 0) + (st.legs === 'jump' ? -60 : 0);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.scale(this.res, this.res); g.translate(128, 0);
    g.translate(256, 1000); g.rotate((st.lean || 0) * Math.PI / 180); g.translate(-256, -1000);
    const top = 330 + by, hx = 256, hy = 178 + by * 0.99;
    // chest unit + hose port
    g.lineWidth = 7; g.strokeStyle = INK; g.fillStyle = '#9AA6B4'; g.beginPath(); g.roundRect(hx - 62, top + 70, 124, 84, 12); g.fill(); g.stroke();
    ['#FF3B30', '#2FE07A', '#FFD43B'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(hx - 34 + i * 34, top + 100, 9, 0, 7); g.fill(); });
    g.fillStyle = '#C8C8C0'; g.beginPath(); g.arc(hx + 34, top + 132, 14, 0, 7); g.fill(); g.stroke();
    // neck ring
    g.fillStyle = '#8A96A4'; g.beginPath(); g.ellipse(hx, top + 6, 120, 30, 0, 0, 7); g.fill(); g.stroke();
    // bubble helmet
    const r = 184; g.fillStyle = st.fog ? `rgba(225,240,255,${0.18 + st.fog * 0.45})` : 'rgba(180,215,255,0.16)'; g.beginPath(); g.arc(hx, hy + 6, r, 0, 7); g.fill();
    g.lineWidth = 9; g.strokeStyle = INK; g.stroke(); g.lineWidth = 12; g.strokeStyle = 'rgba(255,255,255,0.75)'; g.beginPath(); g.arc(hx, hy + 6, r - 24, 3.5, 4.4); g.stroke();
    g.lineWidth = 7; g.beginPath(); g.arc(hx, hy + 6, r - 24, 4.6, 4.75); g.stroke();
    g.restore(); this.tex.needsUpdate = true; return this;
  }
}

// ── 2D ──
export function steelGround(a = 1, t = 0) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; const g = ctx.createRadialGradient(540, 760, 60, 540, 860, 1250); g.addColorStop(0, '#1C2C40'); g.addColorStop(0.6, '#0F1828'); g.addColorStop(1, '#070B14'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920);
  ctx.strokeStyle = 'rgba(127,230,255,0.07)'; ctx.lineWidth = 2; const o = (t * 30) % 60; for (let x = -60 + o; x < 1140; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 1920); ctx.stroke(); } for (let y = -60 + o; y < 1980; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1080, y); ctx.stroke(); }
  ctx.restore();
}
/** countdown timer, digital, top centre. v = seconds left (float), col */
export function timer(v, k, { y = 250, col = '#FF3B30', label = 'AIR LEFT', size = 150 } = {}) {
  const q = eob(clamp(k)); if (q <= 0) return; ctx.save(); ctx.translate(540, y); ctx.scale(q, q);
  ctx.fillStyle = 'rgba(5,8,14,0.72)'; ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(-250, -size * 0.62, 500, size * 1.24 + 44, 26); ctx.fill(); ctx.stroke();
  ctx.font = '900 34px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = col; ctx.fillText(label, 0, size * 0.62 + 4);
  const s = Math.max(0, Math.ceil(v)); ctx.font = `900 ${size}px Inter`; ctx.fillStyle = '#FFFFFF'; ctx.shadowColor = col; ctx.shadowBlur = 24; ctx.fillText('0:' + String(s).padStart(2, '0'), 0, -6);
  ctx.restore();
}
/** POV: inside the helmet. gloves at hands [[lx,ly,lrot],[rx,ry,rrot]], fog 0..1, dark 0..1 (tunnel vision) */
export function visor(t, { hands = null, fog = 0, dark = 0, crack = 0 } = {}) {
  ctx.save();
  if (fog > 0) { ctx.fillStyle = `rgba(220,235,250,${fog * 0.35})`; ctx.fillRect(0, 0, 1080, 1920); }
  if (hands) hands.forEach(([x, y, r, s = 1], i) => glove(x, y, r, s, i ? 1 : -1));
  // rim of the helmet: dark rounded frame + glass reflections
  const g = ctx.createRadialGradient(540, 900, 520 - dark * 420, 540, 900, 1150 - dark * 700); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.7, `rgba(2,4,8,${0.55 + dark * 0.4})`); g.addColorStop(1, 'rgba(2,4,8,1)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920);
  if (dark > 0.6) { ctx.fillStyle = `rgba(0,0,0,${(dark - 0.6) / 0.4})`; ctx.fillRect(0, 0, 1080, 1920); }
  ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 26; ctx.beginPath(); ctx.arc(540, 980, 900, 3.75 + Math.sin(t * 0.7) * 0.03, 4.15); ctx.stroke();
  ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(540, 980, 860, 4.25, 4.4); ctx.stroke();
  ctx.restore();
}
function glove(x, y, rot, s, side) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * side, s); ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 10;
  ctx.fillStyle = '#9AA6B4'; ctx.beginPath(); ctx.roundRect(-95, 120, 190, 260, 30); ctx.fill(); ctx.stroke();       // cuff/arm
  ctx.fillStyle = '#C8C4BA'; ctx.fillRect(-95, 120, 190, 34); ctx.strokeRect(-95, 120, 190, 34);
  ctx.fillStyle = '#ECE8DE'; ctx.beginPath(); ctx.ellipse(0, 40, 120, 110, 0, 0, 7); ctx.fill(); ctx.stroke();       // palm
  [[-92, -40, -0.5], [-38, -90, -0.15], [22, -96, 0.1], [78, -70, 0.35]].forEach(([fx, fy, fr]) => { ctx.save(); ctx.translate(fx, fy); ctx.rotate(fr); ctx.beginPath(); ctx.roundRect(-26, -70, 52, 130, 26); ctx.fill(); ctx.stroke(); ctx.restore(); });
  ctx.save(); ctx.translate(118, 50); ctx.rotate(0.9); ctx.beginPath(); ctx.roundRect(-26, -60, 52, 110, 26); ctx.fill(); ctx.stroke(); ctx.restore();
  ctx.restore();
}
/** frost/vapor jet from a screen point toward dir (radians) */
export function frostJet(x, y, dir, k, t, len = 380) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(dir); for (let i = 0; i < 26; i++) { const p = ((t * 2.4 + rnd(i) ) % 1), d = p * len * clamp(k * 1.5), sp = (rnd(i * 3) - 0.5) * (20 + p * 160);
    ctx.fillStyle = `rgba(235,245,255,${(1 - p) * 0.7 * clamp(k)})`; ctx.beginPath(); ctx.arc(d, sp, 10 + p * 46, 0, 7); ctx.fill(); }
  ctx.restore();
}
/** air streaks rushing from a point toward the centre */
export function airStreaks(x, y, tx, ty, k, t) {
  if (k <= 0) return; ctx.save(); ctx.lineCap = 'round'; for (let i = 0; i < 16; i++) { const p = (t * 1.8 + rnd(i * 5)) % 1, o = (rnd(i) - 0.5) * 140;
    const ax = lerp(x, tx, p) + o * 0.4, ay = lerp(y, ty, p) + o, bx2 = lerp(x, tx, Math.min(1, p + 0.18)) + o * 0.4, by2 = lerp(y, ty, Math.min(1, p + 0.18)) + o;
    ctx.strokeStyle = `rgba(200,240,255,${Math.sin(p * Math.PI) * 0.7 * clamp(k)})`; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx2, by2); ctx.stroke(); }
  ctx.restore();
}
/** rising bubbles around (x, y) */
export function bubbles(x, y, k, t, { n = 14, spread = 90, rise = 260 } = {}) {
  if (k <= 0) return; ctx.save(); for (let i = 0; i < n; i++) { const p = (t * (0.9 + rnd(i) * 0.8) + rnd(i * 7)) % 1, bx3 = x + (rnd(i * 3) - 0.5) * spread + Math.sin(t * 6 + i) * 8, by3 = y - p * rise, r = (5 + rnd(i * 11) * 14) * clamp(k);
    ctx.strokeStyle = `rgba(160,235,255,${(1 - p) * 0.95})`; ctx.lineWidth = 4; ctx.fillStyle = `rgba(160,235,255,${(1 - p) * 0.2})`; ctx.beginPath(); ctx.arc(bx3, by3, r, 0, 7); ctx.fill(); ctx.stroke(); }
  ctx.restore();
}
/** altitude meter card: bar fills to 120,000 ft; k drives it */
export function altMeter(k, t, { x = 540, y = 640 } = {}) {
  const q = eob(clamp(k * 4)); if (q <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(q, q);
  ctx.fillStyle = 'rgba(8,14,24,0.92)'; ctx.strokeStyle = '#7FE6FF'; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(-400, -420, 800, 760, 30); ctx.fill(); ctx.stroke();
  const f = eio(clamp(k * 1.25)), H = 600; ctx.fillStyle = '#1C2C40'; ctx.fillRect(-330, -320, 90, H); const gr = ctx.createLinearGradient(0, 280, 0, -320); gr.addColorStop(0, '#2FE07A'); gr.addColorStop(0.5, '#FFD43B'); gr.addColorStop(1, '#FF3B30'); ctx.fillStyle = gr; ctx.fillRect(-330, 280 - H * f, 90, H * f);
  ctx.strokeStyle = '#7FE6FF'; ctx.lineWidth = 3; ctx.font = '800 28px Inter'; ctx.fillStyle = '#9FC4E8'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  [['SEA LEVEL', 0], ['JETLINER 35,000', 35 / 120], ['EDGE OF SPACE', 1]].forEach(([s, v]) => { const yy = 280 - H * v; ctx.beginPath(); ctx.moveTo(-240, yy); ctx.lineTo(-210, yy); ctx.stroke(); ctx.fillText(s, -195, yy); });
  ctx.textAlign = 'center'; ctx.font = '900 112px Inter'; ctx.fillStyle = '#FFFFFF'; ctx.fillText(Math.round(lerp(0, 120000, f)).toLocaleString('en-US'), 90, -150); ctx.font = '900 56px Inter'; ctx.fillStyle = '#7FE6FF'; ctx.fillText('FEET, EQUIVALENT', 90, -60);
  ctx.font = '900 64px Inter'; ctx.fillStyle = '#FF3B30'; ctx.globalAlpha = clamp(k * 3 - 2); ctx.fillText('~0.1 PSI', 90, 60); ctx.globalAlpha = 1;
  ctx.restore();
}
/** vessel card: body outline, red vessels pulse; noBoil 0..1 stamps the ✕ over BOIL?; press 0..1 adds pressure arrows */
export function vesselCard(k, t, noBoil, press, { x = 540, y = 640 } = {}) {
  const q = eob(clamp(k)); if (q <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(q, q); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.strokeStyle = '#7FE6FF'; ctx.lineWidth = 8; ctx.fillStyle = 'rgba(127,230,255,0.08)';
  ctx.beginPath(); ctx.arc(0, -330, 70, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.roundRect(-110, -250, 220, 330, 60); ctx.fill(); ctx.stroke();
  [[-110, -220, -190, 40], [110, -220, 190, 40], [-60, 80, -80, 360], [60, 80, 80, 360]].forEach(([a, b, c, d]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.stroke(); });
  const pulse = 0.6 + 0.4 * Math.sin(t * 8); ctx.strokeStyle = `rgba(255,59,48,${0.7 + 0.3 * pulse})`; ctx.lineWidth = 7 + pulse * 3;
  [[[0, -260], [0, 60]], [[0, -200], [-170, 30]], [[0, -200], [170, 30]], [[0, 60], [-70, 350]], [[0, 60], [70, 350]], [[0, -260], [0, -330]]].forEach(([a, b]) => { ctx.beginPath(); ctx.moveTo(...a); ctx.quadraticCurveTo((a[0] + b[0]) / 2 + 20, (a[1] + b[1]) / 2, ...b); ctx.stroke(); });
  if (press > 0) { ctx.fillStyle = '#FFD43B'; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.3, r = lerp(330, 250, eio(clamp(press))) + Math.sin(t * 6 + i) * 8; ctx.save(); ctx.translate(Math.cos(a) * r * 0.75, -80 + Math.sin(a) * r); ctx.rotate(a + Math.PI); ctx.globalAlpha = clamp(press * 2); ctx.beginPath(); ctx.moveTo(30, 0); ctx.lineTo(-14, -22); ctx.lineTo(-14, 22); ctx.closePath(); ctx.fill(); ctx.restore(); } }
  ctx.font = '900 92px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 16; ctx.strokeStyle = INK; ctx.strokeText('BLOOD BOILS?', 0, -500); ctx.fillStyle = '#FFFFFF'; ctx.fillText('BLOOD BOILS?', 0, -500);
  if (noBoil > 0) { const s = lerp(1.8, 1, eo(clamp(noBoil * 2))); ctx.save(); ctx.translate(250, -150); ctx.scale(s, s); ctx.rotate(-0.12); ctx.globalAlpha = clamp(noBoil * 3); ctx.strokeStyle = '#FF3B30'; ctx.lineWidth = 16; ctx.strokeRect(-110, -60, 220, 120); ctx.fillStyle = '#FF3B30'; ctx.font = '900 84px Inter'; ctx.fillText('NO', 0, 4); ctx.restore(); }
  ctx.restore();
}
/** myth card (torn paper) with FALSE stamp */
export function mythCard(k, stampK, { x = 540, y = 560 } = {}) {
  const q = eob(clamp(k)); if (q <= 0) return; ctx.save(); ctx.translate(x, y + (1 - q) * 120); ctx.rotate(-0.05 + (1 - q) * 0.3); ctx.scale(q, q);
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(-370, -150, 760, 330); ctx.fillStyle = '#EEF2F4'; ctx.beginPath(); ctx.moveTo(-380, -170); for (let i = 0; i <= 20; i++) ctx.lineTo(-380 + 760 * i / 20, -170 + (rnd(i + 3) - 0.5) * 18); for (let i = 0; i <= 20; i++) ctx.lineTo(380 - 760 * i / 20, 160 + (rnd(i * 7) - 0.5) * 18); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5A6A7A'; ctx.font = '800 40px "Courier New", monospace'; ctx.textAlign = 'left'; ctx.fillText('MYTH:', -330, -90); ctx.fillStyle = INK; ctx.font = '900 76px Inter'; ctx.fillText("YOU'D EXPLODE", -330, 10);
  if (stampK > 0) { const s = lerp(2, 1, eo(clamp(stampK * 2))); ctx.save(); ctx.translate(170, 90); ctx.rotate(-0.16); ctx.scale(s, s); ctx.globalAlpha = clamp(stampK * 3) * 0.92; ctx.strokeStyle = '#D8231C'; ctx.lineWidth = 12; ctx.strokeRect(-170, -58, 340, 116); ctx.fillStyle = '#D8231C'; ctx.font = '900 92px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('FALSE', 0, 4); ctx.restore(); }
  ctx.restore();
}
/** clock card: dial with a cyan ~15 s arc (awake) and a red ~2 min ring (death without air) */
export function clockCard(k, t, sweep, { x = 540, y = 640 } = {}) {
  const q = eob(clamp(k)); if (q <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(q, q); ctx.rotate(Math.sin(t * 1.3) * 0.02);
  ctx.fillStyle = 'rgba(8,14,24,0.92)'; ctx.beginPath(); ctx.arc(0, 0, 330, 0, 7); ctx.fill(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 12; ctx.stroke();
  for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2; ctx.lineWidth = i % 5 ? 3 : 8; ctx.beginPath(); ctx.moveTo(Math.sin(a) * 300, -Math.cos(a) * 300); ctx.lineTo(Math.sin(a) * (i % 5 ? 285 : 265), -Math.cos(a) * (i % 5 ? 285 : 265)); ctx.stroke(); }
  const s = clamp(sweep); ctx.lineCap = 'butt'; ctx.strokeStyle = '#7FE6FF'; ctx.lineWidth = 46; ctx.beginPath(); ctx.arc(0, 0, 220, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * 0.25 * clamp(s * 2)); ctx.stroke();
  ctx.strokeStyle = '#FF3B30'; ctx.lineWidth = 22; ctx.beginPath(); ctx.arc(0, 0, 360, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(s * 1.4 - 0.4)); ctx.stroke();
  const ha = Math.PI * 2 * (t * 0.5); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(ha) * 250, -Math.cos(ha) * 250); ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '900 64px Inter'; ctx.fillStyle = '#7FE6FF'; ctx.globalAlpha = clamp(s * 4); ctx.fillText('~15 SEC', 0, -105); ctx.font = '800 36px Inter'; ctx.fillText('AWAKE', 0, -52);
  ctx.globalAlpha = clamp(s * 3 - 1.5); ctx.font = '900 64px Inter'; ctx.fillStyle = '#FF6A60'; ctx.fillText('~2 MIN', 0, 60); ctx.font = '800 36px Inter'; ctx.fillText('WITHOUT AIR', 0, 112);
  ctx.restore();
}
/** small source tag, bottom-left above the caption zone */
export function sourceTag(text, k, { y = 1300 } = {}) {
  const a = clamp(k * 4) * clamp((1 - k) * 4); if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.font = '800 30px Inter'; const w = ctx.measureText(text).width + 36;
  ctx.fillStyle = 'rgba(5,8,14,0.7)'; ctx.beginPath(); ctx.roundRect(60, y - 26, w, 52, 10); ctx.fill(); ctx.fillStyle = '#DDE8F2'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(text, 78, y + 1); ctx.restore();
}
/** cover words: one line, big, bottom third (y), left-aligned or centred */
export function coverWords(text, k, { y = 1440, size = 170, col = '#FFFFFF', hi = '#7FE6FF', x = 540, align = 'center' } = {}) {
  const q = eob(clamp(k)); if (q <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(q, q); ctx.rotate(-0.02); ctx.font = `900 ${size}px Inter`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillText(text, 6, 14); ctx.lineWidth = 30; ctx.strokeStyle = '#05070C'; ctx.strokeText(text, 0, 0); ctx.fillStyle = col; ctx.fillText(text, 0, 0);
  ctx.restore();
}
