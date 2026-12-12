// The first airplane flipped with a man inside — Kill Devil Hills near Kitty Hawk, 17 Dec 1903.
import * as THREE from 'three';
import { ctx, clamp, lerp, eo, eio, eob, rnd } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import { Toon, INK } from './core/toon.js';
import * as WD from './core/world.js';
import { V3, blink, makeShoot } from './jh.js';
import { followBtn, zoomBlur, smear } from './f19.js';
import { chip } from './hic.js';
import { sourceTag } from './vac.js';

const LK = { bloom: 0.08, bloomThreshold: 1.08, aperture: 0, warm: 0.05, sat: 1.08, vignette: 0.24, exposure: 1.0, grain: 0.012 };
const WHITE = '#FFFFFF', SAND = '#F1E6D2', YEL = '#FFD43B', RED = '#FF3B30', NAVY = '#141A33';

export function buildShots(E) {
  const S = [], CUES = [], add = (at, id, draw) => S.push({ id, at, note: id, draw }), cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const { shoot } = makeShoot(E);
  const box = (w, h, d, col, x, y, z, par) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), WD.mat({ color: col })); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; par.add(m); return m; };
  const rod = (a, b, r, col, par) => { const d = b.clone().sub(a), m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 8), WD.mat({ color: col })); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); m.castShadow = true; par.add(m); return m; };

  // ── Outer Banks beach ──
  const sc = new THREE.Scene(); sc.fog = new THREE.Fog('#CFE0EE', 55, 240);
  WD.sky(sc, { top: '#2F6FC4', horizon: '#D8EAF4', ground: '#D8EAF4' });
  WD.sunlight(sc, E, { col: '#FFEFD2', i: 2.2, pos: [6, 11, 9], box: 16, sky: '#CFE0FF', ground: '#D8B98A' });
  const gp = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), WD.mat({ color: '#DDBF8A' })); gp.rotation.x = -Math.PI / 2; gp.receiveShadow = true; sc.add(gp);
  const sea = box(600, 0.05, 50, '#2F7FB5', 0, 0.04, -80, sc); sea.material = WD.mat({ color: '#2F7FB5', roughness: 0.3 });
  WD.clouds(sc, [[-30, 26, -100, 9], [26, 40, -110, 12], [4, 52, -120, 8]], '#FFFFFF');
  for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(3 + rnd(i * 5) * 5, 16, 10), WD.mat({ color: i % 2 ? '#D8B880' : '#CFAE76' })); m.scale.set(1.9, 0.3 + rnd(i) * 0.15, 1); m.position.set(-70 + i * 5.6, 0, -24 - rnd(i * 7) * 22); m.receiveShadow = true; sc.add(m); }
  for (let i = 0; i < 260; i++) { const x = (rnd(i * 2) - 0.5) * 46, z = (rnd(i * 3) - 0.5) * 30 - 3; if (Math.abs(x) < 4 && z > -2.5) continue; const m = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.3 + rnd(i) * 0.35, 4), WD.mat({ color: i % 3 ? '#8E8B4A' : '#A89A5C' })); m.position.set(x, 0.18, z); m.rotation.z = (rnd(i * 9) - 0.5) * 0.7; sc.add(m); }

  // ── Wright Flyer ──
  const MUS = '#F6ECD2', WOOD = '#8A5A32';
  const flyer = new THREE.Group(); sc.add(flyer);        // position = ground point
  const fr = new THREE.Group(); flyer.add(fr);           // roll pivot at mid-height
  const inner = new THREE.Group(); inner.position.y = -1.35; fr.add(inner);
  const wingTop = new THREE.Group(), wingBot = new THREE.Group(); inner.add(wingTop, wingBot);
  const wing = (g, y) => { g.position.y = y; box(6.4, 0.07, 1.25, MUS, 0, 0, 0, g); box(6.4, 0.09, 0.07, WOOD, 0, 0, 0.63, g); box(6.4, 0.09, 0.07, WOOD, 0, 0, -0.63, g); for (let x = -3.2; x <= 3.21; x += 0.4) box(0.035, 0.09, 1.25, '#B98F5C', x, 0, 0, g); };
  wing(wingTop, 2.55); wing(wingBot, 0.45);
  [-3.0, -1.9, -0.8, 0.8, 1.9, 3.0].forEach((x) => [-0.52, 0.52].forEach((z) => rod(V3(x, 0.45, z), V3(x, 2.55, z), 0.035, WOOD, inner)));
  [[-3, -1.9], [-1.9, -0.8], [0.8, 1.9], [1.9, 3]].forEach(([a, b]) => { rod(V3(a, 0.45, 0.52), V3(b, 2.55, 0.52), 0.008, '#555A66', inner); rod(V3(b, 0.45, 0.52), V3(a, 2.55, 0.52), 0.008, '#555A66', inner); });
  [-1.0, 1.0].forEach((x) => { rod(V3(x, 0.08, -0.6), V3(x, 0.08, 1.9), 0.05, WOOD, inner); rod(V3(x, 0.08, 0.4), V3(x, 0.45, 0.4), 0.04, WOOD, inner); rod(V3(x, 0.08, 1.9), V3(x * 0.4, 1.05, 2.3), 0.03, WOOD, inner); rod(V3(x, 2.4, -0.6), V3(x * 0.3, 1.8, -2.4), 0.025, WOOD, inner); rod(V3(x, 0.45, -0.6), V3(x * 0.3, 0.9, -2.4), 0.025, WOOD, inner); });
  box(2.0, 0.045, 0.42, MUS, 0, 1.0, 2.3, inner); box(2.0, 0.045, 0.42, MUS, 0, 1.42, 2.3, inner);
  [-0.3, 0.3].forEach((x) => box(0.045, 1.25, 0.48, MUS, x, 1.35, -2.4, inner));
  box(0.55, 0.36, 0.5, '#4A4E58', 0.75, 0.68, 0, inner);
  const props = [-1.45, 1.45].map((x) => { const g = new THREE.Group(); g.position.set(x, 1.5, -0.95); inner.add(g); box(0.13, 1.7, 0.04, WOOD, 0, 0, 0, g); return g; });
  const rail = new THREE.Group(); sc.add(rail); box(0.16, 0.1, 18, '#7A5A3A', 0, 0.05, 2, rail);

  const mk = (o, look, h) => { const p = new Toon(look, { height: h }); o.add(p.group); return p; };
  const DAN = { body: '#8A3B2E', pattern: 'vest', patCol: '#4A2A1E', hat: 'cap', hatCol: '#3A4A5A', neck: 'collar', extra: ['mustache'] };
  const inside = mk(inner, { ...DAN }, 2.05), dan = mk(sc, { ...DAN, extra: ['mustache'] }, 1.75);
  const orv = mk(sc, { body: '#2F3550', hat: 'bowler', hatCol: '#1E2234', neck: 'tie', neckCol: '#B5372E', extra: ['mustache'] }, 1.75);
  const wil = mk(sc, { body: '#46506A', hat: 'cap', hatCol: '#2A3048', neck: 'tie', neckCol: '#1E2234' }, 1.8);
  // camera on tripod
  const cam3 = new THREE.Group(); sc.add(cam3); box(0.52, 0.42, 0.4, '#5A3A22', 0, 1.18, 0, cam3); const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.2, 20), WD.mat({ color: '#C9A13B' })); lens.rotation.x = Math.PI / 2; lens.position.set(0, 1.18, -0.28); cam3.add(lens);
  [[-0.35, 0.25], [0.35, 0.25], [0, -0.35]].forEach(([x, z]) => rod(V3(0, 1.0, 0), V3(x, 0, z), 0.03, '#3A2A18', cam3));

  const reset = () => { flyer.visible = true; flyer.position.set(0, 0, 0); flyer.rotation.set(0, 0, 0); fr.position.y = 1.35; fr.rotation.set(0, 0, 0); wingTop.rotation.set(0, 0, 0); wingTop.position.set(0, 2.55, 0); wingBot.rotation.set(0, 0, 0); inside.group.visible = false; [dan, orv, wil].forEach((p) => (p.group.visible = false)); cam3.visible = false; rail.visible = false; };
  const put = (p, x, y, z, st) => { p.group.visible = true; p.at(x, y, z); p.set(st); };
  const spin = (t) => props.forEach((p, i) => (p.rotation.z = t * (i ? -23 : 23)));
  const stuck = (st, x = 0.1, y = 0.45, z = 0.75) => { inside.group.visible = true; inside.at(x, y, z); inside.set({ legs: 'jump', armL: [150, -20], armR: [140, 20], mood: 'shock', ...st }); };

  // ── 2D ──
  const word = (txt, x, y, size, col, k = 1, line = INK) => { const q = eob(clamp(k)); if (q <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(-0.03); ctx.scale(q, q); ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillText(txt, 8, 13); ctx.lineWidth = size * 0.19; ctx.strokeStyle = line; ctx.strokeText(txt, 0, 0); ctx.fillStyle = col; ctx.fillText(txt, 0, 0); ctx.restore(); };
  const wind = (t, a, y0 = 150, y1 = 1300) => { if (a <= 0) return; ctx.save(); ctx.lineCap = 'round'; for (let i = 0; i < 24; i++) { const y = y0 + rnd(i * 3) * (y1 - y0), x = -300 + ((t * (1900 + rnd(i) * 1500) + rnd(i * 7) * 1600) % 1700), len = 90 + rnd(i * 5) * 260; ctx.strokeStyle = `rgba(255,255,255,${0.55 * a})`; ctx.lineWidth = 3 + rnd(i) * 7; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + len / 2, y - 18, x + len, y); ctx.stroke(); } ctx.restore(); };
  const dust = (t, k, cx = 540, cy = 1180, w = 640) => { if (k <= 0) return; ctx.save(); for (let i = 0; i < 90; i++) { const p = (t * 1.6 + rnd(i)) % 1, dir = (rnd(i * 3) - 0.5) * 2, x = cx + dir * (90 + p * w), y = cy - Math.sin(p * Math.PI) * (90 + rnd(i * 9) * 380); ctx.fillStyle = i % 3 ? `rgba(224,192,138,${0.9 * k * (1 - p)})` : `rgba(250,232,196,${0.9 * k * (1 - p)})`; ctx.beginPath(); ctx.arc(x, y, (10 + rnd(i * 5) * 34) * (0.5 + p), 0, 7); ctx.fill(); } ctx.restore(); };
  const ground = (t) => { const g = ctx.createRadialGradient(540, 760, 60, 540, 820, 1300); g.addColorStop(0, '#2B3A70'); g.addColorStop(1, '#0B1024'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920); ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.07)'; ctx.lineWidth = 3; const o = (t * 50) % 120; for (let x = -120 + o; x < 1200; x += 120) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 1920); ctx.stroke(); } for (let y = -120 + o; y < 1920; y += 120) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1080, y); ctx.stroke(); } ctx.restore(); };
  const GL = () => document.getElementById('gl');

  // cover: the flyer half over, man caught inside (also the loop frame)
  const cover = (t, k, blit, q = 1) => { reset(); spin(t); fr.rotation.z = lerp(0.72, 1.0, k); fr.position.y = 2.55; flyer.rotation.y = 0.55; stuck({}, 0.3, 0.55, 0.8);
    shoot(sc, [inside], V3(lerp(1.3, 0.9, k), lerp(1.0, 1.15, k), lerp(8.3, 7.6, k)), null, V3(0.05, 2.45, 0), null, -0.06, { ...LK, fov: 46 }); blit(); wind(t, 0.9); dust(t, 0.8, 540, 1330);
    word('PLANE', 540, 260, 190, WHITE, q); word('FLIPPED', 540, 450, 190, YEL, q); };

  add(0, 'FLIPA', (lt, d, t, blit) => cover(t, eio(clamp(lt / d)), blit));
  cue(0, 'boom', { gain: 0.7 }); cue(0.02, 'whoosh', { gain: 0.9 });

  add(0.62, 'FLIPB', (lt, d, t, blit) => { reset(); spin(t); const k = eo(clamp(lt / d)); fr.rotation.z = lerp(2.3, 3.1, k); fr.position.y = lerp(2.2, 1.6, k); flyer.rotation.y = -0.6; stuck({ armL: [110, 10], armR: [100, -10] }, -0.4, 0.5, 0.8);
    shoot(sc, [inside], V3(lerp(-3.6, -2.6, k), lerp(0.55, 0.8, k), lerp(5.6, 5.0, k)), null, V3(0, 1.6, 0), null, 0.12, { ...LK, fov: 52 }); blit(); smear(GL(), (1 - clamp(lt / 0.16)) * 0.6); wind(t, 1); dust(t, 1, 540, 1150, 800); });
  cue(0.62, 'slam', { gain: 0.9 });

  add(1.38, 'FACE', (lt, d, t, blit) => { reset(); spin(t); const k = eio(clamp(lt / d)); fr.rotation.z = Math.sin(t * 7) * 0.22 - 0.25; fr.position.y = 1.35; stuck({ armL: [155 + Math.sin(t * 17) * 14, -20], armR: [140 - Math.sin(t * 17) * 14, 20], talk: Math.abs(Math.sin(t * 13)) }, 0, 0.45, 0.75);
    shoot(sc, [inside], V3(lerp(0.9, 0.1, k), lerp(1.4, 1.55, k), lerp(4.1, 3.3, k)), null, V3(0, 1.45, 0.75), null, -0.08, { ...LK, fov: 44 }); blit(); wind(t, 1); chip('A MAN INSIDE', 540, 210, (lt - 0.05) / 0.2, { size: 76 }); });
  cue(1.38, 'whoosh', { gain: 0.7 });

  add(L(1) - 0.05, 'MAP', (lt, d, t) => { ground(t); const z = 0.98 + eio(clamp(lt / d)) * 0.14; ctx.save(); ctx.translate(540, 760); ctx.scale(z, z); ctx.translate(-540, -760);
      ctx.fillStyle = SAND; ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.beginPath(); [[130, 620], [380, 520], [830, 500], [880, 640], [800, 700], [860, 780], [720, 900], [560, 900], [420, 790], [130, 760]].forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = SAND; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(850, 500); ctx.quadraticCurveTo(960, 660, 900, 900); ctx.stroke();
      ctx.fillStyle = 'rgba(31,28,51,0.4)'; ctx.font = '900 66px Inter'; ctx.textAlign = 'center'; ctx.fillText('NORTH CAROLINA', 480, 700);
      const drop = eob(clamp((lt - 0.25) / 0.35)), px = 915, py = 610; if (drop > 0) { const y = py - (1 - drop) * 500; for (let i = 0; i < 2; i++) { const p = (t * 1.2 + i / 2) % 1; ctx.strokeStyle = `rgba(255,59,48,${1 - p})`; ctx.lineWidth = 10; ctx.beginPath(); ctx.ellipse(px, py, 30 + p * 120, 12 + p * 48, 0, 0, 7); ctx.stroke(); } ctx.fillStyle = RED; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(px, y - 130, 66, Math.PI * 0.8, Math.PI * 2.2); ctx.lineTo(px, y); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = WHITE; ctx.beginPath(); ctx.arc(px, y - 135, 24, 0, 7); ctx.fill(); }
      ctx.restore(); chip('KITTY HAWK', 540, 1090, (lt - 0.55) / 0.25, { size: 70, bg: WHITE }); word('DEC. 17, 1903', 540, 300, 120, WHITE, (t - Wd('december', 1) + 0.1) / 0.25); });
  cue(L(1), 'slide', { dur: 0.4, gain: 0.45 }); cue(L(1) + 0.55, 'thud', { gain: 0.6 });

  add(Wd('nineteen', 1) - 0.08, 'BROTHERS', (lt, d, t, blit) => { reset(); spin(t); rail.visible = true; flyer.rotation.y = 0.35; const k = eio(clamp(lt / d)); put(orv, -1.15, 0, 2.6, { mood: 'proud', armR: [90, -20], look: [1, 0], blink: blink(t) }); put(wil, 1.15, 0, 2.8, { mood: 'happy', look: [-1, 0], blink: blink(t, 1) });
    shoot(sc, [orv, wil], V3(lerp(-3.4, -1.0, k), lerp(1.7, 2.3, k), lerp(10.5, 9.4, k)), null, V3(0, 1.35, 0.6), null, 0, { ...LK, fov: 46 }); blit(); chip('THE WRIGHT BROTHERS', 540, 330, (lt - 0.1) / 0.22, { size: 62 }); });
  cue(Wd('nineteen', 1) - 0.08, 'whoosh', { gain: 0.45 });

  const takeoff = (t, lift, z) => { rail.visible = true; flyer.position.set(0, lift, z); fr.rotation.z = Math.sin(t * 5) * 0.05; spin(t); };
  add(L(2) - 0.06, 'CAMERA', (lt, d, t, blit) => { reset(); takeoff(t, 0.3 + eio(clamp(lt / d)) * 1.2, -7 + lt * 1.6); cam3.visible = true; cam3.position.set(3.2, 0, 5.2); cam3.rotation.y = 0.45; put(dan, 4.1, 0, 5.3, { mood: lt > 1.0 ? 'happy' : 'worried', armL: [72, -30], look: [-1, 0], blink: blink(t) }); const k = eio(clamp(lt / d));
    shoot(sc, [dan], V3(lerp(6.6, 5.6, k), lerp(2.1, 1.85, k), lerp(10.4, 9.3, k)), null, V3(2.3, 1.45, 2), null, 0, { ...LK, fov: 46 }); blit(); const f = t - Wd('snapped', 2); if (f > 0 && f < 0.28) { ctx.fillStyle = `rgba(255,255,255,${0.75 * (1 - f / 0.28)})`; ctx.fillRect(0, 0, 1080, 1920); } chip('JOHN T. DANIELS', 540, 310, (lt - 0.1) / 0.22, { size: 66 }); word('CLICK!', 320, 540, 110, YEL, f / 0.18); });
  cue(L(2), 'whoosh', { gain: 0.45 }); cue(Wd('snapped', 2), 'stamp', { gain: 0.8 }); cue(Wd('snapped', 2) + 0.05, 'ding', { gain: 0.45 });

  // sepia photo of the take-off, taped on the dark ground
  let shot = null;
  const photoCard = (lt, d, t, blit, label) => { if (!shot) { reset(); takeoff(0.4, 1.1, 0); flyer.rotation.y = 0.9; put(wil, 3.6, 0, 2.5, { mood: 'neutral', look: [-1, 0] }); shoot(sc, [wil], V3(3.0, 1.6, 14.5), null, V3(0.6, 2.0, 0), null, 0, { ...LK, fov: 58 });
        shot = document.createElement('canvas'); shot.width = 900; shot.height = 720; const g = shot.getContext('2d'), src = GL(); g.filter = 'grayscale(1) sepia(0.55) contrast(1.1)'; const sw = src.width, sh = sw * 720 / 900; g.drawImage(src, 0, src.height * 0.5 - sh * 0.5, sw, sh, 0, 0, 900, 720); }
      ground(t); const q = eob(clamp(lt / 0.28)); ctx.save(); ctx.translate(540 + Math.sin(t * 2) * 12, 720); ctx.rotate(lerp(0.22, -0.05, q) + lt * 0.012); const s = lerp(1.5, 1, q) + lt * 0.05; ctx.scale(s, s); ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(-466, -370, 940, 840); ctx.fillStyle = '#FBF5E6'; ctx.fillRect(-480, -390, 940, 840); ctx.drawImage(shot, -460, -370); ctx.fillStyle = INK; ctx.font = '900 54px Inter'; ctx.textAlign = 'center'; ctx.fillText('DEC. 17, 1903  10:35 AM', -10, 415); ctx.fillStyle = 'rgba(255,212,59,0.85)'; ctx.save(); ctx.translate(-10, -395); ctx.rotate(-0.04); ctx.fillRect(-110, -30, 220, 62); ctx.restore(); ctx.restore(); word(label, 540, 210, 110, WHITE, (lt - 0.12) / 0.22); };
  add(Wd('famous', 2) - 0.08, 'PHOTO', (lt, d, t, blit) => photoCard(lt, d, t, blit, 'HIS PHOTO'));
  cue(Wd('famous', 2) - 0.08, 'slam', { gain: 0.5 });

  add(L(3) - 0.05, 'FLIGHT4', (lt, d, t, blit) => { reset(); spin(t); const k = eio(clamp(lt / d)); flyer.position.set(lerp(-3, 1, lt / d), 1.4 + Math.sin(t * 6) * 0.18, 0); flyer.rotation.y = 1.25; fr.rotation.z = Math.sin(t * 4) * 0.08;
    shoot(sc, [], V3(lerp(5.5, 4.0, k), lerp(0.8, 1.5, k), lerp(11, 9.5, k)), null, V3(flyer.position.x * 0.6, 2.2, 0), null, 0, { ...LK, fov: 46 }); blit(); chip('FLIGHT 4', 540, 270, (lt - 0.05) / 0.2, { size: 80 }); word(Math.round(852 * eo(clamp(lt / 0.85))) + ' FEET', 540, 440, 120, WHITE, (lt - 0.15) / 0.2); });
  cue(L(3), 'whoosh', { gain: 0.5 }); cue(L(3) + 0.85, 'ding', { gain: 0.45 });

  add(Wd('gust', 3) - 0.1, 'GUST', (lt, d, t, blit) => { reset(); const k = eio(clamp(lt / d)); flyer.rotation.y = 0.5; const r = clamp(lt / d); fr.rotation.z = r * 0.45 + Math.sin(t * 19) * 0.05; fr.position.y = 1.35 + r * 0.5;
    shoot(sc, [], V3(lerp(-4.5, -2.5, k), lerp(1.0, 1.4, k), lerp(9.5, 8.6, k)), null, V3(0, 1.8, 0), null, 0.05, { ...LK, fov: 48 }); blit(); wind(t, 1); dust(t, clamp(lt / 0.3), 250, 1220, 900); word('GUST!', 540, 340, 230, RED, lt / 0.18, WHITE); });
  cue(Wd('gust', 3) - 0.1, 'whoosh', { gain: 1.0 }); cue(Wd('gust', 3), 'riser', { dur: 0.9, gain: 0.35 });

  add(L(4) - 0.05, 'RUN', (lt, d, t, blit) => { reset(); flyer.rotation.y = 0.2; fr.rotation.z = 0.3 + Math.sin(t * 15) * 0.05; fr.position.y = 1.7; const u = eo(clamp(lt / 0.75)), k = eio(clamp(lt / d)); put(dan, lerp(5.6, 3.0, u), 0, 1.7, { mood: 'worried', legs: u < 0.97 ? 'run' : 'stand', phase: t * 16, lean: -10, armL: [100, -5], armR: [95, 5], sweat: true, look: [-1, 0] });
    shoot(sc, [dan], V3(lerp(5.6, 4.0, k), lerp(1.3, 1.7, k), lerp(9.2, 7.6, k)), null, V3(2.0, 1.5, 0.8), null, 0, { ...LK, fov: 46 }); blit(); wind(t, 0.8); });
  cue(L(4), 'zip', { gain: 0.5 });

  add(Wd('hold', 4) - 0.1, 'HOLD', (lt, d, t, blit) => { reset(); flyer.rotation.y = 0.2; fr.rotation.z = 0.42 + lt * 0.5; fr.position.y = 1.9 + lt * 0.5; const k = eio(clamp(lt / d)); put(dan, 2.9, lt * 0.25, 1.5, { mood: 'shock', legs: 'jump', armL: [130, -5], armR: [150, 5], look: [-1, 0] });
    shoot(sc, [dan], V3(lerp(4.4, 3.6, k), lerp(1.2, 1.6, k), lerp(5.9, 5.1, k)), null, V3(2.5, 1.5 + lt * 0.3, 1.2), null, 0.06, { ...LK, fov: 46 }); blit(); wind(t, 1); });
  cue(Wd('hold', 4) - 0.1, 'thud', { gain: 0.6 });

  add(L(5) - 0.05, 'CARRY', (lt, d, t, blit) => { reset(); spin(t); const k = clamp(lt / d); flyer.position.x = lerp(1.5, -1.2, k); fr.rotation.z = 0.5 + lt * 3.3; fr.position.y = 2.6 - Math.abs(Math.sin(lt * 4)) * 0.5; flyer.rotation.y = 0.4; stuck({ armL: [150 + Math.sin(t * 20) * 20, -20] }, 0.6, 0.5, 0.8);
    shoot(sc, [inside], V3(lerp(1.6, -0.2, k), 1.3, lerp(10.8, 9.6, k)), null, V3(flyer.position.x * 0.8, 2.3, 0), null, 0, { ...LK, fov: 48 }); blit(); wind(t, 1); dust(t, 1, 540, 1220, 700); });
  cue(L(5), 'whoosh', { gain: 0.9 }); cue(L(5) + 0.45, 'thud', { gain: 0.7 }); cue(L(5) + 1.15, 'slam', { gain: 0.6 });

  add(Wd('rolling', 5) - 0.08, 'ROLL', (lt, d, t, blit) => { reset(); spin(t); const k = eo(clamp(lt / d)); fr.rotation.z = 2.6 + lt * 4.2; fr.position.y = 2.0; flyer.position.x = -lt * 1.6; flyer.rotation.y = -0.45; stuck({}, -0.5, 0.5, 0.8);
    shoot(sc, [inside], V3(lerp(-5.0, -3.6, k), lerp(0.6, 1.0, k), lerp(7.0, 6.4, k)), null, V3(flyer.position.x * 0.7, 1.9, 0), null, -0.14, { ...LK, fov: 52 }); blit(); wind(t, 1); dust(t, 1, 540, 1180, 850); });
  cue(Wd('rolling', 5) - 0.08, 'whoosh', { gain: 0.8 }); cue(Wd('rolling', 5) + 0.6, 'boom', { gain: 0.8 });

  const wreck = () => { flyer.position.set(-0.4, 0, -0.6); flyer.rotation.y = 0.35; fr.rotation.z = -0.12; fr.position.y = 0.95; wingTop.position.set(0.7, 1.75, 0); wingTop.rotation.z = -0.3; wingTop.rotation.x = 0.25; wingBot.rotation.z = 0.06; };
  add(L(6) - 0.05, 'BRUISED', (lt, d, t, blit) => { reset(); wreck(); const k = eio(clamp(lt / d)); put(dan, 1.0, 0, 3.0, { legs: 'sit', mood: 'dizzy', armL: [20, 30], armR: [130, -110], blink: blink(t) });
    shoot(sc, [dan], V3(lerp(-0.4, 1.4, k), lerp(1.9, 1.35, k), lerp(8.0, 7.0, k)), null, V3(0.9, 1.0, 2.2), null, 0, { ...LK, fov: 44 }); blit(); ctx.save(); for (let i = 0; i < 3; i++) { const a = t * 5 + i * 2.1; word('★', 540 + Math.cos(a) * 150 - 40, 690 + Math.sin(a) * 40, 76, YEL, lt / 0.2); } ctx.restore(); chip('BRUISED, BUT ALIVE', 540, 320, (lt - 0.15) / 0.22, { size: 66 }); });
  cue(L(6), 'pop', { gain: 0.6 });

  add(Wd('plane', 6) - 0.1, 'WRECK', (lt, d, t, blit) => { reset(); wreck(); const k = eio(clamp(lt / d));
    shoot(sc, [], V3(lerp(-4.6, -1.6, k), lerp(2.8, 1.7, k), lerp(9.8, 8.6, k)), null, V3(0, 1.2, 0), null, 0, { ...LK, fov: 48, sat: 0.85 }); blit(); wind(t, 0.4); word('NEVER FLEW', 540, 300, 126, WHITE, (lt - 0.1) / 0.2); word('AGAIN', 540, 450, 150, RED, (t - Wd('again', 6) + 0.1) / 0.18, WHITE); sourceTag('Source: National Park Service', clamp(lt / d) * 0.8 + 0.1, { y: 1200 }); });
  cue(Wd('plane', 6) - 0.1, 'whoosh', { gain: 0.45 }); cue(Wd('again', 6), 'stamp', { gain: 0.8 });

  add(L(7) - 0.05, 'TAKE1', (lt, d, t, blit) => photoCard(lt, d, t, blit, 'HE CAUGHT IT'));
  cue(L(7), 'slide', { dur: 0.35, gain: 0.5 });
  add(Wd('got', 7) - 0.06, 'TAKE2', (lt, d, t, blit) => { reset(); wreck(); const k = eio(clamp(lt / d)); put(dan, 0.9, 0, 2.6, { mood: 'tired', armL: [70 + eob(clamp(lt / 0.4)) * 20, -50], armR: [70 + eob(clamp(lt / 0.4)) * 20, -50], blink: blink(t, 0.4) });
    shoot(sc, [dan], V3(lerp(2.4, 1.0, k), lerp(1.2, 1.55, k), lerp(8.2, 6.8, k)), null, V3(0.6, 1.25, 1.6), null, 0, { ...LK, fov: 44, warm: 0.12 }); blit(); zoomBlur(GL(), (1 - clamp(lt / 0.2)) * 0.5); });
  cue(Wd('got', 7) - 0.06, 'boom', { gain: 0.5 });

  const sub = L(8) - 0.05;
  add(sub, 'SUB', (lt, d, t, blit) => { reset(); spin(t); flyer.rotation.y = 0.45; rail.visible = true; const k = eio(clamp(lt / d)); put(dan, 0.6, 0, 3.4, { mood: 'happy', armR: [140 + Math.sin(t * 10) * 20, -20], blink: blink(t) });
    shoot(sc, [dan], V3(lerp(-1.6, 0.8, k), lerp(2.2, 1.6, k), lerp(9.0, 8.0, k)), null, V3(0.4, 1.35, 1.6), null, 0, { ...LK, fov: 46, warm: 0.1 }); blit(); followBtn((t - sub) / 0.35 + 0.2, t, 340); });
  cue(sub, 'pop', { gain: 0.6 }); cue(sub + 0.65, 'ding', { gain: 0.5 });

  const sl = T.lines[8].end + 0.02;
  add(sl, 'LOOP', (lt, d, t, blit) => { const k = eio(clamp(lt / d)); cover(t, 1 - k, blit, clamp(lt / 0.2)); zoomBlur(GL(), (1 - clamp(lt / 0.15)) * 0.4); });
  cue(sl, 'whoosh', { gain: 0.5 });

  return { shots: S, cues: CUES };
}
