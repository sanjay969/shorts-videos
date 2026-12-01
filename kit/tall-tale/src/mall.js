// Secret mall apartment pieces (1 Dec 2026): a generic two-level shopping mall atrium (invented shop names), a concrete
// parking garage with a grey utility door, the hidden concrete room (cinder-block wall, couch, loveseat, TV, game
// console, china cabinet, clamp lights, extension cord), a dusk city block with the mall + garage for drone shots.
// Nothing copies the real mall's branding.
import * as THREE from 'three';
import * as WD from './core/world.js';
import { ctx, clamp, lerp, eo, eio, eob, rnd } from './core/lib.js';
import { INK } from './core/toon.js';
import { couch } from './met.js';

const M = (o) => WD.mat(o);
const bx = (w, h, d, m, x, y, z, p) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; p.add(o); return o; };
const glowM = (c, k = 1.6) => new THREE.MeshStandardMaterial({ color: '#111', emissive: c, emissiveIntensity: k });
const tex = (key, w, h, fn) => WD.canvasTex(key, w, h, fn);
const concreteT = (rep) => tex('concrete' + rep, 256, 256, (c) => { c.fillStyle = '#9A9A96'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 1400; i++) { c.fillStyle = `rgba(${rnd(i) > 0.5 ? '255,255,255' : '40,40,40'},${0.04 + rnd(i * 3) * 0.05})`; c.fillRect(rnd(i * 7) * 256, rnd(i * 11) * 256, 2 + rnd(i) * 4, 2 + rnd(i * 5) * 4); } c.strokeStyle = 'rgba(60,60,60,0.25)'; c.lineWidth = 2; c.strokeRect(0, 0, 256, 256); });
const blockT = () => tex('cinder', 256, 256, (c) => { c.fillStyle = '#8E8C88'; c.fillRect(0, 0, 256, 256); c.strokeStyle = '#6E6C68'; c.lineWidth = 6; for (let r = 0; r < 4; r++) { c.beginPath(); c.moveTo(0, r * 64); c.lineTo(256, r * 64); c.stroke(); for (let k = 0; k < 2; k++) { const x = (k * 128 + (r % 2) * 64) % 256; c.beginPath(); c.moveTo(x, r * 64); c.lineTo(x, r * 64 + 64); c.stroke(); } } for (let i = 0; i < 600; i++) { c.fillStyle = 'rgba(40,40,40,0.08)'; c.fillRect(rnd(i) * 256, rnd(i * 3) * 256, 3, 3); } });

function shopFront(name, col, w = 5) {
  const g = new THREE.Group(); bx(w, 3.4, 0.3, M({ color: '#E8E4DC' }), 0, 1.7, 0, g);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(w - 1.0, 2.2), new THREE.MeshStandardMaterial({ color: '#BFD8E8', emissive: '#FFF2D8', emissiveIntensity: 0.55, roughness: 0.1 })); win.position.set(0, 1.25, 0.16); g.add(win);
  const sign = tex('shop' + name, 512, 96, (c) => { c.fillStyle = col; c.fillRect(0, 0, 512, 96); c.fillStyle = '#FFFFFF'; c.font = '900 58px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(name, 256, 52); });
  const sm = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.6, 0.6), new THREE.MeshStandardMaterial({ map: sign, emissive: '#FFFFFF', emissiveMap: sign, emissiveIntensity: 0.7 })); sm.position.set(0, 2.85, 0.17); g.add(sm);
  for (let i = 0; i < 4; i++) { const p = bx(0.5, 0.7 + rnd(i + w) * 0.6, 0.4, M({ color: ['#D8584A', '#3C6FB6', '#F2C230', '#8C6FC9'][i] }), -w / 2 + 1 + i * (w - 2) / 3, 0.5, -0.4, g); }
  return g;
}
export function mallAtrium(E) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#2A2E3A'); scene.environment = E.envMap; scene.environmentIntensity = 0.5;
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(26, 60), new THREE.MeshStandardMaterial({ map: tex('mallfloor', 256, 256, (c) => { c.fillStyle = '#E8E2D6'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#D6CEBE'; c.fillRect(0, 0, 128, 128); c.fillRect(128, 128, 128, 128); }), roughness: 0.25, metalness: 0.05 }));
  fl.material.map.repeat.set(10, 24); fl.material.map.wrapS = fl.material.map.wrapT = THREE.RepeatWrapping; fl.rotation.x = -Math.PI / 2; fl.position.z = -20; fl.receiveShadow = true; scene.add(fl);
  const shops = [['SHOE TOWN', '#D8343F'], ['PAGE & INK', '#2E5A8A'], ['SWEET SPOT', '#E07A2A'], ['GADGET HUB', '#3A3A46'], ['BLOOM', '#2E8A5A'], ['THREADS', '#8C4FA9'], ['GAME DEN', '#2A6AA8'], ['PRETZEL CO', '#C9853A']];
  for (let i = 0; i < 8; i++) { const sd = i % 2 ? 1 : -1, z = -4 - Math.floor(i / 2) * 7; const s = shopFront(shops[i][0], shops[i][1]); s.position.set(sd * 7.5, 0, z); s.rotation.y = -sd * Math.PI / 2; scene.add(s);
    const s2 = shopFront(shops[(i + 3) % 8][0], shops[(i + 5) % 8][1]); s2.position.set(sd * 7.5, 4.6, z); s2.rotation.y = -sd * Math.PI / 2; scene.add(s2); }
  // upper walkways with glass rails
  [-1, 1].forEach((sd) => { bx(3, 0.3, 40, M({ color: '#F2EEE6' }), sd * 6.0, 4.45, -16, scene); const gl = new THREE.Mesh(new THREE.PlaneGeometry(40, 1.0), new THREE.MeshStandardMaterial({ color: '#BFE4F7', transparent: true, opacity: 0.25, roughness: 0.05, side: THREE.DoubleSide })); gl.rotation.y = Math.PI / 2; gl.position.set(sd * 4.5, 5.1, -16); scene.add(gl); bx(0.08, 0.08, 40, M({ color: '#C9A13B', metalness: 0.6, roughness: 0.3 }), sd * 4.5, 5.6, -16, scene); });
  // skylight ceiling
  bx(26, 0.3, 44, M({ color: '#E8E4DC' }), 0, 9.6, -16, scene); for (let z = 2; z > -36; z -= 3.2) { const sk = new THREE.Mesh(new THREE.PlaneGeometry(8, 2.6), new THREE.MeshBasicMaterial({ color: '#CFE6F7' })); sk.rotation.x = Math.PI / 2; sk.position.set(0, 9.44, z); scene.add(sk); }
  // planters + fountain
  [[-2.5, -6], [2.5, -14], [-2.5, -22]].forEach(([x, z]) => { bx(1.6, 0.6, 1.6, M({ color: '#B8AE9E' }), x, 0.3, z, scene); const t = WD.tree(0.7, '#4E9A3C'); t.position.set(x, 0.6, z); scene.add(t); });
  const sun = new THREE.DirectionalLight('#FFF4E0', 2.2); sun.position.set(4, 14, 2); sun.target.position.set(0, 0, -8); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 0.5, far: 40 }); sun.shadow.bias = -0.0006; sun.shadow.camera.updateProjectionMatrix(); scene.add(sun, sun.target);
  scene.add(new THREE.HemisphereLight('#FFF6E8', '#8A7A6A', 1.5));
  const crowd = WD.extras(scene, [[-3.5, -5], [3.2, -9, 2], [-1.5, -12, 4], [3.8, -16, 3], [-3.6, -18, 5], [1.2, -20, 6], [-2.2, -26, 7], [2.8, -24, 1]]);
  return { scene, sun: { key: sun }, crowd };
}

export function garage(E) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#1A1C22'); scene.environment = E.envMap; scene.environmentIntensity = 0.3;
  scene.fog = new THREE.Fog('#2A2E36', 18, 55);
  const ct = concreteT(1); ct.wrapS = ct.wrapT = THREE.RepeatWrapping; ct.repeat.set(12, 12);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(40, 60), M({ map: ct, color: '#A8A8A4', roughness: 0.8 })); fl.rotation.x = -Math.PI / 2; fl.position.z = -18; fl.receiveShadow = true; scene.add(fl);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(40, 60), M({ map: ct, color: '#8A8A86' })); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 3.2, -18); scene.add(ceil);
  // parking lines
  for (let i = -5; i <= 5; i++) { [[-6, 1], [6, 1]].forEach(([x]) => { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 5), new THREE.MeshBasicMaterial({ color: '#F2E6B8' })); l.rotation.x = -Math.PI / 2; l.position.set(x + (x < 0 ? -2 : 2), 0.01, -10 + i * 2.8); l.rotation.z = Math.PI / 2; scene.add(l); }); }
  // pillars with yellow-black bands
  const bandT = tex('band', 64, 64, (c) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#1E1E22' : '#F2C230'; c.beginPath(); c.moveTo(i * 16 - 32, 64); c.lineTo(i * 16, 0); c.lineTo(i * 16 + 16, 0); c.lineTo(i * 16 - 16, 64); c.fill(); } });
  for (let z = 2; z > -40; z -= 8) [-3.8, 3.8].forEach((x) => { bx(0.7, 3.2, 0.7, M({ map: ct, color: '#B8B8B2' }), x, 1.6, z, scene); bx(0.72, 0.6, 0.72, M({ map: bandT }), x, 0.3, z, scene); });
  // fluorescent strips
  for (let z = 0; z > -40; z -= 6) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.06, 2.4), new THREE.MeshStandardMaterial({ color: '#FFF', emissive: '#EAF4FF', emissiveIntensity: 2.0 })); l.position.set(0, 3.15, z); scene.add(l); const p = new THREE.PointLight('#E8F0FF', 7, 12, 1.4); p.position.set(0, 2.9, z); scene.add(p); }
  scene.add(new THREE.HemisphereLight('#D8E0F0', '#3A3A40', 1.0));
  const key = new THREE.DirectionalLight('#E8EEF8', 1.0); key.position.set(3, 8, 4); key.target.position.set(0, 0, -6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 0.5, far: 40 }); key.shadow.camera.updateProjectionMatrix(); scene.add(key, key.target);
  // cars
  const cars = [[-8, 3.0, '#2C3A4A'], [-8, -10, '#7A2E2E'], [8, -1.6, '#2E5A44'], [8, -12.8, '#C9C2B5'], [-8, -15.6, '#3C6FB6'], [8, -18.4, '#5A4A6A']].map(([x, z, c]) => { const v = WD.car(c); v.position.set(x, 0, z); v.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; scene.add(v); return v; });
  // back wall with the grey utility door at x 0, z -9 (wall runs across at z -9.5 on the left side only)
  const wall = new THREE.Group(); wall.position.set(-11.5, 0, -7); scene.add(wall);
  bx(0.3, 3.2, 14, M({ map: ct, color: '#B0B0AA' }), 0, 1.6, 0, wall);
  const dt = tex('udoor', 128, 256, (c) => { c.fillStyle = '#7E868E'; c.fillRect(0, 0, 128, 256); c.strokeStyle = 'rgba(0,0,0,0.3)'; c.lineWidth = 4; c.strokeRect(8, 8, 112, 240); c.fillStyle = '#C8C8C0'; c.fillRect(96, 120, 16, 30); c.fillStyle = '#F4F0E0'; c.fillRect(30, 40, 68, 30); c.fillStyle = '#2A2A30'; c.font = '900 13px Inter'; c.textAlign = 'center'; c.fillText('UTILITY', 64, 60); });
  const hinge = new THREE.Group(); hinge.position.set(0.17, 0, 0.5); wall.add(hinge);
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.1, 1.0), [M({ map: dt }), M({ map: dt }), M({ color: '#7E868E' }), M({ color: '#7E868E' }), M({ color: '#7E868E' }), M({ color: '#7E868E' })]); door.position.set(0, 1.05, -0.5); door.castShadow = true; hinge.add(door);
  const dark = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.1), new THREE.MeshBasicMaterial({ color: '#0E0E12' })); dark.rotation.y = Math.PI / 2; dark.position.set(0.16, 1.05, 0); wall.add(dark);
  const doorWorld = new THREE.Vector3(-11.3, 1.05, -7);
  // an orange extension cord running from the door along the wall to an outlet
  const cord = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-11.3, 0.03, -7.5), V(-11.2, 0.03, -9), V(-11.25, 0.03, -11), V(-11.3, 0.6, -12.5)]), 40, 0.025, 6), M({ color: '#F28C1A' })); scene.add(cord);
  bx(0.05, 0.18, 0.12, M({ color: '#E8E4DA' }), -11.33, 0.6, -12.6, scene);
  const crowd = WD.extras(scene, [[-2, -3], [2.5, -11, 3], [-1.5, -16, 5]]);
  return { scene, key, door: hinge, doorWorld, cars, crowd, cord };
}
const V = (x, y, z) => new THREE.Vector3(x, y, z);

export function chinaCabinet() { const g = new THREE.Group(), w = M({ map: WD.T.planks('#6B3E26', [1, 2]) }); bx(1.3, 2.0, 0.5, w, 0, 1.0, 0, g); const gl = new THREE.MeshStandardMaterial({ color: '#BFE4F7', transparent: true, opacity: 0.3, roughness: 0.05 }); const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.0), gl); glass.position.set(0, 1.4, 0.26); g.add(glass);
  for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.02, 16), M({ color: '#F4F4F8' })); p.rotation.x = Math.PI / 2 - 0.2; p.position.set(-0.4 + i * 0.27, 1.12 + r * 0.45, 0.12); g.add(p); }
  return g; }
export function tv() { const g = new THREE.Group(); bx(1.0, 0.5, 0.4, M({ map: WD.T.planks('#3A2A22', [1, 1]) }), 0, 0.25, 0, g); bx(0.8, 0.6, 0.5, M({ color: '#2A2A30' }), 0, 0.8, 0, g);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.46), new THREE.MeshStandardMaterial({ color: '#111', emissive: '#7FC8FF', emissiveIntensity: 1.3 })); scr.position.set(0, 0.8, 0.26); g.add(scr); g.screen = scr;
  bx(0.3, 0.06, 0.25, M({ color: '#2A2A30' }), 0.25, 0.53, 0.05, g); return g; }
/** the hidden room. Wall with the door at z -0 (front, facing -z inside); cinder block wall at the back z -5. */
export function hideout(E) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#0E0E12'); scene.environment = E.envMap; scene.environmentIntensity = 0.25;
  const ct = concreteT(2); ct.wrapS = ct.wrapT = THREE.RepeatWrapping; ct.repeat.set(4, 4); const bt = blockT(); bt.wrapS = bt.wrapT = THREE.RepeatWrapping; bt.repeat.set(5, 2.4);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(10, 9), M({ map: ct, color: '#A8A49C' })); fl.rotation.x = -Math.PI / 2; fl.position.z = -3; fl.receiveShadow = true; scene.add(fl);
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.2), M({ map: tex('rug', 256, 180, (c) => { c.fillStyle = '#8A2E3A'; c.fillRect(0, 0, 256, 180); c.strokeStyle = '#E8C87A'; c.lineWidth = 10; c.strokeRect(14, 14, 228, 152); c.strokeStyle = '#2E4A6A'; c.lineWidth = 6; c.strokeRect(40, 40, 176, 100); }) })); rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.01, -2.6); rug.receiveShadow = true; scene.add(rug);
  const back = bx(10, 3.4, 0.3, M({ map: bt }), 0, 1.7, -5.3, scene);                 // the cinder-block wall they built
  [-1, 1].forEach((s) => { const w = bx(0.3, 3.4, 9, M({ map: ct, color: '#9A9890' }), s * 4.2, 1.7, -1.5, scene); });
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(10, 9), M({ map: ct, color: '#6A6862' })); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 3.4, -1.5); scene.add(ceil);
  // pipes/ducts overhead (it's inside the garage structure)
  [[-2, 3.1], [1.5, 3.0]].forEach(([x, y]) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 9, 10), M({ color: '#8A8E96', metalness: 0.5, roughness: 0.4 })); p.rotation.x = Math.PI / 2; p.position.set(x, y, -1.5); scene.add(p); });
  // door in the cinder-block wall (the way in), right side
  const door = new THREE.Group(); door.position.set(1.5, 0, -5.12); scene.add(door);
  bx(1.0, 2.1, 0.08, M({ color: '#5A6068', roughness: 0.6 }), 0, 1.05, 0, door); bx(0.06, 0.06, 0.1, M({ color: '#C8C8C0', metalness: 0.7 }), -0.38, 1.05, 0.06, door);
  const crack = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.07), new THREE.MeshBasicMaterial({ color: new THREE.Color('#FFF4D8').multiplyScalar(2), toneMapped: false })); crack.position.set(1.5, 0.035, -5.06); scene.add(crack);
  const feet = [-0.18, 0.18].map((x) => { const f = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.075), new THREE.MeshBasicMaterial({ color: '#0A0A0C' })); f.position.set(1.5 + x, 0.036, -5.05); f.visible = false; scene.add(f); return f; });
  // furniture
  const cc = couch('#5E8F8A'); cc.position.set(-0.6, 0, -1.2); cc.rotation.y = Math.PI; scene.add(cc);         // faces -z (toward the TV by the back wall)
  const ls = couch('#B8864A'); ls.scale.set(0.65, 1, 1); ls.position.set(-3.2, 0, -2.8); ls.rotation.y = Math.PI / 2; scene.add(ls);
  const t = tv(); t.position.set(-0.6, 0, -4.7); scene.add(t);
  const ch = chinaCabinet(); ch.position.set(-3.2, 0, -4.8); scene.add(ch);
  const tbl = new THREE.Group(); bx(1.2, 0.08, 0.6, M({ map: WD.T.planks('#7A5236', [1, 1]) }), 0, 0.42, 0, tbl); [[-0.5, -0.22], [0.5, -0.22], [-0.5, 0.22], [0.5, 0.22]].forEach(([x, z]) => bx(0.06, 0.4, 0.06, M({ color: '#5A3A24' }), x, 0.2, z, tbl)); tbl.position.set(-0.6, 0, -2.7); scene.add(tbl);
  const ps = bx(0.32, 0.07, 0.24, M({ color: '#2A2A30' }), -0.3, 0.5, -2.7, scene);
  // clamp lights on the pipes + the extension cord coming in under the door
  const lamps = [[-1.8, 2.9, -2.0], [1.6, 2.8, -3.6]].map(([x, y, z]) => { const s = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.22, 16, 1, true), new THREE.MeshStandardMaterial({ color: '#B8BCC6', metalness: 0.6, side: THREE.DoubleSide, emissive: '#FFE0A0', emissiveIntensity: 0.3 })); s.position.set(x, y, z); s.rotation.x = Math.PI; scene.add(s); const l = new THREE.PointLight('#FFD9A0', 9, 9, 1.4); l.position.set(x, y - 0.25, z); l.castShadow = false; scene.add(l); return l; });
  const cord = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(1.25, 0.03, -5.05), V(2.0, 0.03, -4.2), V(3.4, 0.03, -3.0), V(3.9, 1.2, -2.6), V(3.9, 2.8, -2.4), V(1.6, 2.95, -3.6)]), 60, 0.025, 6), M({ color: '#F28C1A' })); scene.add(cord);
  const key = new THREE.DirectionalLight('#FFE4C0', 0.9); key.position.set(2, 6, 3); key.target.position.set(-0.5, 0, -2.5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0.5, far: 20 }); key.shadow.camera.updateProjectionMatrix(); scene.add(key, key.target);
  const hemi = new THREE.HemisphereLight('#FFE8D0', '#3A3430', 1.1); scene.add(hemi);
  const tvL = new THREE.PointLight('#7FC8FF', 4, 5, 1.6); tvL.position.set(-0.6, 0.9, -4.2); scene.add(tvL);
  // cinder blocks that "build" the wall (timelapse): 6 rows x 12 blocks in front of the finished wall
  const blocks = new THREE.InstancedMesh(new THREE.BoxGeometry(0.39, 0.19, 0.19), M({ color: '#8E8C88' }), 400); blocks.castShadow = true; blocks.position.set(0, 0, 0); scene.add(blocks); blocks.visible = false;
  const buildWall = (k) => { // k 0..1 fraction built; the real wall hides until done
    const n = Math.floor(clamp(k) * 400); const m4 = new THREE.Matrix4(); let i = 0; for (let r = 0; r < 16; r++) for (let c = 0; c < 25; c++) { if (i >= 400) break; const x = -4.8 + c * 0.4 + (r % 2) * 0.2, y = 0.1 + r * 0.2; m4.makeTranslation(i < n ? x : 999, y, -5.3); blocks.setMatrixAt(i, m4); i++; }
    blocks.instanceMatrix.needsUpdate = true; blocks.visible = k < 1; back.visible = k >= 1; door.visible = k >= 1; };
  buildWall(1);
  const setLights = (k) => { lamps.forEach((l) => (l.intensity = 9 * k)); };
  return { scene, key, door, feet, crack, couch: cc, tv: t, cabinet: ch, buildWall, setLights, tvL, hemi };
}

export function mallCity(E) {
  const scene = new THREE.Scene();
  WD.sky(scene, { top: '#3A3A7A', horizon: '#F29A6E', ground: '#3A3A5A', r: 420 }); scene.fog = new THREE.Fog('#8A7090', 60, 380);
  scene.add(new THREE.HemisphereLight('#C8B8E0', '#4A3A40', 1.3)); const sun = new THREE.DirectionalLight('#FFB27A', 2.0); sun.position.set(-40, 30, -60); sun.target.position.set(0, 0, 0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -60, right: 60, top: 60, bottom: -60, near: 1, far: 200 }); sun.shadow.camera.updateProjectionMatrix(); scene.add(sun, sun.target);
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(800, 800), M({ color: '#4A4A50' })); gr.rotation.x = -Math.PI / 2; gr.receiveShadow = true; scene.add(gr);
  const winT = tex('citywin', 128, 256, (c) => { c.fillStyle = '#5A5A66'; c.fillRect(0, 0, 128, 256); for (let y = 8; y < 256; y += 20) for (let x = 8; x < 128; x += 18) { c.fillStyle = rnd(x * 7 + y) > 0.55 ? '#FFE0A0' : '#2A2E3A'; c.fillRect(x, y, 10, 12); } });
  // the mall: long low block with a glass entrance and a big roof, plus the multi-level garage beside it
  const mall = new THREE.Group(); scene.add(mall);
  bx(60, 14, 34, M({ color: '#C9B8A0' }), 0, 7, 0, mall); bx(62, 1.2, 36, M({ color: '#9A8A78' }), 0, 14.6, 0, mall);
  const ent = new THREE.Mesh(new THREE.BoxGeometry(14, 10, 1), new THREE.MeshStandardMaterial({ color: '#BFE4F7', emissive: '#FFE4B0', emissiveIntensity: 0.8, roughness: 0.1 })); ent.position.set(0, 5, 17.2); mall.add(ent);
  const sgn = tex('mallsign', 512, 96, (c) => { c.fillStyle = '#1F1C33'; c.fillRect(0, 0, 512, 96); c.fillStyle = '#FFE7A0'; c.font = '900 62px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('THE MALL', 256, 52); });
  const sm = new THREE.Mesh(new THREE.PlaneGeometry(14, 2.6), new THREE.MeshStandardMaterial({ map: sgn, emissive: '#FFFFFF', emissiveMap: sgn, emissiveIntensity: 0.8 })); sm.position.set(0, 11.6, 17.25); mall.add(sm);
  const gar = new THREE.Group(); gar.position.set(48, 0, 0); scene.add(gar);
  for (let l = 0; l < 5; l++) { bx(30, 0.5, 30, M({ color: '#A8A8A2' }), 0, l * 3.4 + 0.25, 0, gar); if (l > 0) [-1, 1].forEach((s) => bx(30, 1.0, 0.4, M({ color: '#B8B8B2' }), 0, l * 3.4 + 0.75, s * 15, gar)); for (let i = -2; i <= 2; i++) bx(0.7, 3.4, 0.7, M({ color: '#B8B8B2' }), i * 7, l * 3.4 + 1.95, 14, gar); }
  for (let i = 0; i < 18; i++) { const v = WD.car(['#2C3A4A', '#7A2E2E', '#2E5A44', '#C9C2B5', '#3C6FB6'][i % 5]); v.position.set(-12 + (i % 6) * 4.6, 13.9, -8 + Math.floor(i / 6) * 8); scene.add(v); v.position.x += 48; }
  // city blocks around
  for (let i = 0; i < 70; i++) { const x = (rnd(i) - 0.5) * 360, z = (rnd(i * 3) - 0.5) * 360; if (Math.abs(x - 20) < 70 && Math.abs(z) < 40) continue; const h = 10 + rnd(i * 7) * 50, w = 12 + rnd(i * 5) * 14; const t = winT.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / 10, h / 14);
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), new THREE.MeshStandardMaterial({ map: t, emissive: '#FFFFFF', emissiveMap: t, emissiveIntensity: 0.25 })); b.position.set(x, h / 2, z); b.castShadow = true; scene.add(b); }
  // roads + streetlights
  [[0, 30, 400, 10], [0, -30, 400, 10]].forEach(([x, z, w, d]) => { const r = new THREE.Mesh(new THREE.PlaneGeometry(w, d), M({ color: '#2A2A30' })); r.rotation.x = -Math.PI / 2; r.position.set(x, 0.03, z); scene.add(r); });
  return { scene, sun: { key: sun }, mall, garage: gar };
}

// ── 2D ──
/** blueprint floor plan that draws itself; k 0..1; n = sq ft counter */
export function floorPlan(k, t, { y = 640 } = {}) {
  if (k <= 0) return; ctx.save(); ctx.translate(540, y); const q = eob(clamp(k * 3)); ctx.scale(q, q);
  ctx.fillStyle = 'rgba(16,40,90,0.92)'; ctx.strokeStyle = '#7FE0FF'; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(-420, -330, 840, 660, 30); ctx.fill(); ctx.stroke();
  ctx.globalAlpha = 0.15; ctx.lineWidth = 2; for (let i = -400; i < 420; i += 40) { ctx.beginPath(); ctx.moveTo(i, -320); ctx.lineTo(i, 320); ctx.stroke(); } for (let j = -320; j < 330; j += 40) { ctx.beginPath(); ctx.moveTo(-410, j); ctx.lineTo(410, j); ctx.stroke(); } ctx.globalAlpha = 1;
  const d = clamp(k * 1.4); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 12; const P = [[-320, -220], [320, -220], [320, 220], [-320, 220], [-320, -220]]; const total = 4; ctx.beginPath(); ctx.moveTo(...P[0]);
  for (let i = 1; i <= total; i++) { const f = clamp(d * total - (i - 1)); if (f <= 0) break; ctx.lineTo(lerp(P[i - 1][0], P[i][0], f), lerp(P[i - 1][1], P[i][1], f)); } ctx.stroke();
  if (d > 0.9) { ctx.fillStyle = '#FFD43B'; ctx.fillRect(180, 205, 110, 30); ctx.fillStyle = INK; ctx.font = '900 22px Inter'; ctx.textAlign = 'center'; ctx.fillText('DOOR', 235, 228); }
  ctx.strokeStyle = '#FFD43B'; ctx.lineWidth = 4; ctx.globalAlpha = clamp(k * 2 - 0.8); ctx.beginPath(); ctx.moveTo(-320, -270); ctx.lineTo(320, -270); ctx.stroke(); ctx.fillStyle = '#FFD43B'; ctx.font = '800 34px Inter'; ctx.textAlign = 'center'; ctx.fillText('~25 FT', 0, -284);
  ctx.restore();
}
/** walkie-talkie static burst: wave rings + KSSHH */
export function staticBurst(x, y, k, t) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); for (let i = 0; i < 3; i++) { const p = ((t * 1.6 + i / 3) % 1); ctx.strokeStyle = `rgba(255,59,48,${(1 - p) * clamp(k)})`; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(0, 0, 60 + p * 160, -0.7, 0.7); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 60 + p * 160, Math.PI - 0.7, Math.PI + 0.7); ctx.stroke(); }
  const q = eob(clamp(k * 2)); ctx.scale(q, q); ctx.rotate(-0.08 + Math.sin(t * 40) * 0.02); ctx.font = '900 96px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 18; ctx.strokeStyle = INK; ctx.strokeText('KSSHH...', 0, 0); ctx.fillStyle = '#FFFFFF'; ctx.fillText('KSSHH...', 0, 0); ctx.restore();
}
/** walkie-talkie icon */
export function walkie(x, y, s, k) { const q = eob(clamp(k)); if (q <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(q * s, q * s); ctx.rotate(0.15); ctx.fillStyle = '#2A2A30'; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-55, -90, 110, 200, 18); ctx.fill(); ctx.stroke(); ctx.fillRect(20, -170, 18, 90); ctx.strokeRect(20, -170, 18, 90); ctx.fillStyle = '#5A5A66'; for (let i = 0; i < 4; i++) ctx.fillRect(-35, -60 + i * 22, 70, 10); ctx.fillStyle = '#FF3B30'; ctx.beginPath(); ctx.arc(-30, -110, 10, 0, 7); ctx.fill(); ctx.restore(); }
/** inventory item sticker (2D drawn icon in a white sticker) */
export function itemSticker(kind, x, y, k, rot = 0) {
  const q = eob(clamp(k)); if (q <= 0) return; ctx.save(); ctx.translate(x, y + (1 - q) * 60); ctx.rotate(rot); ctx.scale(q, q);
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.beginPath(); ctx.roundRect(-118, -88, 250, 196, 24); ctx.fill(); ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.roundRect(-130, -100, 260, 200, 24); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.lineJoin = 'round';
  if (kind === 'couch') { ctx.fillStyle = '#5E8F8A'; ctx.beginPath(); ctx.roundRect(-100, -30, 200, 70, 14); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.roundRect(-110, -10, 40, 70, 12); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.roundRect(70, -10, 40, 70, 12); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.roundRect(-80, -60, 160, 46, 12); ctx.fill(); ctx.stroke(); }
  if (kind === 'tv') { ctx.fillStyle = '#2A2A30'; ctx.beginPath(); ctx.roundRect(-90, -70, 180, 130, 14); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#7FC8FF'; ctx.fillRect(-70, -52, 140, 92); ctx.beginPath(); ctx.moveTo(-30, -70); ctx.lineTo(-60, -95); ctx.moveTo(30, -70); ctx.lineTo(60, -95); ctx.stroke(); }
  if (kind === 'console') { ctx.fillStyle = '#2A2A30'; ctx.beginPath(); ctx.roundRect(-100, -40, 120, 50, 8); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#3A3A46'; ctx.beginPath(); ctx.ellipse(60, 30, 60, 34, 0, 0, 7); ctx.fill(); ctx.stroke(); ['#FF3B30', '#2FB35A', '#3C6FB6', '#FFD43B'].forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(70 + (i % 2) * 22, 20 + Math.floor(i / 2) * 20, 8, 0, 7); ctx.fill(); }); }
  if (kind === 'cabinet') { ctx.fillStyle = '#6B3E26'; ctx.beginPath(); ctx.roundRect(-60, -85, 120, 170, 8); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#BFE4F7'; ctx.fillRect(-45, -70, 90, 70); ctx.fillStyle = '#FFFFFF'; [-25, 0, 25].forEach((x2) => { ctx.beginPath(); ctx.arc(x2, -35, 11, 0, 7); ctx.fill(); ctx.stroke(); }); }
  ctx.restore();
}
