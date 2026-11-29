// WHAT REALLY HAPPENED TO FLIGHT 19? — long-form (16:9, ~8.5 min). Tall Tale 3D documentary look, cold teal grade.
// Respectful: no gore, no likeness (generic toons), theories labelled. Every line = one or two shots; camera always moving.
import * as THREE from 'three';
import { ctx, clamp, lerp, eo, eio, eob, rnd } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as WD from './core/world.js';
import { Toon, INK } from './core/toon.js';
import { ocean, deck, wireless, steamer } from './core/sea.js';
import { flames } from './core/town.js';
import { V3, talk, blink, makeShoot, P2, boardroom } from './jh.js';
import { livingRoom } from './met.js';
import { bomber, flyingBoat, airfield } from './f19.js';
import * as O from './ov.js';

const LOOKS = {
  taylor: { body: '#7A6248', pattern: 'plain', hat: 'pilot', hatCol: '#6B4A2E', neck: 'scarf', neckCol: '#F4EFE4' },
  crew1: { body: '#7A6248', pattern: 'plain', hat: 'pilot', hatCol: '#4A3A2A', neck: 'none', extra: ['mustache'] },
  crew2: { body: '#5E6A4A', pattern: 'plain', hat: 'pilot', hatCol: '#5A4030', neck: 'scarf', neckCol: '#D8C8A0' },
  crew3: { body: '#6A5A44', pattern: 'plain', hat: 'pilot', hatCol: '#3A2E22', neck: 'none' },
  radio: { body: '#F4EFE4', pattern: 'plain', hat: 'cap', hatCol: '#F4EFE4', neck: 'tie', neckCol: '#1E2A44', extra: ['glasses'] },
  duty: { body: '#2E3A5A', pattern: 'jacket', patCol: '#1E2840', hat: 'cap', hatCol: '#F4EFE4', neck: 'tie', neckCol: '#1E2A44' },
  sailor: { body: '#2E3A5A', pattern: 'plain', hat: 'beanie', hatCol: '#2E3A5A', band: '#2E3A5A', neck: 'scarf', neckCol: '#F4EFE4' },
  officer1: { body: '#2E3A5A', pattern: 'jacket', patCol: '#1E2840', hat: 'none', neck: 'tie', neckCol: '#C9A13B', extra: ['glasses'] },
  officer2: { body: '#34405E', pattern: 'jacket', patCol: '#222A44', hat: 'none', neck: 'tie', neckCol: '#1E2A44', extra: ['mustache'] },
  officer3: { body: '#2A3450', pattern: 'jacket', patCol: '#1A2238', hat: 'none', neck: 'tie', neckCol: '#8A2E2E' },
  mother: { body: '#5E4A6E', pattern: 'plain', hat: 'bun', hatCol: '#B8B4AE', neck: 'collar', neckCol: '#F4EFE4', extra: ['glasses'] },
};
const mk = (k, o) => new Toon({ ...LOOKS[k], extra: [...(LOOKS[k].extra || [])] }, o);
const COLD = { warm: -0.05, sat: 1.05, vignette: 0.3 };
const LK = { bloom: 0.12, bloomThreshold: 1.08, aperture: 0, maxblur: 0.003, ...COLD };
const LKr = { bloom: 0.1, bloomThreshold: 1.08, aperture: 0.0002, maxblur: 0.003, ...COLD };
const GL = () => document.getElementById('gl');
const k01 = (lt, d) => eio(clamp(lt / d));

export function buildShots(E) {
  const S = [], CUES = [], cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const { shoot } = makeShoot(E);
  const buzz = (t, a) => V3(Math.sin(t * 37) * a, Math.cos(t * 29) * a, Math.sin(t * 23) * a * 0.5);

  // ── formation ──
  const SLOTS = [[0, 0, 0], [-9, -1.2, 10], [-9, 0.8, -10], [-18, -0.6, 20], [-18, 1.2, -20]];
  const formation = (scene, col) => { const grp = new THREE.Group(); scene.add(grp); const pl = SLOTS.map(([x, y, z]) => { const b = bomber(col); b.position.set(x, y, z); grp.add(b); return b; }); return { grp, pl }; };
  const SPEED = 55, ALT = 55;
  const fpos = (t) => V3(t * SPEED % 4000, ALT, 0);
  const bobPl = (pl, t) => pl.forEach((b, i) => { b.position.y = SLOTS[i][1] + Math.sin(t * 1.3 + i) * 0.35; b.position.z = SLOTS[i][2] + Math.sin(t * 0.7 + i * 2) * 0.4; b.rotation.x = Math.sin(t * 0.9 + i * 2) * 0.05; b.update(t); });
  const keyFollow = (sea, p) => { sea.sun.key.position.set(p.x + 20, p.y + 30, p.z + 25); sea.sun.key.target.position.copy(p); };

  const DAY = ocean(E, { day: true }); WD.clouds(DAY.scene, [[-80, 70, -200, 40], [60, 80, -220, 50], [160, 66, -180, 34], [-200, 60, -160, 30], [260, 70, -120, 30], [80, 60, 200, 40], [-120, 74, 220, 46]]);
  const FD = formation(DAY.scene, '#4E6C8E');
  const ships = [0, 1, 2, 3].map((i) => { const s = steamer({ lights: false, hull: '#4A4E56', funnelCol: '#8A8E96' }); s.scale.setScalar(1.6); DAY.scene.add(s); s.visible = false; return s; });
  const searchBoat = flyingBoat('#56708E'); DAY.scene.add(searchBoat); searchBoat.visible = false;
  const ST = ocean(E, { storm: true });
  const FS = formation(ST.scene, '#4A6684');
  WD.clouds(ST.scene, [[120, 62, -40, 60], [260, 58, 30, 70], [520, 62, -60, 90], [-200, 60, -80, 80], [760, 62, -40, 90], [0, 70, 160, 80], [400, 66, 180, 90]], '#9AA6B4');
  const boat = flyingBoat('#56708E'); ST.scene.add(boat); boat.visible = false;
  const NT = ocean(E, {});
  const ship = deck({ funnelCol: '#7A3A2A', w: 14 }); ship.position.set(0, 3, 0); NT.scene.add(ship);
  const fire = flames(9, 3.0, 90); fire.position.set(-6, 0.2, -70); NT.scene.add(fire);
  const fire2 = flames(6, 1.8, 30); fire2.position.set(3, 0.2, -74); NT.scene.add(fire2);
  const glowM = new THREE.MeshBasicMaterial({ color: new THREE.Color('#FF7A2A').multiplyScalar(0.9), transparent: true, opacity: 0.35, depthWrite: false, toneMapped: false });
  const glow = new THREE.Mesh(new THREE.CircleGeometry(16, 32), glowM); glow.rotation.x = -Math.PI / 2; glow.position.set(-3, 0.35, -72); NT.scene.add(glow);
  const sailor = mk('sailor'); NT.scene.add(sailor.group); sailor.at(-1.5, 3, 0.4);
  const sailor2 = mk('radio'); NT.scene.add(sailor2.group); sailor2.at(1.6, 3, 1.0);
  const nboat = flyingBoat('#3E5068'); NT.scene.add(nboat); nboat.visible = false;
  const blastM = new THREE.MeshBasicMaterial({ color: new THREE.Color('#FFB24A').multiplyScalar(1.4), transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
  const blast = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), blastM); NT.scene.add(blast);
  const nightFire = flames(8, 2.4, 60); NT.scene.add(nightFire);

  // sky domes + clouds follow the camera, and an endless water plane hides the edge of the wave mesh
  [DAY, ST, NT].forEach((SC) => { SC.dome = SC.scene.children.filter((o) => o.renderOrder === -10); SC.sprites = SC.scene.children.filter((o) => o.isSprite).map((o) => [o, o.position.clone()]);
    const far = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000), SC.water.material.clone()); far.material.flatShading = false; far.rotation.x = -Math.PI / 2; far.position.y = -0.45; SC.scene.add(far); SC.far = far; });
  DAY.scene.fog.far = 700; DAY.scene.fog.near = 120;
  const sync = (SC, cam) => { SC.dome.forEach((o) => o.position.set(cam.x, 0, cam.z)); SC.sprites.forEach(([o, b]) => o.position.set(b.x + cam.x * 0.9, b.y, b.z + cam.z)); SC.far.position.set(cam.x, -0.45, cam.z); };
  const pilotS = mk('taylor', { height: 1.55 }); FS.pl[0].add(pilotS.group); pilotS.at(2.5, 0.05, 0);
  const pilotD = mk('taylor', { height: 1.55 }); FD.pl[0].add(pilotD.group); pilotD.at(2.5, 0.05, 0);
  const studS = mk('crew2', { height: 1.5 }); FS.pl[1].add(studS.group); studS.at(2.5, 0.05, 0);

  // airfield
  const AF = airfield(E); const parked = [-38, -19, 0, 19, 38].map((z) => { const b = bomber('#4E6C8E'); b.position.set(0, 1.25, z); b.rotation.z = 0.08; b.disc.visible = false; AF.scene.add(b); return b; });
  const crew = ['crew1', 'crew2', 'crew3', 'crew1', 'crew2'].map((k) => { const p = mk(k); AF.scene.add(p.group); return p; });
  const taylorF = mk('taylor'); AF.scene.add(taylorF.group); const duty = mk('duty'); AF.scene.add(duty.group);
  const fieldPeople = [...crew, taylorF, duty];
  const hideField = () => fieldPeople.forEach((p) => (p.group.visible = false));

  // radio room
  const RM = WD.interior(E, { w: 8, depth: 6, h: 4, wall: '#3E5048', motif: '#4A5E54', floor: '#5A4A3A', ceiling: '#1E2A26', signText: null, picture: false, counterOn: false, litter: false });
  RM.sun.key.target.position.set(0, 0, -3);
  const wset = wireless(); wset.position.set(0.9, 0, -4.4); RM.scene.add(wset);
  const wset2 = wireless(); wset2.position.set(-1.6, 0, -4.4); RM.scene.add(wset2);
  const radioman = mk('radio'); RM.scene.add(radioman.group); radioman.at(0.9, 0, -3.5);
  const radioman2 = mk('duty'); RM.scene.add(radioman2.group); radioman2.at(-1.6, 0, -3.4);

  // boardroom + home
  const BR = boardroom(E); const offs = ['officer1', 'officer2', 'officer3'].map((k, i) => { const p = mk(k); BR.scene.add(p.group); p.at(-1.6 + i * 1.6, 0, -5.6); return p; });
  const LR = livingRoom(E); const mom = mk('mother'); LR.scene.add(mom.group); mom.at(-0.9, 0, -3.2);

  // seabed
  const SB = (() => {
    const scene = new THREE.Scene(); scene.background = new THREE.Color('#06202C'); scene.fog = new THREE.Fog('#0A3040', 18, 120);
    scene.add(new THREE.HemisphereLight('#6FB8C8', '#0A1A20', 1.4)); const key = new THREE.DirectionalLight('#9ED8E8', 1.4); key.position.set(4, 30, 6); scene.add(key, key.target);
    const sand = new THREE.Mesh(new THREE.PlaneGeometry(400, 400, 60, 60), WD.mat({ color: '#8A8A70', roughness: 1, flatShading: true }));
    const pa = sand.geometry.attributes.position; for (let i = 0; i < pa.count; i++) pa.setZ(i, Math.sin(pa.getX(i) * 0.3) * 0.25 + Math.cos(pa.getY(i) * 0.25) * 0.3 + rnd(i) * 0.15); sand.geometry.computeVertexNormals();
    sand.rotation.x = -Math.PI / 2; scene.add(sand);
    const wrecks = [[0, 0, 0.3, 0.2], [-16, -10, -0.5, -0.3], [14, -14, 1.2, 0.25], [-26, 8, 2.2, -0.2], [26, 6, -1.4, 0.3]].map(([x, z, ry, rz]) => { const b = bomber('#4A5A56'); b.traverse((m) => { if (m.material) { m.material = m.material.clone(); if (m.material.color) m.material.color.lerp(new THREE.Color('#5A6A50'), 0.5); } }); b.disc.visible = false; b.position.set(x, 0.4, z); b.rotation.set(0, ry, rz); scene.add(b); return b; });
    const beamM = new THREE.MeshBasicMaterial({ color: '#BFF0FF', transparent: true, opacity: 0.03, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 2.6, 40, 12, 1, true), beamM); b.position.set(-30 + i * 15, 18, -30 + rnd(i) * 10); b.rotation.z = 0.25; scene.add(b); }
    const n = 300, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) pos.set([rnd(i) * 80 - 40, rnd(i * 2) * 20, rnd(i * 3) * 80 - 40], i * 3);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const motes = new THREE.Points(g, new THREE.PointsMaterial({ color: '#CFEFF5', size: 0.12, transparent: true, opacity: 0.6 })); scene.add(motes);
    const lamp = new THREE.SpotLight('#FFF4D8', 0, 40, 0.4, 0.5, 1.2); scene.add(lamp, lamp.target);
    return { scene, wrecks, motes, lamp };
  })();

  // ── shot makers: each returns { note, draw(lt, d, t, blit) } ; v = variant (alternates framing) ──
  const SKY = { day: [DAY, FD, pilotD], dusk: [ST, FS, pilotS], storm: [ST, FS, pilotS], night: [ST, FS, pilotS] };
  const skyLook = (sky) => sky === 'day' ? { exposure: 1.0 } : sky === 'dusk' ? { exposure: 0.88, warm: 0.05 } : sky === 'storm' ? { exposure: 0.74 } : { exposure: 0.46, warm: -0.12, sat: 0.9 };
  const skyPost = (sky, t) => { if (sky === 'dusk') O.tint(0.16, '#5A3A2A'); if (sky === 'storm') { O.rain(t, 0.6); } if (sky === 'night') { O.tint(0.46, '#050C1A'); O.rain(t, 1); const f = ((t * 0.37) % 1); if (f < 0.03) O.flash(0.5, '#C8D8FF'); } };
  const pilotMood = { day: { mood: 'happy' }, dusk: { mood: 'worried' }, storm: { mood: 'worried', sweat: 1 }, night: { mood: 'scared', sweat: 1 } };
  function air(sky, mv, ov, o = {}) {
    return (v, x = {}) => ({ note: `AIR ${sky} ${mv}${v % 2 ? ' (mirrored)' : ''}`, draw(lt, d, t, blit) {
      const [SC, F, pilot] = SKY[sky]; const k = k01(lt, d); const p = fpos(t + (o.off || 0)); F.grp.position.copy(p); bobPl(F.pl, t); keyFollow(SC, p); boat.visible = false;
      const sd = v % 2 ? -1 : 1; let cam, at, fov = 46, roll = 0, people = [pilot];
      pilot.set({ ...(pilotMood[sky]), armL: [30, 10], armR: o.mic ? [100, -110] : [40, -20], holdR: o.mic ? P2.mic : undefined, v: o.mic ? 'mic' : '', talk: o.talk ? talk(t) : 0, look: [0.3, 0], blink: blink(t) });
      if (mv === 'drone' && o.tight) { cam = p.clone().add(V3(lerp(-34, -20, k), lerp(16, 5, k), sd * lerp(30, 16, k))); at = p.clone().add(V3(-4, 0, 0)); fov = 50; }
      else if (mv === 'drone') { cam = p.clone().add(V3(lerp(-56, -30, k), lerp(70, 12, k), sd * lerp(70, 30, k))); at = p.clone().add(V3(-6, 0, 0)); fov = 50; }
      else if (mv === 'high') { const a = lerp(0, 0.9, k) * sd; cam = p.clone().add(V3(Math.sin(a) * 34 - 10, sky === 'day' ? 90 - k * 20 : 46 - k * 10, Math.cos(a) * 34)); at = p.clone().add(V3(-8, 0, 0)); fov = 44; }
      else if (mv === 'chase') { cam = p.clone().add(V3(lerp(-60, -34, k), lerp(12, 5, k), sd * lerp(18, 4, k))); at = p.clone().add(V3(4, -1, 0)); fov = 44; roll = sd * 0.04; }
      else if (mv === 'side') { cam = p.clone().add(V3(lerp(-44, 18, k), 3 + sd + 3 * k, sd * lerp(66, 50, k))); at = p.clone().add(V3(lerp(-14, 0, k), 0, 0)); fov = 40; }
      else if (mv === 'orbit') { const a = lerp(-1.1, 0.5, k) * sd; cam = p.clone().add(V3(Math.cos(a) * 36 - 9, 7 + 4 * k, Math.sin(a) * 36)); at = p.clone().add(V3(-9, 0, 0)); fov = 50; roll = lerp(-0.08, 0.08, k) * sd; }
      else if (mv === 'cockpit') { const lead = F.pl[0].position.clone().add(p); cam = lead.clone().add(V3(lerp(5.6, 4.8, k), 2.1, sd * lerp(2.9, 2.3, k))).add(buzz(t, 0.02)); at = lead.clone().add(V3(2.5, 1.05, 0)); fov = 38; roll = -0.05 * sd; }
      else if (mv === 'wing') { const w = F.pl[1].position.clone().add(p); cam = w.clone().add(V3(lerp(1.0, 2.2, k), 2.6, 9.5)).add(buzz(t, 0.03)); at = p.clone().add(V3(lerp(-2, 4, k), 0.5, 0)); fov = 46; people = [pilot, studS];
        studS.set({ mood: sky === 'day' ? 'happy' : 'worried', armL: [30, 10], armR: o.mic ? [100, -110] : [40, -20], holdR: o.mic ? P2.mic : undefined, v: o.mic ? 'mic' : '', talk: o.talk ? talk(t) : 0, blink: blink(t, 1) }); }
      else if (mv === 'low') { cam = p.clone().add(V3(lerp(26, -6, k), -10, sd * 26)); at = p.clone().add(V3(-6, 3, 0)); fov = 48; roll = 0.06 * sd; }
      else /* flyby */ { const p0 = fpos(t - lt + (o.off || 0) + d * 0.55); cam = p0.clone().add(V3(0, 4 + 2 * k, sd * 34)); at = p.clone().add(V3(-6, 0, 0)); fov = 42; }
      SC.update(t, { position: cam }); sync(SC, cam);
      shoot(SC.scene, people, cam, null, at, null, 0, { ...LK, fov, ...skyLook(sky) }, undefined, roll);
      blit(); skyPost(sky, t); if (mv === 'drone') { O.zoomBlur(GL(), (1 - k) * 1.1); if (!o.tight) O.haze((1 - k) * 0.25, sky === 'day' ? '200,220,235' : '140,155,170'); }
      if (o.fadeOut) O.haze(clamp((lt - d + 1.2) / 1.0) * 0.9, '140,155,170');
      O.shade(0.35, 300); if (ov && !x.noOv) ov(t, lt, d, k);
    } });
  }
  function boatShot(where, mv, ov) {
    return (v, x = {}) => ({ note: `BOAT ${where} ${mv}`, draw(lt, d, t, blit) {
      const k = k01(lt, d), sd = v % 2 ? -1 : 1;
      if (where === 'night') { const bp = V3(-200 + (t * 40) % 400, 40, -140); nboat.visible = true; nboat.position.copy(bp); nboat.rotation.x = Math.sin(t) * 0.04; blastM.opacity = 0; nightFire.visible = false; fire.update(t, 0); fire2.update(t, 0); glowM.opacity = 0;
        const cam = mv === 'drone' ? bp.clone().add(V3(lerp(-80, 8, k), lerp(70, 6, k), sd * lerp(60, 40, k))) : bp.clone().add(V3(lerp(-30, 10, k), 4, sd * 34)); NT.update(t, { position: cam });
        shoot(NT.scene, [], cam, null, bp, null, 0, { ...LK, fov: 48, exposure: 1.0 }); blit(); O.tint(0.2, '#06101E'); O.rain(t, 0.5); if (mv === 'drone') O.zoomBlur(GL(), (1 - k)); }
      else { FS.grp.position.set(0, -500, 0); boat.visible = true; const bp = V3(400 + (t * 45) % 800, ALT - 5, 0); boat.position.copy(bp); boat.rotation.x = Math.sin(t) * 0.03; keyFollow(ST, bp);
        const cam = mv === 'drone' ? bp.clone().add(V3(lerp(-70, 10, k), lerp(80, 8, k), sd * lerp(-30, 44, k))) : mv === 'low' ? bp.clone().add(V3(lerp(30, -10, k), -8, sd * 30)) : bp.clone().add(V3(lerp(-34, 8, k), 3, sd * 40)); ST.update(t, { position: cam }); sync(ST, cam);
        shoot(ST.scene, [], cam, null, bp, null, 0, { ...LK, fov: 50, exposure: 0.7 }); blit(); O.tint(0.28, '#0A1830'); O.rain(t, 0.7); if (mv === 'drone') O.zoomBlur(GL(), (1 - k) * 0.9); boat.visible = false; }
      O.shade(0.35, 300); if (ov && !x.noOv) ov(t, lt, d, k);
    } });
  }
  function boom(ov) { // the flying boat bursts into flame at night, seen from far
    return (v, x = {}) => ({ note: 'NIGHT: distant flying boat flares into a fireball, falls; glow on the water', draw(lt, d, t, blit) {
      const k = k01(lt, d), bt = clamp((lt - 0.8) / 0.4); const bp = V3(-60 + lt * 22, 30 - Math.max(0, lt - 1.0) * 12, -95); nboat.visible = bt < 0.6; nboat.position.copy(bp);
      blast.position.copy(bp); blast.scale.setScalar(1.5 + bt * 4); blastM.opacity = bt > 0 ? Math.max(0, 0.9 - Math.max(0, lt - 1.0) * 2.2) : 0;
      nightFire.visible = lt > 1.0; nightFire.position.copy(bp); nightFire.scale.setScalar(1.8); nightFire.update(t, 1);
      const cam = V3(lerp(-90, -70, k), 12, lerp(-30, -40, k)); NT.update(t, { position: cam }); fire.update(t, 0); fire2.update(t, 0); glowM.opacity = 0;
      shoot(NT.scene, [], cam, null, bp.clone().add(V3(0, -6, 0)), null, 0, { ...LK, fov: 40, exposure: 1.0 }); blit(); O.tint(0.2, '#06101E'); O.rain(t, 0.4); O.flash(bt > 0 && bt < 0.6 ? (0.6 - bt) * 1.2 : 0, '#FFD8A0'); O.tint(lt > 1.0 ? 0.12 : 0, '#FF7A2A');
      nightFire.visible = false; blastM.opacity = 0;
      O.shade(0.35, 300); if (ov && !x.noOv) ov(t, lt, d, k);
    } });
  }
  function seaFire(mv, ov) { // tanker deck at night: sailors watch flames on the water
    return (v, x = {}) => ({ note: `NIGHT SEA tanker deck ${mv}: flames on the horizon`, draw(lt, d, t, blit) {
      const k = k01(lt, d); nboat.visible = false; blastM.opacity = 0; nightFire.visible = false; fire.update(t, 1); fire2.update(t, 0.8); glowM.opacity = 0.3 + 0.08 * Math.sin(t * 9);
      sailor.set({ mood: 'shock', armR: [150, -60], armL: [20, 10], look: [0, -0.2], blink: blink(t) }); sailor2.set({ mood: 'scared', armL: [100, -60], armR: [20, 10], blink: blink(t, 1) });
      let cam, at; if (mv === 'over') { cam = V3(lerp(-2, 1, k), 6.2, lerp(7.5, 6.2, k)); at = V3(-4, 2, -70); } else if (mv === 'drone') { cam = V3(lerp(40, 10, k), lerp(60, 18, k), lerp(60, 30, k)); at = V3(-3, 0, -40); } else { cam = V3(lerp(-12, -8, k), 1.0, -40); at = V3(-6, 3, -72); }
      NT.update(t, { position: cam }); shoot(NT.scene, [sailor, sailor2], cam, null, at, null, 0, { ...LKr, fov: mv === 'drone' ? 50 : 40, exposure: 1.0, aperture: 0 });
      blit(); O.rain(t, 0.3); O.shade(0.35, 300); if (ov && !x.noOv) ov(t, lt, d, k);
    } });
  }
  function field(mv, ov, o = {}) {
    return (v, x = {}) => ({ note: `AIRFIELD ${mv}`, draw(lt, d, t, blit) {
      const k = k01(lt, d), f = clamp(lt / d); parked.forEach((b) => b.update(o.props ? t : t * 0.2)); hideField(); let people = [], cam, at, fov = 46;
      if (mv === 'crane') { cam = V3(lerp(30, 40, k), lerp(2.5, 18, k), lerp(16, 34, k)); at = V3(0, 1.5, lerp(6, 0, k)); fov = 52; }
      else if (mv === 'drone') { cam = V3(lerp(90, 46, k), lerp(70, 22, k), lerp(-60, -30, k)); at = V3(0, 0, 0); fov = 50; }
      else if (mv === 'walk') { crew.forEach((p, i) => { p.group.visible = true; p.at(lerp(9.5, 12.8, f) - (i % 2) * 1.4, 0, -4 + i * 2.0); p.set({ mood: i % 2 ? 'happy' : 'neutral', legs: 'walk', phase: t * 7 + i, armR: [30 + i * 6, -20], armL: [20, 10], blink: blink(t, i), v: 'c' + i }); }); people = crew;
        cam = V3(lerp(22, 20.4, k), 0.7, lerp(2.4, 1.4, k)); at = V3(10, 1.4, 0); }
      else if (mv === 'taylor') { taylorF.group.visible = true; taylorF.at(14, 0, 8); taylorF.set({ mood: o.mood || 'neutral', armL: [20, 10], armR: [40, -20], look: [0.3, 0], blink: blink(t), talk: o.talk ? talk(t) : 0 }); people = [taylorF];
        if (o.duty) { duty.group.visible = true; duty.at(16.2, 0, 6.6); duty.set({ mood: o.dutyMood || 'neutral', armR: o.no ? [120, -90] : [20, 10], armL: [20, 10], blink: blink(t, 2), talk: o.no ? talk(t) : 0, holdL: P2.clip, v: 'd' }); people.push(duty); }
        cam = V3(lerp(21.0, 19.8, k), 1.55, lerp(11.5, 10.2, k)); at = V3(15, 1.35, 7.4); fov = 40; }
      else if (mv === 'cockpitEmpty') { cam = V3(lerp(4.6, 3.6, k), 3.2, lerp(3.6, 2.4, k)); at = V3(1.6, 2.2, 0); fov = 36; }
      else /* takeoff */ { const ty = Math.max(0, f - 0.2) * 30; parked[2].position.set(lerp(0, 120, eio(f)), 1.25 + ty, 0); cam = V3(lerp(40, 70, k), 4, 46); at = parked[2].position.clone(); fov = 42; }
      shoot(AF.scene, people, cam, null, at, null, 0, { ...LKr, fov, warm: -0.01, aperture: mv === 'taylor' ? 0.00015 : 0 }); parked[2].position.set(0, 1.25, 0);
      blit(); O.shade(0.35, 300); if (ov && !x.noOv) ov(t, lt, d, k);
    } });
  }
  function radioRoom(mv, ov) {
    return (v, x = {}) => ({ note: `RADIO ROOM ${mv}`, draw(lt, d, t, blit) {
      const k = k01(lt, d); radioman.set({ mood: 'worried', armL: [100, -100], armR: [60, -40], look: [0, -0.1], blink: blink(t), talk: talk(t, (t % 4) < 2.2) }); radioman2.set({ mood: 'scared', armR: [110, -90], armL: [20, 10], holdR: P2.mic, v: 'm', blink: blink(t, 1), talk: talk(t + 1, (t % 4) >= 2.2) });
      const sd = v % 2 ? -1 : 1; const cam = mv === 'wide' ? V3(lerp(-1.6, 1.6, k) * sd, 1.9, lerp(1.2, 0.4, k)) : V3(lerp(2.6, 2.0, k) * sd, 1.6, lerp(-0.8, -1.4, k)); const at = mv === 'wide' ? V3(-0.3, 1.3, -4) : V3(sd > 0 ? 0.9 : -1.6, 1.4, -3.6);
      shoot(RM.scene, [radioman, radioman2], cam, null, at, null, 0, { ...LKr, fov: 44 }); blit(); O.shade(0.3, 260); if (ov && !x.noOv) ov(t, lt, d, k);
    } });
  }
  function board(mv, ov, o = {}) {
    return (v, x = {}) => ({ note: `BOARD ROOM ${mv}`, draw(lt, d, t, blit) {
      const k = k01(lt, d); offs.forEach((p, i) => p.set({ mood: o.mood || 'neutral', armL: [20, 10], armR: i === 1 && o.point ? [100, -40] : [20, 10], blink: blink(t, i), talk: i === 1 ? talk(t) : 0, holdR: i === 0 ? P2.clip : undefined, v: 'o' + i }));
      BR.screen.draw((g, W, H) => { g.fillStyle = '#F2EBDA'; g.fillRect(0, 0, W, H); g.fillStyle = '#1E3A6E'; g.fillRect(0, 0, W, H * 0.2); g.fillStyle = '#FFF'; g.font = `900 ${Math.round(H * 0.11)}px Inter`; g.textAlign = 'center'; g.fillText('BOARD OF INVESTIGATION', W / 2, H * 0.14);
        g.fillStyle = '#1A1A22'; g.font = `900 ${Math.round(H * 0.13)}px Inter`; g.fillText(o.screen || 'FLIGHT 19', W / 2, H * 0.5); g.fillStyle = 'rgba(60,50,40,0.35)'; for (let i = 0; i < 3; i++) g.fillRect(W * 0.15, H * (0.62 + i * 0.1), W * 0.7, H * 0.04); });
      const cam = mv === 'wide' ? V3(lerp(-2.4, 2.4, k), 2.4, lerp(1.4, 0.6, k)) : mv === 'screen' ? V3(lerp(0.6, 0, k), 2.15, lerp(-3.6, -4.6, k)) : V3(lerp(1.6, 0.9, k), 1.25, lerp(-1.4, -1.9, k));
      const at = mv === 'screen' ? V3(0, 2.1, -7.7) : mv === 'wide' ? V3(0, 1.3, -5.4) : V3(0, 1.05, -5.6);
      shoot(BR.scene, offs, cam, null, at, null, 0, { ...LKr, fov: 44 }); blit(); O.shade(0.3, 260); if (ov && !x.noOv) ov(t, lt, d, k);
    } });
  }
  function home(mv, ov, o = {}) {
    return (v, x = {}) => ({ note: `HOME ${mv}: mother`, draw(lt, d, t, blit) {
      const k = k01(lt, d); mom.set({ mood: o.mood || 'sad', armL: o.letter ? [110, -60] : [20, 10], armR: o.letter ? [110, -60] : [30, 10], holdR: o.letter ? P2.clip : undefined, v: o.letter ? 'l' : '', tears: o.tears ? 1 : 0, blink: blink(t), talk: o.talk ? talk(t) : 0, look: [0.2, 0] });
      const cam = mv === 'wide' ? V3(lerp(1.8, 0.6, k), 1.7, lerp(0.6, -0.2, k)) : V3(lerp(0.4, 0.1, k), 1.55, lerp(-1.2, -1.6, k)); const at = V3(-0.7, 1.35, -3.6);
      shoot(LR.scene, [mom], cam, null, at, null, 0, { ...LKr, fov: 42, warm: 0.04 }); blit(); O.shade(0.3, 260); if (ov && !x.noOv) ov(t, lt, d, k);
    } });
  }
  function seabed(mv, ov) {
    return (v, x = {}) => ({ note: `SEABED ${mv}: Avenger wrecks on the sand`, draw(lt, d, t, blit) {
      const k = k01(lt, d); SB.motes.position.y = Math.sin(t * 0.3) * 0.5; SB.motes.rotation.y = t * 0.02;
      const cam = mv === 'drone' ? V3(lerp(-50, -20, k), lerp(34, 14, k), lerp(52, 30, k)) : mv === 'close' ? V3(Math.sin(lerp(0.2, 1.1, k)) * 17, lerp(5.5, 3.4, k), Math.cos(lerp(0.2, 1.1, k)) * 17) : V3(Math.sin(lerp(-0.9, 0.9, k)) * 34, 9, Math.cos(lerp(-0.9, 0.9, k)) * 34 - 4); const at = mv === 'close' ? V3(0, 0.4, 0) : V3(0, 0, -4);
      SB.lamp.position.copy(cam); SB.lamp.target.position.copy(at); SB.lamp.intensity = 30;
      shoot(SB.scene, [], cam, null, at, null, 0, { ...LK, fov: 50, exposure: 1.25 }); blit(); O.tint(0.06, '#043040'); O.shade(0.35, 300); if (ov && !x.noOv) ov(t, lt, d, k);
    } });
  }
  function search(ov) { // day: ships and planes spread over the sea
    return (v, x = {}) => ({ note: 'SEARCH: drone over a bright sea, ships below, flying boat and bombers sweeping', draw(lt, d, t, blit) {
      const k = k01(lt, d), sd = v % 2 ? -1 : 1; const p = fpos(t); FD.grp.position.copy(p).add(V3(0, 10, 40)); bobPl(FD.pl, t); keyFollow(DAY, p);
      ships.forEach((s, i) => { s.visible = true; s.position.set(p.x - 60 + i * 50, 0.2, -60 + (i % 2) * 90); s.rotation.y = i * 0.6; }); searchBoat.visible = true; searchBoat.position.copy(p).add(V3(-40, -18, -60));
      const cam = p.clone().add(V3(lerp(-90, -50, k), lerp(110, 60, k), sd * lerp(140, 90, k))); DAY.update(t, { position: cam }); sync(DAY, cam);
      shoot(DAY.scene, [], cam, null, p.clone().add(V3(-20, -30, 0)), null, 0, { ...LK, fov: 52, exposure: 1.0 }); ships.forEach((s) => (s.visible = false)); searchBoat.visible = false;
      blit(); O.shade(0.35, 300); if (ov && !x.noOv) ov(t, lt, d, k);
    } });
  }
  function mapShot(opts, ov) { // 2D map with a slow push
    return (v, x = {}) => ({ note: 'MAP', draw(lt, d, t, blit) {
      const k = k01(lt, d); const o = typeof opts === 'function' ? opts(t, lt, d, k) : opts; const z = (o.zoom || 1) * lerp(1, 1.16, k);
      O.mapCard(1, { ...o, zoom: z, cx: (o.cx ?? -80.0) + lerp(-0.25, 0.25, k) * (v % 2 ? -1 : 1), cy: (o.cy ?? 27.2) + lerp(0.12, -0.12, k) }); O.vig(0.35); if (ov && !x.noOv) ov(t, lt, d, k);
    } });
  }

  // ── radar scope (USS Solomons) ──
  const radar = (t, lt, kOn, gone) => { const q = eob(clamp(kOn)); if (q <= 0) return; ctx.save(); ctx.translate(1380, 440); ctx.scale(q, q);
    ctx.fillStyle = '#04140A'; ctx.strokeStyle = '#2A3A2E'; ctx.lineWidth = 18; ctx.beginPath(); ctx.arc(0, 0, 300, 0, 7); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(80,255,140,0.25)'; ctx.lineWidth = 2; [100, 200, 280].forEach((r) => { ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke(); }); ctx.beginPath(); ctx.moveTo(-290, 0); ctx.lineTo(290, 0); ctx.moveTo(0, -290); ctx.lineTo(0, 290); ctx.stroke();
    const a = t * 2.2; if (ctx.createConicGradient) { const gr = ctx.createConicGradient(a - 0.8, 0, 0); gr.addColorStop(0, 'rgba(80,255,140,0)'); gr.addColorStop(0.12, 'rgba(80,255,140,0.35)'); gr.addColorStop(0.13, 'rgba(80,255,140,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, 280, 0, 7); ctx.fill(); }
    const bl = (x, y, on) => { if (on <= 0) return; ctx.fillStyle = `rgba(140,255,180,${on})`; ctx.beginPath(); ctx.arc(x, y, 9, 0, 7); ctx.fill(); ctx.strokeStyle = `rgba(140,255,180,${on * 0.5})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 18, 0, 7); ctx.stroke(); };
    bl(-90 + lt * 6, -120 + lt * 3, 1); bl(-60 + lt * 6, -70 + lt * 4, 1 - clamp(gone));
    if (gone > 0) { ctx.strokeStyle = `rgba(255,80,80,${clamp(gone)})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(-60 + lt * 6, -70 + lt * 4, 34, 0, 7); ctx.stroke(); }
    ctx.restore(); O.pill('USS SOLOMONS RADAR', kOn, 1380, 790, { size: 30 }); };
  const clockGone = (k) => { if (k <= 0) return; const q = eob(clamp(k)); ctx.save(); ctx.translate(1420, 430); ctx.scale(q, q); ctx.fillStyle = '#23262C'; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.roundRect(-260, -170, 520, 340, 30); ctx.fill(); ctx.stroke();
    [[-150, -40, 'ALT'], [0, -40, ''], [150, -40, 'SPD']].forEach(([x, y, l], i) => { ctx.fillStyle = i === 1 ? '#0E0F12' : '#E9DCC0'; ctx.beginPath(); ctx.arc(x, y, 62, 0, 7); ctx.fill(); ctx.strokeStyle = i === 1 ? '#E3262E' : INK; ctx.lineWidth = i === 1 ? 8 : 5; ctx.setLineDash(i === 1 ? [12, 10] : []); ctx.stroke(); ctx.setLineDash([]); if (l) { ctx.fillStyle = INK; ctx.font = '900 26px Inter'; ctx.textAlign = 'center'; ctx.fillText(l, x, y + 8); } });
    ctx.fillStyle = '#FFD43B'; ctx.font = '900 34px Inter'; ctx.textAlign = 'center'; ctx.fillText('CLOCK: MISSING', 0, 120); ctx.restore(); };
  const magArt = (w, h) => { ctx.fillStyle = '#0E2A44'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.strokeStyle = '#FFD43B'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-w * 0.3, h * 0.3); ctx.lineTo(w * 0.05, -h * 0.35); ctx.lineTo(w * 0.32, h * 0.25); ctx.closePath(); ctx.stroke(); ctx.fillStyle = 'rgba(255,212,59,0.2)'; ctx.fill(); ctx.fillStyle = '#FFFFFF'; ctx.font = '900 70px Inter'; ctx.textAlign = 'center'; ctx.fillText('?', 0, 30); };
  const filmArt = (w, h) => { ctx.fillStyle = '#05060C'; ctx.fillRect(-w / 2, -h / 2, w, h); for (let i = 0; i < 40; i++) { ctx.fillStyle = '#FFFFFF'; ctx.fillRect(rnd(i) * w - w / 2, rnd(i * 2) * h - h / 2, 3, 3); } const g = ctx.createRadialGradient(0, -h * 0.1, 10, 0, -h * 0.1, h * 0.5); g.addColorStop(0, 'rgba(255,250,220,0.95)'); g.addColorStop(1, 'rgba(255,250,220,0)'); ctx.fillStyle = g; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.fillStyle = '#3A2A1A'; ctx.fillRect(-w / 2, h * 0.3, w, h * 0.2); };
  const bookArt = (w, h) => { ctx.fillStyle = '#6A1E24'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.strokeStyle = '#E2B33C'; ctx.lineWidth = 6; ctx.strokeRect(-w / 2 + 20, -h / 2 + 20, w - 40, h - 40); ctx.fillStyle = '#E2B33C'; ctx.font = '900 44px Inter'; ctx.textAlign = 'center'; ctx.fillText('THE TRIANGLE', 0, 0); ctx.font = '700 26px Inter'; ctx.fillText('A BESTSELLER', 0, 44); };
  const triangle = (lt) => { const P = (lo, la) => [960 + (lo + 72) * 128 * 0.55, 520 - (la - 27.5) * 143 * 0.55]; const A = P(-80.2, 25.8), B = P(-64.8, 32.3), C = P(-66.1, 18.4); ctx.save(); ctx.strokeStyle = '#FF3B3B'; ctx.fillStyle = 'rgba(255,59,59,0.12)'; ctx.lineWidth = 8; ctx.globalAlpha = clamp((lt - 0.4) / 0.6); ctx.beginPath(); ctx.moveTo(...A); ctx.lineTo(...B); ctx.lineTo(...C); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); };

  // ── PLAN: line index → shot makers (a long line with one maker is split automatically with the next variant) ──
  const qc = (lines, who, opts = {}) => (t, lt, d) => O.quoteCard(lines, lt / 0.3, { who, reveal: clamp((lt - 0.15) / Math.max(0.8, d * 0.7)), ...opts });
  const PLAN = {
    0: [air('dusk', 'drone', (t, lt) => O.pill('5 NAVY BOMBERS', (lt - 0.3) / 0.3, 960, 150, { size: 46 }), { tight: 1 })],
    1: [air('storm', 'side', (t, lt, d) => O.stamp(['NEVER CAME BACK'], (lt - 1.0) / 0.25, { y: 300 }), { fadeOut: 1 })],
    2: [field('crane', (t, lt) => O.pill('FLORIDA · DEC. 5, 1945', (lt - 0.2) / 0.3, 960, 150, { size: 44 }))],
    3: [boatShot('storm', 'drone', (t, lt) => { O.pill('THE RESCUE PLANE', (lt - 0.2) / 0.3, 960, 150, { size: 44 }); O.stamp(['VANISHED TOO'], (lt - 1.8) / 0.25, { y: 330 }); })],
    4: [air('night', 'orbit', (t, lt) => { O.bigNum('27', (lt - 0.05) / 0.3, { x: 560, y: 360, label: 'MEN' }); O.bigNum('6', (lt - 0.9) / 0.3, { x: 1000, y: 360, label: 'AIRCRAFT' }); O.bigNum('1', (lt - 1.8) / 0.3, { x: 1400, y: 360, label: 'NIGHT', col: '#FF5A5A' }); })],
    5: [seabed('drift', (t, lt) => O.stamp(['NO CONFIRMED', 'WRECKAGE'], (lt - 1.2) / 0.25, { y: 320, size: 80 })), seabed('close')],
    6: [radioRoom('wide', (t, lt, d) => O.quoteCard(['"Both my compasses are out..."'], (lt - 0.6) / 0.3, { who: 'FLIGHT LEADER · ~3:45 PM', y: 300, w: 1100, reveal: clamp((lt - 0.8) / 1.6) }))],
    7: [air('storm', 'cockpit', (t, lt) => O.compass((lt - 0.1) / 0.3, t * 9 + Math.sin(t * 4) * 2, { x: 1500, y: 430, s: 0.7, broken: (lt - 1.2) / 0.3 }), { mic: 1, talk: 1 })],
    8: [air('storm', 'wing', (t, lt) => O.pill('THE STUDENTS COULD HEAR IT', (lt - 0.6) / 0.3, 960, 150, { size: 40 }))],
    9: [air('night', 'chase', (t, lt) => { O.vig(0.5); O.stamp(['WHAT REALLY', 'HAPPENED?'], (lt - 0.15) / 0.25, { y: 380, size: 110, col: '#FFFFFF', rot: -0.04 }); })],
    10: [mapShot({ zoom: 0.95, route: 1, fix: 1 }, (t, lt) => O.pill('THE NAVY RECORD', (lt - 0.3) / 0.3, 960, 120, { size: 40 }))],
    11: [air('dusk', 'flyby', (t, lt) => O.pill('STRANGER THAN THE LEGEND', (lt - 0.3) / 0.3, 960, 150, { size: 40 }))],
    12: [field('drone', (t, lt) => O.pill('NAS FORT LAUDERDALE', (lt - 0.6) / 0.3, 960, 150, { size: 44 }))],
    13: [field('crane', (t, lt) => O.pill('5 TBM AVENGERS', (lt - 0.6) / 0.3, 960, 150, { size: 44 })), field('drone', (t, lt) => O.pill('TORPEDO BOMBERS', (lt - 0.1) / 0.3, 960, 150, { size: 40 }))],
    14: [field('crane', (t, lt) => O.bigNum('5.5 HRS', (lt - 0.8) / 0.3, { x: 1300, y: 380, size: 170, label: 'OF FUEL' }))],
    15: [field('walk', (t, lt) => { O.people(clamp((lt - 0.1) / 1.2) * 14, 14, { x: 960, y: 200, red: 0, size: 0.8, cols: 14 }); O.pill('6 NAVY · 8 MARINES', (lt - 1.6) / 0.3, 960, 330, { size: 40 }); })],
    16: [field('walk', (t, lt) => O.pill('STUDENT PILOTS', (lt - 0.3) / 0.3, 960, 150, { size: 44 }))],
    17: [mapShot({ zoom: 1.2, cx: -79.6, cy: 26.3, route: 0 }, (t, lt) => O.docCard((lt - 0.2) / 0.35, { x: 1460, y: 470, w: 520, h: 600, head: 'U.S. NAVY', title: ['NAVIGATION', 'PROBLEM', 'NO. 1'], sub: 'TRAINING FLIGHT', rot: 0.04 }))],
    18: [mapShot((t, lt, d) => ({ zoom: 1.25, cx: -79.4, cy: 26.4, route: clamp(lt / d) * 0.25 }))],
    19: [mapShot((t, lt, d) => ({ zoom: 1.15, cx: -79.0, cy: 26.4, route: 0.25 + clamp(lt / d) * 0.75 }))],
    20: [mapShot({ zoom: 1.1, cx: -79.0, cy: 26.4, route: 1 }, (t, lt) => { O.bigNum('316 MI', (lt - 0.1) / 0.3, { x: 1460, y: 300, size: 150 }); O.bigNum('2 HR 40 MIN', (lt - 1.8) / 0.3, { x: 1460, y: 560, size: 100, col: '#FFD43B' }); })],
    21: [field('taylor', (t, lt) => O.lowerThird('LT. CHARLES C. TAYLOR', 'Flight leader (illustration)', (lt - 0.3) / 0.4))],
    22: [field('taylor', (t, lt) => { O.bigNum('28', (lt - 0.1) / 0.3, { x: 1450, y: 300, size: 150, label: 'YEARS OLD' }); O.bigNum('~2,500', (lt - 2.2) / 0.3, { x: 1450, y: 620, size: 120, label: 'HOURS FLOWN', col: '#FFD43B' }); }, { mood: 'smug' })],
    23: [field('taylor', (t, lt) => O.pill('HE ARRIVES LATE', (lt - 0.3) / 0.3, 960, 150, { size: 40 }), { duty: 1, mood: 'worried', talk: 1 })],
    24: [field('taylor', (t, lt) => O.stamp(['DENIED'], (lt - 0.2) / 0.2, { x: 1400, y: 360 }), { duty: 1, no: 1, mood: 'sad', dutyMood: 'angry' })],
    25: [field('cockpitEmpty', (t, lt) => clockGone((lt - 1.6) / 0.35)), field('crane', (t, lt) => O.pill('ALL 5 PLANES', (lt - 0.1) / 0.3, 960, 150, { size: 40 }))],
    26: [field('takeoff', (t, lt) => O.timeTag('2:10 PM', (lt - 0.2) / 0.3))],
    27: [air('day', 'drone', (t, lt) => O.stamp(['NEVER LANDED'], (lt - 0.6) / 0.25, { y: 330 }))],
    28: [air('day', 'chase', (t, lt) => O.pill('PRACTICE BOMBING ✓', (lt - 0.3) / 0.3, 960, 150, { size: 40 })), air('day', 'high')],
    29: [air('dusk', 'side', (t, lt) => O.timeTag('3:40 PM', (lt - 0.1) / 0.3)), air('dusk', 'chase', (t, lt) => O.lowerThird('LT. ROBERT F. COX', 'Senior flight instructor, airborne nearby', (lt - 0.2) / 0.4))],
    30: [air('dusk', 'wing', null, { mic: 1, talk: 1 })],
    31: [air('dusk', 'wing', qc(['"I don\'t know where we are.', 'We must have got lost', 'after that last turn."'], 'FLIGHT 19 · ~3:40 PM', { y: 330 }), { mic: 1, talk: 1 })],
    32: [air('dusk', 'wing', (t, lt) => O.pill('COX: WHO NEEDS HELP?', (lt - 0.2) / 0.3, 960, 150, { size: 40 }))],
    33: [air('dusk', 'cockpit', (t, lt, d) => O.compass((lt - 0.1) / 0.3, t * 12 + Math.sin(t * 5) * 3, { x: 1480, y: 420, s: 0.66, broken: (lt - 1.6) / 0.3 }), { mic: 1, talk: 1 }),
      air('dusk', 'cockpit', qc(['"Both my compasses are out,', 'and I am trying to find', 'Fort Lauderdale."'], 'LT. TAYLOR · ~3:45 PM', { y: 320 }), { mic: 1, talk: 1 })],
    34: [air('dusk', 'low', qc(['"I am over land, but it\'s broken.', 'I\'m sure I\'m in the Keys,', 'but I don\'t know how far down."'], 'LT. TAYLOR', { y: 320 }))],
    35: [mapShot({ zoom: 1.25, cx: -81.0, cy: 25.5, keysPin: 1 })],
    36: [mapShot((t, lt) => ({ zoom: 1.1, cx: -80.6, cy: 26.0, keysPin: 1, heads: [{ from: [-81.0, 25.0], to: [-80.6, 26.6], k: (lt - 1.2) / 1.2, label: 'HOME = NORTH', col: '#4FA8FF' }] }))],
    37: [mapShot((t, lt) => ({ zoom: 1.0, cx: -79.4, cy: 25.9, keysPin: 1, keysX: (lt - 0.5) / 0.3, realPin: (lt - 1.6) / 0.4 }))],
    38: [mapShot((t, lt) => ({ zoom: 0.9, cx: -78.4, cy: 26.9, realPin: 1, heads: [{ from: [-78.0, 26.6], to: [-77.6, 28.6], k: (lt - 0.4) / 1.0, col: '#FF5A5A' }, { from: [-78.0, 26.6], to: [-76.0, 26.7], k: (lt - 1.2) / 1.0, col: '#FF5A5A' }] }), (t, lt) => O.stamp(['OPEN ATLANTIC'], (lt - 3.0) / 0.25, { x: 1400, y: 300, size: 80 }))],
    39: [air('dusk', 'orbit', (t, lt) => O.pill('"SUN ON YOUR LEFT WING"', (lt - 0.3) / 0.3, 960, 150, { size: 40 }))],
    40: [air('dusk', 'low', (t, lt) => O.timeTag('4:00 PM', (lt - 0.1) / 0.3)), air('storm', 'side', (t, lt) => O.pill('WINDS 22 KNOTS · WHITECAPS', (lt - 0.1) / 0.3, 960, 150, { size: 38 }))],
    41: [air('storm', 'wing', (t, lt) => O.pill('NEXT: THE STUDENTS PLEAD', (lt - 1.2) / 0.3, 960, 150, { size: 38 }))],
    42: [radioRoom('wide', (t, lt) => O.pill('COAST RADIO STATIONS', (lt - 0.3) / 0.3, 960, 150, { size: 40 }))],
    43: [radioRoom('close', (t, lt) => O.pill('STANDARD ORDER: FLY WEST', (lt - 2.4) / 0.3, 960, 150, { size: 40 })), mapShot({ zoom: 0.95, cx: -79.3, cy: 26.6, heads: [{ from: [-78.0, 26.8], to: [-80.0, 26.8], k: 1, label: 'WEST = LAND', col: '#2FD36A' }] })],
    44: [radioRoom('wide', (t, lt) => O.pill('EMERGENCY FREQUENCY', (lt - 0.4) / 0.3, 960, 150, { size: 40 })), air('storm', 'cockpit', null, { mic: 1, talk: 1 })],
    45: [air('storm', 'cockpit', (t, lt) => O.stamp(['REFUSED'], (lt - 0.1) / 0.2, { x: 1400, y: 360 }))],
    46: [mapShot((t, lt, d) => ({ zoom: 0.95, cx: -78.4, cy: 27.4, path2: clamp(lt / d) }), (t, lt) => O.pill('NORTH-EAST, EAST, BACK AND FORTH', (lt - 0.6) / 0.3, 960, 120, { size: 36 }))],
    47: [air('storm', 'wing', null, { mic: 1, talk: 1 })],
    48: [air('storm', 'wing', qc(['"Dammit, if we could just fly west,', 'we would get home."'], 'A STUDENT PILOT · ~4:50 PM', { y: 320 }), { mic: 1, talk: 1 })],
    49: [air('storm', 'wing', (t, lt) => O.stamp(['"HEAD WEST, DAMMIT."'], (lt - 0.05) / 0.2, { y: 330, size: 80 }))],
    50: [mapShot({ zoom: 0.95, cx: -79.3, cy: 27.6, fix: 1, heads: [{ from: [-79.0, 29.0], to: [-80.9, 29.0], k: 1, label: 'WEST', col: '#2FD36A' }] }, (t, lt) => O.stamp(['THEY WERE RIGHT'], lt / 0.2, { x: 1400, y: 260, size: 70, col: '#1E8A4A' }))],
    51: [air('storm', 'chase', (t, lt) => O.timeTag('5:15 PM', (lt - 0.1) / 0.3)), air('storm', 'cockpit', qc(['"We will fly 270 degrees west', 'until landfall or', 'running out of gas."'], 'LT. TAYLOR · ~5:15 PM', { y: 320 }), { mic: 1, talk: 1 })],
    52: [air('night', 'drone', (t, lt) => O.timeTag('5:30 PM', (lt - 0.2) / 0.3, 'SUNSET'))],
    53: [radioRoom('wide', (t, lt) => O.timeTag('6:00 PM', (lt - 0.1) / 0.3)), mapShot((t, lt) => ({ zoom: 0.85, cx: -79.4, cy: 27.6, fix: (lt - 0.2) / 0.6 }))],
    54: [mapShot({ zoom: 0.9, cx: -79.2, cy: 27.8, fix: 1 }, (t, lt) => O.pill('ABOUT 29°N, 79°W', (lt - 0.3) / 0.3, 960, 120, { size: 38 }))],
    55: [radioRoom('close', (t, lt) => O.stamp(['NEVER SENT', 'TO THE FLIGHT'], (lt - 0.6) / 0.25, { y: 340, size: 76 }))],
    56: [air('night', 'orbit', (t, lt) => O.timeTag('6:04 PM', (lt - 0.1) / 0.3))],
    57: [air('night', 'cockpit', qc(['"We didn\'t fly far enough east...', 'we may as well just turn around', 'and fly east again."'], 'LT. TAYLOR · ~6:04 PM', { y: 320 }), { mic: 1, talk: 1 })],
    58: [air('dusk', 'flyby', (t, lt) => O.subscribe((lt - 1.6) / 1.0, { x: 1450, y: 180 })), air('dusk', 'high', (t, lt) => O.subscribe(2, { x: 1450, y: 180 }))],
    59: [air('night', 'side')],
    60: [air('night', 'chase')],
    61: [air('night', 'cockpit', (t, lt) => O.bigNum('4+ HRS', (lt - 0.1) / 0.3, { x: 1450, y: 330, size: 140, label: 'IN THE AIR' }))],
    62: [radioRoom('close')],
    63: [air('night', 'cockpit', qc(['"All planes close up tight...', 'we\'ll have to ditch', 'unless landfall..."'], 'LT. TAYLOR · ~6:20 PM', { y: 320, red: true }), { mic: 1, talk: 1 })],
    64: [air('night', 'orbit', qc(['"...when the first plane drops', 'below 10 gallons,', 'we all go down together."'], 'LT. TAYLOR', { y: 320, red: true }))],
    65: [air('night', 'wing')],
    66: [air('night', 'side', null, { off: 3 }), air('night', 'high')],
    67: [radioRoom('wide', (t, lt) => O.timeTag('7:04 PM', (lt - 0.2) / 0.3, 'LAST TRANSMISSION'))],
    68: [air('night', 'flyby', null, { fadeOut: 1 })],
    69: [air('night', 'low', (t, lt) => { O.timeTag('7:40 PM', (lt - 0.2) / 0.3, 'FUEL MATH'); O.pill('2:10 PM + 5.5 HRS OF FUEL', (lt - 1.6) / 0.3, 960, 150, { size: 36 }); })],
    70: [boatShot('night', 'side')],
    71: [boatShot('night', 'drone', (t, lt) => O.timeTag('7:27 PM', (lt - 0.2) / 0.3))],
    72: [mapShot({ zoom: 0.95, cx: -80.0, cy: 27.6, banana: 1, fix: 1 }), boatShot('night', 'side', (t, lt) => O.pill('PBM MARINER', (lt - 0.2) / 0.3, 960, 150, { size: 40 }))],
    73: [boatShot('night', 'drone', (t, lt) => { O.pill('TRAINING 49', (lt - 0.1) / 0.3, 960, 150, { size: 44 }); O.people(clamp((lt - 1.2) / 1.0) * 13, 13, { x: 960, y: 320, size: 0.8, cols: 13 }); })],
    74: [boatShot('night', 'side'), boatShot('night', 'drone')],
    75: [boatShot('night', 'side', (t, lt) => O.stamp(['"THE FLYING', 'GAS TANK"'], (lt - 1.8) / 0.25, { y: 330, size: 80, col: '#C2541A' }))],
    76: [boatShot('night', 'drone', (t, lt) => O.pill('FUEL FUMES IN THE HULL', (lt - 0.3) / 0.3, 960, 150, { size: 40 }))],
    77: [radioRoom('wide', (t, lt) => O.timeTag('7:30 PM', (lt - 0.2) / 0.3, 'TRAINING 49'))],
    78: [boatShot('night', 'side', null)],
    79: [boom((t, lt) => O.timeTag('7:50 PM', (lt - 0.2) / 0.3, 'SS GAINES MILLS')), seaFire('over', (t, lt) => O.pill('TANKER SS GAINES MILLS', (lt - 0.1) / 0.3, 960, 150, { size: 40 }))],
    80: [seaFire('low', (t, lt) => O.bigNum('100 FT', (lt - 0.1) / 0.3, { x: 1450, y: 320, size: 150, label: 'FLAMES' }))],
    81: [seaFire('over', (t, lt) => O.stamp(['NO SURVIVORS'], (lt - 2.6) / 0.25, { y: 330 }))],
    82: [radioRoom('wide', (t, lt) => radar(t, lt, (lt - 0.6) / 0.4, 0)), radioRoom('close', (t, lt) => radar(t, lt + 3, 1, 0))],
    83: [mapShot({ zoom: 0.95, cx: -79.8, cy: 27.8, banana: 1, gaines: 1, fix: 1 }, (t, lt) => radar(t, lt + 5, 1, (lt - 0.8) / 0.4))],
    84: [air('night', 'high', (t, lt) => { O.bigNum('6', (lt - 0.05) / 0.3, { x: 640, y: 380, label: 'AIRCRAFT' }); O.bigNum('27', (lt - 0.9) / 0.3, { x: 1280, y: 380, label: 'MEN', col: '#FF5A5A' }); }, { fadeOut: 1 })],
    85: [search((t, lt) => O.timeTag('DAWN', 0, 'DEC. 6, 1945'))],
    86: [search((t, lt) => { O.bigNum('300+', (lt - 0.1) / 0.3, { x: 640, y: 360, size: 160, label: 'SHIPS & PLANES' }); O.bigNum('300,000', (lt - 2.4) / 0.3, { x: 1300, y: 360, size: 140, label: 'SQ. MILES', col: '#FFD43B' }); })],
    87: [mapShot({ zoom: 0.8, cx: -79.5, cy: 27.4, fix: 1, gaines: 1 }, (t, lt) => O.pill('5 DAYS', (lt - 0.3) / 0.3, 960, 120, { size: 44 }))],
    88: [search((t, lt) => O.stamp(['FALSE REPORT'], (lt - 2.8) / 0.25, { y: 330 }))],
    89: [seabed('drift', (t, lt) => O.stamp(['NOTHING FOUND'], (lt - 0.4) / 0.25, { y: 330 })), air('storm', 'high', (t, lt) => O.people(27, 27, { x: 960, y: 260, size: 0.62, cols: 14, red: 27 }))],
    90: [board('wide', (t, lt) => O.pill('BOARD OF INVESTIGATION · DEC. 1945', (lt - 0.2) / 0.3, 960, 150, { size: 38 }))],
    91: [board('screen', null, { screen: 'FLIGHT 19' }), board('wide', null, { point: 1, mood: 'angry', screen: 'FINDINGS' })],
    92: [board('screen', null, { screen: 'LT. C. C. TAYLOR' })],
    93: [board('screen', qc(['"...so hopelessly confused as to', 'have suffered something akin', 'to mental aberration."'], 'NAVY FINDING', { y: 320, red: true }), { mood: 'angry', point: 1, screen: 'FINDINGS' })],
    94: [home('wide', (t, lt) => O.lowerThird('KATHERINE TAYLOR', 'His mother (illustration)', (lt - 0.3) / 0.4), { mood: 'sad' })],
    95: [home('close', (t, lt) => O.docCard((lt - 0.1) / 0.3, { x: 1450, y: 450, w: 460, h: 560, head: 'APPEAL', headBg: '#5A2A2A', title: ['NAVY FINDING', 'CHALLENGED'], rot: 0.05 }), { letter: 1, mood: 'angry' })],
    96: [home('close', qc(['"It just can\'t be possible that so many', 'could disappear without a trace."'], 'KATHERINE TAYLOR', { y: 300, note: 'AS QUOTED BY SMITHSONIAN' }), { mood: 'sad', tears: 1, talk: 1 })],
    97: [board('screen', (t, lt) => O.stamp(['CLEARED · 1947'], (lt - 1.2) / 0.25, { y: 330, col: '#1E8A4A' }), { screen: 'RECORD CORRECTED' })],
    98: [board('screen', (t, lt) => O.stamp(['CAUSES OR', 'REASONS UNKNOWN'], (lt - 2.2) / 0.25, { y: 330, size: 84 }), { screen: 'CAUSE OF LOSS' })],
    99: [air('night', 'drone', (t, lt) => O.pill('NEXT: THE LEGEND', (lt - 0.8) / 0.3, 960, 150, { size: 40 }))],
    100: [mapShot({ zoom: 0.55, cx: -72, cy: 27.5 }, (t, lt) => triangle(lt)),
      mapShot({ zoom: 0.55, cx: -72, cy: 27.5 }, (t, lt) => { triangle(9); O.docCard((lt - 0.1) / 0.35, { x: 1400, y: 470, w: 520, h: 700, head: 'MAGAZINE · 1964', headBg: '#8A2E2E', title: ['THE DEADLY', 'BERMUDA TRIANGLE'], sub: 'by Vincent Gaddis', art: magArt, rot: 0.04 }); })],
    101: [air('storm', 'orbit', (t, lt) => O.stamp(['"THE LOST PATROL"'], (lt - 2.2) / 0.25, { y: 330, size: 80 }))],
    102: [air('night', 'chase', (t, lt) => O.docCard((lt - 0.4) / 0.35, { x: 1400, y: 480, w: 460, h: 640, head: '1974', headBg: '#2A2A30', title: ['BESTSELLING', 'BOOK'], art: bookArt, rot: 0.05 }))],
    103: [radioRoom('close', qc(['"Don\'t come after me."'], 'LT. TAYLOR TO LT. COX', { y: 300, w: 1000 }))],
    104: [air('night', 'orbit', (t, lt) => O.quoteCard(['"Don\'t come after me...', ' they look like they are', ' from outer space."'], lt / 0.3, { who: 'THE BOOK\'S VERSION', y: 320, red: true, note: 'NOT IN THE RECORD', reveal: clamp((lt - 0.2) / 2.4) }))],
    105: [radioRoom('wide', (t, lt) => O.stamp(['NOT IN THE RECORD'], (lt - 0.2) / 0.25, { y: 330, size: 80 }))],
    106: [field('drone', (t, lt) => O.docCard((lt - 0.2) / 0.35, { x: 1380, y: 470, w: 500, h: 700, head: 'HOLLYWOOD · 1977', headBg: '#1A1A2A', bg: '#E8E4DA', title: ['SCI-FI MOVIE'], sub: 'FICTION', art: filmArt, rot: 0.03 }))],
    107: [field('walk', (t, lt) => { O.tint(0.25, '#1A1440'); O.pill('IN THE MOVIE ONLY (FICTION)', (lt - 0.3) / 0.3, 960, 150, { size: 38 }); })],
    108: [seabed('drone', (t, lt) => O.timeTag('1991', 0, 'OFF FORT LAUDERDALE'))],
    109: [seabed('drift', (t, lt) => O.pill('5 AVENGERS FOUND · OFF FORT LAUDERDALE', (lt - 0.4) / 0.3, 960, 150, { size: 38 })), seabed('close')],
    110: [seabed('close', (t, lt) => O.bigNum('5', lt / 0.3, { x: 1450, y: 360, size: 180, label: 'PLANES' }))],
    111: [seabed('close', (t, lt) => O.docCard((lt - 0.1) / 0.3, { x: 1430, y: 450, w: 480, h: 520, head: 'TAIL NUMBERS', title: ['FLIGHT 19?'], sub: 'checked against the wrecks', stampTxt: 'NO MATCH', stampK: (lt - 1.6) / 0.25, rot: 0.04 }))],
    112: [seabed('drift', (t, lt) => O.pill('OTHER LOST TRAINING PLANES', (lt - 2.4) / 0.3, 960, 150, { size: 38 }))],
    113: [air('night', 'drone', (t, lt) => { O.vig(0.5); O.stamp(['WHAT REALLY', 'HAPPENED?'], (lt - 0.1) / 0.25, { y: 380, size: 110, col: '#FFFFFF' }); })],
    114: [board('wide', (t, lt) => O.pill('NAVY HISTORY AND HERITAGE COMMAND', (lt - 0.6) / 0.3, 960, 150, { size: 36 }), { screen: 'THE EVIDENCE' })],
    115: [mapShot((t, lt) => ({ zoom: 1.0, cx: -79.4, cy: 25.9, keysPin: 1, keysX: (lt - 1.5) / 0.3, realPin: (lt - 2.4) / 0.4 }))],
    116: [mapShot((t, lt, d) => ({ zoom: 0.85, cx: -78.8, cy: 27.4, realPin: 1, path2: clamp(lt / d), fix: (lt - 2.2) / 0.5 }))],
    117: [air('storm', 'wing', (t, lt) => O.pill('FOLLOW THE LEADER', (lt - 1.6) / 0.3, 960, 150, { size: 40 }))],
    118: [air('night', 'chase'), air('night', 'low', (t, lt) => O.pill('MOST LIKELY: DITCHED TOGETHER', (lt - 0.6) / 0.3, 960, 150, { size: 38 }), { fadeOut: 1 })],
    119: [air('night', 'high'), seabed('drift')],
    120: [boom((t, lt) => O.pill('MOST LIKELY: FIRE IN THE AIR', (lt - 1.4) / 0.3, 960, 150, { size: 38 })), boatShot('night', 'side')],
    121: [air('day', 'side', (t, lt) => O.stamp(['NO TRIANGLE', 'NEEDED'], (lt - 0.2) / 0.2, { y: 330, size: 84 }))],
    122: [air('day', 'drone', (t, lt) => O.docCard((lt - 0.3) / 0.35, { x: 1420, y: 460, w: 520, h: 640, head: 'NOAA', headBg: '#1E5A8A', title: ['NO EVIDENCE', 'DISAPPEARANCES', 'HAPPEN MORE', 'OFTEN THERE'], sub: 'U.S. ocean agency', rot: 0.04 })), air('day', 'orbit')],
    123: [air('dusk', 'side')],
    124: [mapShot({ zoom: 0.95, cx: -79.4, cy: 27.6, fix: 1, heads: [{ from: [-79.0, 29.0], to: [-80.9, 29.0], k: 1, label: 'FLY WEST', col: '#2FD36A' }] }, (t, lt) => O.stamp(['FLY WEST'], (lt - 2.4) / 0.2, { x: 1400, y: 280, size: 90, col: '#1E8A4A' }))],
    125: [seabed('drift', (t, lt) => O.people(27, 27, { x: 960, y: 240, size: 0.62, cols: 14 }))],
    126: [air('dusk', 'drone', (t, lt) => O.timeTag('DEC. 5', (lt - 0.2) / 0.3, '81 YEARS'))],
    127: [air('dusk', 'flyby', (t, lt) => O.subscribe((lt - 0.3) / 1.0, { x: 1450, y: 180 })), air('dusk', 'high', (t, lt) => { O.subscribe(2, { x: 1450, y: 180 }); O.pill('SHOULD THEY KEEP LOOKING?', (lt - 0.3) / 0.3, 960, 330, { size: 38 }); })],
  };
  // extra SFX on the big moments: [line, seconds after line start, type, gain]
  const FX = [[0, 0, 'boom', 0.7], [1, 1.0, 'stamp', 0.6], [3, 1.8, 'boom', 0.6], [4, 0.05, 'slam', 0.6], [4, 0.9, 'slam', 0.6], [4, 1.8, 'slam', 0.7], [5, 1.2, 'stamp', 0.6], [7, 1.2, 'thud', 0.6], [9, 0.15, 'boom', 0.6],
    [14, 0.8, 'slam', 0.5], [15, 0.1, 'pop', 0.3], [15, 0.5, 'pop', 0.3], [15, 0.9, 'pop', 0.3], [20, 0.1, 'slam', 0.5], [20, 1.8, 'slam', 0.4], [22, 0.1, 'slam', 0.4], [24, 0.2, 'stamp', 0.6], [26, 0.2, 'chug', 0.5], [27, 0.6, 'stamp', 0.6],
    [29, 0.1, 'tock', 0.5], [31, 0.1, 'chirp', 0.3], [33, 0.1, 'alarm', 0.2], [33, 1.6, 'thud', 0.6], [35, 0.1, 'pop', 0.5], [37, 0.5, 'thud', 0.6], [37, 1.6, 'pop', 0.5], [38, 3.0, 'stamp', 0.6], [40, 0.1, 'tock', 0.4], [41, 0, 'riser', 0.5],
    [45, 0.1, 'stamp', 0.7], [48, 0.1, 'chirp', 0.3], [49, 0.05, 'stamp', 0.6], [50, 0, 'stamp', 0.6], [51, 0.1, 'tock', 0.4], [52, 0.2, 'tock', 0.4], [53, 0.2, 'chirp', 0.3], [55, 0.6, 'stamp', 0.6], [56, 0.1, 'tock', 0.4], [58, 1.2, 'ding', 0.4], [59, 0, 'riser', 0.6],
    [61, 0.1, 'slam', 0.5], [63, 0.1, 'chirp', 0.3], [65, 0, 'heartbeat', 0.5], [67, 0.2, 'tock', 0.5], [68, 0.1, 'boom', 0.4], [69, 0.2, 'tock', 0.4], [71, 0.2, 'tock', 0.4], [71, 0, 'riser', 0.5], [73, 1.2, 'pop', 0.3], [75, 1.8, 'stamp', 0.6], [77, 0.2, 'chirp', 0.3],
    [79, 0.8, 'boom', 0.9], [80, 0.1, 'slam', 0.5], [81, 2.6, 'stamp', 0.6], [83, 0.8, 'thud', 0.5], [84, 0.05, 'slam', 0.6], [84, 0.9, 'slam', 0.6], [86, 0.1, 'slam', 0.5], [86, 2.4, 'slam', 0.5], [88, 2.8, 'stamp', 0.6], [89, 0.4, 'stamp', 0.6],
    [93, 0.1, 'thud', 0.4], [97, 1.2, 'stamp', 0.6], [98, 2.2, 'stamp', 0.7], [99, 0, 'riser', 0.6], [100, 0.4, 'whoosh', 0.5], [101, 2.2, 'stamp', 0.6], [104, 0.2, 'sparkle', 0.4], [105, 0.2, 'stamp', 0.6], [108, 0, 'bubbles', 0.4], [110, 0, 'slam', 0.5], [111, 1.6, 'stamp', 0.7],
    [113, 0.1, 'boom', 0.6], [115, 1.5, 'thud', 0.5], [115, 2.4, 'pop', 0.5], [120, 0.8, 'boom', 0.7], [121, 0.2, 'stamp', 0.6], [124, 2.4, 'stamp', 0.6], [127, 0.8, 'ding', 0.4]];
  // build shots from the plan
  const nL = T.lines.length; let variant = 0;
  for (let i = 0; i < nL; i++) {
    const st = i === 0 ? 0 : L(i) - 0.06, en = i < nL - 1 ? L(i + 1) - 0.06 : T.dur, dur = en - st;
    let makers = PLAN[i] || [air('storm', 'orbit')];
    const auto = makers.length === 1 && dur > 4.4; if (auto) makers = [makers[0], makers[0]];
    const n = makers.length;
    makers.forEach((m, j) => { const at = st + dur * j / n; const shot = m(variant++, { noOv: auto && j > 0 }); S.push({ id: `L${i}${n > 1 ? 'abc'[j] : ''}`, at, note: shot.note, draw: shot.draw });
      cue(at, j === 0 && i % 3 === 0 ? 'whoosh' : 'slide', { gain: 0.3, dur: 0.5 }); });
  }
  FX.forEach(([i, dt, type, gain]) => cue(L(i) + dt, type, { gain }));
  return { shots: S, cues: CUES };
}
