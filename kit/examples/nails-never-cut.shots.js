// WHAT HAPPENS IF YOU NEVER CUT YOUR NAILS (Lee Redmond, Salt Lake City, Utah: nails uncut 1979-2009, ~28 ft in 2008,
// broken in a Feb 2009 car crash). Tall Tale 3D series look: cool night den, warm-dusk winter city. Generic toons only.
import * as THREE from 'three';
import { ctx, clamp, lerp, eo, eio, eob, rnd } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { Toon, PROPS, INK } from './core/toon.js';
import { V3, talk, blink, hook, ribbon, pill, stamp, calCard, flash, tint, speedLines, stars, mark, makeShoot, P2, confetti } from './jh.js';
import { redCircle, redArrow, bigNum, followBtn, zoomBlur, haze, topShade, smear } from './f19.js';
import { den, wobble, zzz } from './rg.js';
import { gesture } from './core/town.js';
import { slcCity, nailsHold, shirtHold, tape, certificate, yearBox, shards, swirl, weightArrows } from './nails.js';

const LOOKS = {
  lee: { body: '#2F8F9A', pattern: 'plain', hat: 'bun', hatCol: '#4A2E26', neck: 'collar', neckCol: '#FFFFFF', extra: ['blush'] },
  f2: { body: '#F2C230', pattern: 'vest', patCol: '#C89A20', hat: 'hair', hatCol: '#7A4A2A', neck: 'none', extra: ['glasses'] },
  ph: { body: '#4FB3A9', pattern: 'plain', hat: 'cap', hatCol: '#2A2630', neck: 'collar', neckCol: '#FFFFFF' },
};
const mk = (k, o) => new Toon({ ...LOOKS[k], extra: [...(LOOKS[k].extra || [])] }, o);
const LKn = { bloom: 0.12, bloomThreshold: 1.08, aperture: 0.00016, maxblur: 0.003, warm: 0.0, sat: 1.1, vignette: 0.3, exposure: 1.08 };
const LKc = { bloom: 0.12, bloomThreshold: 1.08, aperture: 0.00006, maxblur: 0.003, warm: 0.05, sat: 1.12, vignette: 0.28, exposure: 1.05 };
const GL = () => document.getElementById('gl');
const CAMH = { phone: (g, x, y) => { g.save(); g.translate(x, y - 40); g.strokeStyle = INK; g.lineWidth = 6; g.fillStyle = '#2A2E36'; g.beginPath(); g.roundRect(-46, -34, 92, 64, 8); g.fill(); g.stroke(); g.fillStyle = '#9CC7E4'; g.beginPath(); g.arc(0, -2, 18, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#E8E8EE'; g.fillRect(18, -44, 22, 12); g.restore(); } };

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const W = (w, l) => Wd(w, l);
  const { shoot, cam: CAMR } = makeShoot(E);
  const scr = (v) => { const p = v.clone().project(CAMR); return [(p.x + 1) / 2 * 1080, (1 - p.y) / 2 * 1920]; };
  const shake = (t, t0, a = 0.06) => { const k = t - t0; if (k < 0 || k > 0.4) return V3(0, 0, 0); const f = (1 - k / 0.4) * a; return V3(Math.sin(k * 90) * f, Math.cos(k * 70) * f, 0); };
  const breathe = (t, o = 0) => Math.sin(t * 2.2 + o) * 3;
  const nails = (t, len = 1, curl = 1, o) => nailsHold(len, curl, t, o);

  // ── sets ──
  const D = den(E); const ds = D.scene; D.pin.visible = false; D.fair.visible = false; D.cal.visible = false;
  const lee = mk('lee'), f2 = mk('f2'), ph = mk('ph'), sleeper = mk('lee'); sleeper.group.rotation.x = -Math.PI / 2;
  [lee, f2, ph, sleeper].forEach((p) => { ds.add(p.group); p.tint('#F7F3FB'); });
  const quiltM = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.1, 1.2), new THREE.MeshStandardMaterial({ color: '#3C6FB6', roughness: 0.9 })); quiltM.position.set(-2.7, 0.74, -4.2); quiltM.castShadow = true; ds.add(quiltM);
  const denOnly = (...keep) => { [lee, f2, ph, sleeper].forEach((p) => (p.group.visible = keep.includes(p))); quiltM.visible = keep.includes(sleeper); };
  const C = slcCity(E), cs = C.scene, car = C.car;
  const driver = mk('lee', { height: 1.5 }); driver.at(...car.seats.front[1]); driver.group.scale.setScalar(0.92); driver.blob.visible = false; car.add(driver.group); driver.tint('#E8E0F0');
  const shootC = (ppl, from, at, look, roll = 0) => { C.key.aim(at.x, at.z); shoot(cs, [driver, ...ppl], from, null, at, null, 0, look, look.focus, roll); };
  const COVER = { from: V3(0.5, 1.55, -1.85), at: V3(0.5, 1.18, -3.7) };
  const leeCover = (t, st = {}) => { lee.at(0.5, 0, -3.7); lee.set({ mood: 'proud', armL: [60 + Math.sin(t * 3) * 3, -140], armR: [60 + Math.cos(t * 3) * 3, -140], holdL: nails(t, 1.2), holdR: nails(t + 1, 1.2), blink: blink(t + 1.5), bob: breathe(t), ...st }); };

  // ═══ SHOTS ═══
  // 0 · COVER: Lee holds up both hands, huge corkscrew nails hanging to her waist; red circle on the nails; 30 YEARS / UNCUT
  { const wc = W('cut', 0);
    add({ id: 'N00', at: 0, note: 'COVER: dark-blue night den, Lee (teal blouse, dark bun) raises both hands; giant ivory corkscrew fingernails hang to her knees; red circle on the nails; text 30 YEARS / UNCUT; slam push-in at frame 0', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); denOnly(lee); D.morning(0); leeCover(t);
      const sl = eo(clamp(lt / 0.35));
      shoot(ds, [lee], V3(0.5 + Math.sin(t * 0.9) * 0.05, 1.55, lerp(-1.55, -1.85, sl) - k * 0.1), null, COVER.at, null, 0, { ...LKn, fov: 50 });
      blit(); topShade(0.62);
      const [nx, ny] = scr(V3(0.5, 1.0, -3.7)); redCircle(nx, ny, 250 + Math.sin(t * 8) * 6, 170, 1);
      hook(['30 YEARS', 'UNCUT'], 1, { y: 255, size: 165, hiLine: 1, hi: '#FFD43B' });
    } });
    cue(0, 'boom', { gain: 0.8 }); cue(0.25, 'stamp', { gain: 0.45 }); cue(wc, 'whoosh', { gain: 0.5 }); }

  // 1 · "cut her nails for thirty years," orbit; the nails grow from short to huge; year ticker 1979 → 2008
  { const st = W('cut', 0) - 0.06;
    add({ id: 'N01', at: st, note: 'fast eased orbit around Lee in the den; her nails grow from short to huge as a year box ticks 1979 → 2008', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); denOnly(lee); D.morning(0); const g = lerp(0.12, 1, eo(clamp(lt / d)));
      lee.at(0.4, 0, -3.8); lee.set({ mood: 'happy', armL: [60, -130], armR: [60, -130], holdL: nails(t, g * 1.15, g), holdR: nails(t + 1, g * 1.15, g), blink: blink(t), bob: breathe(t), look: [0.4, 0.3] });
      const a = lerp(-0.6, 0.35, k); shoot(ds, [lee], V3(0.4 + Math.sin(a) * 2.7, lerp(1.9, 1.5, k), -3.8 + Math.cos(a) * 2.7), null, V3(0.4, 1.15, -3.8), null, 0, { ...LKn, fov: 50 });
      blit(); topShade(0.5); yearBox(Math.round(lerp(1979, 2008, eio(clamp(lt / (d * 0.85))))), lt / 0.2, { y: 300, label: 'NO CUTS' });
    } });
    cue(st, 'whoosh', { gain: 0.6 }); for (let i = 0; i < 6; i++) cue(st + 0.15 + i * 0.22, 'tock', { gain: 0.3 }); }

  // 2 · "and they grew to twenty-eight feet." low-angle crane along the hanging nails; tape measure unrolls 0 → 28 FT
  { const st = W('and', 0) - 0.06, wf = W('twenty-eight', 0);
    add({ id: 'N02', at: st, note: 'low angle crane up past the long hanging nails to Lee\'s proud face; a yellow tape measure unrolls across the frame, numbers to 28; 28 FT slams in', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); denOnly(lee); D.morning(0);
      lee.at(0.5, 0, -3.7); lee.set({ mood: 'proud', armL: [55, -120], armR: [55, -120], holdL: nails(t, 1.2), holdR: nails(t + 1, 1.2), blink: blink(t), bob: breathe(t), look: [0, -0.3] });
      shoot(ds, [lee], V3(lerp(1.3, 0.9, k), lerp(0.55, 1.05, k), lerp(-1.6, -1.9, k)).add(shake(t, wf + 0.25, 0.03)), null, V3(0.5, lerp(0.9, 1.35, k), -3.7), null, 0, { ...LKn, fov: 54 }, undefined, lerp(-0.08, 0.03, k));
      blit(); topShade(0.5); tape(clamp(lt / (wf - st + 0.2)), 28, { y: 230 });
      bigNum('28 FT', (t - wf - 0.15) / 0.3, { y: 500, size: 200, col: '#FFD43B' });
    } });
    cue(st, 'zip', { dur: 1.0, gain: 0.5 }); cue(W('twenty-eight', 0) + 0.15, 'slam', { gain: 0.8 }); }

  // 3 · "After a few inches, nails stop growing straight." macro on one hand: short straight nails grow a few inches
  { const st = cut(1), ws = W('straight', 1);
    add({ id: 'N03', at: st, note: 'close-up push on Lee\'s raised hand: short straight nails slide out a few inches; at "straight" they start to bend; pill A FEW INCHES', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); denOnly(lee); D.morning(0); const g = lerp(0.04, 0.3, eo(clamp(lt / (ws - st)))); const c = clamp((t - ws) / 0.6) * 0.35;
      lee.at(0.5, 0, -3.7); lee.set({ mood: 'neutral', armL: [62, -140], armR: [62, -140], holdL: nails(t, g, c, { sway: 0.3 }), holdR: nails(t + 1, g, c, { sway: 0.3 }), blink: blink(t), bob: breathe(t), look: [0, 0.6] });
      shoot(ds, [lee], V3(lerp(0.85, 0.55, k), lerp(1.45, 1.4, k), lerp(-1.6, -1.95, k)), null, V3(0.5, 1.15, -3.7), null, 0, { ...LKn, fov: 44, aperture: 0.0002 });
      blit(); topShade(0.45); pill('A FEW INCHES', (lt - 0.15) / 0.25, 330, 'rgba(31,28,51,0.9)', 66);
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st + 0.15, 'pop', { gain: 0.5 }); cue(ws, 'slide', { dur: 0.4, gain: 0.4 }); }
  // 4 · "They twist into spirals." fast orbit around the hand while the nails corkscrew; swirl mark
  { const st = W('they', 1) - 0.1, wsp = W('spirals', 1);
    add({ id: 'N04', at: st, note: 'fast orbit around the hand as all five nails twist into corkscrews; a yellow swirl spins beside them; Lee watches, eyes wide', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); denOnly(lee); D.morning(0); const c = lerp(0.35, 1, eo(clamp(lt / d)));
      lee.at(0.5, 0, -3.7); lee.set({ mood: 'shock', armL: [62, -140], armR: [62, -140], holdL: nails(t * 3, lerp(0.3, 0.6, k), c), holdR: nails(t * 3 + 1, lerp(0.3, 0.6, k), c), blink: 0, bob: breathe(t), look: [0, 0.6] });
      const a = lerp(0.6, -0.45, k); shoot(ds, [lee], V3(0.5 + Math.sin(a) * 1.9, 1.5, -3.7 + Math.cos(a) * 1.9), null, V3(0.5, 1.25, -3.7), null, 0, { ...LKn, fov: 46 }, undefined, Math.sin(lt * 2) * 0.05);
      blit(); topShade(0.4); swirl(clamp(lt / 0.5) * 0.9, 250, 520, 0.9 + 0.1 * Math.sin(t * 4)); if (t > wsp) mark('!', 820, 520, (t - wsp) / 0.2);
    } });
    cue(st, 'zip', { dur: 0.8, gain: 0.5 }); cue(W('spirals', 1), 'boing', { gain: 0.4 }); }

  // 5 · "They get heavy," her arms sag under the weight; down arrows; thud
  { const st = cut(2), wh = W('heavy', 2);
    add({ id: 'N05', at: st, note: 'medium: Lee\'s arms drop under the weight of the long nails, she squashes down, sweat; yellow down arrows; camera tilts down with the drop', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); denOnly(lee); D.morning(0); const dr = eob(clamp((t - wh + 0.05) / 0.35));
      lee.at(0.0, 0, -3.8); lee.set({ mood: dr > 0.5 ? 'worried' : 'neutral', sweat: dr > 0.5 ? 1 : 0, armL: [lerp(110, 25, dr), lerp(-20, 0, dr)], armR: [lerp(110, 25, dr), lerp(-20, 0, dr)], holdL: nails(t, 1, 1, { sway: 0.4 }), holdR: nails(t + 1, 1, 1, { sway: 0.4 }), squash: Math.sin(clamp(dr) * Math.PI) * 0.06, bob: dr * 10, blink: blink(t) });
      shoot(ds, [lee], V3(lerp(-0.9, -0.7, k), lerp(1.75, 1.5, clamp(dr)), lerp(-1.6, -1.8, k)).add(shake(t, wh + 0.2, 0.03)), null, V3(0.0, lerp(1.35, 1.05, clamp(dr)), -3.8), null, 0, { ...LKn, fov: 50 });
      blit(); topShade(0.45); weightArrows(clamp((t - wh) / 0.4), 540, 430);
    } });
    cue(W('heavy', 2) + 0.15, 'thud', { gain: 0.8 }); }
  // 6 · "so every little thing becomes a puzzle." she tries to pick up a cup; ?s; Dutch angle
  { const st = W('so', 2) - 0.1, wp = W('puzzle', 2);
    add({ id: 'N06', at: st, note: 'Dutch-angle orbit: Lee reaches for a coffee cup with her nail-heavy hand, the nails get in the way; ? marks pop; she frowns', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); denOnly(lee); D.morning(0);
      lee.at(-0.6, 0, -3.6); lee.set({ mood: 'worried', armR: [lerp(40, 80, Math.abs(Math.sin(t * 3))), -50], holdR: (g, x, y, a, s) => { nails(t, 0.9, 1)(g, x, y, a, s); PROPS.cup(g, x + 40, y + 120 - Math.abs(Math.sin(t * 3)) * 40); }, armL: [60, -80], holdL: nails(t + 1, 1, 1), blink: blink(t), look: [0.6, 0.4], lean: 5 });
      const a = lerp(0.5, 0.1, k); shoot(ds, [lee], V3(-0.6 + Math.sin(a) * 2.3, 1.5, -3.6 + Math.cos(a) * 2.3), null, V3(-0.5, 1.1, -3.6), null, 0, { ...LKn, fov: 50 }, undefined, lerp(0.14, 0.08, k));
      blit(); topShade(0.4); [[220, 560], [860, 520], [820, 860]].forEach(([x, y], i) => mark('?', x, y, (lt - 0.2 - i * 0.35) / 0.25, i === 1 ? '#FF7AB6' : '#FFD43B'));
    } });
    cue(st, 'whoosh', { gain: 0.4 }); [0.2, 0.55, 0.9].forEach((o) => cue(st + o, 'pop', { gain: 0.4 })); cue(W('puzzle', 2), 'boing', { gain: 0.4 }); }

  // 7 · "Getting dressed," she struggles with a shirt, nails tangled in it
  { const st = cut(3);
    add({ id: 'N07', at: st, note: 'quick push: Lee tries to pull on a yellow shirt, nails snagging, arms flailing; whip in from the right', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); denOnly(lee); D.morning(0);
      lee.at(1.4, 0, -4.0); lee.set({ mood: 'angry', armL: [55 + Math.sin(t * 9) * 8, -125], armR: [50 + Math.cos(t * 9) * 8, -110], lean: Math.sin(t * 6) * 5, holdL: (g, x, y, a, s) => { shirtHold(t)(g, x, y); nails(t, 0.8, 1)(g, x, y, a, s); }, holdR: nails(t + 1, 0.8, 1), blink: blink(t), sweat: 1 });
      shoot(ds, [lee], V3(lerp(2.6, 2.2, k), 1.55, lerp(-1.9, -2.1, k)), null, V3(1.4, 1.2, -4.0), null, 0, { ...LKn, fov: 48 });
      blit(); smear(GL(), (1 - clamp(lt / 0.2)) * 0.9, -1); topShade(0.4);
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(st + 0.25, 'zip', { gain: 0.4 }); }
  // 8 · "driving," windshield view: Lee at the wheel at dusk, nails draped
  { const st = W('driving', 3) - 0.08;
    add({ id: 'N08', at: st, note: 'winter dusk city street: tracking in front of a blue sedan\'s windshield, Lee drives carefully, nails draped down; city lights and snowbanks behind', draw(lt, d, t, blit) {
      C.others.forEach((v) => (v.visible = true)); const k = eio(clamp(lt / d)); const z = -20 - lt * 6; car.visible = true; car.position.set(2.2, 0, z); car.rotation.y = Math.PI; car.lights(1, 0.2); C.update(t);
      driver.set({ mood: 'worried', legs: 'sit', armL: [70, -50], armR: [70, -50], holdL: nails(t, 0.55, 1, { sway: 0.3 }), holdR: nails(t + 1, 0.55, 1, { sway: 0.3 }), blink: blink(t), look: [0, 0.2] });
      shootC([], V3(lerp(1.4, 2.8, k), 1.85, z - 6.6), V3(2.2, 1.3, z - 0.3), { ...LKc, fov: 40, exposure: 1.2 });
      blit(); topShade(0.45);
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(st + 0.1, 'chug', { dur: 0.6, gain: 0.3 }); }
  // 9 · "even sleeping." top-down: Lee asleep, nails fanned out over the pillow; Zzz
  { const st = W('even', 3) - 0.08;
    add({ id: 'N09', at: st, note: 'top-down crane over Lee asleep in bed, arms up beside her head, the long nails fanned out over the pillow; Z z z', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); denOnly(sleeper); D.morning(0);
      sleeper.at(-2.7, 0.69, -3.85); sleeper.set({ mood: 'tired', blink: 1, armL: [150, -20], armR: [150, -20], holdL: nails(0, 0.9, 1, { sway: 0 }), holdR: nails(1, 0.9, 1, { sway: 0 }) });
      shoot(ds, [], V3(-2.7, lerp(3.3, 2.9, k), lerp(-3.4, -3.75, k)), null, V3(-2.7, 0.7, -4.75), null, 0, { ...LKn, fov: 58 }, undefined, lerp(0.12, -0.05, k));
      blit(); topShade(0.35); zzz(t, 760, 520);
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + 0.1, 'chirp', { dur: 0.6, gain: 0.2 }); }

  // 10 · "In 2008, Guinness" camera flashes: a photographer snaps Lee posing; pill 2008
  { const st = cut(4), wy = W('2008', 4);
    add({ id: 'N10', at: st, note: 'den, warm lamp: a photographer with a camera snaps Lee proudly posing, nails fanned; camera flashes pop; pill 2008; orbit', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); denOnly(lee, ph); D.morning(0.25);
      lee.at(0.6, 0, -4.1); lee.set({ mood: 'laugh', armL: [130, -30], armR: [130, -30], holdL: nails(t), holdR: nails(t + 1), blink: blink(t), bob: breathe(t) });
      ph.at(-1.0, 0, -3.3); ph.set({ mood: 'happy', armR: [80, -70], holdR: CAMH.phone, armL: [80, -60], blink: blink(t, 1), lean: 6, look: [0.6, 0] });
      const a = lerp(-0.25, 0.15, k); shoot(ds, [lee, ph], V3(-0.2 + Math.sin(a) * 3.6, 1.6, -3.7 + Math.cos(a) * 3.6), null, V3(-0.2, 1.15, -3.7), null, 0, { ...LKn, fov: 52 });
      blit(); topShade(0.45); [0.15, 0.55, 0.85].forEach((o) => flash(lt > o ? (1 - (lt - o) / 0.1) * 0.5 : 0, '#FFFFFF'));
      pill('2008', (t - wy) / 0.25, 330, 'rgba(31,28,51,0.9)', 72);
    } });
    [0.15, 0.55, 0.85].forEach((o) => cue(st + o, 'pop', { gain: 0.45 })); }
  // 11 · "named them a world record." the certificate slams in; confetti; Lee cheers
  { const st = W('named', 4) - 0.1, wr = W('record', 4);
    add({ id: 'N11', at: st, note: 'push-in: Lee cheers with her nails; a gold-framed WORLD RECORD certificate (LONGEST FINGERNAILS, 28 FEET) slams in; confetti', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); denOnly(lee); D.morning(0.25);
      lee.at(0.5, 0, -3.9); lee.set({ mood: 'laugh', ...gesture('cheer', t), holdL: nails(t), holdR: nails(t + 1), blink: blink(t), legs: t > wr ? 'jump' : 'stand' });
      shoot(ds, [lee], V3(lerp(0.2, 0.4, k), lerp(1.2, 1.4, k), lerp(-1.0, -1.5, k)), null, V3(0.5, 1.45, -3.9), null, 0, { ...LKn, fov: 54 });
      blit(); topShade(0.4); certificate(lt / 0.3, { y: 380, s: 0.78 }); confetti(t, wr);
    } });
    cue(st + 0.05, 'slam', { gain: 0.7 }); cue(W('record', 4), 'sparkle', { dur: 1.0, gain: 0.6 }); }

  // 12 · DRONE "But months later, one second took them all." dive over winter-dusk Salt Lake City to the road
  { const st = cut(5), ws = W('second', 5);
    add({ id: 'N12', at: st, note: 'DRONE: fast descending dive over a winter-dusk city with snowy mountains, down to a blue sedan on a wide road; motion blur; ribbon SALT LAKE CITY then pill FEB 2009', draw(lt, d, t, blit) {
      C.others.forEach((v) => (v.visible = true)); const k = eio(clamp(lt / d)); const z = -30 - lt * 7; car.visible = true; car.position.set(2.2, 0, z); car.rotation.y = Math.PI; car.lights(1, 0.5); C.update(t);
      driver.set({ mood: 'neutral', legs: 'sit', armL: [70, -50], armR: [70, -50], blink: blink(t) });
      shootC([], V3(lerp(-14, 3, k), lerp(70, 9, k), z + lerp(110, 16, k)), V3(lerp(0, 2.2, k), lerp(10, 1, k), z - lerp(160, 6, k)), { ...LKc, fov: 54, aperture: 0 }, lerp(0.14, 0, k));
      blit(); zoomBlur(GL(), (1 - k) * 0.7, { cy: 1000 }); haze((1 - k) * 0.15, '255,190,170'); topShade(0.45);
      ribbon('SALT LAKE CITY', (lt - 0.1) / 0.3, 330, 80); pill('FEB 2009', (t - ws + 0.3) / 0.25, 500, 'rgba(200,40,58,0.92)', 62);
    } });
    cue(st, 'whoosh', { dur: 1.3, gain: 0.9 }); cue(st + 0.6, 'riser', { dur: 1.4, gain: 0.6 }); cue(ws - 0.3, 'pop', { gain: 0.5 }); }

  // 13 · Follow: friend points at the viewer, FOLLOW FOR MORE pressed
  { const st = cut(6);
    add({ id: 'N13', at: st, note: 'den: the friend in glasses turns and points at the viewer; FOLLOW FOR MORE button gets pressed', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); denOnly(f2); D.morning(0);
      f2.at(0.3, 0, -3.9); f2.set({ mood: 'happy', armR: [95, 0], armL: [20, 10], talk: talk(t), blink: blink(t), bob: breathe(t) });
      shoot(ds, [f2], V3(lerp(0.75, 0.4, k), 1.55, lerp(-1.3, -1.75, k)), null, V3(0.3, 1.35, -3.9), null, 0, { ...LKn, fov: 48 });
      blit(); topShade(0.35); followBtn(lt / 0.35 + (lt > 0.6 ? (lt - 0.6) * 1.4 : 0), t, 360);
    } });
    cue(st, 'pop', { gain: 0.6 }); cue(st + 0.95, 'ding', { gain: 0.6 }); }

  // 14 · "A car crash in Salt Lake City" the sedan skids and slams into the snowbank; flash, shake
  { const st = cut(7), wc = W('crash', 7);
    add({ id: 'N14', at: st, note: 'low side angle on the dusk city road: the blue sedan skids sideways and slams into the snowbank; impact flash, stars, shake, red tint (no one shown hurt)', draw(lt, d, t, blit) {
      C.others.forEach((v) => (v.visible = false)); const k = eio(clamp(lt / d)); const sk = eo(clamp((t - st) / (wc - st + 0.2))); const hit = t > wc + 0.12;
      car.visible = true; car.position.set(lerp(2.2, 5.0, sk), 0, lerp(-40, -48, sk)); car.rotation.y = Math.PI + sk * 0.9 + (hit ? Math.sin((t - wc) * 40) * 0.02 * clamp(1 - (t - wc)) : 0); car.lights(1, 0.5); C.update(t);
      driver.set({ mood: 'shock', legs: 'sit', armL: [120, -40], armR: [120, -40], blink: 0, sweat: 1 });
      shootC([], V3(lerp(-5.5, -1.2, k), lerp(1.1, 2.4, k), lerp(-37.5, -40.5, k)).add(shake(t, wc + 0.12, 0.14)), car.position.clone().add(V3(-0.4, 0.7, 0)), { ...LKc, fov: 50, exposure: 1.1 }, lerp(-0.08, 0.05, k));
      blit(); speedLines(clamp(1 - sk) * 0.4, 5); topShade(0.45);
      if (hit) { flash((1 - (t - wc - 0.12) / 0.12) * 0.7, '#FFFFFF'); tint(0.35, '#D8343F'); const [cx, cy] = scr(V3(4.6, 1.0, -48)); stars(cx, cy, (t - wc - 0.12) / 0.6); }
    } });
    cue(st, 'slide', { dur: 0.9, gain: 0.6 }); cue(W('crash', 7) + 0.12, 'boom', { gain: 0.9 }); }
  // 15 · "snapped every nail." slow-mo: nail shards burst over a dark blurred frame
  { const st = W('snapped', 7) - 0.08, ws = W('snapped', 7);
    add({ id: 'N15', at: st, note: 'slow-motion insert: the crashed sedan out of focus with its headlights; ivory nail shards burst outward across the frame; a slow push', draw(lt, d, t, blit) {
      C.others.forEach((v) => (v.visible = false)); const k = eio(clamp(lt / d)); car.visible = true; car.position.set(5.0, 0, -48); car.rotation.y = Math.PI + 0.9; car.lights(1, 0.6); C.update(t);
      driver.set({ mood: 'shock', legs: 'sit', armL: [40, -40], armR: [40, -40], blink: 0 });
      shootC([], V3(lerp(-1.6, -1.0, k), 1.4, lerp(-41.5, -42.5, k)), V3(4.6, 1.2, -48), { ...LKc, fov: 46, aperture: 0.0002, maxblur: 0.004, focus: 1.0, exposure: 0.95 }, Math.sin(lt * 2) * 0.04);
      blit(); tint(0.4, '#3A2A6A'); topShade(0.45); shards(t, ws + 0.05, 540, 720, 30); shards(t, ws + 0.25, 420, 640, 16);
    } });
    cue(W('snapped', 7) + 0.05, 'slam', { gain: 0.7 }); cue(W('every', 7), 'sparkle', { dur: 0.6, gain: 0.4 }); }
  // 16 · "She survived," later, in the den: Lee sits on the bed, a small brave smile, hands plain now
  { const st = W('she', 7) - 0.1;
    add({ id: 'N16', at: st, note: 'den, warm lamp light: Lee sits on her bed with a small brave smile, hands bare (no long nails), a soft push', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); denOnly(lee); D.morning(0.35);
      lee.at(-2.7, 0.3, -3.5); lee.set({ mood: 'happy', legs: 'sit', armL: [25, -40], armR: [25, -40], blink: blink(t), bob: breathe(t) });
      shoot(ds, [lee], V3(lerp(-1.25, -1.55, k), 1.45, lerp(-1.4, -1.75, k)), null, V3(-2.6, 1.1, -3.6), null, 0, { ...LKn, warm: 0.05, fov: 50 });
      blit(); flash((1 - lt / 0.15) * 0.3, '#FFF2D0'); topShade(0.35);
    } });
    cue(st, 'sparkle', { dur: 0.6, gain: 0.3 }); }
  // 17 · "but thirty years of nails were gone." Lee in the cover spot stares at her bare raised hands; push into the cover framing
  { const st = W('but', 7) - 0.1;
    add({ id: 'N17', at: st, note: 'loop: Lee stands in the cover spot with both hands raised, staring at her plain short nails, sad; the camera pushes into the exact cover framing (the replay shows the 30-year nails again)', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); denOnly(lee); D.morning(0);
      lee.at(0.5, 0, -3.7); lee.set({ mood: 'sad', armL: [60, -140], armR: [60, -140], holdL: nails(t, 0.05, 0), holdR: nails(t + 1, 0.05, 0), blink: blink(t), bob: breathe(t), look: [0.4, -0.5] });
      shoot(ds, [lee], V3(lerp(1.3, 0.5, k), lerp(1.4, 1.55, k), lerp(-1.3, -1.85, k)), null, V3(lerp(0.7, 0.5, k), lerp(1.35, 1.18, k), -3.7), null, 0, { ...LKn, fov: 52 });
      blit(); topShade(0.5 + k * 0.12); const [nx, ny] = scr(V3(0.5, 1.08, -3.7)); redCircle(nx, ny, 170, 100, clamp((lt - 0.3) / 0.3) * (1 - clamp((lt - d + 0.5) / 0.4)));
    } });
    cue(st, 'slam', { gain: 0.4 }); cue(st + (T.dur - st) * 0.4, 'riser', { dur: (T.dur - st) * 0.6, gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
