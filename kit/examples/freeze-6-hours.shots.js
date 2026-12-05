// WHAT HAPPENS IF YOU FREEZE FOR 6 HOURS — Jean Hilliard, near Lengby, Minnesota, December 1980. Generic toons (no likeness).
// Look: ice-blue night / pink dawn / pale clinic; top-down snow cover; needle-first hook; music box; ice-blue captions.
import * as THREE from 'three';
import { ctx, clamp, lerp, eo, eio, eob, rnd } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { INK } from './core/toon.js';
import { Actor, CAST, soft } from './actor3d.js';
import { ellipsoid, capsule, smin, rbox } from './core/sdf.js';
import { roundCar } from './actor3d.js';
import * as WD from './core/world.js';
import * as WN from './core/winter.js';
import { V3, blink, talk, makeShoot, mark, speedLines } from './jh.js';
import { followBtn, zoomBlur, topShade, smear } from './f19.js';
import { chip, navyGround, tornPaper } from './hic.js';
import { sourceTag, coverWords } from './vac.js';

const LK = { bloom: 0.12, bloomThreshold: 1.08, aperture: 0.00012, maxblur: 0.003, sat: 1.06, vignette: 0.3, exposure: 1.2 };
const LKh = { ...LK, exposure: 1.05, vignette: 0.22, warm: 0.08 };
const GL = () => document.getElementById('gl');
const ICE = '#9FE8FF';

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const W = (w, l) => Wd(w, l);
  const { shoot, cam } = makeShoot(E);
  const br = (t) => Math.sin(t * 2.3) * 3;

  // ── snow scene for the top-down (dawn light so the cover reads bright) ──
  const C = WN.winterScene(E, { dawn: true }); const lie = new Actor(CAST.jean, { height: 1.75 }); C.scene.add(lie.group); lie.blob.visible = false; lie.mesh.rotation.x = -Math.PI / 2; lie.group.position.set(0, 0.13, 0.9);
  // a soft snow drift ringing the body
  const drift = soft((p) => { let d = 9; for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283, b = (i + 1) / 18 * 6.283; d = smin(d, capsule(p, [Math.cos(a) * 0.86, -0.04, Math.sin(a) * 1.22 + 0.03], [Math.cos(b) * 0.86, -0.04, Math.sin(b) * 1.22 + 0.03], 0.13 + 0.035 * Math.sin(i * 2.7), 0.13 + 0.035 * Math.sin((i + 1) * 2.7)), 0.14); } return d; }, [[-1.2, -0.1, -1.55], [1.2, 0.2, 1.6]], '#E4EBF8', 0.028); C.scene.add(drift);
  // ── night road + house ──
  const N = WN.winterScene(E); const house = WN.house2(); house.position.set(0, 0, -14); N.scene.add(house);
  const car = roundCar('#4A7AB0'); N.scene.add(car);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(5, 90), new THREE.MeshStandardMaterial({ color: '#5A6684', roughness: 0.9 })); road.rotation.x = -Math.PI / 2; road.position.set(9, 0.02, 10); N.scene.add(road);
  const jean = new Actor(CAST.jean, { height: 1.72 }); N.scene.add(jean.group);
  const moonFill = new THREE.PointLight('#FFC27A', 6, 14, 1.4); moonFill.position.set(0, 2.4, -9); N.scene.add(moonFill);
  const fill = new THREE.PointLight('#FFE8D0', 0, 9, 1.3); N.scene.add(fill);
  // ── dawn at the house ──
  const D = WN.winterScene(E, { dawn: true }); const house2 = WN.house2(); house2.position.set(0, 0, -9); D.scene.add(house2);
  const lie2 = new Actor(CAST.jean, { height: 1.72 }); D.scene.add(lie2.group); lie2.blob.visible = false; lie2.mesh.rotation.x = -Math.PI / 2; lie2.group.rotation.y = Math.PI / 2; lie2.group.position.set(0.95, 0.16, -3.6);
  const fr = new Actor(CAST.friend, { height: 1.86 }); D.scene.add(fr.group);
  // ── clinic ──
  const H = WD.interior(E, { wall: '#9FC4C0', motif: '#B4D6D2', floor: '#C9B79A', ceiling: '#7FA8A6', counterOn: false, bulbs: false, signText: 'FOSSTON HOSPITAL', picture: false, litter: false });
  H.scene.add(new THREE.HemisphereLight('#FFFFFF', '#8A8070', 0.5));
  const bed = WN.bed('#EDEFF4'); bed.scale.set(1.35, 1.2, 1.25); bed.position.set(-0.55, 0, -4.2); H.scene.add(bed);
  const pat = new Actor(CAST.patient, { height: 1.7 }); H.scene.add(pat.group); pat.blob.visible = false; pat.mesh.rotation.x = -Math.PI / 2; pat.group.position.set(-0.55, 0.945, -3.15); Object.values(pat.h.leg).forEach((l) => (l.hip.visible = false)); pat.skirt.visible = false;
  const blanket = soft((p) => { let d = rbox(p, [0, -0.02, 0], [0.7, 0.1, 0.72], 0.09); d = smin(d, capsule(p, [-0.1, 0.05, -0.52], [-0.09, 0.04, 0.55], 0.1, 0.075), 0.1); return smin(d, capsule(p, [0.1, 0.05, -0.52], [0.09, 0.04, 0.55], 0.1, 0.075), 0.1); }, [[-0.76, -0.17, -0.78], [0.76, 0.21, 0.78]], '#5E93D2', 0.018); blanket.position.set(-0.55, 0.985, -3.45); H.scene.add(blanket);
  const pillow = soft((p) => ellipsoid(p, [0, 0, 0], [0.46, 0.1, 0.27]), [[-0.5, -0.13, -0.31], [0.5, 0.13, 0.31]], '#FFFFFF'); pillow.position.set(-0.55, 0.87, -4.92); H.scene.add(pillow);
  const pads = [[-0.86, -3.72], [-0.24, -3.45], [-0.82, -3.1]].map(([x, z]) => { const g = new THREE.Group(); const m = soft((p) => rbox(p, [0, 0, 0], [0.17, 0.035, 0.13], 0.033), [[-0.2, -0.06, -0.16], [0.2, 0.06, 0.16]], '#F2793A', 0.009); g.add(m); g.position.set(x + (x < -0.5 ? 0.03 : -0.03), 1.145, z); H.scene.add(g); return g; });
  const doc = new Actor(CAST.doctor, { height: 1.84 }); H.scene.add(doc.group);
  const nurse = new Actor(CAST.nurse, { height: 1.7 }); H.scene.add(nurse.group);
  const up = new Actor(CAST.patient, { height: 1.72 }); H.scene.add(up.group);

  const flat = (t, st) => { lie.set(st); };
  const frost = (a, t) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; const g = ctx.createRadialGradient(540, 960, 520, 540, 960, 1150); g.addColorStop(0, 'rgba(220,245,255,0)'); g.addColorStop(1, 'rgba(220,245,255,0.95)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920);
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3; for (let i = 0; i < 34; i++) { const left = i % 2, y = rnd(i) * 1920, x = left ? 20 + rnd(i * 3) * 90 : 970 + rnd(i * 3) * 90, r = (18 + rnd(i * 5) * 44) * a; for (let k = 0; k < 6; k++) { const an = k * 1.047 + rnd(i) + t * 0.15; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(an) * r, y + Math.sin(an) * r); ctx.stroke(); } } ctx.restore(); };
  const flakes = (t, a = 1, n = 70) => { ctx.save(); ctx.fillStyle = '#FFFFFF'; for (let i = 0; i < n; i++) { const y = (rnd(i) * 1920 + t * (180 + rnd(i * 2) * 260)) % 1960 - 20, x = (rnd(i * 3) * 1200 + t * 90 + Math.sin(t * 2 + i) * 25) % 1140 - 30; ctx.globalAlpha = a * (0.35 + rnd(i * 4) * 0.55); ctx.beginPath(); ctx.arc(x, y, 3 + rnd(i * 5) * 6, 0, 7); ctx.fill(); } ctx.restore(); };
  const topCam = (t, h, roll, tz = -0.27) => { if (cam.fov !== 46) { cam.fov = 46; cam.updateProjectionMatrix(); } cam.position.set(0, h, tz + 0.01); cam.up.set(Math.sin(roll), 0, -Math.cos(roll)); cam.lookAt(0, 0, tz); E.render(C.scene, cam, { ...LK, aperture: 0, exposure: 0.98, focus: h }); cam.up.set(0, 1, 0); };
  const coverTxt = (k, k2) => { coverWords('6 HOURS', k, { y: 280, size: 210, col: '#FFFFFF' }); coverWords('FROZEN', k2, { y: 505, size: 232, col: ICE }); };
  const cover = (lt, t, h, roll, k, k2, blit) => { C.snow.update(t, cam, 0); lie.tint('#D6E9FF'); flat(t, { mood: 'tired', blink: 1, armL: [28, 8], armR: [28, 8] }); topCam(t, h, roll); blit(); frost(0.8, t); flakes(t, 0.9); coverTxt(k, k2); };

  // 0 cover
  add({ id: 'COVER', at: 0, draw(lt, d, t, blit) { const k = eio(clamp(lt / d)); cover(lt, t, lerp(4.1, 3.65, k), lerp(-0.1, 0.02, k), lt / 0.25 + 0.75, (lt - 0.08) / 0.25 + 0.6, blit); } });
  cue(0.02, 'slam', { gain: 0.5 }); cue(0.1, 'sparkle', { gain: 0.4 });

  // 1 needle
  { const s0 = W('the', 0) - 0.04, hit = W('wouldn', 0);
    add({ id: 'NEEDLE', at: s0, draw(lt, d, t) { navyGround(1, t); const z = 1 + 0.07 * eio(clamp(lt / d)); const sh = t > hit && t < hit + 0.3 ? Math.sin(t * 90) * 14 * (1 - (t - hit) / 0.3) : 0;
      ctx.save(); ctx.translate(540 + sh, 880); ctx.scale(z, z); ctx.translate(-540, -880);
      // frosted forearm: mitten hand left, red coat sleeve right
      ctx.fillStyle = '#BFD9F2'; ctx.strokeStyle = INK; ctx.lineWidth = 12; [[150, 925, 52], [105, 985, 54], [100, 1060, 54], [135, 1130, 50]].forEach(([x, y, w]) => { ctx.beginPath(); ctx.roundRect(x - 60, y - w / 2, 230, w, w / 2); ctx.fill(); ctx.stroke(); });
      ctx.fillStyle = '#BFD9F2'; ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(190, 905); ctx.bezierCurveTo(350, 880, 600, 920, 760, 950); ctx.bezierCurveTo(900, 900, 1000, 930, 1160, 910); ctx.lineTo(1160, 1180); ctx.bezierCurveTo(800, 1220, 400, 1200, 190, 1160); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#D8584A'; ctx.beginPath(); ctx.moveTo(800, 895); ctx.lineTo(1180, 850); ctx.lineTo(1180, 1240); ctx.lineTo(800, 1205); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#FFFFFF'; for (let i = 0; i < 90; i++) { ctx.globalAlpha = 0.35 + 0.5 * Math.abs(Math.sin(t * 3 + i)); ctx.beginPath(); ctx.arc(230 + rnd(i) * 540, 965 + rnd(i * 7) * 220, 3 + rnd(i * 3) * 5, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
      // syringe from upper right
      const k = clamp((t - s0) / Math.max(0.2, hit - s0)), bend = eob(clamp((t - hit) / 0.2));
      const tipx = 520, tipy = 915 - (1 - eio(k)) * 260 - (bend > 0 ? bend * 12 : 0);
      ctx.save(); ctx.translate(tipx, tipy); ctx.rotate(0.55);
      ctx.strokeStyle = INK; ctx.lineWidth = 20; ctx.lineCap = 'round'; const path = () => { ctx.beginPath(); ctx.moveTo(0, -190); ctx.quadraticCurveTo(bend * 80, -90, bend * -55, -bend * 18); ctx.stroke(); }; path(); ctx.strokeStyle = '#DDE5EE'; ctx.lineWidth = 9; path();
      ctx.fillStyle = '#F4F8FF'; ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath(); ctx.roundRect(-62, -520, 124, 330, 22); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#FFD43B'; ctx.fillRect(-54, -330, 108, 132);
      ctx.fillStyle = '#B8BCC6'; ctx.beginPath(); ctx.roundRect(-90, -545, 180, 30, 10); ctx.fill(); ctx.stroke(); ctx.fillRect(-18, -660, 36, 115); ctx.strokeRect(-18, -660, 36, 115); ctx.beginPath(); ctx.roundRect(-70, -690, 140, 34, 10); ctx.fill(); ctx.stroke(); ctx.restore();
      if (t > hit) { const q = (t - hit) / 0.35; ctx.strokeStyle = '#FFD43B'; ctx.lineWidth = 14; for (let i = 0; i < 7; i++) { const a = Math.PI + i * Math.PI / 6; ctx.globalAlpha = clamp(1.6 - q); ctx.beginPath(); ctx.moveTo(500 + Math.cos(a) * 70, 925 + Math.sin(a) * 70); ctx.lineTo(500 + Math.cos(a) * (110 + 70 * clamp(q)), 925 + Math.sin(a) * (110 + 70 * clamp(q))); ctx.stroke(); } ctx.globalAlpha = 1; }
      ctx.restore();
      chip('BENT!', 270, 640, (t - hit - 0.05) / 0.25, { size: 92, bg: '#FF5A4F', fg: '#FFFFFF', rot: -0.09 }); flakes(t, 0.5, 35);
    } });
    cue(s0, 'whoosh', { gain: 0.5 }); cue(hit, 'boing', { gain: 0.5 }); cue(hit + 0.05, 'stamp', { gain: 0.5 }); }

  // 2 map
  { const s0 = L(1) - 0.05;
    add({ id: 'MAP', at: s0, draw(lt, d, t) { navyGround(1, t); const z = 1 + 0.12 * eio(clamp(lt / d)); ctx.save(); ctx.translate(540, 800); ctx.scale(z, z); ctx.translate(-540 - lt * 14, -800);
      const pts = [[300, 420], [470, 420], [478, 385], [510, 392], [525, 440], [660, 470], [830, 520], [720, 600], [650, 690], [655, 830], [770, 920], [790, 1010], [800, 1180], [330, 1180], [335, 880], [305, 800], [320, 640]];
      const q = eob(clamp(lt / 0.3)); ctx.save(); ctx.translate(540, 800); ctx.scale(q, q); ctx.translate(-540, -800); ctx.fillStyle = '#F2EDE0'; ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowOffsetY = 18; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.stroke(); ctx.restore();
      const p = eob(clamp((lt - 0.25) / 0.3)); if (p > 0) { const y = 640 - (1 - clamp((lt - 0.25) / 0.2)) * 300; ctx.fillStyle = '#FF3B30'; ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(400, y); ctx.bezierCurveTo(330, y - 80, 335, y - 160, 400, y - 160); ctx.bezierCurveTo(465, y - 160, 470, y - 80, 400, y); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#FFF'; ctx.beginPath(); ctx.arc(400, y - 103, 24, 0, 7); ctx.fill();
        ctx.strokeStyle = '#FF3B30'; ctx.lineWidth = 7; const r = ((t * 1.4) % 1); ctx.globalAlpha = 1 - r; ctx.beginPath(); ctx.ellipse(400, 645, 30 + r * 100, 12 + r * 38, 0, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; }
      chip('MINNESOTA', 575, 860, (lt - 0.15) / 0.25, { size: 70 }); ctx.restore();
      chip('DECEMBER 1980', 540, 270, (t - W('1980', 1) + 0.05) / 0.25, { size: 66, bg: '#FFFDF4' }); flakes(t, 0.45, 35);
    } });
    cue(s0, 'slide', { gain: 0.5 }); cue(s0 + 0.35, 'thud', { gain: 0.4 }); cue(W('1980', 1), 'pop', { gain: 0.45 }); }

  // 3 thermometer
  { const s0 = W('twenty', 1) - 0.05;
    add({ id: 'THERMO', at: s0, draw(lt, d, t, blit) { const k = eio(clamp(lt / d)); N.snow.update(t * 1.6, cam); car.position.set(40, 0, 0); jean.group.visible = false; house.setLit(true);
      shoot(N.scene, [], V3(lerp(-7, -4, k), lerp(5.5, 4.2, k), lerp(12, 8, k)), null, V3(0, 2.4, -12), null, 0, { ...LK, fov: 52 }); blit(); jean.group.visible = true;
      const q = eo(clamp(lt / 0.65)), v = Math.round(lerp(32, -22, q)); const x = 220, a = eob(clamp(lt / 0.2)); ctx.save(); ctx.translate(x, 720); ctx.scale(a, a);
      ctx.fillStyle = '#F4F8FF'; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.roundRect(-52, -420, 104, 640, 52); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 250, 100, 0, 7); ctx.fill(); ctx.stroke(); const col = v < 0 ? '#3FA9F5' : '#FF5A4F'; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, 250, 68, 0, 7); ctx.fill(); const h = 40 + (v + 30) * 7; ctx.fillRect(-24, 200 - h, 48, h); ctx.restore();
      coverWords(v + '°F', lt / 0.2, { x: 660, y: 560, size: 190, col: v < 0 ? ICE : '#FFFFFF' });
    } });
    cue(s0, 'whoosh', { gain: 0.5 }); cue(s0 + 0.1, 'riser', { dur: 0.55, gain: 0.35 }); cue(s0 + 0.66, 'boom', { gain: 0.35 }); }

  // 4 car into ditch
  { const s0 = L(2) - 0.05, hit = W('ditch', 2);
    add({ id: 'CAR', at: s0, draw(lt, d, t, blit) { const k = clamp((t - s0) / (hit - s0)), j = clamp((t - hit) / 0.3); N.snow.update(t, cam); jean.group.visible = false;
      car.position.set(lerp(9, 5.2, eio(k)), -0.3 * eob(j), lerp(12, 2, k)); car.rotation.set(0.08 * eob(j), Math.PI + Math.sin(k * 5) * 0.35 + k * 0.5, -0.3 * eob(j));
      const sh = t > hit && t < hit + 0.3 ? Math.sin(t * 80) * 0.1 * (1 - (t - hit) / 0.3) : 0;
      shoot(N.scene, [], V3(0.5 + sh, 2.6, 9.5 - lt * 0.5), null, V3(car.position.x, 0.9, car.position.z), null, 0, { ...LK, fov: 52 }); blit(); jean.group.visible = true;
      flakes(t, 0.7); chip("JEAN HILLIARD, 19", 540, 330, (t - W('jean', 2)) / 0.25, { size: 62, bg: '#FFFDF4' }); mark('!', 540, 600, (t - hit) / 0.25);
    } });
    cue(s0, 'zip', { gain: 0.35 }); cue(hit, 'thud', { gain: 0.7 }); }

  // 5 walking
  { const s0 = W('so', 2) - 0.05;
    add({ id: 'WALK', at: s0, draw(lt, d, t, blit) { const k = clamp(lt / d); N.snow.update(t * 1.8, cam); car.position.set(5.6, -0.3, -1); car.rotation.set(0.08, 4.1, -0.3);
      const x = lerp(3.4, 1.6, k), z = lerp(1.5, -0.5, k); jean.at(x, 0, z); jean.tint('#FFFFFF'); fill.position.set(x - 0.7, 2.2, z + 1.9); fill.intensity = 5; jean.set({ mood: 'worried', legs: 'walk', phase: t * 1.5, lean: -9, armL: [40, -95], armR: [45, -100], blink: blink(t, 1), look: [-0.6, 0] });
      shoot(N.scene, [jean], V3(x - 1.7, 1.45, z + 3.3), null, V3(x, 1.05, z), null, 0, { ...LK, fov: 48 }); blit(); flakes(t * 1.7, 0.9, 100);
    } });
    cue(s0, 'whoosh', { gain: 0.45 }); cue(s0 + 0.2, 'chug', { gain: 0.25 }); }

  // 6 collapse in front of the house
  { const s0 = L(3) - 0.05, fall = W('collapsed', 3);
    add({ id: 'FALL', at: s0, draw(lt, d, t, blit) { const k = eio(clamp(lt / d)), f = clamp((t - fall - 0.15) / 0.55); N.snow.update(t * 1.5, cam); car.position.set(40, 0, 0);
      fill.position.set(-0.2, 2.4, -3.6); fill.intensity = 6; jean.at(-0.45 + f * 0.05, 0.3 * eio(f), -5.5); jean.set({ mood: 'tired', legs: f > 0 ? 'stand' : 'walk', phase: t, armL: [lerp(40, 110, f), -40], armR: [lerp(45, 95, f), -30], blink: f > 0.5 ? 1 : 0 }); jean.mesh.rotation.z = -eio(f) * 1.42;
      shoot(N.scene, [jean], V3(lerp(1.7, 1.0, k), lerp(1.7, 1.15, k), lerp(1.2, -0.4, k)), null, V3(0.35, 1.05 - 0.55 * k, -8), null, 0, { ...LK, fov: 52 }); blit(); jean.mesh.rotation.z = 0; flakes(t * 1.5, 0.8);
      chip('A FRIEND\'S DOOR ↓', 540, 420, (t - W('steps', 3)) / 0.25, { size: 56 });
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); cue(fall + 0.6, 'thud', { gain: 0.6 }); cue(W('steps', 3), 'pop', { gain: 0.4 }); }

  // 7 clock
  { const s0 = L(4) - 0.05;
    add({ id: 'CLOCK', at: s0, draw(lt, d, t) { navyGround(1, t); const k = eio(clamp(lt / (d - 0.1))); const a = eob(clamp(lt / 0.2)); ctx.save(); ctx.translate(540, 780); ctx.scale(a * (1 + 0.08 * k), a * (1 + 0.08 * k));
      ctx.fillStyle = '#F2EDE0'; ctx.strokeStyle = INK; ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(0, 0, 330, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(63,169,245,0.35)'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 290, -Math.PI / 2 + Math.PI / 6, -Math.PI / 2 + Math.PI / 6 + k * Math.PI); ctx.fill();
      ctx.fillStyle = INK; for (let i = 0; i < 12; i++) { ctx.save(); ctx.rotate(i * Math.PI / 6); ctx.fillRect(-7, -300, 14, i % 3 ? 34 : 62); ctx.restore(); }
      const hand = (an, len, w) => { ctx.save(); ctx.rotate(an); ctx.fillStyle = INK; ctx.beginPath(); ctx.roundRect(-w / 2, -len, w, len + 30, w / 2); ctx.fill(); ctx.restore(); }; hand(Math.PI / 6 + k * Math.PI, 175, 30); hand(k * Math.PI * 12, 262, 16); ctx.fillStyle = '#FF3B30'; ctx.beginPath(); ctx.arc(0, 0, 28, 0, 7); ctx.fill(); ctx.restore();
      coverWords(Math.min(6, Math.floor(k * 7.6)) + ' HOURS', lt / 0.2, { y: 300, size: 150, col: ICE }); flakes(t, 0.5, 40);
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); for (let i = 0; i < 5; i++) cue(s0 + 0.12 + i * 0.16, 'tock', { gain: 0.45 }); }

  // 8 found
  { const s0 = W('he', 4) - 0.05;
    add({ id: 'FOUND', at: s0, draw(lt, d, t, blit) { const k = eio(clamp(lt / d)), r = eo(clamp(lt / 0.7)); D.snow.update(t, cam, 0.5); lie2.tint('#C4E0FF'); lie2.set({ mood: 'tired', blink: 1, armL: [25, 5], armR: [25, 5] });
      fr.at(lerp(-2.0, -0.72, r), 0, -4.05); fr.set({ mood: 'shock', legs: r < 0.95 ? 'run' : 'stand', phase: t * 2, armL: [120, -40], armR: [110, -30], look: [0.7, 0.5], bob: br(t) });
      shoot(D.scene, [fr], V3(lerp(0.15, -0.1, k), lerp(2.7, 2.25, k), lerp(1.3, 0.55, k)), null, V3(-0.08, 0.6, -3.9), null, 0, { ...LK, fov: 52, exposure: 1.05, aperture: 0 }); blit(); flakes(t, 0.35, 30);
      mark('!', 330, 560, (t - W('found', 4)) / 0.25);
    } });
    cue(s0, 'whoosh', { gain: 0.45 }); cue(W('found', 4), 'boom', { gain: 0.3 }); }

  // 9 stiff
  { const s0 = W('stiff', 4) - 0.05;
    add({ id: 'STIFF', at: s0, draw(lt, d, t, blit) { const k = eio(clamp(lt / 0.5)); C.snow.update(t, cam, 0); lie.tint('#BFDCFF'); flat(t, { mood: 'tired', blink: 1, armL: [14, 0], armR: [14, 0] }); topCam(t, lerp(3.6, 3.15, k) - lt * 0.2, lerp(0.5, 0.35, k), -0.45); blit(); frost(0.9, t); flakes(t, 0.7);
      chip('STIFF', 540, 330, (lt - 0.05) / 0.22, { size: 120, bg: ICE, rot: -0.06 });
    } });
    cue(s0, 'slam', { gain: 0.45 }); }

  const clinic = (t, o = {}) => { pat.group.visible = !o.up; up.group.visible = !!o.up; doc.group.visible = !o.solo; nurse.group.visible = !o.solo; blanket.visible = true; };
  // 10 doctors
  { const s0 = L(5) - 0.05;
    add({ id: 'DOC', at: s0, draw(lt, d, t, blit) { const k = eio(clamp(lt / d)); clinic(t); pat.tint('#D5E8FF'); pat.set({ mood: 'tired', blink: 1, armL: [12, 0], armR: [12, 0] });
      pads.forEach((p, i) => { const q = eob(clamp((t - W('warmed', 5) - i * 0.13) / 0.25)); p.visible = q > 0; p.scale.setScalar(Math.max(0.01, q)); });
      doc.at(0.5, 0, -3.9); doc.set({ mood: 'worried', armL: [75 + Math.sin(t * 6) * 8, -40], armR: [30, 20], look: [-0.7, 0.4], blink: blink(t, 0.4), bob: br(t) });
      nurse.at(-1.65, 0, -4.3); nurse.set({ mood: 'worried', armR: [70 + Math.sin(t * 5) * 8, -30], look: [0.7, 0.4], blink: blink(t, 1.7), bob: br(t + 1) });
      shoot(H.scene, [doc, nurse], V3(lerp(0.3, -0.1, k), lerp(3.8, 3.4, k), lerp(0.7, 0.0, k)), null, V3(-0.5, 0.9, -3.85), null, 0, { ...LKh, fov: 58, aperture: 0 }); blit(); topShade(0.3);
      chip('HEATING PADS', 540, 380, (t - W('warmed', 5)) / 0.25, { size: 58, bg: '#F2793A', fg: '#FFFFFF' });
    } });
    cue(s0, 'whoosh', { gain: 0.45 }); [0, 0.13, 0.26].forEach((a) => cue(W('warmed', 5) + a, 'pop', { gain: 0.4 })); }

  // 11 talking
  { const s0 = W('and', 5) - 0.05, wake = W('later', 5);
    add({ id: 'WAKE', at: s0, draw(lt, d, t, blit) { const k = eio(clamp(lt / d)), on = t > wake, w = clamp((t - wake) / 1.0); clinic(t, { solo: true }); pads.forEach((p) => { p.visible = true; p.scale.setScalar(1); });
      pat.tint(on ? '#FFFFFF' : '#D5E8FF'); pat.set({ mood: on ? 'happy' : 'tired', blink: on ? blink(t, 2) : 1, talk: t > W('talking', 5) ? talk(t) : 0, armL: [8, 0], armR: [8, 0], look: [0, -1.1] });
      shoot(H.scene, [], V3(lerp(-0.2, -0.45, k), lerp(3.5, 3.0, k), lerp(-2.5, -2.9, k)), null, V3(-0.55, 0.9, -4.2), null, 0, { ...LKh, fov: 52, aperture: 0 }); blit(); topShade(0.3);
      chip('HOURS LATER...', 540, 320, (t - W('hours', 5)) / 0.25, { size: 62, bg: '#FFFDF4' }); mark('!', 850, 620, (t - W('talking', 5)) / 0.25);
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); cue(wake, 'ding', { gain: 0.5 }); cue(W('talking', 5), 'chirp', { gain: 0.4 }); }

  // 12 why
  { const s0 = L(6) - 0.05;
    add({ id: 'WHY', at: s0, draw(lt, d, t) { navyGround(1, t); const q = eob(clamp(lt / 0.2)); ctx.save(); ctx.translate(540, 780); ctx.scale(q * (0.78 + lt * 0.2), q * (0.78 + lt * 0.2)); ctx.rotate(Math.sin(t * 8) * 0.08); ctx.font = '900 380px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 40; ctx.strokeStyle = INK; ctx.strokeText('WHY?', 0, 0); ctx.fillStyle = ICE; ctx.fillText('WHY?', 0, 0); ctx.restore(); flakes(t, 0.7); } });
    cue(s0, 'boom', { gain: 0.35 }); }

  // 13 oxygen graphic
  { const s0 = W('a', 6) - 0.04;
    add({ id: 'OXY', at: s0, draw(lt, d, t) { navyGround(1, t); const k = eio(clamp((t - s0) / 1.4)); const z = 1 + 0.07 * k + 0.06 * clamp((t - s0) / 2.1); ctx.save(); ctx.translate(540 + Math.sin((t - s0) * 4.5) * 34, 800 + Math.cos((t - s0) * 3.6) * 16); ctx.scale(z, z); ctx.translate(-540, -800);
      const body = (x, col) => { ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(x, 560, 110, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.roundRect(x - 135, 685, 270, 420, 110); ctx.fill(); ctx.stroke(); };
      const c = `rgb(${Math.round(lerp(242, 120, k))},${Math.round(lerp(150, 200, k))},${Math.round(lerp(110, 245, k))})`; body(330, c);
      const beat = 1 + 0.12 * Math.max(0, Math.sin(t * lerp(14, 5, k))); ctx.fillStyle = '#FF3B30'; ctx.save(); ctx.translate(330, 830); ctx.scale(beat, beat); ctx.beginPath(); ctx.moveTo(0, 45); ctx.bezierCurveTo(-90, -15, -45, -85, 0, -35); ctx.bezierCurveTo(45, -85, 90, -15, 0, 45); ctx.fill(); ctx.stroke(); ctx.restore();
      ctx.fillStyle = '#F2EDE0'; ctx.beginPath(); ctx.roundRect(660, 450, 190, 660, 40); ctx.fill(); ctx.stroke(); const lv = lerp(1, 0.3, eio(clamp((t - W('needs', 6)) / 0.6))); ctx.fillStyle = '#3FD0F5'; ctx.beginPath(); ctx.roundRect(682, 472 + (1 - lv) * 616, 146, 616 * lv, 24); ctx.fill();
      ctx.fillStyle = 'rgba(190,240,255,0.95)'; for (let i = 0; i < 16; i++) { const p = ((t * 1.1 + i / 16) % 1), x = 330 + Math.sin(i * 2.4 + t * 2) * 190, y = 1120 - p * 640; ctx.globalAlpha = Math.sin(p * Math.PI); ctx.beginPath(); ctx.arc(x, y, 9 + (i % 4) * 5, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; ctx.font = '900 92px Inter'; ctx.textAlign = 'center'; ctx.fillStyle = INK; ctx.fillText('O₂', 755, 1075); ctx.restore();
      chip('COLD BODY', 330, 330, lt / 0.25, { size: 54, bg: ICE }); chip('NEED ▼', 755, 330, (t - W('less', 6)) / 0.25, { size: 64, bg: '#FFD43B', rot: 0.05 }); flakes(t, 0.4, 30);
      sourceTag('Source: MPR News, 2018', (t - W('needs', 6)) / 2.2, { y: 1240 });
    } });
    cue(s0, 'slide', { gain: 0.45 }); cue(s0 + 0.2, 'heartbeat', { gain: 0.35 }); cue(W('less', 6), 'stamp', { gain: 0.45 }); }

  const stand = (t, o) => { clinic(t, { up: true, solo: true }); pads.forEach((p) => (p.visible = false)); up.at(0.7, 0, -3.1); up.set(o); };
  // 14 subscribe
  { const s0 = L(7) - 0.05;
    add({ id: 'SUB', at: s0, draw(lt, d, t, blit) { const k = eio(clamp(lt / d)); stand(t, { mood: 'happy', armR: [145, -25], armL: [25, 20], look: [0, -0.5], blink: blink(t, 0.5), bob: br(t) });
      shoot(H.scene, [up], V3(lerp(1.5, 0.8, k), 1.55, lerp(0.4, 0.0, k)), null, V3(0.7, 1.45, -3.1), null, 0, { ...LKh, fov: 50 }); blit(); smear(GL(), (1 - clamp(lt / 0.2)) * 0.5, 1); topShade(0.4);
      followBtn((lt - 0.1) / 0.3 + (lt > 0.8 ? (lt - 0.8) * 1.8 : 0), t, 360);
    } });
    cue(s0, 'whoosh', { gain: 0.45 }); cue(s0 + 1.1, 'ding', { gain: 0.45 }); }

  // 15 every finger
  { const s0 = L(8) - 0.05;
    add({ id: 'FINGERS', at: s0, draw(lt, d, t, blit) { const k = eio(clamp(lt / d)), r = eob(clamp(lt / 0.3)); stand(t, { mood: 'laugh', armL: [lerp(30, 96, r), -95], armR: [lerp(30, 96, r), -95], blink: blink(t, 0.2), bob: br(t * 2) });
      shoot(H.scene, [up], V3(lerp(0.25, 0.55, k), lerp(1.2, 1.35, k), lerp(0.7, -0.1, k)), null, V3(0.7, 1.4, -3.1), null, 0, { ...LKh, fov: 48 }); blit(); topShade(0.35);
      chip('10 / 10 FINGERS ✓', 540, 360, (t - W('every', 8)) / 0.25, { size: 62, bg: '#2FE07A' });
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); cue(W('every', 8), 'sparkle', { gain: 0.45 }); }

  // 16 loop back to the cover
  { const s0 = W('not', 8) - 0.05;
    add({ id: 'LOOP', at: s0, draw(lt, d, t, blit) { const k = eio(clamp(lt / d)); cover(lt, t, lerp(3.5, 4.1, k), lerp(0.14, -0.1, k), lt / 0.3, (lt - 0.15) / 0.3, blit); zoomBlur(GL(), 0); } });
    cue(s0, 'whoosh', { gain: 0.45 }); cue(s0 + 0.15, 'sparkle', { gain: 0.35 }); }

  return { shots: S, cues: CUES };
}
