// IT CHASED THEIR CAR AT 100 MPH (PART 1) — Mothman sightings, Point Pleasant, West Virginia, Nov 1966. Told as what
// the witnesses REPORTED. Tall Tale 3D, moonlit blue-black grade with warm headlights; dusk on the river for the
// cliffhanger. Generic toons and an original winged silhouette; nothing happens to the bridge in Part 1.
import * as THREE from 'three';
import { ctx, clamp, lerp, eo, eio, eob, rnd } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { V3, talk, blink, hook, ribbon, pill, stamp, calCard, flash, tint, speedLines, stars, mark, makeShoot } from './jh.js';
import { redCircle, redArrow, bigNum, followBtn, zoomBlur, haze, topShade, smear, people } from './f19.js';
import { nightRoad, bridgeScene, speedo, newspaper, eyesECU } from './mm.js';

const LKn = { bloom: 0.12, bloomThreshold: 1.08, aperture: 0.00008, maxblur: 0.003, warm: -0.02, sat: 1.1, vignette: 0.34, exposure: 1.15 };
const LKb = { bloom: 0.12, bloomThreshold: 1.08, aperture: 0, maxblur: 0.003, warm: 0.04, sat: 1.12, vignette: 0.3 };
const GL = () => document.getElementById('gl');

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const W = (w, l) => Wd(w, l);
  const { shoot, cam: CAMR } = makeShoot(E);
  const scr = (v) => { const p = v.clone().project(CAMR); return [(p.x + 1) / 2 * 1080, (1 - p.y) / 2 * 1920]; };
  const shake = (t, t0, a = 0.06) => { const k = t - t0; if (k < 0 || k > 0.4) return V3(0, 0, 0); const f = (1 - k / 0.4) * a; return V3(Math.sin(k * 90) * f, Math.cos(k * 70) * f, 0); };

  const R = nightRoad(E), rs = R.scene, car = R.car, cr = R.cr, riders = R.riders;
  const BR = bridgeScene(E), bs = BR.scene;
  const shootR = (ppl, from, at, look, roll = 0, focus) => { R.sky.follow({ position: from }); R.key.aim(at.x, at.z); shoot(rs, [...ppl, ...riders], from, null, at, null, 0, look, focus, roll); };
  const shootB = (from, at, look, roll = 0) => { BR.sky.follow({ position: from }); shoot(bs, [BR.perch], from, null, at, null, 0, look, undefined, roll); };
  const carAt = (z, x = 1.8, glare = 1) => { car.visible = true; car.position.set(x, 0, z); car.rotation.y = Math.PI; car.lights(1, glare); cr.group.scale.setScalar(0.55); cr.mesh.rotation.x = 0; };
  const ride = (mood, t, o = {}) => riders.forEach((r, i) => r.set({ mood, legs: 'sit', armL: o.arms ? [120 + Math.sin(t * 20 + i) * 15, -60] : [30, -40], armR: o.arms ? [120 + Math.cos(t * 20 + i) * 15, -60] : (i === 0 ? [80, -60] : [30, -40]), sweat: o.sweat ? 1 : 0, blink: o.blink ?? blink(t, i), bob: Math.sin(t * 30 + i) * (o.shake || 0), talk: o.talk ? talk(t + i) : 0 }));
  const crAt = (x, y, z, st) => { cr.group.visible = true; cr.at(x, y, z); cr.set(st); cr.eyes(st.eyes ?? 1); };
  const noCr = () => (cr.group.visible = false);
  const eyeW = (k = 1) => cr.group.position.clone().add(V3(0, 3.5 * 0.55 * cr.group.scale.y / 0.55 * k, 0));

  // ═══ SHOTS ═══
  // 0 · COVER: the car races at us down a black forest road; the winged thing with red eyes right behind it
  { const st = 0;
    add({ id: 'M00', at: st, note: 'COVER: low angle in front of a 60s sedan racing at camera down a moonlit forest road, headlights flaring; right behind and above it a tall winged silhouette with glowing red eyes keeps pace; red circle on the eyes; text IT KEPT UP', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const z = -150 - lt * 9; carAt(z, 1.8, 0.2); cr.eyeScale = 0.9; ride('shock', t, { arms: 1, sweat: 1, shake: 4, blink: 0 });
      crAt(1.2, 2.2 + Math.sin(t * 9) * 0.12, z + 4.5, { wing: 1, flap: t * 14, flapA: 0.45, lit: 0.7 }); cr.group.scale.setScalar(1.05);
      shootR([cr], V3(lerp(-0.4, -0.2, k), 2.1, z - lerp(10.5, 9.8, k)), V3(1.3, 3.0, z + 3), { ...LKn, fov: 54 });
      blit(); speedLines(0.35, 3); topShade(0.65);
      const [ex, ey] = scr(cr.group.position.clone().add(V3(0, 3.5 * 1.05, 0))); redCircle(ex, ey, 130, 85, 1); cr.eyeScale = 1;
      hook(['IT KEPT', 'UP'], 1, { y: 260, size: 170, hiLine: 1, hi: '#FF4A3A' });
    } });
    cue(0, 'boom', { gain: 0.8 }); cue(0.05, 'whoosh', { dur: 1.2, gain: 0.6 }); }
  // 1 · "to a hundred miles an hour," windshield view: the couples scream; speedometer needle swings to 100
  { const st = W('to', 0) - 0.1, wh = W('hundred', 0);
    add({ id: 'M01', at: st, note: 'tracking in front of the windshield: the two couples scream, hands up; a 1960s speedometer needle swings to 100 MPH; shake', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const z = -170 - lt * 9; carAt(z, 1.8, 0.2); noCr(); ride('shock', t, { arms: 1, sweat: 1, shake: 5, blink: 0 });
      shootR([], V3(lerp(1.5, 1.7, k), 1.7, z - 3.3).add(shake(t, wh, 0.03)), V3(1.8, 1.25, z), { ...LKn, fov: 42, exposure: 1.25 });
      blit(); topShade(0.5); speedo(clamp(lt / 0.2), lerp(45, 100, eo(clamp((t - wh + 0.1) / 0.45))) + Math.sin(t * 40) * 1.5, { x: 540, y: 470, s: 0.72 });
    } });
    cue(st, 'zip', { gain: 0.4 }); cue(W('hundred', 0), 'riser', { dur: 0.8, gain: 0.5 }); }
  // 2 · DRONE chase: "and the thing with red eyes kept up."
  { const st = W('and', 0) - 0.06, wk = W('kept', 0);
    add({ id: 'M02', at: st, note: 'DRONE: fast aerial chase behind and above the speeding car on the dark forest road; the winged silhouette flies right over it, red eyes; motion blur, fog', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const z = -190 - lt * 18; carAt(z); ride('shock', t, { arms: 1 });
      crAt(1.6, lerp(4.5, 3.6, k) + Math.sin(t * 9) * 0.2, z + lerp(8, 4.5, k), { wing: 1, flap: t * 13, flapA: 0.7, lit: 0.5 }); cr.group.scale.setScalar(0.8); cr.mesh.rotation.x = -0.45;
      shootR([cr], V3(lerp(7, 3.5, k), lerp(11, 8, k), z + lerp(24, 17, k)), V3(1.8, 2.0, z - 4), { ...LKn, fov: 54, aperture: 0 }, lerp(-0.12, 0.04, k));
      blit(); zoomBlur(GL(), 0.45 * (1 - k * 0.5), { cy: 900 }); haze(0.12, '40,60,110'); topShade(0.45);
      const [ex, ey] = scr(cr.group.position.clone().add(V3(0, 2.6, 0))); redArrow(ex + 150, ey - 150, Math.PI * 0.75, (t - wk) / 0.25, 170);
    } });
    cue(st, 'whoosh', { dur: 1.0, gain: 0.9 }); cue(st + 0.6, 'riser', { dur: 1.2, gain: 0.5 }); }

  // 3 · DRONE: "West Virginia," high fly-over of black forested hills under the moon
  { const st = cut(1);
    add({ id: 'M03', at: st, note: 'DRONE: high moonlit fly-over descending over endless dark pine forest; one road with a tiny pair of headlights; fog layers; ribbon WEST VIRGINIA', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); carAt(-60 + lt * 0); car.position.z = 10 - lt * 8; noCr(); ride('neutral', t);
      shootR([], V3(lerp(-30, -10, k), lerp(60, 26, k), lerp(110, 50, k)), V3(lerp(0, 2, k), 0, lerp(-60, -40, k)), { ...LKn, fov: 52, aperture: 0, exposure: 1.3 }, lerp(0.1, 0, k));
      blit(); haze(0.25 * (1 - k), '60,80,130'); topShade(0.45); ribbon('WEST VIRGINIA', (lt - 0.1) / 0.3, 330, 80);
    } });
    cue(st, 'whoosh', { dur: 1.4, gain: 0.8 }); }
  // 4 · "November 1966." road level at the TNT area gate, KEEP OUT sign; headlights grow behind
  { const st = W('november', 1) - 0.12;
    add({ id: 'M04', at: st, note: 'slow push at road level toward a KEEP OUT / TNT AREA sign and a chain-link fence in the moonlight; headlights grow from behind; calendar NOVEMBER 1966', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); carAt(lerp(-2, -10, k)); noCr(); ride('neutral', t);
      shootR([], V3(lerp(3.2, 3.8, k), 1.4, lerp(-12, -15.5, k)), V3(6.6, 1.6, -22), { ...LKn, fov: 50 });
      blit(); topShade(0.5); calCard('NOVEMBER', '1966', 540, 420, eob(clamp(lt / 0.22)) * 0.9, -0.05, '#C8283A');
    } });
    cue(st, 'slam', { gain: 0.6 }); }

  // 5 · "They were passing an old" the car passes the fence, camera whips with it
  { const st = cut(2), en = W('world', 2) - 0.1;
    add({ id: 'M05', at: st, note: 'roadside, whip-pan: the sedan roars past the camera along the TNT-area fence, beams sweeping the chain-link; the couples chatting, not scared yet', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const z = lerp(-14, -32, clamp(lt / d)); carAt(z, 1.8, 0.5); noCr(); ride('happy', t, { talk: 1 });
      shootR([], V3(lerp(7.4, 7.0, k), 1.6, -42), V3(1.8, 1.1, z - 2), { ...LKn, fov: 50 });
      blit(); smear(GL(), clamp(1 - Math.abs(lt / d - 0.5) * 3) * 0.6, -1); topShade(0.45);
    } });
    cue(st + 0.2, 'whoosh', { dur: 0.8, gain: 0.7 }); }
  // 6 · "World War Two TNT plant," crane over the grassy concrete igloos
  { const st = W('world', 2) - 0.1, wt = W('tnt', 2);
    add({ id: 'M06', at: st, note: 'crane up over rows of grass-covered concrete TNT igloos with steel doors in the moonlight, the car tail lights pass behind; ribbon WWII, pill TNT AREA', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); carAt(lerp(-46, -58, clamp(lt / d))); noCr(); ride('happy', t);
      shootR([], V3(lerp(12, 9, k), lerp(2.5, 9, k), lerp(-26, -30, k)), V3(24, lerp(2.5, 0.5, k), -58), { ...LKn, fov: 54 });
      blit(); topShade(0.5); ribbon('WWII', (lt - 0.05) / 0.25, 330, 90); pill('TNT AREA', (t - wt) / 0.25, 480, 'rgba(31,28,51,0.92)', 66);
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(W('tnt', 2), 'stamp', { gain: 0.5 }); }

  // 7 · "when their headlights hit something." windshield: faces go from chatting to shock
  { const st = cut(3), ws = W('something', 3);
    add({ id: 'M07', at: st, note: 'front of the windshield: the couples laughing, then at "something" all four freeze in shock; the camera snaps closer; flash', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const z = -48 - lt * 3; carAt(z, 1.8, 0.2); noCr(); const on = t > ws; ride(on ? 'shock' : 'laugh', t, { sweat: on, blink: on ? 0 : undefined, talk: !on });
      const pk = eo(clamp((t - ws) / 0.15)); shootR([], V3(lerp(2.4, 2.1, k), 1.65, z - 3.6 + pk * 0.5).add(shake(t, ws, 0.03)), V3(1.8, 1.25, z), { ...LKn, fov: 42, exposure: 1.25 });
      blit(); topShade(0.45); if (on) { flash((1 - (t - ws) / 0.12) * 0.4); mark('!', 540, 520, (t - ws) / 0.2, '#FF4A3A'); }
    } });
    cue(st, 'tock', { gain: 0.3 }); cue(W('something', 3), 'boom', { gain: 0.9 }); }

  // 8 · "Six or seven feet tall," low tilt up the figure standing by the road in the headlights
  { const st = cut(4), en = W('wings', 4) - 0.1;
    add({ id: 'M08', at: st, note: 'low angle tilt up from its feet: a tall dark figure stands by the roadside in the glare of the headlights near the old power plant; wings folded; height bar 6-7 FT', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); carAt(-50); ride('shock', t); crAt(-3.4, 0, -62, { wing: 0, flap: 0, flapA: 0, lit: 1, eyes: 0.35 });
      shootR([cr], V3(-1.6, 0.35, lerp(-57.0, -57.8, k)), V3(-3.4, lerp(0.6, 1.8, k), -62), { ...LKn, fov: 50, exposure: 1.2 });
      blit(); topShade(0.4);
      const a = eob(clamp(lt / 0.3)); if (a > 0) { ctx.save(); ctx.translate(900, 760); ctx.scale(a, a); ctx.strokeStyle = '#FFD43B'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, -330); ctx.lineTo(0, 330); ctx.moveTo(-40, -330); ctx.lineTo(40, -330); ctx.moveTo(-40, 330); ctx.lineTo(40, 330); ctx.stroke();
        ctx.font = '900 72px Inter'; ctx.textAlign = 'center'; ctx.lineWidth = 16; ctx.strokeStyle = '#1F1C33'; ctx.strokeText('6-7 FT', -10, -380); ctx.fillStyle = '#FFD43B'; ctx.fillText('6-7 FT', -10, -380); ctx.restore(); }
    } });
    cue(st, 'heartbeat', { gain: 0.7 }); cue(st + 0.15, 'slide', { dur: 0.5, gain: 0.4 }); }
  // 9 · "wings," the wings unfurl, camera pulls back
  { const st = W('wings', 4) - 0.1, en = W('glowing', 4) - 0.08;
    add({ id: 'M09', at: st, note: 'the wings snap open wide, the camera jerks back; dust swirls in the headlight beams', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); carAt(-50); ride('shock', t); const w = eob(clamp(lt / 0.35)); crAt(-3.4, 0, -62, { wing: w, flap: t * 3, flapA: 0.15, lit: 1, eyes: 0.5 });
      shootR([cr], V3(lerp(-2.2, -1.2, k), 1.0, lerp(-58.4, -55.6, k)), V3(-3.4, 1.5, -62), { ...LKn, fov: 52, exposure: 1.2 });
      blit(); topShade(0.4); zoomBlur(GL(), clamp(1 - lt / 0.3) * 0.6, { cy: 800 });
    } });
    cue(st, 'whoosh', { gain: 0.9 }); cue(st + 0.05, 'thud', { gain: 0.5 }); }
  // 10 · "and glowing red eyes." extreme close-up: the eyes ignite
  { const st = W('glowing', 4) - 0.08, wr = W('red', 4);
    add({ id: 'M10', at: st, note: 'slow push into the dark head: two eyes ignite bright red, glow bleeds; red circle', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); carAt(-50); const e = clamp((t - wr + 0.25) / 0.3); cr.eyeScale = 0.4; crAt(-3.4, 0, -62, { wing: 1, flap: t * 3, flapA: 0.1, lit: 0.7, eyes: e }); cr.eyeScale = 1;
      shootR([cr], V3(-3.1, lerp(1.85, 1.95, k), lerp(-59.6, -60.1, k)), V3(-3.4, 1.9, -62), { ...LKn, fov: 46, exposure: 1.1 });
      blit(); tint(e * 0.6, '#5A0A0A'); topShade(0.4); { const [qx, qy] = scr(V3(-3.4, 3.45 * 0.55, -62)); redCircle(qx, qy, 260, 150, clamp((t - wr - 0.1) / 0.25)); }
    } });
    cue(W('red', 4) - 0.2, 'heartbeat', { gain: 0.9 }); cue(W('red', 4), 'boom', { gain: 0.7 }); }

  // 11 · "They said it rose up like a helicopter," straight up, wings beating
  { const st = cut(5), wr = W('rose', 5);
    add({ id: 'M11', at: st, note: 'low angle: wings beating hard, the figure lifts straight up off the road like a helicopter, dust blasting outward in the headlights; camera tilts up after it', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); carAt(-50); ride('shock', t, { arms: 1 }); const up = eo(clamp((t - wr) / (d - (wr - st)))) * 7;
      crAt(-3.4, up, -62, { wing: 1, flap: t * 22, flapA: 0.9, lit: clamp(1 - up / 6), eyes: 1 });
      shootR([cr], V3(-1.4, 0.5, lerp(-55.2, -55.8, k)), V3(-3.4, 1.6 + up * 0.9, -62), { ...LKn, fov: 54, exposure: 1.2 });
      blit(); topShade(0.4); speedLines(clamp((t - wr) / 0.3) * 0.4, 7);
    } });
    cue(st, 'whoosh', { gain: 0.6 }); for (let i = 0; i < 6; i++) cue(W('rose', 5) + i * 0.22, 'thud', { gain: 0.35 }); }
  // 12 · "and chased them." car flees toward camera, the thing swooping behind
  { const st = W('chased', 5) - 0.12;
    add({ id: 'M12', at: st, note: 'whip-pan: the sedan fishtails and speeds at the camera, the winged figure swoops down right behind it, eyes blazing; speed lines', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const z = -80 - lt * 14; carAt(z, lerp(0.8, 1.8, k), 0.35); car.rotation.y = Math.PI + Math.sin(lt * 6) * 0.06 * (1 - k); cr.group.scale.setScalar(0.75); ride('shock', t, { arms: 1, sweat: 1, shake: 5 });
      crAt(1.4, lerp(5, 2.6, k) + Math.sin(t * 10) * 0.2, z + lerp(10, 5.5, k), { wing: 1, flap: t * 14, flapA: 0.7, lit: 0.4, eyes: 1 });
      shootR([cr], V3(lerp(-2.5, 0.0, k), 1.8, z - 12), V3(1.4, 2.6, z + 3), { ...LKn, fov: 54 }, lerp(-0.1, 0, k));
      blit(); smear(GL(), clamp(1 - lt / 0.25) * 0.8, 1); speedLines(0.4, 11); topShade(0.45);
    } });
    cue(st, 'whoosh', { gain: 0.9 }); cue(st + 0.1, 'alarm', { dur: 0.7, gain: 0.25 }); }

  // 13 · "And they weren't the only ones." drone over the little town, windows light up one by one
  { const st = cut(6);
    add({ id: 'M13', at: st, note: 'DRONE: slow fly-down over the little town at night, porch lamps glowing; one by one, every window lights up; riser', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); car.visible = false; noCr(); R.lightTown(clamp(lt / (d * 0.9)));
      shootR([], V3(lerp(-18, -8, k), lerp(34, 16, k), lerp(110, 120, k)), V3(0, 2, 180), { ...LKn, fov: 54, aperture: 0 });
      blit(); topShade(0.45);
    } });
    cue(st, 'riser', { dur: 1.3, gain: 0.7 }); }
  // 14 · "About a hundred people reported it." icons fill up to 100
  { const st = cut(7), en = W('papers', 7) - 0.12;
    add({ id: 'M14', at: st, note: 'street level in the lit-up town, slow push; a grid of 100 little people icons fills in fast over it; counter ~100 REPORTS', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); car.visible = false; noCr(); R.lightTown(1);
      shootR([], V3(lerp(1, 0, k), 1.8, lerp(128, 134, k)), V3(0, 3, 200), { ...LKn, fov: 52 });
      blit(); topShade(0.4); ctx.fillStyle = 'rgba(8,10,24,0.45)'; ctx.fillRect(0, 0, 1080, 1920);
      people(clamp(lt / (d * 0.8)) * 100, 100, { y: 500, cols: 10, size: 0.52, lit: 0 });
      bigNum('~100', clamp((lt - d * 0.55) / 0.2), { y: 1040, size: 170, col: '#FFD43B', label: 'REPORTS', lcol: '#FFFFFF' });
    } });
    for (let i = 0; i < 8; i++) cue(st + i * 0.13, 'pop', { gain: 0.25 }); cue(st + (en - st) * 0.55, 'slam', { gain: 0.6 }); }
  // 15 · "The papers called it Mothman." newspaper spins in, stamp MOTHMAN
  { const st = W('papers', 7) - 0.12, wm = W('mothman', 7);
    add({ id: 'M15', at: st, note: 'a 1966 newspaper spins in over the town: WINGED, RED-EYED "THING"; at "Mothman" a red stamp MOTHMAN slams across it', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); car.visible = false; noCr(); R.lightTown(1);
      shootR([], V3(lerp(-3, -2, k), 2.4, lerp(140, 146, k)), V3(2, 3, 190), { ...LKn, fov: 52 });
      blit(); ctx.fillStyle = 'rgba(8,10,24,0.4)'; ctx.fillRect(0, 0, 1080, 1920); newspaper(lt / 0.35, { y: 640 }); stamp(['MOTHMAN'], (t - wm) / 0.2, { y: 600, size: 118, rot: -0.12, col: '#C8283A' });
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(W('mothman', 7), 'stamp', { gain: 0.9 }); }

  // 16 · "Then, on December fifteenth, 1967," dusk drone over the river toward a silver suspension bridge
  { const st = cut(8), wd = W('december', 8), wy = W('1967', 8), en = W('rush', 8) - 0.3;
    add({ id: 'M16', at: st, note: 'DRONE: dusk, gliding low over a wide river toward a long silver eyebar suspension bridge packed with rush-hour headlights; calendar DEC 15 + 1967', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); BR.update(t); BR.perch.eyes(0);
      shootB(V3(lerp(-190, -70, k), lerp(46, 26, k), lerp(-150, -60, k)), V3(0, 24, lerp(20, 60, k)), { ...LKb, fov: 50 }, lerp(0.08, 0, k));
      blit(); haze(0.12, '255,170,130'); topShade(0.45); calCard('DEC', '15', 540, 420, eob(clamp((t - wd + 0.1) / 0.22)) * 0.9, -0.05, '#C8283A'); pill('1967', (t - wy) / 0.25, 650, 'rgba(31,28,51,0.92)', 70);
    } });
    cue(st, 'whoosh', { dur: 1.5, gain: 0.7 }); cue(W('december', 8), 'slam', { gain: 0.6 }); cue(W('1967', 8), 'pop', { gain: 0.5 }); }
  // 17 · "at rush hour..." low angle up the tower over the traffic; red eyes open on top
  { const st = W('rush', 8) - 0.3;
    add({ id: 'M17', at: st, note: 'low angle from beside the traffic on the bridge looking up the silver tower; the cables creak; at the very top two red eyes open; slow push; red circle', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); BR.update(t); const e = clamp((lt - 0.4) / 0.4); BR.perch.eyes(e);
      shootB(V3(lerp(-34, -30, k), lerp(22, 26, k), lerp(64, 72, k)).add(shake(t, st + 0.4, 0.04)), V3(0, lerp(40, 49, k), 110), { ...LKb, fov: 44 });
      blit(); topShade(0.4); const [px, py] = scr(V3(0, 47.45 + 3.5 * 1.3, 110)); redCircle(px, py, 120, 80, clamp((lt - 0.6) / 0.3));
    } });
    cue(st, 'riser', { dur: 1.2, gain: 0.8 }); cue(st + 0.45, 'heartbeat', { gain: 0.8 }); }
  // 18 · "Part 2 tomorrow. Follow so you don't miss it." wide on the bridge going dark; PART 2 TOMORROW + follow
  { const st = cut(9);
    add({ id: 'M18', at: st, note: 'CLIFFHANGER: slow pull-back wide on the bridge and its traffic as the dusk goes dark, red eyes still on the tower; PART 2 / TOMORROW + FOLLOW button; nothing resolved', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); BR.update(t); BR.perch.eyes(0.75 + 0.25 * Math.sin(t * 5));
      shootB(V3(lerp(-55, -120, k), lerp(24, 40, k), lerp(20, -45, k)), V3(0, lerp(32, 26, k), lerp(95, 60, k)), { ...LKb, fov: 50, exposure: lerp(1, 0.7, k) }, lerp(0, -0.06, k));
      blit(); topShade(0.6); hook(['PART 2', 'TOMORROW'], clamp(lt / 0.25), { y: 300, size: 150 * (1 + 0.025 * Math.sin(t * 7)), hiLine: 0, hi: '#FF4A3A' }); followBtn((lt - 0.8) / 0.35 + (lt > 1.6 ? (lt - 1.6) * 1.4 : 0), t, 640);
    } });
    cue(st, 'slam', { gain: 0.7 }); cue(st + 1.9, 'ding', { gain: 0.6 }); cue(st + 0.2, 'heartbeat', { gain: 0.6 }); }

  return { shots: S, cues: CUES };
}
