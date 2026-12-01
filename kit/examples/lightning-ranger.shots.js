// LIGHTNING HIT THIS RANGER 7 TIMES (Roy Sullivan, Shenandoah National Park, Virginia: strikes 1942, 1969, 1970, 1972,
// 1973, 1976, 1977; survived all seven; lifetime odds ~1 in 15,300 per NOAA). Generic toon, no likeness.
import * as THREE from 'three';
import { ctx, clamp, lerp, eo, eio, eob, rnd } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { Toon, PROPS, INK } from './core/toon.js';
import { V3, talk, blink, hook, ribbon, pill, stamp, flash, tint, speedLines, stars, mark, makeShoot, confetti } from './jh.js';
import { redCircle, redArrow, bigNum, followBtn, zoomBlur, haze, topShade, smear } from './f19.js';
import { gesture } from './core/town.js';
import { navyGround, tornPaper, chip, sticker, yearFlip, outlineText } from './hic.js';
import { ridge, bolt2D, boltIcon, tally, oddsCrowd, rodHold, canHold, smoke } from './rng.js';

const LOOKS = {
  roy: { body: '#7A8A5A', pattern: 'jacket', patCol: '#5E6E44', hat: 'ranger', hatCol: '#B8946A', band: '#4A3A2A', neck: 'tie', neckCol: '#3A2A22' },
  pal: { body: '#5C8FD6', pattern: 'plain', hat: 'cap', hatCol: '#D8343F', neck: 'collar', neckCol: '#FFFFFF', extra: ['glasses'] },
};
const mk = (k, o) => new Toon({ ...LOOKS[k], extra: [...(LOOKS[k].extra || [])] }, o);
const LKs = { bloom: 0.12, bloomThreshold: 1.08, aperture: 0.00012, maxblur: 0.003, warm: -0.04, sat: 1.05, vignette: 0.34, exposure: 1.12 };
const GL = () => document.getElementById('gl');

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const W = (w, l) => Wd(w, l);
  const { shoot, cam: CAMR } = makeShoot(E);
  const scr = (v) => { const p = v.clone().project(CAMR); return [(p.x + 1) / 2 * 1080, (1 - p.y) / 2 * 1920]; };
  const shake = (t, t0, a = 0.06) => { const k = t - t0; if (k < 0 || k > 0.45) return V3(0, 0, 0); const f = (1 - k / 0.45) * a; return V3(Math.sin(k * 90) * f, Math.cos(k * 70) * f, 0); };
  const breathe = (t, o = 0) => Math.sin(t * 2.2 + o) * 3;
  const R = ridge(E), rs = R.scene;
  const roy = mk('roy'), pal = mk('pal'); rs.add(roy.group, pal.group);
  const only = (...k) => { [roy, pal].forEach((p) => (p.group.visible = k.includes(p))); };
  const drv = mk('roy', { height: 1.5 }); drv.at(...R.truck.seat); R.truck.add(drv.group); drv.blob && (drv.blob.visible = false);
  // a strike: k = 1 at t0 for 0.12 s, then flickers out by 0.45 s
  const sk = (t, t0) => { const d = t - t0; if (d < 0 || d > 0.45) return 0; return d < 0.12 ? 1 : (Math.sin(d * 80) > 0 ? 1 : 0.4) * (1 - (d - 0.12) / 0.33); };
  const strike = (t, t0, target, seed, cam, b = R.bolt) => { const k = sk(t, t0); b.strike(target.clone().add(V3(rnd(seed) * 10 - 5, 60, -10)), target, seed, k); return k; };
  const render = (people, from, at, look, t, f = 0, roll = 0, fx = null, focus) => { R.key.aim(at.x, at.z); shoot(rs, people, from, null, at, null, 0, look, focus, roll); };
  const pre = (t, from, f, fx) => { CAMR.position.copy(from); R.update(t, CAMR, f, 1, fx); };
  const HOME = V3(0, 0, -4);
  const royCover = (t, s = {}) => { roy.at(HOME.x, 0, HOME.z); roy.set({ mood: 'shock', armL: [150, -10], armR: [150, -10], blink: blink(t + 1.6), bob: breathe(t), look: [0, -0.4], sweat: 1, ...s }); };

  // ═══ SHOTS ═══
  // 0 · COVER: ranger on the storm summit, a bolt slams down right behind him, he throws his arms up; HIT 7 TIMES
  { const sh = 'H';
    add({ id: 'R00', at: 0, note: 'COVER: stormy Blue Ridge summit, purple-grey sky; ranger (olive jacket, campaign hat) arms up in shock as a huge white bolt cracks down just behind him; hook HIT 7 TIMES; strike tally 7 bolts', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); only(roy); royCover(t); const sl = eo(clamp(lt / 0.35));
      const from = V3(Math.sin(t * 0.9) * 0.08, 1.35, HOME.z + lerp(3.4, 3.0, sl) - k * 0.15); const f = t < 0.5 ? 0.15 : sk(t, 1.0) * 0.4;
      R.bolt.strike(V3(), V3(), 1, 0); pre(t, from, f, V3(-1.5, 3, HOME.z - 3));
      render([roy], from, V3(0.0, 1.55, HOME.z), { ...LKs, fov: 54 }, t);
      blit(); topShade(0.6); bolt2D(860, -60, 800, 1250, 7, t < 0.55 ? 1 : sk(t, 1.0), 13);
      hook(['HIT', '7 TIMES'], 1, { y: 290, size: 175, hiLine: 1, hi: '#FFD43B' });
    } });
    cue(0, 'boom', { gain: 0.9 }); cue(0.05, 'thud', { gain: 0.6 }); cue(1.0, 'boom', { gain: 0.45 }); }

  // 1 · DRONE "Virginia park ranger": fly over the layered blue ridges in the storm, dive to the summit; chip SHENANDOAH · VA
  { const s0 = W('Virginia', 0) - 0.1;
    add({ id: 'DRONE1', at: s0, note: 'DRONE: fast fly-over of layered Blue Ridge mountains in blue haze and rain, lightning flicker on the horizon, diving down to the ranger on the bald summit; zoom blur; chip SHENANDOAH, VIRGINIA', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); only(roy); roy.at(HOME.x, 0, HOME.z); roy.set({ mood: 'neutral', legs: 'walk', phase: t * 4, armL: [20, 10], armR: [20, 10], blink: blink(t), look: [0, 0.4] });
      const from = V3(lerp(-60, -3, k), lerp(55, 4.5, k), lerp(70, 5, k)), at = V3(lerp(0, HOME.x, k), lerp(-10, 1.2, k), lerp(-40, HOME.z, k));
      const fl = sk(t, s0 + 0.35); R.bolt.strike(V3(-80, 80, -160), V3(-70, -30, -150), 3, fl); pre(t, from, fl * 0.4, V3(-60, 10, -120));
      render([roy], from, at, { ...LKs, fov: 56, aperture: 0 }, t, 0, lerp(0.2, 0, k));
      blit(); zoomBlur(GL(), (1 - k) * 0.6, { cy: 1100 }); haze((1 - k) * 0.2, '170,180,210'); topShade(0.5);
      chip('SHENANDOAH, VIRGINIA', 540, 320, (lt - 0.15) / 0.25, { size: 50 });
    } });
    cue(s0, 'whoosh', { dur: 1.3, gain: 0.9 }); cue(s0 + 0.35, 'thud', { gain: 0.35 }); }
  // 2 · "and he survived every one." he dusts himself off, smug; the 7-bolt tally fills; SURVIVED 7/7
  { const s0 = W('and', 0) - 0.08, wo = W('every', 0) + 0.25;
    add({ id: 'R02', at: s0, note: 'medium orbit: the ranger dusts off his jacket and gives a smug thumbs-up, hat smoking; the 7-bolt tally lights one by one; SURVIVED 7/7', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); only(roy); roy.at(HOME.x, 0, HOME.z); roy.set({ mood: 'smug', armR: [110 + Math.sin(t * 6) * 6, -150], armL: [40 + Math.sin(t * 9) * 15, -60], blink: blink(t), bob: breathe(t) });
      const a = lerp(-0.5, 0.2, k), from = V3(Math.sin(a) * 2.7, lerp(1.7, 1.5, k), HOME.z + Math.cos(a) * 2.7); pre(t, from, 0, null); R.bolt.strike(V3(), V3(), 1, 0);
      render([roy], from, V3(0, 1.25, HOME.z), { ...LKs, fov: 50 }, t);
      blit(); topShade(0.5); smoke(...scr(V3(0, 1.9, HOME.z)), t, 0.8, 4); tally(lerp(0, 7, clamp(lt / (wo - s0))), lt / 0.2, { y: 330, label: t > wo ? 'SURVIVED 7 / 7' : '' });
    } });
    cue(s0, 'whoosh', { gain: 0.5 }); for (let i = 0; i < 7; i++) cue(s0 + (wo - s0) * i / 7 + 0.05, 'tock', { gain: 0.3 }); cue(wo + 0.05, 'ding', { gain: 0.5 }); }

  // 3 · "In 1942," crane up the wooden fire lookout tower; a bolt hits its roof
  { const s0 = cut(1), wy = W('1942', 1);
    add({ id: 'R03', at: s0, note: 'low crane up the wooden fire lookout tower in rain; a bolt hits its roof with a flash and shake; pill 1942; the ranger is up in the cabin', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); only(roy); const tp = R.tower.position, top = R.tower.top; roy.at(tp.x + 0.3, top + 0.1, tp.z + 0.4); roy.set({ mood: 'shock', armL: [140, -10], armR: [140, -10], blink: 0, sweat: 1 });
      const from = V3(tp.x + lerp(5, 3.5, k), lerp(1.2, 5.5, k), tp.z + lerp(8, 7, k)).add(shake(t, wy + 0.2, 0.1)); const f = strike(t, wy + 0.2, V3(tp.x, top + 3.3, tp.z), 11); pre(t, from, f, V3(tp.x, top + 4, tp.z + 2));
      render([roy], from, V3(tp.x, lerp(4, top + 1.2, k), tp.z), { ...LKs, fov: 54 }, t, 0, lerp(-0.06, 0.03, k));
      blit(); topShade(0.5); flash(f * 0.4, '#DDE6FF'); pill('1942', (t - wy) / 0.25, 330, 'rgba(31,28,51,0.9)', 76); chip('FIRE TOWER', 540, 470, (t - wy - 0.25) / 0.25, { size: 46 });
    } });
    cue(s0, 'whoosh', { gain: 0.5 }); cue(W('1942', 1) + 0.2, 'boom', { gain: 0.85 }); }
  // 4 · "it blew a hole in his shoe." close on his smoking shoe with a hole; he hops on one foot; red circle
  { const s0 = W('blew', 1) - 0.08, ws = W('shoe', 1);
    add({ id: 'R04', at: s0, note: 'at the foot of the tower, low angle: the ranger hops on one foot holding the other, his shoe smoking with a burnt hole; red circle on the shoe; HOLE chip', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); only(roy); const tp = R.tower.position, top = R.tower.top; const hop = Math.abs(Math.sin(t * 7)) * 0.12;
      roy.at(tp.x + 1.6, hop, tp.z + 3.0); roy.set({ mood: 'angry', legs: 'jump', armL: [60, -80], armR: [100, -40], lean: Math.sin(t * 7) * 6, blink: blink(t), sweat: 1 });
      const from = V3(tp.x + lerp(2.4, 2.9, k), lerp(0.7, 0.9, k), tp.z + lerp(5.6, 5.2, k)); pre(t, from, 0, null); R.bolt.strike(V3(), V3(), 1, 0);
      render([roy], from, V3(tp.x + 1.6, 0.85, tp.z + 3.0), { ...LKs, fov: 52 }, t);
      blit(); topShade(0.45); const [fx, fy] = scr(V3(tp.x + 1.6, 0.12 + hop, tp.z + 3.0)); smoke(fx, fy, t, 1, 5); redCircle(fx, fy - 20, 150, 90, (t - ws + 0.15) / 0.3); chip('BURNT HOLE', 540, 330, (t - ws) / 0.25, { bg: '#FF3B30', fg: '#FFFFFF' });
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); cue(s0 + 0.15, 'boing', { gain: 0.35 }); cue(W('shoe', 1), 'pop', { gain: 0.5 }); }

  // 5 · "In 1969," the green park truck on the mountain road in rain; bolt hits a pine beside it
  { const s0 = cut(2), wy = W('1969', 2);
    add({ id: 'R05', at: s0, note: 'tracking shot beside the green park truck on the wet mountain road in rain; a bolt strikes the pine right next to it; flash; pill 1969', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); only(); const tk = R.truck; tk.position.set(10.5, 0, lerp(-6, 1, k)); drv.set({ mood: 'neutral', legs: 'sit', armL: [70, -50], armR: [70, -50], blink: blink(t) });
      const from = V3(lerp(5.5, 6.5, k), 2.2, tk.position.z + lerp(6, 4, k)); const f = strike(t, wy + 0.25, V3(13.5, 0, tk.position.z + 1.5), 21); pre(t, from, f, V3(13, 3, tk.position.z + 2));
      render([drv], from, V3(10.5, 1.2, tk.position.z), { ...LKs, fov: 52 }, t, 0, 0.03);
      blit(); speedLines(0.25, 3); topShade(0.5); flash(f * 0.45, '#DDE6FF'); pill('1969', (t - wy) / 0.25, 330, 'rgba(31,28,51,0.9)', 76);
    } });
    cue(s0, 'whoosh', { gain: 0.6 }); cue(s0 + 0.05, 'chug', { dur: 1.2, gain: 0.3 }); cue(W('1969', 2) + 0.25, 'boom', { gain: 0.8 }); }
  // 6 · "it burned his eyebrows off inside his truck." windshield close-up: the ranger in the cab, wide eyes, smoke from his brow
  { const s0 = W('burned', 2) - 0.08, we = W('eyebrows', 2);
    add({ id: 'R06', at: s0, note: 'push-in through the truck windshield: the ranger at the wheel, eyes wide, smoke curling off his forehead where his eyebrows were; red arrow + NO EYEBROWS chip; Dutch tilt', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); only(); const tk = R.truck; tk.position.set(10.5, 0, 1); drv.set({ mood: 'shock', legs: 'sit', armL: [70, -50], armR: [70, -50], blink: 0, sweat: 1, look: [0, -0.2] });
      const from = V3(lerp(11.5, 11.0, k), 2.15, lerp(4.6, 3.7, k)); pre(t, from, sk(t, s0) * 0.3, null); R.bolt.strike(V3(), V3(), 1, 0);
      render([drv], from, V3(10.85, 1.45, 1.45), { ...LKs, fov: 44 }, t, 0, lerp(0.1, 0.05, k));
      blit(); topShade(0.45); const [hx, hy] = scr(V3(10.85, 1.85, 1.45)); smoke(hx, hy, t, 1, 6);
      redArrow(hx + 230, hy - 60, Math.PI * 0.85, (t - we) / 0.25, 170); chip('NO EYEBROWS', 540, 330, (t - we + 0.05) / 0.25, { bg: '#FF3B30', fg: '#FFFFFF' });
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); cue(W('eyebrows', 2), 'pop', { gain: 0.5 }); cue(W('truck', 2), 'thud', { gain: 0.35 }); }

  // 6b · "inside his truck." side orbit: the truck stopped on the road, smoke drifting out of the open cab, rain
  { const s0 = W('inside', 2) - 0.08;
    add({ id: 'R06b', at: s0, note: 'side orbit outside the stopped park truck in the rain: smoke drifts out of the cab, the dazed ranger visible at the wheel; distant flicker', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); only(); const tk = R.truck; tk.position.set(10.5, 0, 1); drv.set({ mood: 'dizzy', legs: 'sit', armL: [70, -50], armR: [70, -50], blink: 0 });
      const a = lerp(-1.25, -0.85, k), from = V3(10.5 + Math.sin(a) * 5.2, lerp(2.6, 2.1, k), 1 + Math.cos(a) * 5.2); const fl = sk(t, s0 + 0.5) * 0.5; R.bolt.strike(V3(40, 80, -60), V3(36, -10, -50), 23, fl); pre(t, from, fl, V3(30, 10, -40));
      render([drv], from, V3(10.5, 1.3, 1.0), { ...LKs, fov: 50 }, t);
      blit(); topShade(0.45); const [hx, hy] = scr(V3(10.5, 1.9, 0.6)); smoke(hx, hy, t, 1, 7);
    } });
    cue(s0, 'whoosh', { gain: 0.45 }); cue(s0 + 0.5, 'thud', { gain: 0.3 }); }

  // 7 · "Then in his yard," front yard by his house: bolt hits the power pole, he leaps with his watering can
  { const s0 = cut(3), wy = W('yard', 3);
    add({ id: 'R07', at: s0, note: 'his front yard (white house, fence, power pole): a bolt hits the pole transformer, sparks; the ranger with a watering can jumps in shock; quick whip in', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); only(roy); roy.at(-4.4, 0, 6.8); const f = strike(t, wy, V3(-6.2, 5.6, 7.5), 31); const j = t > wy + 0.05 && t < wy + 0.45;
      roy.set({ mood: t > wy ? 'shock' : 'happy', legs: j ? 'jump' : 'stand', armR: [90, -60], holdR: canHold, armL: t > wy ? [150, -20] : [20, 10], blink: t > wy ? 0 : blink(t), sweat: t > wy ? 1 : 0 });
      const from = V3(lerp(-1.0, -1.5, k), 1.7, lerp(10.2, 9.7, k)).add(shake(t, wy, 0.09)); pre(t, from, f, V3(-6, 5, 8.5));
      render([roy], from, V3(-5.0, 2.6, 6.8), { ...LKs, fov: 56 }, t);
      blit(); smear(GL(), (1 - clamp(lt / 0.18)) * 0.8, -1); topShade(0.45); flash(f * 0.4, '#DDE6FF'); if (t > wy) { const [px, py] = scr(V3(-6.2, 5.2, 7.5)); stars(px, py, (t - wy) / 0.5); }
      pill('1970', (lt - 0.1) / 0.25, 330, 'rgba(31,28,51,0.9)', 70);
    } });
    cue(s0, 'whoosh', { gain: 0.6 }); cue(W('yard', 3), 'boom', { gain: 0.8 }); cue(W('yard', 3) + 0.1, 'sparkle', { dur: 0.4, gain: 0.4 }); }
  // 8 · "and three more times on duty." COLLAGE: navy ground, torn paper strike log, ranger sticker, 3 bolts slam + SURVIVED stamps
  { const s0 = W('three', 3) - 0.08, wd = W('duty', 3);
    add({ id: 'R08', at: s0, note: 'COLLAGE B-ROLL on navy: a torn-paper STRIKE LOG with typed years, a white-bordered sticker of the ranger, three white bolts slam down one after another, each line gets a red SURVIVED stamp; parallax push', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); only(roy); royCover(t, { mood: 'worried' }); const from = V3(0, 1.5, HOME.z + 2.6); pre(t, from, 0, null); R.bolt.strike(V3(), V3(), 1, 0);
      render([roy], from, V3(0, 1.3, HOME.z), { ...LKs, fov: 42 }, t);
      navyGround(1, t); ctx.save(); ctx.translate(540, 700); ctx.scale(1 + k * 0.06, 1 + k * 0.06); ctx.translate(-540, -700);
      tornPaper(600, 620, 760, 600, lt / 0.22, ['1942  tower', '1969  truck', '1970  yard', '1972  ranger station', '1973  on patrol', '1976  on a trail'], { head: 'STRIKE LOG', size: 44, seed: 5, rot: 0.03 });
      sticker(GL(), 300, 380, 480, 760, 230, 880, 260, (lt - 0.1) / 0.25, -0.08);
      const hits = [0.25, 0.6, 0.95].map((o) => s0 + o * (wd - s0 + 0.25) / 0.95);
      hits.forEach((h, i) => { bolt2D(380 + i * 220, -40, 520 + i * 160, 700 + i * 90, 50 + i, sk(t, h), 12); if (t > h) stamp(['SURVIVED'], clamp((t - h) / 0.2), { x: 820, y: 690 + i * 57, size: 36, rot: -0.12 }); });
      ctx.restore(); flash(hits.reduce((a, h) => Math.max(a, sk(t, h)), 0) * 0.25, '#DDE6FF');
    } });
    cue(s0, 'slide', { dur: 0.3, gain: 0.5 }); [0.25, 0.6, 0.95].forEach((o) => { const h = W('three', 3) - 0.08 + o * (W('duty', 3) + 0.17 - W('three', 3)) / 0.95; cue(h, 'boom', { gain: 0.45 }); cue(h + 0.05, 'stamp', { gain: 0.4 }); }); }

  // 9 · MID-HOOK "So why him?" he stares up at the swirling sky, shrugging; ? marks; Dutch
  { const s0 = cut(4);
    add({ id: 'R09', at: s0, note: 'MID-HOOK: very low Dutch angle up at the ranger on the summit, he looks up at the boiling sky and shrugs; distant flicker; ? marks pop', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); only(roy); roy.at(HOME.x, 0, HOME.z); roy.set({ mood: 'worried', ...gesture('shrug', t), look: [0, -0.8], blink: blink(t) });
      const from = V3(lerp(-0.2, -0.4, k), 0.45, HOME.z + lerp(2.4, 2.0, k)); const fl = sk(t, s0 + 0.3) * 0.5; R.bolt.strike(V3(-30, 80, -120), V3(-28, -10, -110), 9, fl); pre(t, from, fl, V3(-20, 20, -60));
      render([roy], from, V3(0.0, 1.9, HOME.z), { ...LKs, fov: 58 }, t, 0, lerp(-0.2, -0.14, k));
      blit(); topShade(0.4); [[220, 520, '#FFD43B'], [860, 470, '#FF3B30'], [780, 840, '#FFD43B']].forEach(([x, y, c], i) => mark('?', x, y, (lt - 0.03 - i * 0.16) / 0.18, c));
    } });
    cue(s0, 'whoosh', { gain: 0.5 }); [0.03, 0.19, 0.35].forEach((o) => cue(s0 + o, 'pop', { gain: 0.4 })); }

  // 10 · "Your lifetime odds are about one in fifteen thousand." crowd grid of tiny people builds, one lit yellow, zoom in; counter
  { const s0 = cut(5), wo = W('one', 5);
    add({ id: 'R10', at: s0, note: 'MOTION GRAPHIC on navy: a huge grid of tiny people icons builds in a wave; one glows yellow; the camera zooms into it as 1 IN 15,000 slams in (NOAA lifetime odds)', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); navyGround(1, t); oddsCrowd(lt / 0.5 + 0.15, lerp(0, 0.22, clamp(lt / (wo - s0))) + 0.78 * clamp((t - wo) / (d - (wo - s0))), t); ctx.save(); ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 8); chip('YOU?', 540, 1080, (lt - 0.3) / 0.25, { size: 50, bg: '#FFD43B' }); ctx.restore();
      bigNum('1 IN 15,000', (t - wo - 0.1) / 0.3, { y: 300, size: 120, col: '#FFD43B', label: 'LIFETIME ODDS' });
      if (t > wo) bolt2D(700, -40, 560 + 160 * 0, 620, 77, sk(t, wo + 0.6), 10);
    } });
    cue(s0, 'zip', { dur: 0.8, gain: 0.4 }); cue(W('one', 5) + 0.1, 'slam', { gain: 0.7 }); cue(W('one', 5) + 0.6, 'boom', { gain: 0.4 }); }

  // 11 · "But Roy spent forty years on Shenandoah's ridges," DRONE 2: slow high orbit over the ridges, ranger tiny on the summit; 1936 → 1977
  { const s0 = cut(6), wf = W('forty', 6);
    add({ id: 'DRONE2', at: s0, note: 'DRONE: high sweeping orbit over the layered Blue Ridge summits in haze, the ranger a tiny figure walking the bald top with the lookout tower; year counter 1936 → 1977; chip 40 YEARS', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); only(roy); roy.at(lerp(-1, 1, k), 0, HOME.z); roy.set({ mood: 'neutral', legs: 'walk', phase: t * 4, armL: [20, 10], armR: [20, 10], blink: blink(t) });
      const a = lerp(0.9, 0.2, k), from = V3(Math.sin(a) * 34, lerp(26, 18, k), HOME.z + Math.cos(a) * 34); const fl = sk(t, s0 + 1.1) * 0.6; R.bolt.strike(V3(60, 90, -90), V3(55, -18, -80), 13, fl); pre(t, from, fl, V3(50, 10, -70));
      render([roy], from, V3(0, -2, HOME.z - 4), { ...LKs, fov: 50, aperture: 0 }, t, 0, lerp(0.06, 0, k));
      blit(); haze(0.12, '170,180,210'); topShade(0.5); yearFlip(1936, 1977, (lt - 0.1) / (d - 0.3), { y: 300, label: 'ON DUTY' }); chip('40 YEARS', 540, 470, (t - wf) / 0.25, { size: 56 });
      const [rx, ry] = scr(V3(roy.group.position.x, 1, HOME.z)); redCircle(rx, ry, 70, 70, (lt - 0.4) / 0.3);
    } });
    cue(s0, 'whoosh', { dur: 1.4, gain: 0.7 }); cue(W('forty', 6), 'pop', { gain: 0.45 }); cue(s0 + 1.1, 'thud', { gain: 0.35 }); }
  // 12 · "right where storms hit." bolts crack down on the ridge tops all around him as he walks, he ducks; storm wall
  { const s0 = W('right', 6) - 0.08, ws = W('storms', 6);
    add({ id: 'R12', at: s0, note: 'wide low tracking shot: the ranger walks the summit in rain as bolts crack down on the ridges behind him, left and right; he ducks; STORM COUNTRY chip', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); only(roy); roy.at(lerp(-1.5, 0.3, k), 0, HOME.z); roy.set({ mood: t > ws ? 'worried' : 'neutral', legs: 'walk', phase: t * 5, armL: t > ws ? [150, -100] : [20, 10], armR: t > ws ? [150, -100] : [20, 10], blink: blink(t), sweat: t > ws ? 1 : 0 });
      const h1 = ws - 0.05, h2 = ws + 0.45; const f1 = sk(t, h1), f2 = sk(t, h2);
      R.bolt.strike(V3(-30, 80, -70), V3(-26, -12, -60), 41, f1); R.bolt2.strike(V3(40, 80, -60), V3(34, -14, -55), 43, f2);
      const from = V3(lerp(-2.6, -0.6, k), 0.8, HOME.z + 2.9).add(shake(t, h1, 0.05)); pre(t, from, Math.max(f1, f2) * 0.7, V3(0, 20, -40));
      render([roy], from, V3(roy.group.position.x + 0.5, 1.8, HOME.z - 2), { ...LKs, fov: 58 }, t);
      blit(); bolt2D(180, -60, 230, 880, 41, f1, 11); bolt2D(900, -60, 860, 860, 43, f2, 11); topShade(0.5); chip('STORM COUNTRY', 540, 320, (t - ws) / 0.25, { size: 52, bg: '#FF3B30', fg: '#FFFFFF' });
    } });
    cue(W('storms', 6) - 0.05, 'boom', { gain: 0.8 }); cue(W('storms', 6) + 0.45, 'boom', { gain: 0.6 }); }

  // 13 · Follow: ranger's buddy points at the viewer; FOLLOW button
  { const s0 = cut(7);
    add({ id: 'FOLLOW', at: s0, note: 'summit: the ranger points at the viewer, grinning; FOLLOW FOR MORE button pops and gets pressed; slow push', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); only(roy); roy.at(HOME.x, 0, HOME.z); roy.set({ mood: 'happy', armR: [95, 0], armL: [20, 10], talk: talk(t), blink: blink(t), bob: breathe(t) });
      const from = V3(lerp(0.6, 0.3, k), 1.55, HOME.z + lerp(2.9, 2.4, k)); pre(t, from, 0, null); R.bolt.strike(V3(), V3(), 1, 0);
      render([roy], from, V3(0, 1.35, HOME.z), { ...LKs, fov: 48 }, t);
      blit(); topShade(0.35); followBtn(lt / 0.35 + (lt > 0.6 ? (lt - 0.6) * 1.4 : 0), t, 360);
    } });
    cue(s0, 'pop', { gain: 0.6 }); cue(s0 + 0.95, 'ding', { gain: 0.6 }); }

  // 14 · "The seventh hit him fishing in 1977," trout pool: he casts, a bolt hits him, flash, his hat smoking
  { const s0 = cut(8), wf = W('fishing', 8), wy = W('1977', 8);
    add({ id: 'R14', at: s0, note: 'mountain trout pool in rain: the ranger casts his rod; a bolt strikes him on "fishing" with a white flash and shake; pill 1977 + STRIKE 7', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); only(roy); const P = V3(1.0, 0, 5.6); roy.at(P.x, 0, P.z); const hit = t > wf + 0.05;
      roy.set({ mood: hit ? 'shock' : 'happy', armR: hit ? [150, -20] : [80, -60], holdR: hit ? null : rodHold(t), armL: hit ? [150, -20] : [40, -40], legs: hit && t < wf + 0.5 ? 'jump' : 'stand', blink: hit ? 0 : blink(t), sweat: hit ? 1 : 0 });
      const from = V3(lerp(-0.9, -0.5, k), lerp(1.5, 1.35, k), lerp(3.3, 3.6, k)).add(shake(t, wf + 0.05, 0.1)); const f = strike(t, wf + 0.05, V3(P.x, 1.9, P.z), 61); pre(t, from, f, V3(P.x, 3, P.z - 1));
      render([roy], from, V3(P.x + 0.3, 1.2, P.z), { ...LKs, fov: 52 }, t);
      blit(); topShade(0.5); flash(f * 0.25, '#EEF2FF'); pill('1977', (t - wy) / 0.25, 330, 'rgba(31,28,51,0.9)', 76); chip('STRIKE 7', 540, 470, (t - wf) / 0.25, { size: 54, bg: '#FFD43B' });
    } });
    cue(s0, 'whoosh', { gain: 0.5 }); cue(s0 + 0.1, 'zip', { dur: 0.4, gain: 0.3 }); cue(W('fishing', 8) + 0.05, 'boom', { gain: 0.9 }); }
  // 15 · LOOP "and Roy walked away again." he strolls back up to the summit, hat smoking, smug; camera returns to the cover framing; tally 7/7
  { const s0 = W('and', 8) - 0.08;
    add({ id: 'R15', at: s0, note: 'loop: the ranger strolls back to the summit cover spot with his rod over his shoulder, hat smoking, smug grin; the camera settles into the exact cover framing; tally 7/7 SURVIVED', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); only(roy); const w = clamp(lt / (d * 0.7)); roy.at(lerp(1.6, HOME.x, eo(w)), 0, lerp(-1.5, HOME.z, eo(w)));
      roy.set({ mood: 'smug', legs: w < 1 ? 'walk' : 'stand', phase: t * 5, armR: [150, -150], holdR: rodHold(t, 0.5), armL: [20, 10], blink: blink(t + 0.4), bob: breathe(t) });
      const from = V3(lerp(1.4, Math.sin(t * 0.9) * 0.08, k), lerp(1.5, 1.35, k), lerp(1.2, HOME.z + 3.0, k)); const fl = t > T.dur - 0.5 ? 0.15 : 0; R.bolt.strike(V3(), V3(), 1, 0); pre(t, from, fl, V3(-1.5, 3, HOME.z - 3));
      render([roy], from, V3(lerp(1.0, 0.0, k), lerp(1.3, 1.55, k), lerp(-2.0, HOME.z, k)), { ...LKs, fov: 54 }, t);
      blit(); topShade(0.5 + k * 0.1); bolt2D(860, -60, 800, 1250, 7, fl > 0 ? 1 : 0, 13); smoke(...scr(V3(roy.group.position.x, 1.95, roy.group.position.z)), t, 0.7, 4); tally(7, (lt - 0.2) / 0.25, { y: 330, label: 'SURVIVED 7 / 7' });
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); cue(s0 + 0.4, 'ding', { gain: 0.4 }); cue(s0 + (T.dur - s0) * 0.35, 'riser', { dur: (T.dur - s0) * 0.65 - 0.5, gain: 0.45 }); cue(T.dur - 0.5, 'thud', { gain: 0.4 }); }

  return { shots: S, cues: CUES };
}
