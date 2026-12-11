// WHAT HAPPENS IF YOU STOP FROM 632 MPH — John Stapp, Holloman AFB, New Mexico, 10 Dec 1954. White sand, cobalt sky.
import * as THREE from 'three';
import { ctx, clamp, lerp, eo, eio, eob, rnd } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { Toon, INK } from './core/toon.js';
import * as WD from './core/world.js';
import { V3, blink, makeShoot } from './jh.js';
import { followBtn, zoomBlur, smear } from './f19.js';
import { chip } from './hic.js';
import { sourceTag } from './vac.js';

const LK = { bloom: 0.08, bloomThreshold: 1.08, aperture: 0, warm: 0.03, sat: 1.08, vignette: 0.22, exposure: 1.0, grain: 0.012 };
const COBALT = '#12308A', ORANGE = '#FF7A1A', WHITE = '#FFFFFF', SAND = '#F1E6D2', YEL = '#FFD43B';

export function buildShots(E) {
  const S = [], CUES = [], add = (at, id, draw) => S.push({ id, at, note: id, draw }), cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const { shoot } = makeShoot(E);
  const box = (w, h, d, col, x, y, z, par) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), WD.mat({ color: col })); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; par.add(m); return m; };

  // ── desert test track ──
  const sc = new THREE.Scene(); sc.fog = new THREE.Fog('#CFE0F5', 60, 220);
  WD.sky(sc, { top: '#1B4BB8', horizon: '#CFE3FA', ground: '#CFE3FA' });
  WD.sunlight(sc, E, { col: '#FFF0D8', i: 2.1, pos: [6, 11, 9], box: 16, sky: '#CFE0FF', ground: '#D8C4A0' });
  const gp = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), WD.mat({ color: '#E9DCC2' })); gp.rotation.x = -Math.PI / 2; gp.receiveShadow = true; sc.add(gp);
  WD.hills(sc, { col: '#6C6FA8', z: -110 }); WD.clouds(sc, [[-34, 40, -100, 8], [30, 48, -110, 11]], '#FFFFFF');
  for (let i = 0; i < 90; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.25 + rnd(i) * 0.5, 0), WD.mat({ color: i % 3 ? '#7C8A54' : '#B59A6A' })); m.scale.y = 0.6; m.position.set(-70 + i * 1.6, 0.15, -5 - rnd(i * 7) * 30); m.castShadow = true; sc.add(m); }
  for (let i = 0; i < 24; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(4 + rnd(i * 5) * 5, 14, 8), WD.mat({ color: '#F6EEDC' })); m.scale.set(2, 0.28, 1); m.position.set(-90 + i * 8, 0, -45 - rnd(i) * 25); sc.add(m); }
  const water = box(260, 0.04, 0.7, '#3E8FD6', 0, 0.05, 0, sc); water.material = WD.mat({ color: '#3E8FD6', roughness: 0.25 });
  [-0.62, 0.62].forEach((z) => box(260, 0.12, 0.12, '#5A5F6C', 0, 0.08, z, sc));
  for (let i = 0; i < 130; i++) box(0.3, 0.05, 1.7, '#9A8A70', -80 + i * 1.25, 0.025, 0, sc);

  // ── rocket sled (nose toward +x) ──
  const sled = new THREE.Group(); sc.add(sled);
  box(2.7, 0.22, 1.2, '#D9DDE6', 0, 0.52, 0, sled); box(2.7, 0.07, 1.24, '#E8541A', 0, 0.45, 0, sled);
  [-1.0, 1.0].forEach((x) => [-0.62, 0.62].forEach((z) => box(0.34, 0.28, 0.14, '#3A3F4C', x, 0.27, z, sled)));
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.8, 4), WD.mat({ color: '#E8541A' })); nose.rotation.z = -Math.PI / 2; nose.position.set(1.7, 0.56, 0); sled.add(nose);
  box(0.14, 1.15, 0.8, '#2E3340', -0.28, 1.2, -0.2, sled); box(0.6, 0.12, 0.6, '#2E3340', 0.05, 0.74, -0.15, sled);
  const flames = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    const y = 0.76 + r * 0.19, z = -0.36 + c * 0.36;
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.75, 14), WD.mat({ color: '#C8231B' })); t.rotation.z = Math.PI / 2; t.position.set(-0.9, y, z); t.castShadow = true; sled.add(t);
    const n = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.095, 0.14, 12), WD.mat({ color: '#22252C' })); n.rotation.z = -Math.PI / 2; n.position.set(-1.33, y, z); sled.add(n);
    if (c === 2 || r === 2) { const f = new THREE.Group(); f.position.set(-1.4, y, z); sled.add(f); [[0.1, 1.1, '#FF7A1A'], [0.055, 0.7, '#FFE27A']].forEach(([rr, len, col]) => { const m = new THREE.Mesh(new THREE.ConeGeometry(rr, len, 10), new THREE.MeshBasicMaterial({ color: col, toneMapped: false })); m.rotation.z = Math.PI / 2; m.position.x = -len / 2; f.add(m); }); flames.push(f); }
  }
  const fire = (t, a) => flames.forEach((f, i) => { f.visible = a > 0.02; f.scale.set(a * (0.85 + 0.4 * Math.abs(Math.sin(t * 31 + i * 2))), 1, 1); });

  const SUIT = { body: '#6F7F45', pattern: 'harness', patCol: '#2A2E36', hat: 'pilot', hatCol: '#7A4A26', neck: 'scarf', neckCol: ORANGE };
  const mk = (o, look, h) => { const p = new Toon(look, { height: h }); o.add(p.group); return p; };
  const rider = mk(sled, { ...SUIT }, 1.6), stand = mk(sc, { ...SUIT, pattern: 'plain' }, 1.75), crew = mk(sc, { body: '#3C6FB6', hat: 'cap', hatCol: '#24467A', neck: 'collar' }, 1.75);
  const car = WD.car('#C8231B'); sc.add(car);
  const ride = (st) => { rider.group.visible = true; rider.at(0.12, 0.6, 0.12); rider.set({ legs: 'sit', armL: [18, 40], armR: [18, 40], ...st }); };
  const reset = (sx = 0) => { sled.visible = true; sled.position.set(sx, 0, 0); sled.rotation.z = 0; rider.group.visible = false; stand.group.visible = false; crew.group.visible = false; car.visible = false; };
  const put = (p, x, y, z, st) => { p.group.visible = true; p.at(x, y, z); p.set(st); };

  // ── 2D ──
  const word = (txt, x, y, size, col, k = 1, line = COBALT) => { const q = eob(clamp(k)); if (q <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(q, q); ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillText(txt, 8, 13); ctx.lineWidth = size * 0.18; ctx.strokeStyle = line; ctx.strokeText(txt, 0, 0); ctx.fillStyle = col; ctx.fillText(txt, 0, 0); ctx.restore(); };
  const ground = (t, c0 = '#2A56C8', c1 = '#081747') => { const g = ctx.createRadialGradient(540, 760, 60, 540, 820, 1300); g.addColorStop(0, c0); g.addColorStop(1, c1); ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920); ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.09)'; ctx.lineWidth = 3; const o = (t * 60) % 120; for (let x = -120 + o; x < 1200; x += 120) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 1920); ctx.stroke(); } for (let y = -120 + o; y < 1920; y += 120) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1080, y); ctx.stroke(); } ctx.restore(); };
  const zoom = (lt, d, t, f, a = 0.09, cy = 760) => { const z = 0.98 + eio(clamp(lt / d)) * a + lt * 0.008; ctx.save(); ctx.translate(540 + Math.sin(t * 2.2) * 9, cy); ctx.scale(z, z); ctx.translate(-540, -cy); f(); ctx.restore(); };
  const speed = (t, a, y0 = 200, y1 = 1200) => { ctx.save(); ctx.strokeStyle = `rgba(255,255,255,${0.8 * a})`; ctx.lineCap = 'round'; for (let i = 0; i < 22; i++) { const y = y0 + rnd(i * 3) * (y1 - y0), x = 1300 - ((t * (2600 + rnd(i) * 1500) + rnd(i * 7) * 1600) % 1700), len = 80 + rnd(i * 5) * 240; ctx.lineWidth = 3 + rnd(i) * 7; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y); ctx.stroke(); } ctx.restore(); };
  const gauge = (x, y, v, s = 1) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = SAND; ctx.strokeStyle = INK; ctx.lineWidth = 18; ctx.beginPath(); ctx.arc(0, 0, 390, 0, 7); ctx.fill(); ctx.stroke(); for (let i = 0; i <= 14; i++) { const a = Math.PI * (0.75 + 1.5 * i / 14); ctx.strokeStyle = i > 10 ? '#C8231B' : INK; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 305, Math.sin(a) * 305); ctx.lineTo(Math.cos(a) * 355, Math.sin(a) * 355); ctx.stroke(); } const a = Math.PI * (0.75 + 1.5 * v / 700); ctx.strokeStyle = '#E8541A'; ctx.lineWidth = 28; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 290, Math.sin(a) * 290); ctx.stroke(); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 0, 42, 0, 7); ctx.fill(); ctx.font = '900 150px Inter'; ctx.textAlign = 'center'; ctx.fillText(Math.round(v), 0, 215); ctx.font = '900 52px Inter'; ctx.fillText('MPH', 0, 285); ctx.restore(); };
  const splash = (t, k, cx = 540, cy = 1080) => { if (k <= 0) return; ctx.save(); for (let i = 0; i < 110; i++) { const p = (t * 1.9 + rnd(i)) % 1, dir = (rnd(i * 3) - 0.5) * 2, x = cx + dir * (120 + p * 640), y = cy - Math.sin(p * Math.PI) * (250 + rnd(i * 9) * 640) + p * 120; ctx.fillStyle = i % 4 ? `rgba(120,190,255,${0.85 * k})` : `rgba(255,255,255,${0.9 * k})`; ctx.beginPath(); ctx.arc(x, y, (8 + rnd(i * 5) * 24) * (1 - p * 0.5), 0, 7); ctx.fill(); } ctx.restore(); };

  // cover framing (also the loop)
  const cover = (t, k, blit, q = 1) => { reset(); const shake = Math.sin(t * 47) * 0.012; ride({ mood: 'shock', lean: -7, sweat: true }); fire(t, 1);
    shoot(sc, [rider], V3(lerp(1.0, 0.45, k), lerp(1.35, 1.25, k) + shake, lerp(5.8, 5.1, k)), null, V3(-0.35, 0.45, 0), null, 0, { ...LK, fov: 46 }); blit(); speed(t, 0.75, 120, 700);
    word('632', 540, 1020, 280, WHITE, q); word('TO ZERO', 540, 1208, 140, ORANGE, q); };

  // ═ SHOTS ═
  add(0, 'COVER', (lt, d, t, blit) => cover(t, eio(clamp(lt / d)), blit));
  cue(0, 'boom', { gain: 0.5 }); cue(0.02, 'whoosh', { gain: 0.6 });

  const s1 = Wd('six', 0) - 0.06;
  add(s1, 'GAUGE', (lt, d, t) => { ground(t); zoom(lt, d, t, () => gauge(540, 720, 632 * eo(clamp(lt / 0.9))), 0.14); word('FULL STOP?', 540, 220, 120, YEL, (lt - 0.5) / 0.25); });
  cue(s1, 'riser', { dur: 0.9, gain: 0.35 }); cue(s1 + 0.95, 'ding', { gain: 0.5 });

  const s2 = Wd('this', 0) - 0.08;
  add(s2, 'FACE', (lt, d, t, blit) => { reset(); fire(t, 0); const k = eio(clamp(lt / d)); ride({ mood: 'proud', blink: blink(t, 1.5), look: [lt > 0.4 ? 0 : 1, 0] });
    shoot(sc, [rider], V3(lerp(1.3, 0.2, k), lerp(1.55, 1.75, k), lerp(3.3, 2.5, k)), null, V3(0.1, 1.55, 0.1), null, 0, { ...LK, fov: 40 }); blit(); chip('THIS MAN DID', 540, 330, (lt - 0.1) / 0.22, { size: 74 }); });
  cue(s2, 'slam', { gain: 0.45 });

  add(L(1) - 0.05, 'MAP', (lt, d, t) => { ground(t); zoom(lt, d, t, () => {
      ctx.fillStyle = SAND; ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.beginPath(); [[240, 380], [840, 380], [840, 1010], [510, 1010], [525, 1050], [380, 1050], [380, 1130], [240, 1130]].forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(31,28,51,0.35)'; ctx.font = '900 74px Inter'; ctx.textAlign = 'center'; ctx.fillText('NEW MEXICO', 540, 560);
      const drop = eob(clamp((lt - 0.35) / 0.35)), px = 520, py = 850; if (drop > 0) { const y = py - (1 - drop) * 500; for (let i = 0; i < 2; i++) { const p = (t * 1.2 + i / 2) % 1; ctx.strokeStyle = `rgba(232,84,26,${1 - p})`; ctx.lineWidth = 10; ctx.beginPath(); ctx.ellipse(px, py, 30 + p * 130, 12 + p * 50, 0, 0, 7); ctx.stroke(); } ctx.fillStyle = '#E8541A'; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(px, y - 130, 70, Math.PI * 0.8, Math.PI * 2.2); ctx.lineTo(px, y); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = WHITE; ctx.beginPath(); ctx.arc(px, y - 135, 26, 0, 7); ctx.fill(); }
    }, 0.16);
    chip('HOLLOMAN AIR BASE', 540, 1215, (lt - 0.8) / 0.25, { size: 56, bg: WHITE }); word('DEC. 10, 1954', 540, 240, 110, WHITE, (t - Wd('nineteen', 1) + 0.15) / 0.25); });
  cue(L(1), 'slide', { dur: 0.4, gain: 0.45 }); cue(L(1) + 0.6, 'thud', { gain: 0.6 });

  const s4 = Wd('john', 1) - 0.08;
  add(s4, 'STRAP', (lt, d, t, blit) => { reset(); fire(t, 0); const k = eio(clamp(lt / d)); ride({ mood: 'neutral', blink: blink(t), look: [1, 0] }); put(crew, lerp(2.4, 1.3, eo(clamp(lt / 0.9))), 0, 0.9, { mood: 'worried', legs: lt < 0.9 ? 'walk' : 'stand', phase: t * 9, armL: [70 + Math.sin(t * 9) * 8, -30], look: [-1, 0] });
    shoot(sc, [rider, crew], V3(lerp(-0.8, 1.4, k), lerp(2.2, 1.5, k), lerp(7.4, 6.2, k)), null, V3(0.45, 1.1, 0), null, 0, { ...LK, fov: 48 }); blit(); chip('LT. COL. JOHN STAPP', 540, 300, (lt - 0.1) / 0.22, { size: 62 }); chip('AIR FORCE DOCTOR', 540, 430, (lt - 0.6) / 0.22, { size: 50, bg: WHITE }); });
  cue(s4, 'whoosh', { gain: 0.4 }); cue(s4 + 0.9, 'pop', { gain: 0.5 });

  const s5 = Wd('rocket', 1) - 0.1;
  add(s5, 'SLEDLOW', (lt, d, t, blit) => { reset(); fire(t, lt > d * 0.55 ? 0.35 : 0); const k = eio(clamp(lt / d)); ride({ mood: 'worried', blink: blink(t), sweat: true });
    shoot(sc, [rider], V3(lerp(-4.4, -2.4, k), lerp(0.5, 1.0, k), lerp(3.0, 4.6, k)), null, V3(-0.4, 1.05, 0), null, 0, { ...LK, fov: 46 }); blit(); word('ROCKET SLED', 540, 330, 118, WHITE, (lt - 0.08) / 0.22); });
  cue(s5, 'whoosh', { gain: 0.45 });

  add(L(2) - 0.06, 'NINE', (lt, d, t) => { ground(t, '#3A3F5C', '#0A0D1E'); const sh = Math.sin(t * 60) * 7 * clamp(lt / 0.5); ctx.save(); ctx.translate(sh, -sh * 0.5); zoom(lt, d, t, () => { for (let i = 0; i < 9; i++) { const x = 540 + (i % 3 - 1) * 270, y = 730 + (Math.floor(i / 3) - 1) * 270, on = clamp((lt - i * 0.09) / 0.15); ctx.fillStyle = '#C9CED8'; ctx.strokeStyle = INK; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(x, y, 118, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#22252C'; ctx.beginPath(); ctx.arc(x, y, 82, 0, 7); ctx.fill(); if (on > 0) [[78, ORANGE], [52, YEL], [26, WHITE]].forEach(([r, c], j) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r * on * (0.88 + 0.18 * Math.abs(Math.sin(t * 29 + i + j))), 0, 7); ctx.fill(); }); } }, 0.12); ctx.restore(); word('9 ROCKETS', 540, 240, 130, WHITE, lt / 0.2); });
  cue(L(2), 'riser', { dur: 0.6, gain: 0.4 }); cue(L(2) + 0.55, 'boom', { gain: 0.8 });

  const s7 = Wd('in', 2) - 0.06;
  add(s7, 'LAUNCH', (lt, d, t, blit) => { reset(-12 + lt * lt * 7 + lt * 6); fire(t, 1.25); const x = sled.position.x, k = eio(clamp(lt / d)); ride({ mood: 'shock', lean: -10 });
    shoot(sc, [rider], V3(x + lerp(3.4, -0.6, k), lerp(0.9, 1.4, k) + Math.sin(t * 50) * 0.015, lerp(4.2, 6.0, k)), null, V3(x - 0.4, 1.0, 0), null, 0, { ...LK, fov: 46 }); blit(); speed(t, clamp(lt / 0.4), 120, 1250); smear(document.getElementById('gl'), (1 - clamp(lt / 0.2)) * 0.6); chip('IN 5 SECONDS', 540, 290, (lt - 0.15) / 0.22, { size: 66 }); });
  cue(s7, 'whoosh', { gain: 0.8 }); cue(s7 + 0.1, 'sizzle', { dur: 1.3, gain: 0.6 });

  const s8 = Wd('faster', 2) - 0.08;
  add(s8, 'BULLET', (lt, d, t) => { ground(t, '#FF9A3C', '#8A2A0A'); speed(t, 0.45, 300, 1200); const u = eio(clamp(lt / d));
      const bx = lerp(330, 610, u), sx = lerp(300, 760, u); ctx.save(); ctx.lineWidth = 10; ctx.strokeStyle = INK;
      ctx.fillStyle = '#D9A441'; ctx.beginPath(); ctx.moveTo(bx - 120, 905); ctx.lineTo(bx + 40, 905); ctx.quadraticCurveTo(bx + 170, 970, bx + 40, 1035); ctx.lineTo(bx - 120, 1035); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.translate(sx, 560 + Math.sin(t * 40) * 5); ctx.fillStyle = ORANGE; ctx.beginPath(); ctx.moveTo(-170, 20); ctx.lineTo(-380 - Math.sin(t * 33) * 50, 60); ctx.lineTo(-170, 100); ctx.fill(); ctx.fillStyle = WHITE; ctx.beginPath(); ctx.moveTo(-170, 0); ctx.lineTo(130, 0); ctx.lineTo(220, 70); ctx.lineTo(220, 120); ctx.lineTo(-170, 120); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#6F7F45'; ctx.beginPath(); ctx.roundRect(-45, -80, 90, 90, 24); ctx.fill(); ctx.stroke(); ctx.fillStyle = WHITE; ctx.beginPath(); ctx.arc(0, -135, 66, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#7A4A26'; ctx.beginPath(); ctx.arc(0, -140, 70, Math.PI, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.fillStyle = INK; [8, 40].forEach((x) => { ctx.beginPath(); ctx.arc(x, -125, 9, 0, 7); ctx.fill(); }); ctx.restore();
      word('STAPP', 540, 300, 130, WHITE, lt / 0.2, INK); word('.45 BULLET', 540, 1160, 96, WHITE, (lt - 0.15) / 0.2, INK); });
  cue(s8, 'zip', { gain: 0.7 }); cue(s8 + 0.5, 'whoosh', { gain: 0.6 });

  add(L(3) - 0.05, 'WATER', (lt, d, t, blit) => { reset(2 - Math.pow(1 - clamp(lt / d), 2) * 4); fire(t, 0); const x = sled.position.x, k = eio(clamp(lt / d)); ride({ mood: 'shock', lean: lerp(0, 12, eo(clamp(lt / 0.25))), armL: [80, -10], armR: [80, -10] });
    shoot(sc, [rider], V3(x + lerp(4.6, 2.6, k), lerp(1.8, 1.2, k) + Math.sin(t * 55) * 0.03, lerp(5.2, 4.4, k)), null, V3(x, 1.05, 0), null, 0.04 * Math.sin(t * 20), { ...LK, fov: 46 }); blit(); splash(t, 1, 540, 1230); word('WATER BRAKES', 540, 320, 112, WHITE, lt / 0.2); });
  cue(L(3), 'slam', { gain: 0.8 }); cue(L(3) + 0.05, 'bubbles', { dur: 1.0, gain: 0.8 });

  const s10 = Wd('under', 3) - 0.1;
  add(s10, 'TIMER', (lt, d, t) => { ground(t); const u = clamp(lt / 1.1); zoom(lt, d, t, () => gauge(540, 760, 632 * Math.pow(1 - u, 1.6), 0.9), 0.1); word((1.4 * u).toFixed(1) + ' SEC', 540, 270, 170, YEL, lt / 0.18); });
  cue(s10, 'tock', { gain: 0.7 }); cue(s10 + 0.35, 'tock', { gain: 0.7 }); cue(s10 + 0.7, 'tock', { gain: 0.7 }); cue(s10 + 1.1, 'thud', { gain: 0.8 });

  add(L(4) - 0.05, 'GFORCE', (lt, d, t, blit) => { reset(); fire(t, 0); const k = eio(clamp(lt / d)), hit = clamp(lt / 0.3); ride({ mood: 'dizzy', lean: 12 * eo(hit), squash: -0.09 * Math.sin(hit * Math.PI), armL: [88, 0], armR: [88, 0] });
    shoot(sc, [rider], V3(lerp(-0.5, 0.7, k), lerp(1.2, 1.5, k), lerp(4.6, 3.8, k)), null, V3(0.15, 1.2, 0), null, -0.05 * (1 - k), { ...LK, fov: 44 }); blit(); zoomBlur(document.getElementById('gl'), (1 - hit) * 0.7); word('46 G', 540, 330, 220, ORANGE, lt / 0.2); });
  cue(L(4), 'boom', { gain: 0.6 }); cue(L(4) + 0.1, 'heartbeat', { dur: 1.0, gain: 0.8 });

  const s12 = Wd('over', 4) - 0.1;
  add(s12, 'TONS', (lt, d, t) => { ground(t, '#3A3F5C', '#0A0D1E'); const q = eo(clamp(lt / 0.3)), y = lerp(-250, 620, q), sq = lt > 0.3 ? 1 - 0.08 * Math.max(0, 1 - (lt - 0.3) / 0.25) : 1; ctx.save(); ctx.translate(Math.sin(t * 50) * 10 * clamp(1 - Math.abs(lt - 0.35) * 4), 0);
      zoom(lt, d, t, () => { ctx.strokeStyle = INK; ctx.lineWidth = 14; ctx.fillStyle = '#6F7F45'; ctx.beginPath(); ctx.roundRect(440, 1030, 200, 150 * sq, 50); ctx.fill(); ctx.stroke(); ctx.fillStyle = WHITE; ctx.beginPath(); ctx.arc(540, 960 + (1 - sq) * 200, 105, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = INK; [-36, 36].forEach((x) => { ctx.beginPath(); ctx.arc(540 + x, 950 + (1 - sq) * 200, 17, 0, 7); ctx.fill(); }); ctx.beginPath(); ctx.ellipse(540, 1010 + (1 - sq) * 200, 24, 18, 0, 0, 7); ctx.fill();
        ctx.save(); ctx.translate(540, y); ctx.fillStyle = '#C8231B'; ctx.beginPath(); ctx.moveTo(-350, 150); ctx.lineTo(-350, -10); ctx.lineTo(-60, -10); ctx.lineTo(10, -160); ctx.lineTo(210, -160); ctx.lineTo(240, -10); ctx.lineTo(350, 10); ctx.lineTo(350, 150); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#BFE0FF'; ctx.beginPath(); ctx.moveTo(40, -135); ctx.lineTo(185, -135); ctx.lineTo(205, -20); ctx.lineTo(-10, -20); ctx.closePath(); ctx.fill(); ctx.stroke(); [-210, 210].forEach((x) => { ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x, 160, 78, 0, 7); ctx.fill(); ctx.fillStyle = '#9AA0AC'; ctx.beginPath(); ctx.arc(x, 160, 34, 0, 7); ctx.fill(); }); ctx.restore(); }, 0.06); ctx.restore(); word('OVER 3 TONS', 540, 250, 130, YEL, (lt - 0.2) / 0.2); });
  cue(s12 + 0.28, 'thud', { gain: 1.0 }); cue(s12 + 0.3, 'boom', { gain: 0.5 });

  add(L(5) - 0.05, 'BLIND', (lt, d, t, blit) => { reset(); fire(t, 0); const k = eio(clamp(lt / d)); put(crew, 0.5 + Math.sin(t * 2) * 0.15, 0, 1.6, { mood: 'worried', talk: Math.abs(Math.sin(t * 11)), armR: [130 + Math.sin(t * 9) * 25, -20], sweat: true });
    shoot(sc, [crew], V3(lerp(-0.4, 0.5, k), 1.3, lerp(5.0, 4.0, k)), null, V3(0.2, 1.1, 0.5), null, 0.05 * Math.sin(t * 3), { ...LK, fov: 46, sat: 0.5 }); blit(); zoomBlur(document.getElementById('gl'), 0.8 + 0.2 * Math.sin(t * 8), { spread: 0.08 });
    const r = lerp(900, 340, eo(clamp(lt / 0.8))) + Math.sin(t * 7) * 30, g = ctx.createRadialGradient(540, 860, r * 0.35, 540, 860, r); g.addColorStop(0, 'rgba(90,10,16,0.15)'); g.addColorStop(1, 'rgba(24,4,10,0.93)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920); word("CAN'T SEE", 540, 320, 150, WHITE, (lt - 0.15) / 0.22, INK); });
  cue(L(5), 'heartbeat', { dur: 1.2, gain: 1.0 });

  const s14 = Wd('but', 5) - 0.08;
  add(s14, 'LIVES', (lt, d, t, blit) => { reset(-3.2); fire(t, 0); const k = eio(clamp(lt / d)), hop = Math.abs(Math.sin(t * 6)) * 0.07; put(stand, 0.0, hop, 1.3, { mood: lt < 0.5 ? 'tired' : 'happy', armL: [20, 20], armR: [lerp(10, 145, eob(clamp((lt - 0.35) / 0.35))), -20], blink: blink(t) }); put(crew, 0.95, 0, 0.6, { mood: 'happy', armL: [95 + Math.sin(t * 14) * 14, -90], armR: [95 - Math.sin(t * 14) * 14, -90], look: [-1, 0] });
    shoot(sc, [stand, crew], V3(lerp(-0.7, 0.9, k), lerp(0.8, 1.35, k), lerp(5.6, 5.0, k)), null, V3(0.4, 1.15, 1), null, 0, { ...LK, fov: 46, warm: 0.1 }); blit(); const w = 1 - clamp(lt / 0.3); if (w > 0) { ctx.fillStyle = `rgba(255,255,255,${0.6 * w})`; ctx.fillRect(0, 0, 1080, 1920); } chip('HE LIVED', 540, 290, (lt - 0.1) / 0.22, { size: 80 }); chip('SIGHT CAME BACK', 540, 430, (t - Wd('sight', 5)) / 0.22, { size: 54, bg: WHITE }); });
  cue(s14, 'sparkle', { dur: 0.8, gain: 0.6 }); cue(Wd('sight', 5), 'ding', { gain: 0.5 });

  add(L(6) - 0.05, 'SPEED', (lt, d, t) => { ground(t, '#FF9A3C', '#8A2A0A'); speed(t, 1, 250, 1250); zoom(lt, d, t, () => { word('SPEED', 540, 690, 230, WHITE, lt / 0.2, INK); const x = eo(clamp((t - Wd('speed', 6) - 0.05) / 0.22)); if (x > 0) { ctx.strokeStyle = '#C8102E'; ctx.lineWidth = 52; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(110, 820); ctx.lineTo(110 + 860 * x, 820 - 270 * x); ctx.stroke(); } }, 0.12); });
  cue(L(6), 'whoosh', { gain: 0.6 }); cue(Wd('speed', 6) + 0.1, 'stamp', { gain: 0.7 });

  const s16 = Wd("it's", 6) - 0.06;
  add(s16, 'STOP', (lt, d, t) => { ground(t); const s = lerp(2.4, 1, eo(clamp(lt / 0.2))) + lt * 0.07; ctx.save(); ctx.translate(540 + Math.sin(t * 45) * 12 * clamp(1 - (lt - 0.2) * 3), 760); ctx.rotate(Math.sin(t * 3) * 0.04); ctx.scale(s, s); ctx.fillStyle = '#D01F28'; ctx.strokeStyle = WHITE; ctx.lineWidth = 24; ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4; i ? ctx.lineTo(Math.cos(a) * 390, Math.sin(a) * 390) : ctx.moveTo(Math.cos(a) * 390, Math.sin(a) * 390); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = WHITE; ctx.font = '900 230px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('STOP', 0, 8); ctx.restore(); });
  cue(s16, 'slam', { gain: 0.9 });

  add(L(7) - 0.05, 'BELT', (lt, d, t) => { ground(t, '#3A3F5C', '#0A0D1E'); const q = eo(clamp((lt - 0.15) / 0.45)); zoom(lt, d, t, () => { ctx.save(); ctx.translate(540, 760); ctx.rotate(-0.12); ctx.fillStyle = '#565D70'; ctx.strokeStyle = INK; ctx.lineWidth = 12;
        const gap = lerp(260, 0, q); ctx.fillRect(-700 - gap, -75, 620, 150); ctx.fillRect(80 + gap, -75, 620, 150);
        ctx.fillStyle = '#D9DDE6'; ctx.beginPath(); ctx.roundRect(-230 - gap, -70, 150, 140, 22); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.rect(-90 - gap, -36, 120, 72); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#B8BCC6'; ctx.beginPath(); ctx.roundRect(0 + gap, -110, 240, 220, 34); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#D01F28'; ctx.beginPath(); ctx.roundRect(55 + gap, -58, 130, 116, 20); ctx.fill(); ctx.stroke(); ctx.restore(); }, 0.14);
    word('CLICK!', 540, 1060, 140, YEL, (lt - 0.6) / 0.18, INK); word('SEAT BELTS', 540, 270, 140, WHITE, lt / 0.2); });
  cue(L(7), 'slide', { dur: 0.4, gain: 0.5 }); cue(L(7) + 0.6, 'stamp', { gain: 0.8 });

  const s18 = Wd('belts', 7) + 0.15;
  add(s18, 'CAR', (lt, d, t, blit) => { reset(-30); fire(t, 0); const k = eio(clamp(lt / d)); car.visible = true; car.position.set(-0.55 + lt * 0.35, 0, 0.8); car.rotation.y = 0; put(stand, 1.15, 0, 2.2, { mood: 'happy', armL: [95, 20], armR: [20, 20], look: [-1, 0], blink: blink(t) });
    shoot(sc, [stand], V3(lerp(2.4, 0.2, k), lerp(1.7, 1.35, k), lerp(9.6, 8.6, k)), null, V3(0.1, 1.0, 1.4), null, 0, { ...LK, fov: 46, warm: 0.1 }); blit(); chip('IN YOUR CAR', 540, 320, (lt - 0.1) / 0.22, { size: 68 }); sourceTag('Source: U.S. Air Force', clamp(lt / d) * 0.8 + 0.1, { y: 1210 }); });
  cue(s18, 'whoosh', { gain: 0.45 });

  const sub = L(8) - 0.05;
  add(sub, 'SUB', (lt, d, t, blit) => { reset(); fire(t, 0); const k = eio(clamp(lt / d)); ride({ mood: 'happy', armR: [140 + Math.sin(t * 10) * 18, -20], blink: blink(t) });
    shoot(sc, [rider], V3(lerp(-1.4, 0.4, k), lerp(1.9, 1.4, k), lerp(5.6, 5.0, k)), null, V3(-0.1, 1.15, 0), null, 0, { ...LK, fov: 46, warm: 0.08 }); blit(); followBtn((t - sub) / 0.35 + 0.2, t, 330); });
  cue(sub, 'pop', { gain: 0.6 }); cue(sub + 0.65, 'ding', { gain: 0.5 });

  const sl = Wd('what', 8) - 0.05;
  add(sl, 'LOOP', (lt, d, t, blit) => { const k = eio(clamp(lt / d)); cover(t, 1 - k, blit, clamp(lt / 0.25)); zoomBlur(document.getElementById('gl'), (1 - clamp(lt / 0.2)) * 0.4); });
  cue(sl, 'whoosh', { gain: 0.5 });

  return { shots: S, cues: CUES };
}
