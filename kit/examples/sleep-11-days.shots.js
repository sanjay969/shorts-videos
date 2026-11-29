// WHAT HAPPENS IF YOU DON'T SLEEP FOR 11 DAYS (Randy Gardner, San Diego, Dec 1963 - Jan 1964) — Tall Tale 3D,
// series look: cool night grade in the den, warm dusk outside. Generic toons only (no likeness of real people).
import * as THREE from 'three';
import { ctx, clamp, lerp, eo, eio, eob, rnd } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { Toon, PROPS, INK } from './core/toon.js';
import { V3, talk, blink, hook, ribbon, pill, stamp, calCard, flash, tint, speedLines, stars, mark, makeShoot, P2 } from './jh.js';
import { redCircle, redArrow, bigNum, followBtn, zoomBlur, haze, topShade, smear } from './f19.js';
import { bubble } from './met.js';
import { den, sdStreet, sevens, wobble, zzz, spinClock } from './rg.js';
import { gesture } from './core/town.js';

const LOOKS = {
  randy: { body: '#D8584A', pattern: 'stripes', patCol: '#F4EFE4', hat: 'hair', hatCol: '#5A3A2A', neck: 'none' },
  f1: { body: '#4FB3A9', pattern: 'plain', hat: 'hair', hatCol: '#2A2630', neck: 'collar', neckCol: '#FFFFFF' },
  f2: { body: '#F2C230', pattern: 'vest', patCol: '#C89A20', hat: 'hair', hatCol: '#7A4A2A', neck: 'none', extra: ['glasses'] },
  doc: { body: '#F4EFE4', pattern: 'apron', patCol: '#FFFFFF', hat: 'hair', hatCol: '#8A8A96', neck: 'tie', neckCol: '#3C6FB6', extra: ['glasses'] },
  ghost: { body: '#2A2638', pattern: 'plain', hat: 'bowler', hatCol: '#16141E', neck: 'none' },
};
const mk = (k, o) => new Toon({ ...LOOKS[k], extra: [...(LOOKS[k].extra || [])] }, o);
const NIGHT = { warm: -0.01, sat: 1.08, vignette: 0.32 };
const LKn = { bloom: 0.12, bloomThreshold: 1.08, aperture: 0.00018, maxblur: 0.003, ...NIGHT };
const LKs = { bloom: 0.12, bloomThreshold: 1.08, aperture: 0.0001, maxblur: 0.003, warm: 0.05, sat: 1.12, vignette: 0.26 };
const GL = () => document.getElementById('gl');
const CUP = (g, x, y) => PROPS.cup(g, x, y);

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const W = (w, l) => Wd(w, l);
  const { shoot, cam: CAMR } = makeShoot(E);
  const scr = (v) => { const p = v.clone().project(CAMR); return [(p.x + 1) / 2 * 1080, (1 - p.y) / 2 * 1920]; };
  const shake = (t, t0, a = 0.06) => { const k = t - t0; if (k < 0 || k > 0.4) return V3(0, 0, 0); const f = (1 - k / 0.4) * a; return V3(Math.sin(k * 90) * f, Math.cos(k * 70) * f, 0); };
  const breathe = (t, o = 0) => Math.sin(t * 2.2 + o) * 3;

  // ── sets ──
  const D = den(E); const ds = D.scene;
  const randy = mk('randy'), f1 = mk('f1'), f2 = mk('f2'), doc = mk('doc');
  const sleeper = mk('randy'); sleeper.group.rotation.x = -Math.PI / 2;
  [randy, f1, f2, doc, sleeper].forEach((p) => { ds.add(p.group); p.tint('#F7F3FB'); });
  const quiltM = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.1, 1.55), new THREE.MeshStandardMaterial({ color: '#3C6FB6', roughness: 0.9 })); quiltM.position.set(-2.7, 0.74, -4.35); quiltM.castShadow = true; ds.add(quiltM);
  const denOnly = (...keep) => { D.cal.visible = true; [randy, f1, f2, doc, sleeper].forEach((p) => (p.group.visible = keep.includes(p))); quiltM.visible = keep.includes(sleeper); };
  const ST = sdStreet(E); const ss = ST.scene;
  const walker = mk('randy'), ghost = mk('ghost'); [walker, ghost].forEach((p) => ss.add(p.group)); walker.tint('#F0DCE4'); ghost.tint('#8A82A0');
  const streetOnly = (...keep) => [walker, ghost].forEach((p) => (p.group.visible = keep.includes(p)));

  // ═══ SHOTS ═══
  // 0 · COVER: Randy wide awake in the dark den, coffee cup, clock behind; 11 DAYS AWAKE
  { const wa = W('awake', 0); add({ id: 'S00', at: 0, note: 'COVER: dark night den, push-in on Randy (17, striped shirt) with huge shocked eyes, sweat, coffee cup; moon in the window, clock on the wall; text 11 DAYS / AWAKE; red circle on his eyes', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); denOnly(randy); D.morning(0); D.cal.set(11, 1); D.clk.set(3.2 + t * 0.4); D.pin.update(t);
      randy.at(0.5, 0, -3.7); randy.set({ mood: 'shock', sweat: 1, armR: [70, -60], holdR: CUP, v: 'cup', armL: [30, -20], look: [0, 0], blink: 0, bob: breathe(t) });
      const pk = eo(clamp((t - wa) / 0.12)); shoot(ds, [randy], V3(0.55, 1.72, lerp(-2.05, -2.3, k) - pk * 0.07).add(shake(t, wa, 0.02)), null, V3(0.5, 1.5, -3.7), null, 0, { ...LKn, fov: 50 - pk * 1, aperture: 0.00012 });
      blit(); topShade(0.6);
      const [ex, ey] = scr(V3(0.5, 1.5, -3.7)); redCircle(ex, ey, 150, 85, 1);
      hook(['11 DAYS', 'AWAKE'], 1, { y: 250, size: 165, hiLine: 0, hi: '#FFD43B' });
    } });
    cue(0, 'boom', { gain: 0.7 }); cue(0.05, 'heartbeat', { gain: 0.5 }); cue(W('awake', 0), 'thud', { gain: 0.5 }); }

  // 1 · "for eleven days," Randy paces, calendar flips 1 → 11, camera orbits, clock spins
  { const st = W('for', 0) - 0.06, en = W('and', 0) - 0.06;
    add({ id: 'S01', at: st, note: 'fast eased orbit around Randy pacing the den with his cup; the wall calendar flips DAY 1 to 11; 2D calendar cards fly off; clock hands spin', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); denOnly(randy); D.morning(0); const n = 1 + Math.floor(clamp(lt / (d * 0.9)) * 10); D.cal.set(n); D.clk.set(t * 6); D.pin.update(t);
      randy.at(lerp(-0.6, 0.9, k), 0, -3.6); randy.set({ mood: 'tired', legs: 'walk', phase: t * 7, armR: [70, -60], holdR: CUP, v: 'cup', armL: [25, 10], blink: blink(t), lean: 4 });
      const a = lerp(-0.55, 0.45, k); shoot(ds, [randy], V3(0.2 + Math.sin(a) * 3.4, 1.7, -3.6 + Math.cos(a) * 3.4), null, V3(0.2, 1.3, -4.2), null, 0, { ...LKn, fov: 50 });
      blit(); topShade(0.45);
      for (let i = 0; i < 4; i++) { const q = clamp((lt - i * d * 0.2) / 0.45); if (q <= 0 || q >= 1) continue; calCard('DAY', String(Math.min(11, 1 + i * 3)), lerp(540, 200 + i * 220, eo(q)), lerp(560, -200, eo(q)), 1 - q * 0.3, q * 2 - 1); }
      calCard('DAY', String(n), 540, 520, eob(clamp(lt / 0.2)) * 0.9, -0.05);
    } });
    cue(st, 'whoosh', { gain: 0.6 }); for (let i = 0; i < 4; i++) cue(st + i * (en - st) * 0.2 + 0.05, 'slide', { dur: 0.3, gain: 0.35 }); }

  // 2a · "and by day four," snap-zoom onto the wall calendar: DAY 4, red circle
  { const st = W('and', 0) - 0.06;
    add({ id: 'S02', at: st, note: 'whip push onto the wall calendar above the bed: DAY 4, red circle around it; Randy blurry in the foreground edge', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); denOnly(); D.morning(0); D.cal.set(4); D.clk.set(t * 6); D.pin.update(t);
      randy.at(-1.4, 0, -3.2); randy.set({ mood: 'worried', armL: [20, 10], armR: [20, 10], blink: blink(t), look: [-0.6, -0.4] });
      shoot(ds, [randy], V3(lerp(-1.0, -2.2, k), lerp(1.7, 2.05, k), lerp(-1.4, -3.4, k)), null, V3(-2.6, 2.2, -5.9), null, 0, { ...LKn, fov: 46, aperture: 0.00015 }, 2.6);
      blit(); zoomBlur(GL(), (1 - k) * 0.7, { cy: 800 }); topShade(0.35);
      const [cx, cy] = scr(V3(-2.6, 2.2, -5.88)); redCircle(cx, cy, 230, 270, clamp((lt - 0.15) / 0.3));
    } });
    cue(st, 'whoosh', { gain: 0.7 }); cue(st + 0.3, 'stamp', { gain: 0.5 }); }
  // 2b · "his brain started lying to him." Dutch roll, purple tint, wobble, Randy dizzy, ? marks
  { const st = W('his', 0) - 0.08, wl = W('lying', 0);
    add({ id: 'S03', at: st, note: 'Dutch-angle push on Randy going dizzy, the room tilts and wobbles with a purple tint, ? marks pop around his head; the lamp flickers', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); denOnly(randy); D.morning(0); D.cal.set(4); D.clk.set(t * 6); D.pin.update(t); D.lampL.intensity = 5 * (0.6 + 0.4 * Math.abs(Math.sin(t * 17)));
      randy.at(0.4, 0, -3.6); randy.set({ mood: t > wl ? 'dizzy' : 'worried', sweat: 1, ...gesture('head', t), blink: 0, bob: Math.sin(t * 5) * 8, lean: Math.sin(t * 3) * 6 });
      shoot(ds, [randy], V3(lerp(1.4, 0.9, k), lerp(1.3, 1.5, k), lerp(-1.4, -1.9, k)), null, V3(0.4, 1.35, -3.6), null, 0, { ...LKn, fov: 50, exposure: 0.9 }, undefined, Math.sin(t * 2.4) * 0.16);
      blit(); wobble(GL(), clamp((t - wl + 0.2) / 0.4) * 0.8, t); tint(0.7, '#6A3AA8'); topShade(0.4);
      [[230, 640], [850, 560], [800, 960]].forEach(([x, y], i) => mark('?', x, y, (lt - 0.25 - i * 0.3) / 0.25, i === 1 ? '#FF7AB6' : '#FFD43B'));
      D.lampL.intensity = 5;
    } });
    cue(st, 'riser', { dur: 1.6, gain: 0.6 }); cue(wl, 'boing', { gain: 0.4 }); [0.25, 0.55, 0.85].forEach((o) => cue(st + o, 'pop', { gain: 0.4 })); }

  // 3 · DRONE: "San Diego, 1963," dive over a dusk street of palms
  { const st = cut(1), wy = W('1963', 1);
    add({ id: 'S04', at: st, note: 'DRONE: fast descending dive from high over a dusk 1960s San Diego street lined with palms, shops and lamps; motion blur; ribbon SAN DIEGO, pill 1963', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); streetOnly();
      shoot(ss, [], V3(lerp(-3, 1.2, k), lerp(19, 6.5, k), lerp(34, 6, k)), null, V3(lerp(0, 0.5, k), lerp(4, 2.5, k), lerp(-30, -24, k)), null, 0, { ...LKs, fov: 54, aperture: 0 }, undefined, lerp(0.12, 0, k));
      blit(); zoomBlur(GL(), (1 - k) * 0.8, { cy: 1000 }); haze((1 - k) * 0.18, '255,200,180'); topShade(0.4);
      ribbon('SAN DIEGO', (lt - 0.1) / 0.3, 330, 88); pill('1963', (t - wy) / 0.25, 490, 'rgba(31,28,51,0.9)', 66);
    } });
    cue(st, 'whoosh', { dur: 1.2, gain: 0.9 }); cue(wy, 'pop', { gain: 0.5 }); }
  // 4 · "a science fair project." friends + Randy at the fair board
  { const st = W('science', 1) - 0.12;
    add({ id: 'S05', at: st, note: 'den, push-in: Randy proudly points at a tri-fold science fair board STAY AWAKE / 264 HRS?, two classmates with a clipboard grin; stamp SCIENCE FAIR', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); denOnly(randy, f2); D.morning(0); D.cal.set(1); D.clk.set(9 + t * 0.2); D.pin.update(t);
      randy.at(-1.2, 0, -4.6); randy.set({ mood: 'proud', armR: [100, -10], armL: [20, 10], blink: blink(t), bob: breathe(t) });
      f1.at(1.2, 0, -4.2); f1.set({ mood: 'happy', armL: [80, -60], holdL: P2.clip, v: 'c', armR: [20, 10], blink: blink(t, 1), bob: breathe(t, 1) });
      f2.at(0.6, 0, -4.5); f2.set({ mood: 'laugh', armR: [130, -20], armL: [80, -60], holdL: P2.clip, v: 'c', blink: blink(t, 2), bob: breathe(t, 2) });
      shoot(ds, [randy, f2], V3(lerp(-0.3, -0.35, k), 1.6, lerp(-0.1, -0.7, k)), null, V3(-0.35, 1.15, -5.0), null, 0, { ...LKn, fov: 56 });
      blit(); topShade(0.4); stamp(['SCIENCE FAIR'], (lt - 0.15) / 0.2, { y: 330, size: 92, col: '#3C6FB6' });
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + 0.15, 'stamp', { gain: 0.6 }); }

  // 5 · "Day three, he couldn't remember things." friend snaps fingers; Randy blank, ??? ; DAY 3
  { const st = cut(2), wr = W('remember', 2);
    add({ id: 'S06', at: st, note: 'orbit: friend snaps his fingers in front of Randy, who stares blankly scratching his head; speech bubble ??? ; calendar card DAY 3 slams in', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); denOnly(randy, f1); D.morning(0); D.cal.set(3); D.clk.set(2 + t * 0.2); D.pin.update(t);
      randy.at(0.0, 0, -3.8); randy.set({ mood: 'tired', armR: [150, -150], armL: [20, 10], blink: blink(t), look: [0.3, -0.2], bob: breathe(t) });
      f1.at(1.25, 0, -3.6); f1.set({ mood: 'worried', armL: Math.sin(t * 9) > 0 ? [95, -10] : [95, -30], armR: [20, 10], blink: blink(t, 1), talk: talk(t) });
      const a = lerp(0.5, -0.1, k); shoot(ds, [randy, f1], V3(0.62 + Math.sin(a) * 3.9, 1.55, -3.7 + Math.cos(a) * 3.9), null, V3(0.62, 1.25, -3.7), null, 0, { ...LKn, fov: 48 });
      blit(); topShade(0.4); calCard('DAY', '3', 540, 420, eob(clamp(lt / 0.2)) * 0.95, -0.06);
      bubble('???', (t - wr) / 0.25, 360, 760, { size: 90, tail: 1 });
    } });
    cue(st, 'slam', { gain: 0.6 }); cue(W('remember', 2), 'pop', { gain: 0.5 }); [0.3, 0.6, 0.9, 1.2].forEach((o) => cue(st + o, 'tock', { gain: 0.3 })); }

  // 6 · "Day four, a street sign" Randy walks down the dusk street toward a green street sign
  { const st = cut(3);
    add({ id: 'S07', at: st, note: 'dusk street, tracking dolly: Randy shuffles along the road, staring at a green PALM ST sign on a pole under a palm; calendar card DAY 4', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); streetOnly(walker); ST.sign.visible = true;
      walker.at(2.0, 0, lerp(-6.0, -6.6, k)); walker.set({ mood: 'tired', legs: 'walk', phase: t * 6, armL: [15, 10], armR: [15, 10], look: [0.6, -0.1], blink: blink(t), lean: 5 });
      shoot(ss, [walker], V3(lerp(0.2, 0.8, k), 1.7, lerp(-2.6, -3.4, k)), null, V3(2.6, 1.5, -8.2), null, 0, { ...LKs, fov: 50 });
      blit(); topShade(0.4); calCard('DAY', '4', 540, 400, eob(clamp(lt / 0.2)) * 0.9, 0.05);
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(st + 0.05, 'slam', { gain: 0.5 }); }
  // 7 · "became a person." the sign turns into a dark stranger; Randy jumps; wobble; red circle
  { const st = W('became', 3) - 0.05, wp = W('person', 3) - 0.08;
    add({ id: 'S08', at: st, note: 'punch-in past Randy: at "person" the street sign wobbles and turns into a dark stranger in a bowler hat standing in its place; Randy jumps in shock; red circle; purple wobble', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const on = t >= wp; streetOnly(walker, ...(on ? [ghost] : [])); ST.sign.visible = !on;
      walker.at(1.5, 0, -6.6); walker.set({ mood: on ? 'shock' : 'tired', legs: on && t < wp + 0.3 ? 'jump' : 'stand', armL: on ? [140, -60] : [15, 10], armR: on ? [140, -60] : [15, 10], sweat: on ? 1 : 0, look: [0.7, -0.1], blink: 0 });
      ghost.at(3.3, 0, -8.0); ghost.group.scale.setScalar(lerp(0.6, 1, eob(clamp((t - wp) / 0.25)))); ghost.set({ mood: 'neutral', armL: [8, 6], armR: [8, 6], look: [-0.5, 0] });
      shoot(ss, [walker, ghost], V3(lerp(0.0, 0.5, k), 1.65, lerp(-3.4, -4.2, k)).add(shake(t, wp, 0.05)), null, V3(2.4, 1.35, -8.0), null, 0, { ...LKs, fov: 46 });
      blit(); if (on) { wobble(GL(), clamp(1 - (t - wp) / 0.6) * 0.9, t); tint(0.5, '#6A3AA8'); }
      topShade(0.4); const [gx, gy] = scr(V3(3.3, 1.2, -8.0)); redCircle(gx, gy, 120, 230, clamp((t - wp - 0.1) / 0.25)); if (on) mark('!', 340, 600, (t - wp) / 0.2);
    } });
    cue(st, 'riser', { dur: 0.7, gain: 0.5 }); cue(W('person', 3) - 0.08, 'boom', { gain: 0.8 }); }

  // 8 · "But on day ten, he still" the sleep scientist arrives by the pinball machine; DAY 10
  { const st = cut(4), wt = W('ten', 4);
    add({ id: 'S09', at: st, note: 'crane down in the den: a sleep scientist in a white lab coat and glasses walks in beside a glowing pinball machine, smug, arms crossed; calendar card DAY 10', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); denOnly(randy, doc); D.morning(0); D.cal.set(10); D.clk.set(t * 0.2); D.pin.update(t);
      doc.at(lerp(0.0, 1.2, eo(clamp(lt / 0.7))), 0, -3.7); doc.set({ mood: 'smug', legs: lt < 0.7 ? 'walk' : 'stand', phase: t * 8, armL: [70, -110], armR: [70, -110], blink: blink(t, 1), bob: breathe(t) });
      randy.at(2.2, 0, -3.55); randy.set({ mood: 'sly', armL: [40, -40], armR: [40, -40], blink: blink(t), look: [-0.5, 0], bob: breathe(t, 2) });
      shoot(ds, [randy, doc], V3(lerp(1.0, 1.4, k), lerp(2.6, 1.75, k), lerp(-0.1, -0.5, k)), null, V3(1.6, 1.25, -4.3), null, 0, { ...LKn, fov: 56 });
      blit(); topShade(0.45); calCard('DAY', '10', 540, 400, eob(clamp((t - wt + 0.1) / 0.2)) * 0.9, -0.05); pill('SLEEP SCIENTIST', (lt - 0.6) / 0.25, 620, 'rgba(31,28,51,0.9)', 54);
    } });
    cue(st, 'riser', { dur: 1.2, gain: 0.5 }); cue(wt - 0.1, 'slam', { gain: 0.6 }); }
  // 9 · "beat a sleep scientist at pinball." Randy plays like crazy, WINNER flashes, scientist shocked
  { const st = W('beat', 4) - 0.1, wpb = W('pinball', 4);
    add({ id: 'S10', at: st, note: 'side push on the pinball machine: Randy hammers the flippers, lights flash, the backglass flashes WINNER!; the scientist behind him gasps; impact stars; stamp WINNER', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); denOnly(randy, doc); D.morning(0); D.cal.set(10); D.pin.update(t, t > wpb ? 1 : 0);
      randy.at(1.95, 0, -4.15); randy.set({ mood: t > wpb ? 'laugh' : 'angry', armL: [85 + Math.sin(t * 30) * 10, -20], armR: [85 + Math.cos(t * 30) * 10, -20], lean: 8, blink: 0, bob: Math.sin(t * 25) * 4 });
      doc.at(0.75, 0, -4.1); doc.set({ mood: t > wpb ? 'shock' : 'worried', sweat: t > wpb ? 1 : 0, armL: t > wpb ? [150, -120] : [40, -30], armR: t > wpb ? [150, -120] : [40, -30], blink: blink(t, 1) });
      shoot(ds, [randy, doc], V3(lerp(0.35, 0.5, k), 1.6, lerp(-0.5, -0.9, k)).add(shake(t, wpb, 0.04)), null, V3(1.45, 1.15, -4.3), null, 0, { ...LKn, fov: 50 });
      blit(); topShade(0.45); if (t > wpb) { stars(620, 700, (t - wpb) / 0.6); stamp(['WINNER'], (t - wpb) / 0.2, { y: 330, size: 110, col: '#2E8A5A' }); flash((1 - (t - wpb) / 0.12) * 0.3, '#FFE08A'); }
    } });
    cue(st, 'zip', { gain: 0.4 }); [0.15, 0.35, 0.55, 0.75].forEach((o) => cue(st + o, 'tock', { gain: 0.4 })); cue(W('pinball', 4), 'ding', { gain: 0.8 }); cue(W('pinball', 4) + 0.05, 'stamp', { gain: 0.5 }); }

  // 10 · "Day eleven, counting down from a hundred by sevens," numbers pop 100 93 86 79 72
  { const st = cut(5), en = W('stopped', 5) - 0.1, wh = W('hundred', 5);
    add({ id: 'S11', at: st, note: 'slow push: exhausted Randy sits on the end of his bed counting on his fingers while the scientist holds a clipboard; numbers 100, 93, 86, 79, 72 pop in one by one; calendar DAY 11', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); denOnly(randy, doc); D.morning(0); D.cal.set(11); D.cal.visible = false; D.clk.set(4 + t * 0.2); D.pin.update(t);
      randy.at(-2.7, 0.3, -3.5); randy.set({ mood: 'tired', legs: 'sit', ...(t < wh ? { armL: [150, -30], armR: [150, -30], talk: 0.8 } : { ...gesture('count', t), talk: talk(t) }), blink: blink(t), bob: breathe(t) + (t < wh ? Math.sin(t * 6) * 6 : 0) });
      doc.at(-1.0, 0, -3.3); doc.set({ mood: 'neutral', armR: [80, -60], holdR: P2.clip, v: 'c', armL: [20, 10], blink: blink(t, 1), look: [-0.5, 0] });
      const a = lerp(0.55, -0.15, k); shoot(ds, [randy, doc], V3(-2.45 + Math.sin(a) * 2.9, lerp(1.6, 1.35, k), -3.6 + Math.cos(a) * 2.9), null, V3(-2.45, 1.15, -3.6), null, 0, { ...LKn, fov: 50 }, undefined, lerp(0.05, -0.03, k));
      blit(); topShade(0.45); calCard('DAY', '11', 540, 420, eob(clamp(lt / 0.2)) * 0.9 * (1 - clamp((t - wh + 0.15) / 0.15)), 0.05); 
      const n = clamp((t - wh) / (en - wh)) * 4.6 + (t > wh - 0.05 ? 1 : 0); sevens(Math.min(n, 5), { y: 270 });
    } });
    cue(st, 'slam', { gain: 0.5 }); [0, 1, 2, 3, 4].forEach((i) => cue(W('hundred', 5) - 0.05 + i * (W('stopped', 5) - 0.1 - W('hundred', 5)) / 4.6, 'pop', { gain: 0.5 })); }
  // 11 · "he stopped at sixty-five, and forgot why." 65 lands, everything freezes; Randy goes blank; orbit
  { const st = W('stopped', 5) - 0.1, w65 = W('sixty-five', 5), wf = W('forgot', 5);
    add({ id: 'S12', at: st, note: 'orbit close on Randy: 65 slams in yellow and the counting stops; red circle on 65; at "forgot" his eyes go dizzy, a giant ? pops, the room wobbles', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); denOnly(randy, doc); D.morning(0); D.cal.set(11); D.cal.visible = false; D.clk.set(4.3); D.pin.update(t);
      randy.at(-2.7, 0.3, -3.5); randy.set({ mood: t > wf ? 'dizzy' : 'tired', legs: 'sit', armL: [20, 10], armR: t > wf ? [150, -150] : [20, 10], blink: blink(t), bob: breathe(t) });
      doc.at(-1.0, 0, -3.3); doc.set({ mood: t > wf ? 'worried' : 'neutral', armR: [80, -60], holdR: P2.clip, v: 'c', armL: [20, 10], blink: blink(t, 1), look: [-0.5, 0] });
      const a = lerp(-0.35, 0.3, k); shoot(ds, [randy, doc], V3(-2.5 + Math.sin(a) * 2.9, 1.4, -3.5 + Math.cos(a) * 2.9), null, V3(-2.5, 1.15, -3.5), null, 0, { ...LKn, fov: 48 });
      blit(); if (t > wf) { wobble(GL(), 0.6, t); tint(0.5, '#6A3AA8'); } topShade(0.45);
      sevens(t > w65 - 0.05 ? 6 : 5, { y: 270, red: 5 }); redCircle(840, 445, 170, 120, clamp((t - w65) / 0.3)); mark('?', 300, 820, (t - wf) / 0.25);
    } });
    cue(W('sixty-five', 5) - 0.05, 'slam', { gain: 0.7 }); cue(W('forgot', 5), 'boing', { gain: 0.4 }); }

  // 12 · Follow: friend points at the viewer
  { const st = cut(6);
    add({ id: 'S13', at: st, note: 'den: the friend with glasses turns to camera and points at the viewer; FOLLOW FOR MORE button gets pressed', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); denOnly(f2); D.morning(0); D.pin.update(t);
      f2.at(0.3, 0, -3.9); f2.set({ mood: 'happy', armR: [95, 0], armL: [20, 10], talk: talk(t), blink: blink(t), bob: breathe(t) });
      shoot(ds, [f2], V3(lerp(0.6, 0.4, k), 1.55, lerp(-1.3, -1.7, k)), null, V3(0.3, 1.35, -3.9), null, 0, { ...LKn, fov: 48 });
      blit(); topShade(0.35); followBtn(lt / 0.35 + (lt > 0.7 ? (lt - 0.7) * 1.4 : 0), t, 360);
    } });
    cue(st, 'pop', { gain: 0.6 }); cue(st + 1.0, 'ding', { gain: 0.6 }); }

  // 13 · "He slept fourteen hours" crane over Randy asleep in bed, Zzz, clock spins 14 HOURS
  { const st = cut(7);
    add({ id: 'S14', at: st, note: 'top-down crane over Randy fast asleep under the blue quilt; Z z z drift up; a 2D clock spins through 14 HOURS', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); denOnly(sleeper); D.morning(clamp(lt / d) * 0.5); D.pin.update(t);
      sleeper.at(-2.7, 0.69, -3.75); sleeper.set({ mood: 'tired', blink: 1, armL: [10, 10], armR: [10, 10] });
      shoot(ds, [], V3(-2.7, lerp(3.25, 2.9, k), lerp(-3.2, -3.5, k)), null, V3(-2.7, 0.7, -4.7), null, 0, { ...LKn, fov: 56 }, undefined, lerp(0.1, -0.05, k));
      blit(); topShade(0.35); zzz(t, 420, 560); spinClock(clamp(lt / 0.25) * 0.62, lt * 9.3, { x: 780, y: 860 });
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + 0.1, 'chirp', { dur: 1.2, gain: 0.25 }); }
  // 14 · "and woke up fine," morning light, Randy sits up and stretches, happy
  { const st = W('woke', 7) - 0.1;
    add({ id: 'S15', at: st, note: 'morning: warm sun floods through the window, Randy sits on his bed stretching with a big happy grin; pill WOKE UP FINE', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); denOnly(randy); D.morning(1); D.pin.update(t); D.cal.set(12);
      randy.at(-2.7, 0.3, -3.5); randy.set({ mood: 'happy', legs: 'sit', ...gesture('cheer', t), blink: blink(t), bob: breathe(t) });
      shoot(ds, [randy], V3(lerp(-1.2, -1.6, k), 1.45, lerp(-1.3, -1.6, k)), null, V3(-2.5, 1.1, -3.7), null, 0, { ...LKn, warm: 0.06, fov: 50, exposure: 1.05 });
      blit(); flash((1 - lt / 0.2) * 0.35, '#FFF2D0'); topShade(0.3); pill('WOKE UP FINE', (lt - 0.1) / 0.25, 330, 'rgba(31,28,51,0.9)', 66);
    } });
    cue(st, 'sparkle', { dur: 1.0, gain: 0.5 }); }
  // 15 · "but please, don't try it, because" Randy wags a finger; lights drop to night; push into the cover framing
  { const st = W('please', 7) - 0.12;
    add({ id: 'S16', at: st, note: 'loop: Randy wags a finger at the viewer (DON\'T TRY IT); the room drops back to night and the camera pushes in, ending on the cover framing', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); denOnly(randy); const night = clamp((lt - d * 0.45) / (d * 0.3)); D.morning(1 - night); D.cal.set(night > 0.5 ? 11 : 12, night > 0.5 ? 1 : 0); D.clk.set(3.2); D.pin.update(t);
      randy.at(0.5, 0, -3.7); const done = t > Le(7); randy.set({ mood: done ? 'shock' : 'angry', armR: done ? [70, -60] : [95 + Math.sin(t * 14) * 12, -40], holdR: done ? CUP : undefined, v: done ? 'cup' : 'n', armL: done ? [30, -20] : [20, 10], blink: done ? 0 : blink(t), talk: done ? 0 : talk(t), bob: breathe(t) });
      shoot(ds, [randy], V3(lerp(1.0, 0.55, k), lerp(1.55, 1.72, k), lerp(-0.6, -2.05, k)), null, V3(lerp(0.55, 0.5, k), lerp(1.42, 1.5, k), -3.7), null, 0, { ...LKn, fov: lerp(52, 50, k), aperture: 0.00012 });
      blit(); zoomBlur(GL(), clamp((lt - d * 0.6) / (d * 0.4)) * 0.7, { cy: 900 }); topShade(0.45 + night * 0.1);
      pill("DON'T TRY IT", lt / 0.25, 330, 'rgba(200,40,58,0.92)', 70);
    } });
    cue(st, 'slam', { gain: 0.5 }); cue(st + (T.dur - st) * 0.45, 'riser', { dur: (T.dur - st) * 0.55, gain: 0.6 }); }

  return { shots: S, cues: CUES };
}
