// WHAT HAPPENS IF YOU LOSE 40% OF YOUR BLOOD (Deep Dive 3D). George Washington, 14 Dec 1799; generic sculpted people, no likeness, no gore.
import * as THREE from 'three';
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import { camera, lightRig } from './core/engine.js';
import { Human } from './core/human.js';
import * as SETS from './core/sets.js';
import { label, pill, blackout } from './core/look2d.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, k) => a.clone().lerp(b, k);
function screen(p, cam) { const v = p.clone().project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }

export function buildShots(E) {
  const S = [], CUES = [], add = (at, id, draw) => S.push({ id, at, note: id, draw }), cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cam = camera(30);
  const KLOOK = { aperture: 0.0012, maxblur: 0.006, bloom: 0.12, bloomThreshold: 1.0 }, XLOOK = { aperture: 0, bloom: 0.3, bloomThreshold: 0.65, vignette: 0.4 }, VLOOK = { aperture: 0.004, maxblur: 0.01, bloom: 0.35, bloomThreshold: 0.6, focus: 3.2 };

  // ── x-ray body filled with blood to a level ──
  const blood = new THREE.ShaderMaterial({ uniforms: { uL: { value: 1.6 }, uT: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec3 vN; varying vec3 vV; varying vec3 vW; void main(){ vW = (modelMatrix * vec4(position,1.0)).xyz; vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
    fragmentShader: 'uniform float uL; uniform float uT; varying vec3 vN; varying vec3 vV; varying vec3 vW; void main(){ float f = pow(1.0-abs(dot(normalize(vN),normalize(vV))),2.0); float w = uL + 0.012*sin(vW.x*30.0+uT*6.0) + 0.008*sin(vW.z*41.0-uT*4.0); vec3 c = vec3(0.16,0.62,0.78)*(0.04+f*1.3); if (vW.y < w) c = vec3(0.85,0.04,0.09)*(0.62+f*0.5); if (abs(vW.y-w) < 0.012) c = vec3(1.0,0.55,0.5); gl_FragColor = vec4(c,1.0); }' });
  const X = SETS.xrayStage(E), xh = new Human({ hair: '#D9D6CF' }), I = SETS.insides(); xh.setBodyMaterial(blood); xh.spine.add(I.group); X.scene.add(xh.group);
  const VS = SETS.vessel(E);
  // ── sunlit kitchen: "you" ──
  const K = SETS.kitchen(E), you = new Human({ shirt: '#E8734A' }); you.group.position.set(0.1, 0, -0.6); K.scene.add(you.group);

  // ── 1799 bedroom ──
  const B = new THREE.Scene(); B.environment = E.envMap; B.environmentIntensity = 0.28; B.background = new THREE.Color('#1B1430');
  const std = (color, rough = 0.75, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, ...o });
  const box = (w, h, d, col, x, y, z, m) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m || std(col)); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; B.add(q); return q; };
  box(12, 0.1, 12, '#7A4E2E', 0, -0.05, 0); box(12, 5, 0.2, '#56707A', 0, 2.5, -1.9); for (let i = -5; i <= 5; i++) box(0.03, 3.4, 0.02, '#6B8790', i * 0.55, 2.6, -1.79);
  box(12, 1.0, 0.06, '#E8DCC2', 0, 0.5, -1.78);
  box(1.15, 1.4, 0.04, '', 1.45, 2.05, -1.77, new THREE.MeshBasicMaterial({ color: '#9FB8E8' })); [[1.25, 0.08, 1.45, 2.78], [1.25, 0.08, 1.45, 1.32], [0.08, 1.5, 0.84, 2.05], [0.08, 1.5, 2.06, 2.05], [0.05, 1.4, 1.45, 2.05], [1.2, 0.05, 1.45, 2.05]].forEach(([w, h, x, y]) => box(w, h, 0.08, '#F2EBDD', x, y, -1.73));
  box(2.3, 0.3, 1.15, '#5A321C', -0.15, 0.36, -0.7); box(2.2, 0.22, 1.08, '#F4EFE4', -0.15, 0.6, -0.7); box(1.35, 0.3, 1.14, '#7E2E36', 0.22, 0.84, -0.7); box(0.5, 0.14, 0.8, '#DDD6C8', -1.02, 0.73, -0.72);
  [[-1.32, -1.28], [-1.32, -0.12], [1.02, -1.28]].forEach(([x, z]) => box(0.09, 2.1, 0.09, '#4A2814', x, 1.05, z)); box(2.45, 0.12, 0.09, '#4A2814', -0.15, 2.1, -1.28); box(2.45, 0.34, 0.06, '#7E2E36', -0.15, 1.94, -1.27);
  const patient = new Human({ hair: '#E4E1DA', shirt: '#F4EFE4', pants: '#F4EFE4', skin: '#E0B8A0' }); patient.group.rotation.z = Math.PI / 2; patient.group.position.set(0.62, 0.92, -0.68); B.add(patient.group);
  const doc = new Human({ shirt: '#23243A', pants: '#1A1A28', hair: '#6B5540', shoes: '#111111' }); doc.group.position.set(0.55, 0, 0.12); doc.group.rotation.y = -2.55; B.add(doc.group);
  // table with candle and pewter bowls
  box(0.7, 0.05, 0.5, '#5A321C', -1.05, 0.78, 0.25); [[-1.35, 0.05], [-0.75, 0.05], [-1.35, 0.45], [-0.75, 0.45]].forEach(([x, z]) => box(0.05, 0.78, 0.05, '#4A2814', x, 0.39, z));
  const pew = std('#B9BEC8', 0.3, { metalness: 0.85 });
  [[-1.2, 0.3], [-1.0, 0.14], [-0.88, 0.36]].forEach(([x, z]) => { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.055, 0.07, 28, 1, true), pew); b.material.side = THREE.DoubleSide; b.position.set(x, 0.845, z); b.castShadow = true; B.add(b); });
  const wax = box(0.05, 0.22, 0.05, '#F6ECD2', -1.28, 0.93, 0.12);
  const flame = new THREE.Mesh(new THREE.SphereGeometry(0.028, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color('#FFB347').multiplyScalar(2.2) })); flame.position.set(-1.28, 1.085, 0.12); B.add(flame);
  const cl = new THREE.PointLight('#FFAA55', 3.2, 6, 1.6); cl.position.set(-1.2, 1.2, 0.3); B.add(cl);
  lightRig(B, { key: '#FFD9AE', keyI: 2.6, keyPos: [2.2, 3.4, 2.4], target: [0, 0.8, -0.5], rimCol: '#AFC4FF', rimI: 1.0, hemiI: 0.6, shadowBox: 3.0 });
  const bed = (t, out = 0) => { patient.pose({ head: [8, -28, 0], lid: 0.55 + 0.2 * Math.sin(t * 1.7), shL: [8, 0, 4], shR: [8, 0, 4] }); doc.pose({ spine: [14, 0, 0], head: [12, 0, 0], shR: [52 + Math.sin(t * 2.4) * 5, 0, 8], elR: 38, shL: [10, 0, 6] }); const f = (1 - out) * (1 + 0.18 * Math.sin(t * 23) + 0.1 * Math.sin(t * 37)); flame.scale.set(f, f * 1.8, f); flame.visible = f > 0.05; cl.intensity = 3.2 * f; };

  const xbody = (t, lvl, from, to, k, at, extra = {}) => { blood.uniforms.uL.value = 0.1 + lvl * 1.45; blood.uniforms.uT.value = t; xh.pose({ head: [3, Math.sin(t * 1.3) * 5, 0], lid: lvl < 0.62 ? 0.5 : 0, shL: [0, 0, 13], shR: [0, 0, 13] }); cam.position.copy(lerpV(from, to, k)); cam.lookAt(at); E.render(X.scene, cam, { ...XLOOK, ...extra }); };
  const big = (txt, x, y, size, col, k) => { const q = eob(clamp(k)); if (q <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(q, q); ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillText(txt, 7, 12); ctx.lineWidth = size * 0.18; ctx.strokeStyle = '#0B1024'; ctx.strokeText(txt, 0, 0); ctx.fillStyle = col; ctx.fillText(txt, 0, 0); ctx.restore(); };
  const kit = (focus, extra = {}) => E.render(K.scene, cam, { ...KLOOK, focus, ...extra });
  const src = (k) => { if (k <= 0) return; ctx.save(); ctx.globalAlpha = clamp(k); ctx.font = '800 32px Inter'; const txt = 'Source: Mount Vernon · PBS', w = ctx.measureText(txt).width + 36; ctx.fillStyle = 'rgba(5,8,14,0.78)'; ctx.beginPath(); ctx.roundRect(60, 1190, w, 56, 10); ctx.fill(); ctx.fillStyle = '#DDE8F2'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 78, 1219); ctx.restore(); };

  // cover + loop frame: full glass body brimming with blood
  const cover = (t, lvl, k, blit, q = 1) => { xbody(t, lvl, V3(0.12, 1.45, 3.0), V3(0.0, 1.4, 2.7), k, V3(0, 1.55, 0)); blit(); big('40%', 540, 170, 175, '#FFFFFF', q); big('GONE', 540, 335, 165, '#FF3B30', q); };

  add(0, 'COVER', (lt, d, t, blit) => cover(t, lerp(1.0, 0.8, clamp(lt / d)), eio(clamp(lt / d)), blit));
  cue(0, 'boom', { gain: 0.6 }); cue(0.05, 'slide', { dur: 0.6, gain: 0.6 });
  add(0.62, 'VESSEL', (lt, d, t, blit) => { VS.update(t * 1.6, -lt * 3.2, 0, 0.15); cam.position.set(Math.sin(lt * 3) * 0.1, 0, -lt * 3.2); cam.lookAt(0.15, -0.08, -lt * 3.2 - 5); E.render(VS.scene, cam, VLOOK); blit(); big('40%', 540, 420, 300, '#FFFFFF', lt / 0.18); big('DRAINED', 540, 660, 120, '#FFD43B', (lt - 0.1) / 0.18); });
  cue(0.62, 'whoosh', { gain: 0.8 });
  add(1.38, 'DROP', (lt, d, t, blit) => { const k = eio(clamp(lt / d)); xbody(t, lerp(0.8, 0.6, eo(clamp(lt / 0.8))), V3(-1.5, 1.2, 2.9), V3(-1.0, 1.15, 2.4), k, V3(0, 1.38, 0)); blit(); pill('BLOOD: ' + Math.round(lerp(80, 60, eo(clamp(lt / 0.8)))) + '%', 540, 300, eob(seg(lt, 0, 0.2)), '#FF6B6B', 'rgba(12,14,20,0.88)', 84); });
  cue(1.38, 'slam', { gain: 0.5 });

  const s1 = L(1) - 0.08;
  add(s1, 'PINT', (lt, d, t, blit) => { const k = eio(clamp(lt / d)); xbody(t, lerp(1.0, 0.9, eo(clamp(lt / 1.0))), V3(0.9, 1.3, 2.9), V3(0.35, 1.35, 2.5), k, V3(0, 1.45, 0)); blit(); pill('1 PINT', 540, 300, eob(seg(lt, 0.15, 0.4)), '#FFFFFF', 'rgba(12,14,20,0.88)', 96); });
  cue(s1, 'whoosh', { gain: 0.5 }); cue(s1 + 0.2, 'pop', { gain: 0.6 });
  add(Wd('donation', 1) - 0.15, 'FINE', (lt, d, t, blit) => { const k = eio(clamp(lt / d)); you.pose({ head: [-3, Math.sin(lt * 3) * 6, 0], lid: -0.05, shR: [lerp(6, 95, eo(clamp(lt / 0.5))), 0, 14], elR: lerp(10, 100, eo(clamp(lt / 0.5))) });
    cam.position.copy(lerpV(V3(0.7, 1.55, 1.5), V3(0.25, 1.5, 1.05), k)); cam.lookAt(0.1, 1.36, -0.6); kit(cam.position.distanceTo(V3(0.1, 1.45, -0.6))); blit(); pill('YOU FEEL FINE ✓', 540, 300, eob(seg(lt, 0.2, 0.45)), '#7CF29A', 'rgba(12,14,20,0.88)', 72); });
  cue(Wd('donation', 1) - 0.15, 'ding', { gain: 0.45 });

  const s2 = L(2) - 0.08, beat = (lt) => Math.exp(-((lt % 0.42) * 12));
  add(s2, 'HEART', (lt, d, t, blit) => { const k = eio(clamp(lt / d)), p = beat(lt); I.heart.scale.setScalar(1 + p * 0.28); I.heart.material.emissiveIntensity = 0.3 + p; const H0 = V3(0.025, 1.41, 0.07); blood.uniforms.uL.value = 1.3; blood.uniforms.uT.value = t; xh.pose({});
    cam.position.copy(lerpV(V3(0.6, 1.55, 1.45), V3(0.25, 1.52, 0.95), k)); cam.lookAt(0.02, 1.32, 0.05); E.render(X.scene, cam, { ...XLOOK, bloom: 0.25 }); blit(); I.heart.scale.setScalar(1); pill('2 PINTS', 540, 1090, eob(seg(lt, 0.05, 0.3)), '#FFFFFF', 'rgba(12,14,20,0.9)', 84); pill('HEART RATE ↑', 540, 1230, eob(seg(lt, 0.6, 0.85)), '#FF8A8A', 'rgba(12,14,20,0.9)', 66); });
  cue(s2, 'whoosh', { gain: 0.5 }); for (let k = 0; k < 5; k++) cue(s2 + 0.1 + k * 0.42, 'heartbeat', { gain: 0.8 });

  const s3 = L(3) - 0.08;
  add(s3, 'PRESSURE', (lt, d, t, blit) => { const k = eio(clamp(lt / d)); xbody(t, lerp(0.8, 0.7, eo(clamp(lt / 1.0))), V3(-0.8, 1.55, 2.9), V3(-0.25, 1.4, 2.6), k, V3(0, 1.45, 0)); blit(); pill('3 PINTS', 540, 270, eob(seg(lt, 0.05, 0.3)), '#FFFFFF', 'rgba(12,14,20,0.9)', 84);
    const v = Math.round(lerp(120, 80, eio(clamp((lt - 0.5) / 1.2)))); pill('PRESSURE ' + v + ' ↓', 540, 430, eob(seg(lt, 0.5, 0.75)), '#FFD43B', 'rgba(12,14,20,0.9)', 66); });
  cue(s3, 'whoosh', { gain: 0.5 }); cue(s3 + 0.55, 'tock', { gain: 0.6 }); cue(s3 + 1.1, 'tock', { gain: 0.6 });
  const conf = Wd('confused', 3) - 0.45;
  add(conf, 'DIZZY', (lt, d, t, blit) => { const k = eio(clamp(lt / d)); you.pose({ head: [8 * Math.sin(lt * 6), 14 * Math.sin(lt * 4), 16 * Math.sin(lt * 5)], spine: [3, 0, 5 * Math.sin(lt * 4)], lid: 0.35, look: [14 * Math.sin(lt * 7), 0] });
    cam.position.copy(lerpV(V3(-0.3, 1.66, 0.5), V3(0.05, 1.62, 0.2), k)); cam.up.set(Math.sin(Math.sin(lt * 5) * 0.14), 1, 0); cam.lookAt(0.1, 1.6, -0.6); kit(0.85, { aperture: 0.002 }); cam.up.set(0, 1, 0); blit(); ['?', '?', '?'].forEach((q, i) => big(q, 280 + i * 260 + Math.sin(t * 6 + i) * 30, 300 + Math.cos(t * 7 + i * 2) * 50, 150, '#FFD43B', (lt - i * 0.1) / 0.18)); });
  cue(conf, 'slide', { dur: 0.6, gain: 0.5 });

  const s4 = L(4) - 0.08;
  add(s4, 'ORGANS', (lt, d, t, blit) => { const k = eio(clamp(lt / d)), p = 0.5 + 0.5 * Math.sin(lt * 8); I.stomach.material.emissive.set('#E87A8C'); I.stomach.material.emissiveIntensity = lerp(0.9, 0.0, clamp(lt / 1.4)) * (0.6 + 0.4 * p); blood.uniforms.uL.value = 0.1 + 0.6 * 1.45; blood.uniforms.uT.value = t; xh.pose({ head: [8, 0, 4], lid: 0.6 });
    cam.position.copy(lerpV(V3(0.9, 1.3, 1.7), V3(0.4, 1.25, 1.25), k)); cam.lookAt(0, 1.22, 0); E.render(X.scene, cam, XLOOK); blit(); pill('4 PINTS = 40%', 540, 1080, eob(seg(lt, 0.05, 0.3)), '#FF6B6B', 'rgba(12,14,20,0.9)', 80); pill('ORGANS STARVING', 540, 1225, eob(seg(lt, 0.7, 0.95)), '#FFFFFF', 'rgba(150,20,30,0.95)', 62); });
  cue(s4, 'whoosh', { gain: 0.5 }); cue(s4 + 0.7, 'alarm', { dur: 1.0, gain: 0.45 });
  const po = Wd('pass', 4) - 0.35;
  add(po, 'PASSOUT', (lt, d, t, blit) => { const k = eio(clamp(lt / d)); you.pose({ head: [18 * k, -6, 14 * k], spine: [8 * k, 0, 6 * k], lid: lerp(-0.1, 1.05, k), look: [0, 6 * k] }); cam.position.copy(lerpV(V3(0.45, 1.75, 0.55), V3(0.2, 1.6, 0.2), k)); cam.lookAt(0.1, 1.62 - 0.1 * k, -0.6); kit(0.95); blit(); blackout(seg(lt, d * 0.35, d) * 0.72); });
  cue(po, 'thud', { gain: 0.7 });

  const s5 = L(5) - 0.08;
  add(s5, 'BEDROOM', (lt, d, t, blit) => { const k = eio(clamp(lt / d)); bed(t); cam.position.copy(lerpV(V3(1.5, 2.1, 3.9), V3(0.35, 1.75, 2.9), k)); cam.lookAt(-0.2, 0.95, -0.5); E.render(B, cam, { ...KLOOK, focus: cam.position.distanceTo(V3(-0.2, 0.95, -0.5)), warm: 0.08, exposure: 0.85 }); blit(); big(Math.max(1, Math.round(5 * clamp(lt / 1.1))) + ' PINTS', 540, 290, 170, '#FF3B30', lt / 0.2); });
  cue(s5, 'whoosh', { gain: 0.6 }); [0.22, 0.44, 0.66, 0.88, 1.1].forEach((x) => cue(s5 + x, 'tock', { gain: 0.6 }));
  const th = Wd('sore', 5) - 0.45;
  add(th, 'THROAT', (lt, d, t, blit) => { const k = eio(clamp(lt / d)); bed(t); const P0 = V3(-0.9, 1.0, -0.66); cam.position.copy(lerpV(V3(-0.2, 1.75, 1.35), V3(-0.55, 1.5, 0.75), k)); cam.lookAt(P0); E.render(B, cam, { ...KLOOK, focus: cam.position.distanceTo(P0), warm: 0.08, exposure: 0.8 }); blit(); pill('FOR A SORE THROAT', 540, 300, eob(seg(lt, 0.1, 0.35)), '#FFD43B', 'rgba(12,14,20,0.9)', 68); });
  cue(th, 'pop', { gain: 0.6 });

  const s6 = L(6) - 0.08;
  add(s6, 'NAME', (lt, d, t, blit) => { const k = eio(clamp(lt / d)); bed(t); cam.position.copy(lerpV(V3(-2.1, 1.7, 2.4), V3(-1.3, 1.55, 2.0), k)); cam.lookAt(-0.35, 1.05, -0.5); E.render(B, cam, { ...KLOOK, focus: cam.position.distanceTo(V3(-0.5, 0.95, -0.5)), warm: 0.1, exposure: 0.85 }); blit(); big('GEORGE', 540, 260, 160, '#FFFFFF', (t - Wd('george', 6) + 0.1) / 0.2); big('WASHINGTON', 540, 430, 140, '#FFD43B', (t - Wd('washington', 6) + 0.1) / 0.2); });
  cue(s6, 'whoosh', { gain: 0.4 }); cue(Wd('george', 6), 'slam', { gain: 0.6 });
  const die = Wd('died', 6) - 0.15;
  add(die, 'CANDLE', (lt, d, t, blit) => { const k = eio(clamp(lt / d)), out = clamp((lt - 0.3) / 0.25); bed(t, out); const C0 = V3(-1.25, 1.02, 0.14); cam.position.copy(lerpV(V3(-0.75, 1.3, 1.35), V3(-0.98, 1.2, 0.95), k)); cam.lookAt(C0); E.render(B, cam, { ...KLOOK, focus: cam.position.distanceTo(C0), aperture: 0.004, exposure: 1 - out * 0.45 }); blit(); });
  cue(die + 0.3, 'slide', { dur: 0.8, gain: 0.4 });

  const s7 = L(7) - 0.08;
  add(s7, 'DATE', (lt, d, t, blit) => { const k = eio(clamp(lt / d)); bed(t, 1); cam.position.copy(lerpV(V3(1.9, 2.6, 3.6), V3(1.2, 2.2, 4.4), k)); cam.lookAt(-0.1, 1.2, -0.8); E.render(B, cam, { ...KLOOK, aperture: 0, exposure: 0.8 }); blit();
    const q = eob(seg(lt, 0, 0.3)); ctx.save(); ctx.translate(540, 620 + Math.sin(t * 2) * 8); ctx.rotate(-0.04 + lt * 0.012); ctx.scale(q * (1 + lt * 0.04), q * (1 + lt * 0.04)); ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(-285, -300, 600, 640); ctx.fillStyle = '#FBF5E6'; ctx.fillRect(-300, -320, 600, 640); ctx.fillStyle = '#C8231B'; ctx.fillRect(-300, -320, 600, 170); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#FFFFFF'; ctx.font = '900 80px Inter'; ctx.fillText('DECEMBER', 0, -232); ctx.fillStyle = '#1F1C33'; ctx.font = '900 290px Inter'; ctx.fillText('14', 0, 40); ctx.font = '900 90px Inter'; ctx.fillText('1799', 0, 245); ctx.restore(); });
  cue(s7, 'slam', { gain: 0.5 });
  const cure = Wd('that', 7) - 0.1;
  add(cure, 'CURE', (lt, d, t, blit) => { const k = eio(clamp(lt / d)); xbody(t, lerp(1.0, 0.6, eio(clamp(lt / 1.4))), V3(1.1, 1.35, 2.9), V3(0.3, 1.3, 2.7), k, V3(0, 1.45, 0)); blit(); big('THE CURE', 540, 240, 140, '#FFFFFF', lt / 0.2); big('HURT', 540, 400, 170, '#FF3B30', (t - Wd('worse', 7) + 0.3) / 0.2); src(lt / 0.2); });
  cue(cure, 'whoosh', { gain: 0.5 }); cue(Wd('worse', 7) - 0.2, 'stamp', { gain: 0.7 });

  const sub = L(8) - 0.05;
  add(sub, 'SUB', (lt, d, t, blit) => { const k = eio(clamp(lt / d)); you.pose({ head: [-3, 0, 4 * Math.sin(lt * 3)], shR: [10, 0, 150], elR: 25 + Math.sin(lt * 9) * 28, lid: -0.1 }); cam.position.copy(lerpV(V3(-0.6, 1.6, 2.1), V3(0.1, 1.55, 1.7), k)); cam.lookAt(0.1, 1.42, -0.6); kit(cam.position.distanceTo(V3(0.1, 1.5, -0.6))); blit();
    const q = eob(seg(lt, 0.1, 0.4)), pressed = lt > 0.9; ctx.save(); ctx.translate(540, 300); ctx.scale(q, q); if (lt > 0.85 && lt < 1.05) ctx.scale(0.93, 0.93); ctx.fillStyle = pressed ? '#3A3A46' : '#E3262E'; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-340, -86, 680, 170, 85); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#FFFFFF'; ctx.font = '900 72px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(pressed ? 'SUBSCRIBED ✓' : 'SUBSCRIBE', 0, 3); ctx.restore(); });
  cue(sub, 'pop', { gain: 0.6 }); cue(sub + 0.9, 'ding', { gain: 0.5 });

  const sl = T.lines[8].end + 0.02;
  add(sl, 'LOOP', (lt, d, t, blit) => { const k = eio(clamp(lt / d)); cover(t, lerp(0.6, 1.0, eo(clamp(lt / (d * 0.8)))), 1 - k, blit, clamp(lt / 0.2)); });
  cue(sl, 'whoosh', { gain: 0.5 });

  return { shots: S, cues: CUES };
}
