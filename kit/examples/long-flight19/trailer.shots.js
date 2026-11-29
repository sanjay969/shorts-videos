// 27 MEN VANISHED OFF FLORIDA IN ONE NIGHT (Flight 19 + Training 49, Dec 5 1945) — Tall Tale 3D, cold teal mystery grade.
// Respectful: no wreck gore, no speculation as fact. Generic toons (no likeness), generic Navy planes.
import * as THREE from 'three';
import { ctx, clamp, lerp, eo, eio, eob, rnd } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as WD from './core/world.js';
import { Toon, INK } from './core/toon.js';
import { ocean, deck, wireless } from './core/sea.js';
import { flames } from './core/town.js';
import { V3, talk, blink, hook, ribbon, pill, stamp, calCard, flash, tint, mark, makeShoot, P2 } from './jh.js';
import { bomber, flyingBoat, airfield, compass, redArrow, floridaMap, people, bigNum, followBtn, zoomBlur, haze, topShade } from './f19.js';

const LOOKS = {
  pilot: { body: '#7A6248', pattern: 'plain', hat: 'pilot', hatCol: '#6B4A2E', neck: 'scarf', neckCol: '#F4EFE4' },
  crew1: { body: '#7A6248', pattern: 'plain', hat: 'pilot', hatCol: '#4A3A2A', neck: 'none', extra: ['mustache'] },
  crew2: { body: '#5E6A4A', pattern: 'plain', hat: 'pilot', hatCol: '#5A4030', neck: 'scarf', neckCol: '#D8C8A0' },
  radio: { body: '#F4EFE4', pattern: 'plain', hat: 'cap', hatCol: '#F4EFE4', neck: 'tie', neckCol: '#1E2A44', extra: ['glasses'] },
  sailor: { body: '#2E3A5A', pattern: 'plain', hat: 'beanie', hatCol: '#2E3A5A', band: '#2E3A5A', neck: 'scarf', neckCol: '#F4EFE4' },
};
const mk = (k, o) => new Toon({ ...LOOKS[k], extra: [...(LOOKS[k].extra || [])] }, o);
const COLD = { warm: -0.06, sat: 1.05, vignette: 0.32 };
const LKs = { bloom: 0.12, bloomThreshold: 1.08, aperture: 0.00012, maxblur: 0.003, ...COLD };
const LKr = { bloom: 0.1, bloomThreshold: 1.08, aperture: 0.0002, maxblur: 0.003, ...COLD };
const GL = () => document.getElementById('gl');

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const { shoot } = makeShoot(E);
  const shake = (t, t0, a = 0.3) => { const k = t - t0; if (k < 0 || k > 0.4) return V3(0, 0, 0); const f = (1 - k / 0.4) * a; return V3(Math.sin(k * 90) * f, Math.cos(k * 70) * f, 0); };
  const buzz = (t, a) => V3(Math.sin(t * 37) * a, Math.cos(t * 29) * a, Math.sin(t * 23) * a * 0.5);

  // ── formation: five bombers in a loose V, flying +x ──
  const SLOTS = [[0, 0, 0], [-9, -1.2, 10], [-9, 0.8, -10], [-18, -0.6, 20], [-18, 1.2, -20]];
  const formation = (scene, col) => { const grp = new THREE.Group(); scene.add(grp); const pl = SLOTS.map(([x, y, z]) => { const b = bomber(col); b.position.set(x, y, z); grp.add(b); return b; }); return { grp, pl }; };
  const SPEED = 55, ALT = 55;
  const fpos = (t) => V3(t * SPEED, ALT, 0);
  const bobPl = (pl, t) => pl.forEach((b, i) => { b.position.y = SLOTS[i][1] + Math.sin(t * 1.3 + i) * 0.35; b.rotation.x = Math.sin(t * 0.9 + i * 2) * 0.05; b.update(t); });
  const keyFollow = (sea, p) => { sea.sun.key.position.set(p.x + 20, p.y + 30, p.z + 25); sea.sun.key.target.position.copy(p); };

  // DAY sea (afternoon), STORM sea (lost at dusk), NIGHT sea (the ship)
  const DAY = ocean(E, { day: true }); WD.clouds(DAY.scene, [[-80, 70, -200, 40], [60, 80, -220, 50], [160, 66, -180, 34], [-200, 60, -160, 30], [260, 70, -120, 30]]);
  const FD = formation(DAY.scene, '#4E6C8E');
  const ST = ocean(E, { storm: true });
  const FS = formation(ST.scene, '#4A6684');
  WD.clouds(ST.scene, [[120, 62, -40, 60], [260, 58, 30, 70], [520, 62, -60, 90], [620, 60, -80, 80], [760, 62, -40, 90]], '#9AA6B4');
  const boat = flyingBoat('#56708E'); ST.scene.add(boat);
  const boatMats = []; boat.traverse((m) => { if (m.material) { m.material = m.material.clone(); m.material.transparent = true; boatMats.push([m.material, m.material.opacity]); } });
  const boatFade = (f) => boatMats.forEach(([m, o]) => { m.opacity = o * (1 - f); m.depthWrite = f < 0.05; });
  const NT = ocean(E, {});
  const ship = deck({ funnelCol: '#7A3A2A', w: 14 }); ship.position.set(0, 3, 0); NT.scene.add(ship);
  const fire = flames(9, 3.0, 90); fire.position.set(-6, 0.2, -70); NT.scene.add(fire);
  const fire2 = flames(6, 1.8, 30); fire2.position.set(3, 0.2, -74); NT.scene.add(fire2);
  const glowM = new THREE.MeshBasicMaterial({ color: new THREE.Color('#FF7A2A').multiplyScalar(0.9), transparent: true, opacity: 0.35, depthWrite: false, toneMapped: false });
  const glow = new THREE.Mesh(new THREE.CircleGeometry(16, 32), glowM); glow.rotation.x = -Math.PI / 2; glow.position.set(-3, 0.35, -72); NT.scene.add(glow);
  const sailor = mk('sailor'); NT.scene.add(sailor.group);

  // cockpit pilots ride in the lead bombers
  const pilotS = mk('pilot', { height: 1.55 }); FS.pl[0].add(pilotS.group); pilotS.at(2.5, 0.05, 0);
  const pilotD = mk('pilot', { height: 1.55 }); FD.pl[0].add(pilotD.group); pilotD.at(2.5, 0.05, 0);

  // airfield
  const AF = airfield(E); const parked = [-38, -19, 0, 19, 38].map((z) => { const b = bomber('#4E6C8E'); b.position.set(0, 1.25, z); b.rotation.z = 0.08; b.disc.visible = false; AF.scene.add(b); return b; });
  const c1 = mk('pilot'), c2 = mk('crew1'), c3 = mk('crew2'); [c1, c2, c3].forEach((p) => AF.scene.add(p.group));

  // radio room
  const RM = WD.interior(E, { w: 8, depth: 6, h: 4, wall: '#3E5048', motif: '#4A5E54', floor: '#5A4A3A', ceiling: '#1E2A26', signText: null, picture: false, counterOn: false, litter: false });
  RM.sun.key.target.position.set(0, 0, -3);
  const wset = wireless(); wset.position.set(0.9, 0, -4.4); RM.scene.add(wset);
  const radioman = mk('radio'); RM.scene.add(radioman.group);

  const W = (w, l) => Wd(w, l);

  // ═══ SHOTS ═══
  [DAY, ST, NT].forEach((SC) => { const dome = SC.scene.children.filter((o) => o.renderOrder === -10), sp = SC.scene.children.filter((o) => o.isSprite).map((o) => [o, o.position.clone()]);
    const far = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000), SC.water.material.clone()); far.rotation.x = -Math.PI / 2; far.position.y = -0.45; SC.scene.add(far);
    const u = SC.update; SC.update = (t, cam) => { u(t, cam); const c = cam.position; dome.forEach((o) => o.position.set(c.x, 0, c.z)); sp.forEach(([o, b]) => o.position.set(b.x + c.x * 0.9, b.y, b.z + c.z)); far.position.set(c.x, -0.45, c.z); }; });
  const qbubble = (lines, k, y = 1080) => { if (k <= 0) return; const a = eob(clamp(k)); ctx.save(); ctx.translate(540, y); ctx.scale(a, a); ctx.rotate(-0.02); const w = 900, h = lines.length * 76 + 120;
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(-w / 2 + 12, -h / 2 + 16, w, h); ctx.fillStyle = '#F3ECDA'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.fillStyle = '#1E3A6E'; ctx.fillRect(-w / 2, -h / 2, w, 60);
    ctx.fillStyle = '#FFF'; ctx.font = '900 34px Inter'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('◉ RADIO · STUDENT PILOT', -w / 2 + 26, -h / 2 + 31);
    ctx.fillStyle = '#1A1A22'; ctx.font = '700 58px "Courier New", monospace'; lines.forEach((l, i) => ctx.fillText(l, -w / 2 + 40, -h / 2 + 120 + i * 76)); ctx.restore(); };
  const endCard = (k) => { if (k <= 0) return; const a = eob(clamp(k)); ctx.save(); ctx.translate(540, 520); ctx.scale(a, a); ctx.fillStyle = 'rgba(10,14,24,0.92)'; ctx.strokeStyle = '#FFD43B'; ctx.lineWidth = 10; ctx.beginPath(); ctx.roundRect(-440, -170, 880, 340, 40); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFD43B'; ctx.font = '900 60px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('FULL STORY', 0, -80); ctx.fillStyle = '#FFFFFF'; ctx.font = '900 84px Inter'; ctx.fillText('ON THE CHANNEL', 0, 10); ctx.font = '800 36px Inter'; ctx.fillStyle = '#AEB8C8'; ctx.fillText('▶ WHAT REALLY HAPPENED TO FLIGHT 19?', 0, 100); ctx.restore(); };

  // 0 · COVER + hook (frame 0 = cockpit, shocked, compass)
  { const st = 0;
    add({ id: 'T0', at: st, note: 'COVER: storm sky, close on the shocked leader in the canopy; spinning compass; hook THEY KNEW THE WAY HOME?', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const p = fpos(t + 30); FS.grp.position.copy(p); bobPl(FS.pl, t); keyFollow(ST, p); boat.visible = false;
      pilotS.set({ mood: 'shock', sweat: 1, armL: [120, -60], armR: [40, -20], look: [0.3, -0.2], blink: 0 });
      const lead = FS.pl[0].position.clone().add(p); const cam = lead.clone().add(V3(lerp(5.4, 4.8, k), 2.15, lerp(2.7, 2.3, k))).add(buzz(t, 0.02)); ST.update(t, { position: cam });
      shoot(ST.scene, [pilotS], cam, null, lead.clone().add(V3(2.5, 1.05, 0)), null, 0, { ...LKs, fov: 36, exposure: 1.0 }, undefined, -0.06);
      blit(); topShade(0.55); compass(1, t * 9, { x: 790, y: 960, s: 0.6 }); hook(['5 BOMBERS', 'GOT LOST'], 1, { y: 330, size: 140, hiLine: 1, hi: '#FF3B3B' });
    } });
    cue(0, 'boom', { gain: 0.8 }); }
  { const st = cut(1);
    add({ id: 'T1', at: st, note: 'DRONE dive onto the formation over the grey sea; pill THE STUDENTS KNEW', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const p = fpos(t); FS.grp.position.copy(p); bobPl(FS.pl, t); keyFollow(ST, p); boat.visible = false;
      const cam = p.clone().add(V3(lerp(-40, -30, k), lerp(90, 12, k), lerp(60, 24, k))); ST.update(t, { position: cam });
      shoot(ST.scene, [pilotS], cam, null, p.clone().add(V3(-6, 0, 0)), null, 0, { ...LKs, fov: 52, aperture: 0, exposure: 0.85 });
      blit(); zoomBlur(GL(), (1 - k) * 1.1, { cy: 1000 }); topShade(0.4); pill('THE STUDENTS KNEW THE WAY', (t - st - 0.1) / 0.25, 300, 'rgba(14,24,40,0.9)', 54);
    } });
    cue(st, 'whoosh', { dur: 0.9, gain: 0.8 }); }
  { const st = cut(2), wo = W('out.', 2);
    add({ id: 'T2', at: st, note: 'Dutch punch-in: leader with mic, compass spins then red X; stamp COMPASSES OUT', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const p = fpos(t + 40); FS.grp.position.copy(p); bobPl(FS.pl, t); keyFollow(ST, p); boat.visible = false;
      pilotS.set({ mood: 'worried', sweat: 1, armR: [100, -110], holdR: P2.mic, v: 'mic', armL: [30, 10], talk: talk(t), blink: blink(t) });
      const lead = FS.pl[0].position.clone().add(p); const cam = lead.clone().add(V3(lerp(5.6, 4.6, k), 1.9, lerp(2.2, 1.7, k))); ST.update(t, { position: cam });
      shoot(ST.scene, [pilotS], cam.add(buzz(t, 0.04)), null, lead.clone().add(V3(2.5, 1.1, 0)), null, 0, { ...LKs, fov: 40 }, undefined, 0.14);
      blit(); compass(clamp((t - st) / 0.25), t * 14 + Math.sin(t * 5) * 3, { x: 540, y: 1110, s: 0.62, broken: (t - wo) / 0.25 });
      stamp(['COMPASSES OUT'], (t - wo - 0.1) / 0.2, { y: 330, size: 84, col: '#E3262E' });
    } });
    cue(st, 'zip', { gain: 0.5 }); cue(wo, 'thud', { gain: 0.7 }); }
  { const st = cut(3), wk = W('keys.', 3);
    add({ id: 'T3', at: st, note: 'Florida map card: dotted route; blue pin HE THOUGHT on the Keys', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const p = fpos(t + 50); FS.grp.position.copy(p); bobPl(FS.pl, t); keyFollow(ST, p);
      const cam = p.clone().add(V3(lerp(-46, -38, k), 10, lerp(8, 4, k))); ST.update(t, { position: cam });
      shoot(ST.scene, [pilotS], cam, null, p.clone().add(V3(0, -2, 0)), null, 0, { ...LKs, fov: 48, aperture: 0.0006, maxblur: 0.006, focus: 5 });
      blit(); topShade(0.4); ctx.save(); const zz = lerp(0.96, 1.14, k); ctx.translate(540, 640); ctx.scale(zz, zz); ctx.rotate(lerp(0.03, -0.03, k)); ctx.translate(-540, -640); floridaMap(clamp((t - st) / 0.3), { route: clamp((t - st - 0.2) / 1.0), pinA: (t - wk) / 0.25 }); ctx.restore();
    } });
    cue(st, 'slide', { dur: 0.5, gain: 0.5 }); cue(wk, 'pop', { gain: 0.6 }); }
  { const st = cut(4);
    add({ id: 'T4', at: st, note: 'map punch-in with shake: red X over the Keys, red pin OPEN OCEAN', draw(lt, d, t, blit) {
      const p = fpos(t + 50); FS.grp.position.copy(p); bobPl(FS.pl, t); keyFollow(ST, p);
      const cam = p.clone().add(V3(-36, 10, 4)).add(shake(t, st, 0.6)); ST.update(t, { position: cam });
      shoot(ST.scene, [pilotS], cam, null, p.clone().add(V3(0, -2, 0)), null, 0, { ...LKs, fov: 44, aperture: 0.0006, maxblur: 0.006, focus: 5 });
      blit(); topShade(0.4); ctx.save(); const z = lerp(1, 1.12, eo(clamp((t - st) / 0.3))); ctx.translate(540, 640); ctx.scale(z, z); ctx.translate(-540, -640);
      floridaMap(1, { route: 1, pinA: 1, cross: (t - st) / 0.2, pinB: (t - st - 0.25) / 0.25 }); ctx.restore();
    } });
    cue(st, 'thud', { gain: 0.7 }); }
  { const st = cut(5), ww = W('west,', 5);
    add({ id: 'T5', at: st, note: 'from the wingman plane: student with mic pleading, radio transcript card types out', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const p = fpos(t + 60); FS.grp.position.copy(p); bobPl(FS.pl, t); keyFollow(ST, p);
      pilotS.set({ mood: 'worried', armL: [30, 10], armR: [40, -20], blink: blink(t) });
      const cam = p.clone().add(V3(lerp(-14, -6, k), 3.4, lerp(22, 16, k))).add(buzz(t, 0.03)); ST.update(t, { position: cam });
      shoot(ST.scene, [pilotS], cam, null, p.clone().add(V3(lerp(-6, 0, k), 0.5, 0)), null, 0, { ...LKs, fov: 46, exposure: 0.8 }, undefined, -0.05);
      blit(); tint(0.4, '#0A1830'); topShade(0.4); qbubble(['"If we could just', ' fly west, we would', ' get home."'], (t - st) / 0.3, 430);
      if (t > ww) { ctx.save(); ctx.strokeStyle = '#2FD36A'; ctx.lineWidth = 26; ctx.lineCap = 'round'; const q = eio(clamp((t - ww) / 0.5)); ctx.beginPath(); ctx.moveTo(820, 820); ctx.lineTo(820 - 560 * q, 820); ctx.stroke(); ctx.fillStyle = '#2FD36A'; ctx.beginPath(); ctx.moveTo(820 - 560 * q - 50, 820); ctx.lineTo(820 - 560 * q + 10, 770); ctx.lineTo(820 - 560 * q + 10, 870); ctx.closePath(); ctx.fill(); ctx.font = '900 70px Inter'; ctx.textAlign = 'center'; ctx.fillText('WEST', 540, 740); ctx.restore(); }
    } });
    cue(st, 'chirp', { dur: 0.6, gain: 0.4 }); cue(ww, 'whoosh', { gain: 0.5 }); }
  { const st = cut(6);
    add({ id: 'T6', at: st, note: 'night: the formation banks the wrong way into the dark storm, lightning; stamp THEY TURNED EAST', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const p = fpos(t + 70); FS.grp.position.copy(p); bobPl(FS.pl, t); keyFollow(ST, p);
      const a = lerp(-0.9, 0.3, k); const cam = p.clone().add(V3(Math.cos(a) * 34 - 9, 6, Math.sin(a) * 34)); ST.update(t, { position: cam });
      shoot(ST.scene, [pilotS], cam, null, p.clone().add(V3(-9, 0, 0)), null, 0, { ...LKs, fov: 50, exposure: 0.55 }, undefined, lerp(-0.12, 0.12, k));
      blit(); tint(0.6, '#06101E'); flash(lt > 0.3 && lt < 0.4 ? 0.7 : 0, '#DDE8FF'); stamp(['THEY TURNED', 'EAST'], (t - st - 0.1) / 0.2, { y: 420, size: 110, col: '#E3262E' });
    } });
    cue(st, 'boom', { gain: 0.6 }); }
  { const st = cut(7), wv = W('vanished', 7);
    add({ id: 'T7', at: st, note: 'rescue flying boat flies into a grey cloud wall and fades; stamp VANISHED TOO', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); FS.grp.position.set(0, -500, 0); boat.visible = true; const bp = V3(lerp(480, 540, clamp(lt / d)), ALT - 5, -14); boat.position.copy(bp); keyFollow(ST, bp);
      const f = clamp((t - wv) / 0.5); boatFade(f);
      const cam = V3(lerp(452, 462, k), ALT + 1, 40); ST.update(t, { position: cam });
      shoot(ST.scene, [], cam, null, V3(lerp(490, 520, k), ALT - 4, -14), null, 0, { ...LKs, fov: 44, exposure: 0.85 });
      blit(); haze(0.3 + 0.5 * f, '140,155,170'); pill('THE RESCUE PLANE', (t - st - 0.05) / 0.25, 300, 'rgba(14,24,40,0.9)', 62); stamp(['VANISHED', 'TOO'], (t - wv - 0.1) / 0.2, { y: 480, size: 110, col: '#E3262E' });
    } });
    cue(wv, 'boom', { gain: 0.9 }); }
  { const st = cut(8);
    add({ id: 'T8', at: st, note: 'night sea crane-up: counter 27 MEN slams, icons turn red; stamp NO WRECKAGE', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); fire.update(t, 0); fire2.update(t, 0); glowM.opacity = 0; sailor.group.visible = false; ship.visible = false;
      const cam = V3(-20 + lerp(-6, 6, k), lerp(1.5, 16, k), lerp(-84, -100, k)); NT.update(t, { position: cam });
      shoot(NT.scene, [], cam, null, V3(-20, lerp(1, 8, k), -170), null, 0, { ...LKs, fov: 50, aperture: 0 }, undefined, lerp(-0.08, 0.06, k));
      blit(); bigNum(String(Math.round(27 * clamp((t - st) / 0.7))), (t - st) / 0.25, { y: 360, size: 260, label: 'MEN' }); people(clamp((t - st) / 0.7) * 27, 27, { y: 800, cols: 9, size: 0.7, lit: clamp((t - st - 0.8) / 0.6) * 27 });
      stamp(['NO WRECKAGE'], (t - st - 1.0) / 0.2, { y: 1080, size: 96, col: '#E3262E' });
    } });
    cue(st, 'slam', { gain: 0.8 }); cue(st + 1.0, 'stamp', { gain: 0.6 }); }
  { const st = cut(9);
    add({ id: 'T9', at: st, note: 'end card over the storm formation flying away into cloud: FULL STORY ON THE CHANNEL', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const p = fpos(t + 30); FS.grp.position.copy(p); bobPl(FS.pl, t); keyFollow(ST, p); boat.visible = false;
      const a2 = lerp(0.9, -0.6, k); const cam = p.clone().add(V3(Math.cos(a2) * 34 - 8, lerp(4, 12, k), Math.sin(a2) * 34)); ST.update(t, { position: cam });
      shoot(ST.scene, [pilotS], cam, null, p.clone().add(V3(0, 0, 0)), null, 0, { ...LKs, fov: 46, exposure: 0.8 });
      blit(); haze(0.2 + 0.2 * k, '140,155,170'); ctx.save(); const pu = 1 + 0.03 * Math.sin(lt * 5); ctx.translate(540, 520); ctx.scale(pu, pu); ctx.translate(-540, -520); endCard((t - st - 0.1) / 0.35); ctx.restore();
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(st + 0.15, 'ding', { gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
