// IT CHASED THEIR CAR AT 100 MPH (PART 2) — the Silver Bridge collapse, Point Pleasant WV, Dec 15, 1967 (46 dead).
// The Mothman link is told as what people SAID; the cause (a 0.1-in crack in one eyebar link) as fact. Tall Tale 3D,
// dusk-orange river grade, blue-black flashback, respectful: no victims shown, memorial candles for the 46.
import * as THREE from 'three';
import { ctx, clamp, lerp, eo, eio, eob, rnd } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { Toon, INK } from './core/toon.js';
import { V3, talk, blink, hook, ribbon, pill, stamp, calCard, flash, tint, speedLines, stars, mark, makeShoot, P2 } from './jh.js';
import { redCircle, redArrow, bigNum, followBtn, zoomBlur, haze, topShade, smear } from './f19.js';
import { nightRoad, newspaper, eyesECU } from './mm.js';
import { silverBridge, stopwatch, eyebarMacro, magnifier, flashback, checklist, candles, TZ, DECK, cableY } from './p2.js';

const LKb = { bloom: 0.12, bloomThreshold: 1.08, aperture: 0, maxblur: 0.003, warm: 0.04, sat: 1.12, vignette: 0.3, exposure: 1.05 };
const LKn = { bloom: 0.12, bloomThreshold: 1.08, aperture: 0.00008, maxblur: 0.003, warm: -0.02, sat: 1.1, vignette: 0.34, exposure: 1.15 };
const GL = () => document.getElementById('gl');
const LOOK = {
  a: { body: '#3C6FB6', pattern: 'check', patCol: '#2A4E86', hat: 'cap', hatCol: '#8A2E2E', neck: 'scarf', neckCol: '#C8283A' },
  b: { body: '#E58A9A', pattern: 'plain', hat: 'bun', hatCol: '#6A4A2A', neck: 'scarf', neckCol: '#2E8A4A' },
  c: { body: '#7A6A5A', pattern: 'stripes', patCol: '#5A4A3A', hat: 'beanie', hatCol: '#2E8A4A', neck: 'none' },
  insp: { body: '#F28A2E', pattern: 'vest', patCol: '#F2C230', hat: 'cap', hatCol: '#F2C230', neck: 'collar', neckCol: '#FFFFFF', extra: ['glasses'] },
};
const mk = (k, o) => new Toon({ ...LOOK[k], extra: [...(LOOK[k].extra || [])] }, o);
const FLASHLIGHT = (g, x, y) => { g.save(); g.translate(x, y - 20); g.rotate(-0.9); g.strokeStyle = INK; g.lineWidth = 6; g.fillStyle = '#2A2E36'; g.beginPath(); g.roundRect(-14, -70, 28, 90, 6); g.fill(); g.stroke(); g.fillStyle = '#FFF2B0'; g.beginPath(); g.ellipse(0, -74, 18, 8, 0, 0, 7); g.fill(); g.stroke();
  g.globalCompositeOperation = 'lighter'; const gr = g.createLinearGradient(0, -80, 0, -300); gr.addColorStop(0, 'rgba(255,240,180,0.55)'); gr.addColorStop(1, 'rgba(255,240,180,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(-16, -80); g.lineTo(-70, -300); g.lineTo(70, -300); g.lineTo(16, -80); g.fill(); g.restore(); };

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const W = (w, l) => Wd(w, l);
  const { shoot, cam: CAMR } = makeShoot(E);
  const scr = (v) => { const p = v.clone().project(CAMR); return [(p.x + 1) / 2 * 1080, (1 - p.y) / 2 * 1920]; };
  const shake = (t, t0, a = 0.06) => { const k = t - t0; if (k < 0 || k > 0.4) return V3(0, 0, 0); const f = (1 - k / 0.4) * a; return V3(Math.sin(k * 90) * f, Math.cos(k * 70) * f, 0); };

  const BR = silverBridge(E), bs = BR.scene;
  const locals = [mk('a'), mk('b'), mk('c')], insp = mk('insp');
  [...locals, insp].forEach((p) => { bs.add(p.group); p.tint('#F4E6EE'); p.group.visible = false; });
  const shootB = (ppl, from, at, look, roll = 0) => { BR.sky.position.copy(from); BR.sun.aim(at.x, Math.min(at.y, 20), at.z); shoot(bs, [...ppl, BR.perch], from, null, at, null, 0, look, look.focus, roll); };
  const only = (...keep) => [...locals, insp].forEach((p) => (p.group.visible = keep.includes(p)));
  const R = nightRoad(E), rs = R.scene, car = R.car, cr = R.cr, riders = R.riders;
  const shootR = (ppl, from, at, look, roll = 0) => { R.sky.follow({ position: from }); R.key.aim(at.x, at.z); shoot(rs, [...ppl, ...riders], from, null, at, null, 0, look, undefined, roll); };
  const ride = (t) => riders.forEach((r, i) => r.set({ mood: 'shock', legs: 'sit', armL: [120 + Math.sin(t * 20 + i) * 15, -60], armR: [120 + Math.cos(t * 20 + i) * 15, -60], sweat: 1, blink: 0, bob: Math.sin(t * 30 + i) * 4 }));
  const COVER = { from: V3(-44, 9, 58), at: V3(0, 11, 92) };

  // ═══ SHOTS ═══
  // 0 · COVER: the silver bridge breaking at dusk, deck pieces and cars dropping toward the river; THEN IT FELL
  add({ id: 'B00', at: 0, note: 'COVER: dusk, low over the Ohio River: the silver eyebar bridge is mid-collapse by the tower, deck sections tilting with rush-hour cars and presents sliding toward the water; red circle on the break; text THEN / IT FELL', draw(lt, d, t, blit) {
    const k = eio(clamp(lt / d)); BR.update(t); BR.collapse(0.3 + lt * 0.07); only();
    shootB([], V3(lerp(-44, -41, k), lerp(9, 9.6, k), lerp(58, 61, k)).add(shake(t, 0, 0.25)), COVER.at, { ...LKb, fov: 50, exposure: 1.12 }, -0.04);
    blit(); topShade(0.6); const [bx, by] = scr(BR.pieces[6].g.position.clone().add(V3(0, 1, 0))); redCircle(bx, by, 210, 170, 1);
    hook(['THEN', 'IT FELL'], 1, { y: 270, size: 175, hiLine: 1, hi: '#FF4A3A' });
  } });
  cue(0, 'boom', { gain: 0.9 }); cue(0.05, 'thud', { gain: 0.6 }); cue(0.4, 'slide', { dur: 0.8, gain: 0.5 });

  // 1 · "full of Christmas shoppers" on the deck at rush hour: bumper-to-bumper headlights, presents on roofs
  { const st = W('full', 0) - 0.3;
    add({ id: 'B01', at: st, note: 'deck level dolly between two lanes of bumper-to-bumper 1960s cars with wrapped presents on their roofs, red bows on the lamp posts, the silver tower ahead at dusk; pill DEC 15 · 5 PM', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); BR.update(t); BR.collapse(0); only();
      shootB([], V3(lerp(0.3, -0.3, k), DECK + 2.3, lerp(30, 44, k)), V3(lerp(-1.5, 0.5, k), DECK + 5.5, 112), { ...LKb, fov: 50 }, Math.sin(lt * 1.5) * 0.03);
      blit(); smear(GL(), (1 - clamp(lt / 0.2)) * 0.8, 1); topShade(0.5); pill('DEC 15, 1967 · 5 PM', (lt - 0.1) / 0.25, 330, 'rgba(31,28,51,0.92)', 62);
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(st + 0.1, 'pop', { gain: 0.4 }); cue(st + 0.2, 'chirp', { dur: 1.0, gain: 0.2 }); }
  // 2 · DRONE "fell into the Ohio River" wide fly-by: the whole span drops, splashes
  { const st = W('fell', 0) - 0.1;
    add({ id: 'B02', at: st, note: 'DRONE: fast high fly-by along the river as the whole bridge drops section by section into the water; towers topple; white splashes; motion blur; ribbon OHIO RIVER', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); BR.update(t); BR.collapse(0.02 + eo(clamp(lt / d)) * 1.05); only();
      shootB([], V3(lerp(-170, -110, k), lerp(46, 28, k), lerp(-150, -10, k)), V3(0, lerp(14, 8, k), lerp(0, 70, k)), { ...LKb, fov: 52, exposure: 1.3 }, lerp(0.12, 0.02, k));
      blit(); zoomBlur(GL(), (1 - k) * 0.5, { cy: 900 }); haze(0.1, '255,190,160'); topShade(0.5); ribbon('OHIO RIVER', (lt - 0.15) / 0.3, 330, 84);
    } });
    cue(st, 'whoosh', { dur: 1.4, gain: 0.9 }); cue(st + 0.35, 'boom', { gain: 0.8 }); cue(st + 0.9, 'bubbles', { dur: 0.8, gain: 0.5 }); }
  // 3 · "in under a minute." top-down over the wreck in the water; stopwatch sweeps but stops before 60
  { const st = W('under', 0) - 0.3;
    add({ id: 'B03', at: st, note: 'high top-down slow rotate over the broken piers and wreckage in the darkening river; a stopwatch sweeps and stops before one minute', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); BR.update(t); BR.collapse(1.2); only();
      const a = lerp(0.3, 0.7, k); shootB([], V3(Math.sin(a) * 20, lerp(80, 66, k), 60 + Math.cos(a) * 20), V3(0, 0, 60), { ...LKb, fov: 52, exposure: 1.2 }, a);
      blit(); topShade(0.5); stopwatch(lt / 0.25, lerp(0, 52, eo(clamp(lt / (d * 0.8)))), { y: 470, s: 0.9 });
    } });
    cue(st, 'slam', { gain: 0.5 }); for (let i = 0; i < 5; i++) cue(st + 0.15 + i * 0.2, 'tock', { gain: 0.35 }); }

  // 4 · "Yesterday: two couples said a" FLASHBACK: the sedan racing, the winged thing above it
  { const st = cut(1);
    add({ id: 'B04', at: st, note: 'FLASHBACK (sepia + film frame): low angle in front of the 60s sedan racing down a moonlit forest road, the two couples screaming, a winged silhouette with red eyes right behind it; stamp YESTERDAY', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const z = -150 - lt * 9; car.visible = true; car.position.set(1.8, 0, z); car.rotation.y = Math.PI; car.lights(1, 0.2); ride(t);
      cr.group.visible = true; cr.at(1.2, 2.2 + Math.sin(t * 9) * 0.12, z + 4.5); cr.set({ wing: 1, flap: t * 14, flapA: 0.45, lit: 0.7 }); cr.eyes(1); cr.group.scale.setScalar(1.05); cr.mesh.rotation.x = 0;
      shootR([cr], V3(lerp(-0.8, 0.2, k), 2.1, z - lerp(11, 9.6, k)), V3(1.3, 2.8, z + 3), { ...LKn, fov: 54 });
      blit(); speedLines(0.3, 3); flashback(1, t); topShade(0.5); stamp(['YESTERDAY'], (lt - 0.05) / 0.2, { y: 340, size: 96, col: '#C8283A' });
    } });
    cue(st, 'zip', { gain: 0.5 }); cue(st + 0.05, 'stamp', { gain: 0.6 }); }
  // 5 · "red-eyed thing chased them here." drone over the chase, red circle on the eyes; whip at the end
  { const st = W('red-eyed', 1) - 0.12, wh = W('here', 1);
    add({ id: 'B05', at: st, note: 'FLASHBACK DRONE: fast aerial chase behind the speeding car; the winged thing swoops over it, red eyes circled; whip-pan out at "here"', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const z = -190 - lt * 18; car.visible = true; car.position.set(1.8, 0, z); car.rotation.y = Math.PI; car.lights(1, 1); ride(t);
      cr.group.visible = true; cr.at(1.6, lerp(4.5, 3.6, k) + Math.sin(t * 9) * 0.2, z + lerp(8, 4.5, k)); cr.set({ wing: 1, flap: t * 13, flapA: 0.7, lit: 0.5 }); cr.eyes(1); cr.group.scale.setScalar(0.8); cr.mesh.rotation.x = -0.45;
      shootR([cr], V3(lerp(7, 3.5, k), lerp(11, 8, k), z + lerp(24, 17, k)), V3(1.8, 2.0, z - 4), { ...LKn, fov: 54 }, lerp(-0.12, 0.04, k));
      blit(); zoomBlur(GL(), 0.4, { cy: 900 }); flashback(1, t); topShade(0.45);
      const [ex, ey] = scr(cr.group.position.clone().add(V3(0, 2.6, 0))); redCircle(ex, ey, 150, 95, clamp((lt - 0.1) / 0.25));
      smear(GL(), clamp((t - wh - 0.05) / 0.25) * 0.9, 1);
    } });
    cue(st, 'whoosh', { dur: 1.0, gain: 0.8 }); cue(st + 0.1, 'heartbeat', { gain: 0.5 }); cue(W('here', 1), 'whoosh', { gain: 0.7 }); }

  // 6 · "Forty-six people died." still river at nightfall, broken piers; 46 candles light one by one
  { const st = cut(2);
    add({ id: 'B06', at: st, note: 'respectful: slow push low over the still dark river toward the bare piers where the bridge stood; a row of 46 memorial candles lights up one by one; no victims shown', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); BR.update(t); BR.collapse(1.2); only();
      shootB([], V3(lerp(-46, -30, k), lerp(3.5, 9, k), lerp(-26, 6, k)), V3(0, lerp(5, 8, k), 90), { ...LKb, fov: 50, exposure: 0.85, warm: 0.0, sat: 0.9 });
      blit(); topShade(0.55); candles(clamp(lt / (d * 0.75)) * 46, 46, t, { y: 360 });
    } });
    cue(st, 'chirp', { dur: 1.2, gain: 0.15 }); }

  // 7 · "For a year, people had reported that creature." flashback to the year before: the thing perched on the tower; newspaper + months
  { const st = cut(3), wr = W('reported', 3);
    add({ id: 'B07', at: st, note: 'the intact bridge at night-blue dusk, slow orbit up the Ohio-side tower to the winged silhouette perched on top with glowing red eyes; month cards flip NOV 1966 → DEC 1967; newspaper WINGED, RED-EYED THING slams in', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); BR.update(t); BR.collapse(0); only(); BR.perch.eyes(0.8 + 0.2 * Math.sin(t * 5));
      const a = lerp(-1.25, -0.95, k); shootB([], V3(Math.sin(a) * 30, lerp(38, 45, k), TZ + Math.cos(a) * 30), V3(0, lerp(44, 50, k), TZ), { ...LKb, fov: 50, exposure: 0.8, warm: -0.04 });
      blit(); tint(0.4, '#2A3A8A'); topShade(0.5);
      const m = Math.min(13, Math.floor(clamp(lt / (wr - st)) * 13)); const MON = ['NOV', 'DEC', 'JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
      if (t < wr) calCard(MON[m], m < 2 ? '1966' : '1967', 270, 400, eob(clamp(lt / 0.2)) * 0.85, -0.05, '#C8283A');
      newspaper((t - wr + 0.05) / 0.3, { x: 560, y: 560, rot: -0.06 });
    } });
    cue(st, 'whoosh', { gain: 0.5 }); for (let i = 0; i < 8; i++) cue(st + 0.1 + i * 0.15, 'slide', { dur: 0.15, gain: 0.25 }); cue(W('reported', 3), 'slam', { gain: 0.7 }); }
  // 8 · "Locals asked: was it a warning?" townsfolk on the riverbank look up at the tower; ? marks
  { const st = W('was', 3) - 0.1, ww = W('warning', 3);
    add({ id: 'B08', at: st, note: 'low angle behind three bundled-up townsfolk on the riverbank, looking up at the silver tower where two red eyes glow; worried, pointing; ? marks; Dutch tilt', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); BR.update(t); BR.collapse(0); only(...locals); BR.perch.eyes(1);
      locals[0].at(-26, 1.5, 300); locals[1].at(-24.4, 1.5, 300.6); locals[2].at(-22.8, 1.5, 300.1);
      locals[0].set({ mood: 'worried', armR: [150, -10], armL: [20, 10], blink: blink(t), look: [0.3, -0.8], talk: talk(t) });
      locals[1].set({ mood: 'shock', armL: [70, -110], armR: [70, -110], blink: blink(t, 1), look: [0, -0.9], sweat: 1 });
      locals[2].set({ mood: 'worried', armL: [165, -120], armR: [165, -120], blink: blink(t, 2), look: [-0.3, -0.8] });
      shootB(locals, V3(lerp(-23.8, -24.6, k), lerp(2.3, 2.1, k), lerp(305.6, 304.8, k)), V3(lerp(-19, -17, k), lerp(11, 15, k), 260), { ...LKb, fov: 56, exposure: 0.9 }, lerp(0.1, 0.06, k));
      blit(); tint(0.35, '#2A3A8A'); topShade(0.45);
      [[230, 520], [520, 430], [820, 560]].forEach(([x, y], i) => mark('?', x, y, (lt - 0.15 - i * 0.25) / 0.25, i === 1 ? '#FF4A3A' : '#FFD43B'));
    } });
    cue(st, 'heartbeat', { gain: 0.6 }); [0.15, 0.4, 0.65].forEach((o) => cue(st + o, 'pop', { gain: 0.4 })); cue(W('warning', 3), 'riser', { dur: 0.6, gain: 0.5 }); }

  // 9 · "Many say the sightings stopped after the collapse." night over the bare piers: two red eyes in the sky fade out for good
  { const st = cut(4), wsg = W('stopped', 4);
    add({ id: 'B09', at: st, note: 'night: slow orbit around the empty pier where the tower stood, river glinting; two faint red eyes hang in the dark sky above it and fade out for good at "stopped"', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); BR.update(t); BR.collapse(1.2); only();
      const a = lerp(-0.5, -0.1, k); shootB([], V3(Math.sin(a) * 50, lerp(10, 16, k), TZ + Math.cos(a) * 50), V3(0, 26, TZ), { ...LKb, fov: 50, exposure: 0.75, warm: -0.05 });
      blit(); tint(0.5, '#1A2460'); topShade(0.5); eyesECU(clamp(1 - (t - wsg) / 0.6) * (0.6 + 0.1 * Math.sin(t * 6)), t, { y: 560 });
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(W('stopped', 4), 'heartbeat', { gain: 0.4 }); }

  // 10 · Follow: a local on the riverbank points at the viewer
  { const st = cut(5);
    add({ id: 'B10', at: st, note: 'riverbank at dusk: the townsman in the red cap turns and points at the viewer, the bridge behind him; FOLLOW FOR MORE pressed', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); BR.update(t); BR.collapse(0); only(locals[0]); BR.perch.eyes(0);
      locals[0].at(-26, 1.5, 300); locals[0].set({ mood: 'happy', armR: [95, 0], armL: [20, 10], talk: talk(t), blink: blink(t), bob: Math.sin(t * 2.2) * 3 });
      shootB([locals[0]], V3(lerp(-27.6, -27.0, k), 3.1, lerp(304.0, 303.4, k)), V3(-26, 2.9, 300), { ...LKb, fov: 48, aperture: 0.00012, focus: 3.8 });
      blit(); topShade(0.4); followBtn(lt / 0.35 + (lt > 0.8 ? (lt - 0.8) * 1.4 : 0), t, 360);
    } });
    cue(st, 'pop', { gain: 0.6 }); cue(st + 1.15, 'ding', { gain: 0.6 }); }

  // 11 · "The real cause?" whip-zoom up the intact chain to one eyebar link by the tower
  { const st = cut(6);
    add({ id: 'B11', at: st, note: 'fast push-in from the deck up the silver eyebar chain to one link and its pin just inside the Ohio-side tower; zoom blur', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); BR.update(t); BR.collapse(0); only(); BR.perch.eyes(0); const Lk = BR.crackLink(); const p = Lk.g.position;
      shootB([], V3(lerp(-14, -8.6, k), lerp(DECK + 4, p.y + 0.6, k), lerp(p.z - 24, p.z - 3.5, k)), V3(p.x, p.y, p.z + 1), { ...LKb, fov: 46 });
      blit(); zoomBlur(GL(), (1 - k) * 0.9, { cy: 960 }); topShade(0.45);
    } });
    cue(st, 'zip', { gain: 0.6 }); cue(st + 0.05, 'riser', { dur: 0.8, gain: 0.5 }); }
  // 12 · "A crack one-tenth of an inch deep, in one steel link." 2D macro of the eyebar, crack draws, magnifier, 0.1 IN
  { const st = W('a', 6) - 0.1, wc = W('crack', 6), wi = W('inch', 6), wl = W('link', 6);
    add({ id: 'B12', at: st, note: 'over a soft-focus close-up of the chain: a big drawn eyebar link slams in, a hair-thin crack draws itself at the edge of its eye and glows red, a magnifier swings over it, 0.1 IN slams in; red circle', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); BR.update(t); BR.collapse(0); only(); const Lk = BR.crackLink(); const p = Lk.g.position;
      shootB([], V3(lerp(-10, -7.4, k), p.y + lerp(0.2, 1.6, k), lerp(p.z - 4.5, p.z - 1.5, k)), V3(p.x, p.y, p.z + 1), { ...LKb, fov: 46, aperture: 0.0008, maxblur: 0.008, focus: 0.5 });
      blit(); ctx.save(); ctx.fillStyle = 'rgba(10,12,30,0.45)'; ctx.fillRect(0, 0, 1080, 1920); ctx.restore(); topShade(0.45);
      ctx.save(); ctx.translate(540, 700); ctx.scale(1 + 0.12 * k, 1 + 0.12 * k); ctx.rotate(Math.sin(t * 1.6) * 0.04); ctx.translate(-540, -700);
      eyebarMacro(lt / 0.25, clamp((t - wc) / 0.5), t, { y: 600 });
      magnifier(clamp((t - wc - 0.1) / 0.3), lerp(560, 840, eo(clamp((t - wc) / 0.8))) + Math.sin(t * 3) * 10, 690 + Math.cos(t * 2.5) * 10, 120);
      redCircle(805, 690, 150, 150, clamp((t - wl + 0.1) / 0.25)); ctx.restore();
      bigNum('0.1 IN', (t - wi) / 0.3, { y: 300, size: 190, col: '#FF4A3A' });
    } });
    cue(st, 'slam', { gain: 0.6 }); cue(W('crack', 6), 'zip', { dur: 0.5, gain: 0.5 }); cue(W('inch', 6), 'stamp', { gain: 0.6 }); cue(W('link', 6), 'thud', { gain: 0.5 }); }

  // 13 · "That tiny crack is why America started" an inspector in a hard hat checks the chain with a flashlight; checklist
  { const st = cut(7), wa = W('america', 7);
    add({ id: 'B13', at: st, note: 'on the deck by the chain at dusk: a bridge inspector in an orange vest and yellow hard hat shines a flashlight up at the eyebar links and ticks a checklist; slow arc', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); BR.update(t); BR.collapse(0); only(insp); BR.perch.eyes(0);
      insp.at(-3.6, DECK + 0.6, 196); insp.set({ mood: t > wa ? 'proud' : 'neutral', armR: [150, -10], holdR: FLASHLIGHT, armL: [80, -60], holdL: P2.clip, blink: blink(t), look: [0.3, -0.7], bob: Math.sin(t * 2.2) * 3 });
      const a = lerp(-0.6, -0.15, k); shootB([insp], V3(-3.6 + Math.sin(a) * 3.8, DECK + lerp(2.0, 2.3, k), 196 - Math.cos(a) * 3.8), V3(-3.7, DECK + lerp(1.4, 1.7, k), 196), { ...LKb, fov: 52, aperture: 0.00012, focus: 4.6 });
      blit(); topShade(0.45); checklist(clamp((lt - 0.2) / (d * 0.8)), ['CHAINS', 'PINS', 'DECK'], { y: 220 });
    } });
    cue(st, 'whoosh', { gain: 0.5 }); [0.5, 0.85, 1.2].forEach((o) => cue(st + o, 'ding', { gain: 0.35 })); }
  // 14 · "inspecting its bridges." DRONE pull-back over the intact bridge, ending on the cover framing (loop)
  { const st = W('but', 7) - 0.12, wm = W('mothman', 7);
    add({ id: 'B14', at: st, note: 'DRONE: fast rising pull-back from the inspector over the whole intact silver bridge at dusk, sweeping down to the exact cover framing; at "Mothman" two red eyes glow on the tower top and in the sky (the replay continues into the collapse)', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); BR.update(t); BR.collapse(0); only(insp); BR.perch.eyes(clamp((t - wm + 0.35) / 0.5));
      insp.set({ mood: 'proud', armR: [150, -10], holdR: FLASHLIGHT, armL: [80, -60], holdL: P2.clip, blink: blink(t) });
      const from = V3(lerp(-18, COVER.from.x, k), lerp(30, COVER.from.y, k) + Math.sin(k * Math.PI) * 30, lerp(170, COVER.from.z, k)), at = V3(lerp(-3.8, COVER.at.x, k), lerp(18, COVER.at.y, k), lerp(196, COVER.at.z, k));
      shootB([insp], from, at, { ...LKb, fov: 52 }, lerp(0.1, -0.03, k));
      blit(); zoomBlur(GL(), Math.sin(k * Math.PI) * 0.5, { cy: 900 }); topShade(0.5 + k * 0.1); eyesECU(clamp((t - wm + 0.2) / 0.4) * 0.55, t, { y: 560 });
    } });
    cue(wm - 0.2, 'heartbeat', { gain: 0.6 }); cue(st + 0.1, 'whoosh', { dur: 1.4, gain: 0.8 }); cue(T.dur - 0.9, 'riser', { dur: 0.9, gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
