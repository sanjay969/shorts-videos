// WHAT HAPPENS IF YOU HICCUP FOR 68 YEARS (Charles Osborne, farmer from Anthon, Iowa: hiccups from a 1922 fall with
// a ~350-lb hog until Feb 1990; 20-40 a minute; ~430 million; married twice, 8 children). Generic toons only.
import * as THREE from 'three';
import { ctx, clamp, lerp, eo, eio, eob, rnd } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { Toon, PROPS, INK } from './core/toon.js';
import { V3, talk, blink, hook, ribbon, pill, stamp, flash, tint, speedLines, stars, mark, makeShoot, confetti } from './jh.js';
import { redCircle, redArrow, bigNum, followBtn, zoomBlur, haze, topShade, smear } from './f19.js';
import { gesture } from './core/town.js';
import { farm, kitchen, hog, hicK, hicPop, navyGround, tornPaper, chip, sticker, diaphragmCard, brainCard, switchCard, yearFlip, outlineText } from './hic.js';

const LOOKS = {
  far: { body: '#3C6FB6', pattern: 'overalls', patCol: '#2A4E86', hat: 'boater', hatCol: '#E2C47A', band: '#8A2E2E', neck: 'scarf', neckCol: '#D8343F' },
  old: { body: '#3C6FB6', pattern: 'overalls', patCol: '#2A4E86', hat: 'boater', hatCol: '#E2C47A', band: '#8A2E2E', neck: 'scarf', neckCol: '#D8343F', extra: ['glasses', 'mustache'] },
  wife: { body: '#C9603F', pattern: 'apron', patCol: '#F4EFE4', hat: 'bun', hatCol: '#6B4A3A', neck: 'collar', neckCol: '#FFFFFF' },
  kid: { body: '#F2C230', pattern: 'plain', hat: 'hair', hatCol: '#7A4A2A', kid: true },
};
const mk = (k, o, patch = {}) => new Toon({ ...LOOKS[k], ...patch, extra: [...(LOOKS[k].extra || [])] }, o);
const LKd = { bloom: 0.12, bloomThreshold: 1.08, aperture: 0.00012, maxblur: 0.003, warm: 0.06, sat: 1.12, vignette: 0.3, exposure: 1.05 };
const LKs = { ...LKd, warm: 0.14, sat: 1.08, exposure: 1.0 };
const GL = () => document.getElementById('gl');

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const W = (w, l) => Wd(w, l);
  const { shoot, cam: CAMR } = makeShoot(E);
  const scr = (v) => { const p = v.clone().project(CAMR); return [(p.x + 1) / 2 * 1080, (1 - p.y) / 2 * 1920]; };
  const shake = (t, t0, a = 0.06) => { const k = t - t0; if (k < 0 || k > 0.4) return V3(0, 0, 0); const f = (1 - k / 0.4) * a; return V3(Math.sin(k * 90) * f, Math.cos(k * 70) * f, 0); };
  const breathe = (t, o = 0) => Math.sin(t * 2.2 + o) * 3;
  // a hiccup jolt applied to a toon: hop + squash + shock face for an instant
  const hic = (t, off = 0, per = 1.3) => { const h = hicK(t, per, off); return { bob: -h * 22, squash: -h * 0.05, mood: h > 0.2 ? 'shock' : undefined }; };
  const st = (base, h) => ({ ...base, bob: (base.bob || 0) + h.bob, squash: h.squash, mood: h.mood || base.mood });
  const hicCues = (t0, t1, per = 1.3, off = 0, gain = 0.22) => { for (let t = t0; t < t1; t += 0.01) { if (((t + off) % per) < 0.01) { cue(t, 'pop', { gain }); t += per * 0.5; } } };

  // ── sets ──
  const F = farm(E), fs = F.scene;
  const far = mk('far'), old = mk('old'), wife = mk('wife'), pig = hog(1.15);
  const kids = Array.from({ length: 8 }, (_, i) => mk('kid', { height: 1.05 + (i % 3) * 0.12 }, { body: ['#F2C230', '#4FB3A9', '#D8584A', '#8C6FC9', '#5C8FD6', '#F29BB5', '#7DB04A', '#E8A820'][i], hatCol: ['#7A4A2A', '#2A2630', '#C9853A'][i % 3], hat: i % 2 ? 'hair' : 'bow', kid: true }));
  [far, old, wife, ...kids].forEach((p) => fs.add(p.group)); fs.add(pig.group);
  const only = (...keep) => { [far, old, wife, ...kids].forEach((p) => (p.group.visible = keep.includes(p))); pig.group.visible = keep.includes(pig); };
  const K = kitchen(E), ks = K.scene; const kf = mk('far'); ks.add(kf.group);
  const COVER = { from: V3(0.0, 1.6, -3.2), at: V3(0.0, 1.32, -5.3) };
  const farCover = (t, p = far) => { p.at(0, 0, -5.3); const h = hicK(t, 1.3, 0.55); p.set({ mood: 'shock', armL: [40 + h * 40, -30], armR: [70 + h * 30, -120], look: [0, -0.1], blink: blink(t + 1.6), bob: breathe(t) - h * 24, squash: -h * 0.05, sweat: 1 }); return h; };

  // ═══ SHOTS ═══
  // 0 · COVER (0 → "sixty-eight"): farmer mid-hiccup in the barnyard, HIC! burst, red circle on his chest; 68 YEARS / STRAIGHT
  { const ws = W('sixty-eight', 0);
    add({ id: 'H00', at: 0, note: 'COVER: sunny farmyard, red barn behind; farmer in straw hat + overalls jolts mid-hiccup, hand on chest; HIC! burst; red circle on his chest; 68 YEARS / STRAIGHT; slam push-in', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); only(far, pig); pig.at(2.1, 0, -6.6); pig.set({ mood: 'shock', wiggle: t * 6 });
      const h = farCover(t); const sl = eo(clamp(lt / 0.35));
      shoot(fs, [far, pig], V3(Math.sin(t * 0.9) * 0.06, 1.6 + h * 0.03, lerp(-2.8, -3.2, sl) - k * 0.12), null, COVER.at, null, 0, { ...LKd, fov: 50 });
      blit(); topShade(0.6);
      const [cx, cy] = scr(V3(0, 1.15, -5.3)); redCircle(cx, cy, 170 + Math.sin(t * 8) * 6, 150, 1);
      hicPop(800, 760, t < 0.6 ? 0.5 + Math.sin(t * 9) * 0.04 : ((t + 0.55) % 1.3) / 0.5, { size: 110 });
      hook(['68 YEARS', 'STRAIGHT'], 1, { y: 265, size: 160, hiLine: 0, hi: '#FFD43B' });
    } });
    cue(0, 'boom', { gain: 0.8 }); cue(0.22, 'stamp', { gain: 0.45 }); hicCues(0.3, ws, 1.3, 0.55); }

  // 1 · "years straight," fast orbit + year counter 1922 → 1990 while he keeps jolting
  { const s0 = W('sixty-eight', 0) + 0.25;
    add({ id: 'H01', at: s0, note: 'fast eased orbit around the farmer, he keeps jolting with hiccups; year counter rolls 1922 → 1990', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); only(far, pig); pig.at(2.6, 0, -7.2); pig.set({ wiggle: t * 6 });
      far.at(0, 0, -5.3); far.set(st({ mood: 'worried', armL: [60, -100], armR: [60, -100], blink: blink(t), sweat: 1 }, hic(t, 0.2, 0.9)));
      const a = lerp(-0.55, 0.25, k); shoot(fs, [far, pig], V3(Math.sin(a) * 2.5, lerp(1.9, 1.5, k), -5.3 + Math.cos(a) * 2.5), null, V3(0, 1.2, -5.3), null, 0, { ...LKd, fov: 50 });
      blit(); smear(GL(), (1 - clamp(lt / 0.2)) * 0.8, 1); topShade(0.5); yearFlip(1922, 1990, lt / d, { y: 300, label: 'STILL HICCUPING' });
      hicPop(780, 820, ((t + 0.2) % 0.9) / 0.45, { size: 90 });
    } });
    cue(s0, 'whoosh', { gain: 0.6 }); for (let i = 0; i < 6; i++) cue(s0 + 0.1 + i * 0.16, 'tock', { gain: 0.25 }); }

  // 2 · "and it all started with a hog." wide: a big hog trots in, farmer leaps back; '!'
  { const s0 = W('and', 0) - 0.06, wh = W('hog', 0);
    add({ id: 'H02', at: s0, note: 'wide low angle in the farmyard: a big pink hog trots in from the right toward the hanging frame; the farmer leans back surprised; "!" pops; barn + silo behind', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); only(far, pig); const px = lerp(3.8, 1.3, eo(clamp(lt / (wh - s0 + 0.2))));
      pig.at(px, 0, -5.9); pig.set({ wiggle: t * 14, mood: t > wh ? 'shock' : 'neutral' });
      far.at(-0.05, 0, -5.6); far.set({ mood: t > wh ? 'shock' : 'happy', armL: [30, -20], armR: t > wh ? [120, -30] : [30, -20], lean: t > wh ? -8 : 0, blink: blink(t), look: [0.6, 0] });
      shoot(fs, [far, pig], V3(lerp(0.0, 0.45, k), lerp(0.85, 1.05, k), lerp(-2.1, -2.4, k)), null, V3(lerp(0.3, 0.5, k), 0.95, -5.8), null, 0, { ...LKd, fov: 60 }, undefined, lerp(0.05, -0.02, k));
      blit(); topShade(0.45); if (t > wh) mark('!', 860, 620, (t - wh) / 0.2, '#FFD43B');
      chip('THE HOG', 300, 360, (t - wh + 0.15) / 0.25);
    } });
    cue(s0, 'whoosh', { gain: 0.5 }); cue(s0 + 0.2, 'boing', { gain: 0.35 }); cue(wh, 'pop', { gain: 0.5 }); }

  // 3 · "Each hiccup is your" push into the farmer's chest as one big hiccup jolts him
  { const s0 = cut(1);
    add({ id: 'H03', at: s0, note: 'push-in from medium to the farmer\'s chest as one big hiccup jolts him; cyan scan line sweeps (x-ray coming)', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); only(far); far.at(0, 0, -5.3); const h = hicK(lt + 0.9, 1.0);
      far.set({ mood: h > 0.2 ? 'shock' : 'worried', armL: [50, -110], armR: [50, -110], bob: -h * 26, squash: -h * 0.06, blink: blink(t) });
      shoot(fs, [far], V3(0.15, lerp(1.5, 1.25, k), lerp(-2.6, -3.7, k)), null, V3(0, lerp(1.25, 1.05, k), -5.3), null, 0, { ...LKd, fov: 48 });
      blit(); topShade(0.4); const sy = lerp(300, 1150, clamp(lt / d)); ctx.save(); ctx.fillStyle = 'rgba(127,224,255,0.35)'; ctx.fillRect(0, sy - 6, 1080, 12); ctx.restore(); tint(clamp(lt / d) * 0.5, '#1A4A8A');
    } });
    cue(s0, 'whoosh', { gain: 0.45 }); cue(s0 + 0.1, 'pop', { gain: 0.3 }); cue(s0 + 0.3, 'zip', { dur: 0.6, gain: 0.35 }); }
  // 4 · "diaphragm jerking and your throat slamming shut." x-ray card: dome jerks down, throat flap snaps shut, HIC!
  { const s0 = W('diaphragm', 1) - 0.08, wj = W('jerking', 1), ws = W('shut', 1), wth = W('throat', 1);
    add({ id: 'H04', at: s0, note: 'MOTION GRAPHIC x-ray card over the dimmed farmer: lungs, diaphragm dome jerks down (red) on "jerking", throat flap snaps shut on "shut" with a HIC! burst; chips DIAPHRAGM / THROAT', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); only(far); far.at(0, 0, -5.3); far.set({ mood: 'worried', armL: [50, -110], armR: [50, -110], blink: blink(t) });
      shoot(fs, [far], V3(0.15, 1.25, -3.7 - k * 0.2), null, V3(0, 1.05, -5.3), null, 0, { ...LKd, fov: 48 });
      blit(); navyGround(0.85, t);
      const jerk = clamp((t - wj) / 0.15) * (1 - clamp((t - wj - 0.5) / 0.3)) + clamp((t - ws + 0.05) / 0.1) * (1 - clamp((t - ws - 0.3) / 0.3)), shut = clamp((t - ws) / 0.12);
      diaphragmCard(lt / 0.3, jerk, shut, t, { y: 650 + Math.sin(t * 2) * 6, s: 0.95 + k * 0.05 });
      chip('DIAPHRAGM', 540, 1110, (t - wj + 0.25) / 0.25, { size: 52 }); chip('THROAT', 760, 270, (t - wth) / 0.25, { size: 48, bg: '#FF3B30', fg: '#FFFFFF' });
      if (t > ws) hicPop(300, 300, (t - ws) / 0.5, { size: 100 });
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); cue(W('jerking', 1), 'thud', { gain: 0.6 }); cue(W('shut', 1), 'slam', { gain: 0.6 }); }

  // 5 · "His did it up to forty times a minute." kitchen: he tries to sip coffee, jolting; 40 / MIN counter
  { const s0 = cut(2), wf = W('forty', 2);
    add({ id: 'H05', at: s0, note: 'farmhouse kitchen, warm window light: the farmer at the table tries to sip coffee, jolting with fast hiccups; counter ticks to 40 HICCUPS / MINUTE; orbit', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); kf.at(0.0, 0, -4.4); const h = hicK(t, 0.55);
      kf.set({ mood: h > 0.2 ? 'shock' : 'tired', armR: [70 - h * 20, -110], holdR: PROPS.cup, armL: [30, -40], bob: -h * 22, squash: -h * 0.05, blink: blink(t), sweat: 1 });
      const a = lerp(0.45, -0.1, k); shoot(ks, [kf], V3(Math.sin(a) * 2.6, 1.55, -4.4 + Math.cos(a) * 2.6), null, V3(0, 1.25, -4.4), null, 0, { ...LKd, fov: 50 });
      blit(); topShade(0.45); const n = Math.round(lerp(0, 40, eo(clamp((t - s0) / (wf - s0 + 0.3)))));
      ctx.save(); ctx.translate(540, 330); const a2 = eob(clamp(lt / 0.25)); ctx.scale(a2, a2); ctx.fillStyle = 'rgba(16,22,40,0.9)'; ctx.strokeStyle = '#FFD43B'; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(-260, -100, 520, 200, 28); ctx.fill(); ctx.stroke(); ctx.restore();
      if (lt > 0.1) { outlineText(String(n), 540, 315, 120, '#FFFFFF', 0); outlineText('HICCUPS / MINUTE', 540, 395, 38, '#FFD43B', 0); }
      hicPop(820, 760, (t % 0.55) / 0.3, { size: 80 });
    } });
    cue(s0, 'whoosh', { gain: 0.5 }); for (let i = 0; i < 4; i++) cue(s0 + 0.1 + i * 0.3, 'tock', { gain: 0.3 }); cue(wf + 0.1, 'ding', { gain: 0.45 }); }

  // 6 · "About 430 million hiccups." crane up and away at golden hour, giant counter slams; HIC pops everywhere
  { const s0 = cut(3), wm = W('million', 3);
    add({ id: 'H06', at: s0, note: 'crane up and back from the farmer alone in the barnyard at golden hour; HIC! bursts pop around the frame; 430,000,000 counter rolls and slams with a shake', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); only(far); far.at(0, 0, -5.3); far.set(st({ mood: 'tired', armL: [20, 10], armR: [20, 10], blink: blink(t) }, hic(t, 0, 0.7)));
      shoot(fs, [far], V3(lerp(1.0, 2.6, k), lerp(2.0, 5.0, k), lerp(-2.0, 0.6, k)).add(shake(t, wm, 0.08)), null, V3(0, lerp(1.0, 0.4, k), -5.3), null, 0, { ...LKs, fov: 54 });
      blit(); topShade(0.55); [[200, 700], [880, 600], [300, 1000], [800, 980], [540, 820], [160, 560]].forEach(([x, y], i) => hicPop(x, y, (lt - 0.1 - i * 0.18) / 0.5, { size: 60 + (i % 3) * 14, rot: (i % 2 ? 0.1 : -0.12) }));
      const n = Math.round(lerp(0, 430, eo(clamp((t - s0) / (wm - s0 + 0.15))))); bigNum(n + ',000,000', lt / 0.2, { y: 330, size: 118, col: '#FFD43B', label: 'HICCUPS' });
    } });
    cue(s0, 'riser', { dur: 1.0, gain: 0.35 }); cue(W('million', 3), 'slam', { gain: 0.8 }); [0.1, 0.28, 0.46, 0.64, 0.82, 1.0].forEach((o) => cue(s0 + o, 'pop', { gain: 0.25 })); }

  // 7 · MID-HOOK "So why didn't it stop?" Dutch close-up: he shrugs, ? marks pop
  { const s0 = cut(4);
    add({ id: 'H07', at: s0, note: 'Dutch-angle close-up push: the farmer shrugs, confused, still jolting; three ? marks pop', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); only(far); far.at(0, 0, -5.3); far.set(st({ mood: 'worried', ...gesture('shrug', t), blink: blink(t), look: [0.3, 0.2] }, hic(t, 0.4, 0.8)));
      shoot(fs, [far], V3(lerp(-0.7, -0.4, k), 1.55, lerp(-3.2, -3.6, k)), null, V3(0, 1.4, -5.3), null, 0, { ...LKd, fov: 46 }, undefined, lerp(0.16, 0.1, k));
      blit(); topShade(0.4); [[230, 560, '#FFD43B'], [860, 500, '#FF3B30'], [800, 900, '#FFD43B']].forEach(([x, y, c], i) => mark('?', x, y, (lt - 0.05 - i * 0.22) / 0.2, c));
    } });
    cue(s0, 'whoosh', { gain: 0.5 }); [0.05, 0.27, 0.49].forEach((o) => cue(s0 + o, 'pop', { gain: 0.4 })); }

  // 8 · "That 1922 fall" flashback: he heaves the hog toward the frame, slips and falls back; stars; sepia
  { const s0 = cut(5), wf = W('fall', 5);
    add({ id: 'H08', at: s0, note: 'FLASHBACK (warm sepia): by the wooden frame the farmer heaves the hog, slips and topples backward onto the dirt; stars spin; pill 1922 (no injury shown)', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); only(far, pig); const fall = eo(clamp((lt - 0.3) / 0.3));
      pig.at(1.5, lerp(0.35, 0.0, fall), -6.0); pig.set({ mood: 'shock', wiggle: t * 18 });
      far.at(lerp(0.4, 0.0, fall), 0, -5.7); far.set({ mood: fall > 0.5 ? 'dizzy' : 'angry', armL: fall > 0.5 ? [150, -20] : [100, -40], armR: fall > 0.5 ? [150, -20] : [100, -40], lean: lerp(8, -12, fall), legs: fall > 0.5 ? 'sit' : 'stand', blink: 0, sweat: 1 });
      shoot(fs, [far, pig], V3(lerp(-1.4, -1.0, k), lerp(1.3, 1.0, k), lerp(-2.6, -3.0, k)).add(shake(t, s0 + 0.55, 0.07)), null, V3(0.35, 1.0, -5.9), null, 0, { ...LKs, fov: 54, sat: 0.7 }, undefined, lerp(-0.06, 0.04, k));
      blit(); ctx.save(); ctx.globalAlpha = 0.22; ctx.fillStyle = '#C89A5A'; ctx.fillRect(0, 0, 1080, 1920); ctx.restore(); topShade(0.45);
      pill('1922', (lt - 0.05) / 0.25, 330, 'rgba(31,28,51,0.9)', 76); if (fall > 0.5) { const [sx, sy] = scr(V3(0.0, 1.1, -5.7)); stars(sx, sy, (lt - 0.55) / 0.6); }
    } });
    cue(s0, 'whoosh', { gain: 0.5 }); cue(s0 + 0.55, 'thud', { gain: 0.8 }); }
  // 9 · "likely burst a tiny vessel in his brain," COLLAGE: navy ground, torn note, farmer sticker, brain cut-out with a pulsing red dot
  { const s0 = W('likely', 5) - 0.08, wb = W('brain', 5), wv = W('vessel', 5);
    add({ id: 'H09', at: s0, note: 'COLLAGE B-ROLL on navy: torn paper note DOCTORS\' BEST GUESS, a white-bordered sticker of the farmer, the pink brain cut-out slides in, red dot pulses at the brainstem on "vessel", red circle; parallax push', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); only(far); far.at(0, 0, -5.3); far.set({ mood: 'tired', armL: [20, 10], armR: [20, 10], blink: blink(t) });
      shoot(fs, [far], V3(0, 1.5, -3.4), null, V3(0, 1.3, -5.3), null, 0, { ...LKd, fov: 40 });
      navyGround(1, t); const px = k * 20; ctx.save(); ctx.translate(500, 700); ctx.scale(1 + k * 0.06, 1 + k * 0.06); ctx.rotate(Math.sin(t * 1.3) * 0.01); ctx.translate(-500, -700);
      tornPaper(560 - px * 0.5, 250, 760, 190, (lt - 0.0) / 0.25, ['the fall likely damaged', 'a tiny spot in the brain'], { head: "DOCTORS' BEST GUESS", size: 34, seed: 3, rot: -0.03 });
      sticker(GL(), 290, 420, 500, 700, 230 - px, 820, 300, (lt - 0.15) / 0.25, -0.07);
      brainCard((lt - 0.3) / 0.3, t, (t - wv) / 0.25, { x: 640 + px, y: 760, s: 0.95 + k * 0.05 });
      if (t > wb - 0.1) redCircle(640 + px + 72, 760 + 165, 90, 80, (t - wb + 0.1) / 0.3);
      ctx.restore(); chip('TINY VESSEL', 300, 560, (t - wv) / 0.25, { size: 44, rot: 0.05 }); chip('BRAINSTEM', 820, 1090, (t - wb) / 0.25, { bg: '#FF3B30', fg: '#FFFFFF', size: 46 });
    } });
    cue(s0, 'slide', { dur: 0.3, gain: 0.5 }); cue(s0 + 0.15, 'stamp', { gain: 0.4 }); cue(s0 + 0.3, 'slide', { dur: 0.3, gain: 0.4 }); cue(W('vessel', 5), 'heartbeat', { dur: 1.2, gain: 0.5 }); }
  // 10 · "killing his hiccup off switch." the HICCUPS switch: the lever snaps off in sparks, stuck ON
  { const s0 = W('killing', 5) - 0.08, wo = W('off', 5);
    add({ id: 'H10', at: s0, note: 'MOTION GRAPHIC: a big HICCUPS ON/OFF wall switch on navy; a red arrow points at the lever; the lever snaps off in yellow sparks, stays ON; red flash; STUCK ON chip', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); navyGround(1, t);
      { const sk = t > wo ? Math.sin((t - wo) * 60) * 14 * clamp(1 - (t - wo) / 0.4) : 0; ctx.save(); ctx.translate(540 + sk, 700); ctx.scale(1 + k * 0.1, 1 + k * 0.1); ctx.rotate(lerp(-0.04, 0.03, k)); ctx.translate(-540, -700); switchCard(lt / 0.25, (t - wo + 0.1) / 0.3, t, { y: 640 + Math.sin(t * 3) * 6 }); ctx.restore(); }
      if (t < wo) redArrow(820, 900, -2.3, (lt - 0.2) / 0.2, 180);
      if (t > wo) { tint(clamp(1 - (t - wo) / 0.5), '#FF3B30'); chip('STUCK ON', 540, 1120, (t - wo - 0.1) / 0.25, { bg: '#FF3B30', fg: '#FFFFFF' }); }
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); cue(W('off', 5) - 0.05, 'slam', { gain: 0.7 }); cue(W('off', 5), 'sparkle', { dur: 0.5, gain: 0.4 }); }

  // 11 · DRONE "Still, he married twice and raised eight kids." dive over the crop fields down to the farmhouse: wife + 8 kids
  { const s0 = cut(6), we = W('eight', 6);
    add({ id: 'DRONE', at: s0, note: 'DRONE: high fly-over the patchwork crop fields and red barn, diving down to the farmhouse yard where the farmer, his wife and eight kids wave; zoom blur on the dive; 8 KIDS pops', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); only(far, wife, ...kids); const hx = 4.0, hz = -9.5;
      far.at(hx - 0.6, 0, hz); far.set(st({ mood: 'happy', ...gesture('wave', t), blink: blink(t) }, hic(t, 0.3, 1.1)));
      wife.at(hx + 0.6, 0, hz - 0.2); wife.set({ mood: 'laugh', ...gesture('wave', t, 2), blink: blink(t, 1) });
      kids.forEach((c, i) => { const r = i < 4 ? 0 : 1, j = i % 4; c.at(hx - 2.4 + j * 1.6 + r * 0.8, 0, hz + 1.3 + r * 1.0); c.set({ mood: i % 2 ? 'laugh' : 'happy', legs: (Math.sin(t * 7 + i) > 0.6) ? 'jump' : 'stand', ...gesture(i % 3 ? 'cheer' : 'wave', t, i), blink: blink(t, i * 0.4) }); });
      shoot(fs, [far, wife, ...kids], V3(lerp(-30, hx + 0.6, k), lerp(42, 2.2, k), lerp(30, hz + 6.0, k)), null, V3(lerp(-5, hx, k), lerp(0, 0.9, k), lerp(-12, hz + 0.6, k)), null, 0, { ...LKd, fov: 54, aperture: 0 }, undefined, lerp(0.18, 0, k));
      blit(); zoomBlur(GL(), (1 - k) * 0.7, { cy: 1000 }); haze((1 - k) * 0.15, '255,220,180'); topShade(0.45);
      chip('MARRIED TWICE', 540, 300, (t - W('twice', 6) + 0.1) / 0.25); bigNum('8 KIDS', (t - we) / 0.3, { y: 470, size: 150, col: '#FFFFFF' }); if (t > we) confetti(t, we, 40);
    } });
    cue(s0, 'whoosh', { dur: 1.2, gain: 0.9 }); cue(W('eight', 6), 'slam', { gain: 0.6 }); cue(W('eight', 6) + 0.1, 'sparkle', { dur: 0.8, gain: 0.4 }); }

  // 12 · Follow: wife points at the viewer, FOLLOW button pressed
  { const s0 = cut(7);
    add({ id: 'FOLLOW', at: s0, note: 'farmhouse yard: the wife in her apron points at the viewer; FOLLOW FOR MORE button pops and gets pressed; push-in', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); only(wife); wife.at(4.0, 0, -9.5);
      wife.set({ mood: 'happy', armR: [95, 0], armL: [20, 10], talk: talk(t), blink: blink(t), bob: breathe(t) });
      shoot(fs, [wife], V3(lerp(4.5, 4.2, k), 1.55, lerp(-6.8, -7.4, k)), null, V3(4.0, 1.35, -9.5), null, 0, { ...LKd, fov: 48 });
      blit(); topShade(0.35); followBtn(lt / 0.35 + (lt > 0.5 ? (lt - 0.5) * 1.6 : 0), t, 360);
    } });
    cue(s0, 'pop', { gain: 0.6 }); cue(s0 + 0.85, 'ding', { gain: 0.6 }); }

  // 13 · "Then one morning in 1990," sunrise at the farmhouse; old farmer steps out; FEB 1990
  { const s0 = cut(8), wy = W('1990', 8);
    add({ id: 'H13', at: s0, note: 'pink-gold sunrise at the farmhouse; the farmer, now old (glasses, white mustache), steps out into the yard, still jolting; pill FEB 1990; slow crane down', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); only(old); old.at(lerp(4.6, 4.0, eo(clamp(lt / 0.8))), 0, -9.5);
      old.set(st({ mood: 'tired', legs: lt < 0.8 ? 'walk' : 'stand', phase: t * 5, armL: [20, 10], armR: [20, 10], blink: blink(t) }, hic(t, 0.1, 1.0)));
      shoot(fs, [old], V3(lerp(2.9, 3.4, k), lerp(2.5, 1.65, k), lerp(-6.2, -7.0, k)), null, V3(4.0, 1.3, -9.5), null, 0, { ...LKs, fov: 50, warm: 0.2, exposure: 0.98 });
      blit(); haze(0.22, '255,170,150'); topShade(0.45); pill('FEB 1990', (t - wy) / 0.25, 330, 'rgba(31,28,51,0.9)', 72);
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); cue(s0 + 0.1, 'chirp', { dur: 0.6, gain: 0.25 }); cue(W('1990', 8), 'pop', { gain: 0.45 }); }
  // 14 · "they just stopped," he freezes, hand on chest... nothing. HIC crossed out; then a slow smile
  { const s0 = W('they', 8) - 0.08, ws = W('stopped', 8);
    add({ id: 'H14', at: s0, note: 'close push on the old farmer: he freezes, hand on chest, waiting... no hiccup; a HIC! card gets a red X; his face turns from shock to a slow smile', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); only(old); old.at(4.0, 0, -9.5);
      old.set({ mood: t > ws + 0.35 ? 'happy' : 'shock', armR: [70, -120], armL: [20, 10], look: [0, -0.2], blink: t > ws + 0.35 ? blink(t) : 0, bob: breathe(t) });
      shoot(fs, [old], V3(lerp(3.6, 3.9, k), 1.6, lerp(-7.0, -7.6, k)), null, V3(4.0, 1.4, -9.5), null, 0, { ...LKs, fov: 46, warm: 0.2 });
      blit(); haze(0.15, '255,170,150'); topShade(0.4);
      ctx.save(); ctx.translate(800, 560); const q = eob(clamp(lt / 0.25)); ctx.scale(q, q); ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-150, -80, 300, 160, 24); ctx.fill(); ctx.stroke(); ctx.restore();
      if (lt > 0.08) outlineText('HIC!', 800, 562, 90, '#FFD43B', 12, -0.1);
      if (t > ws) { const x = eo(clamp((t - ws) / 0.25)); ctx.save(); ctx.strokeStyle = '#FF2A2A'; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(660, 460); ctx.lineTo(660 + 280 * x, 460 + 200 * x); ctx.moveTo(940, 460); ctx.lineTo(940 - 280 * x, 460 + 200 * x); ctx.stroke(); ctx.restore(); }
    } });
    cue(s0, 'whoosh', { gain: 0.35 }); cue(W('stopped', 8), 'stamp', { gain: 0.6 }); cue(W('stopped', 8) + 0.4, 'ding', { gain: 0.4 }); }
  // 15 · LOOP "sixty-eight years after that hog." back in the barnyard by the hog, push into the cover framing
  { const s0 = W('sixty-eight', 8) - 0.08;
    add({ id: 'H15', at: s0, note: 'loop: the old farmer stands in the barnyard cover spot beside the hog, peaceful smile, no jolts; the camera pushes into the exact cover framing; red circle returns', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); only(old, pig); pig.at(2.1, 0, -6.6); pig.set({ mood: 'neutral', wiggle: t * 4 });
      old.at(0, 0, -5.3); old.set({ mood: 'happy', armL: [40, -30], armR: [70, -120], blink: blink(t + 0.5), bob: breathe(t), look: [0.3, 0] });
      shoot(fs, [old, pig], V3(lerp(1.2, 0, k), lerp(1.4, 1.6, k), lerp(-2.6, -3.2, k)), null, V3(lerp(0.5, 0, k), lerp(1.2, 1.32, k), -5.3), null, 0, { ...LKs, fov: 50, warm: 0.12 });
      blit(); topShade(0.5 + k * 0.1); const [cx, cy] = scr(V3(0, 1.15, -5.3)); redCircle(cx, cy, 170, 150, clamp((lt - 0.4) / 0.3));
      chip('68 YEARS', 540, 300, (lt - 0.1) / 0.25, { size: 64 });
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); cue(s0 + (T.dur - s0) * 0.35, 'riser', { dur: (T.dur - s0) * 0.65, gain: 0.45 }); }

  return { shots: S, cues: CUES };
}
