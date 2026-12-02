// WHAT HAPPENS IF YOUR SPACESUIT FAILS — Jim LeBlanc, 14 Dec 1966, NASA Manned Spacecraft Center (Houston), vacuum
// chamber suit test: the hose pressurizing his suit came loose; ~120,000 ft equivalent; ~14 s conscious; saliva on his
// tongue began to bubble; repressurization began within ~15 s; no lasting harm. Generic toon, generic chamber, no logos.
// Look (2 Dec variety): dark steel-blue chamber, cold white light, red alarm; first-person visor POV; countdown 14 -> 0.
import * as THREE from 'three';
import { ctx, clamp, lerp, eo, eio, eob, rnd } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { V3, blink, makeShoot } from './jh.js';
import { followBtn, zoomBlur, haze, topShade, smear } from './f19.js';
import { chip } from './hic.js';
import { chamber, campus, SuitToon, steelGround, timer, visor, frostJet, airStreaks, bubbles, altMeter, vesselCard, mythCard, clockCard, sourceTag, coverWords } from './vac.js';

const LKc = { bloom: 0.12, bloomThreshold: 1.08, aperture: 0.00012, maxblur: 0.003, warm: -0.1, sat: 0.95, vignette: 0.42, exposure: 1.18 };
const LKd = { bloom: 0.12, bloomThreshold: 1.08, aperture: 0, maxblur: 0.003, warm: -0.06, sat: 1.0, vignette: 0.3, exposure: 1.25 };
const GL = () => document.getElementById('gl');
const flashA = (a, col = '#FFFFFF') => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.fillStyle = col; ctx.fillRect(0, 0, 1080, 1920); ctx.restore(); };

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const W = (w, l) => Wd(w, l);
  const { shoot, cam: CAMR } = makeShoot(E);
  const scr = (v) => { const p = v.clone().project(CAMR); return [(p.x + 1) / 2 * 1080, (1 - p.y) / 2 * 1920]; };
  const shake = (t, t0, a = 0.05, d = 0.45) => { const k = t - t0; if (k < 0 || k > d) return V3(0, 0, 0); const f = (1 - k / d) * a; return V3(Math.sin(k * 90) * f, Math.cos(k * 70) * f, 0); };
  const breathe = (t) => Math.sin(t * 2.2) * 3;

  // ── sets ──
  const C = chamber(E), cs = C.scene; const jim = new SuitToon({ height: 1.85 }); cs.add(jim.group); jim.at(0, 0.25, 0);
  const D = campus(E), ds = D.scene;
  const EYE = V3(0, 1.82, 0.05);
  const BLACK = Le(6) - 0.15;                                         // "went black"
  const left = (t) => 14 * clamp(1 - t / BLACK);                       // countdown 14 -> 0
  const T0 = (t, s = {}) => timer(left(t), 1, { y: 200, size: 110, ...s });
  // chest attach point for the facing angle of the camera
  const chest = (camPos) => { const p = jim.group.position; const a = Math.atan2(camPos.x - p.x, camPos.z - p.z); const lx = 0.064, lz = 0.06; return V3(p.x + Math.cos(a) * lx + Math.sin(a) * lz, p.y + 1.012, p.z - Math.sin(a) * lx + Math.cos(a) * lz); };
  const hoseAt = (camPos, loose, t) => C.setHose(chest(camPos), loose, t);
  const pov = (t, k, look = {}) => { jim.group.visible = false; const sh = shake(t, 0, 0.03, 1.2); const from = EYE.clone().add(V3(Math.sin(t * 1.7) * 0.02, Math.sin(t * 2.3) * 0.015, 0)).add(sh); C.setHose(V3(0.1, 1.2, 0.2), 1, t);
    shoot(cs, [], from, null, V3(lerp(0.2, 0, k), lerp(1.55, 1.7, k), -5), null, 0, { ...LKc, fov: 62, aperture: 0, ...look }); jim.group.visible = true; };

  // ═══ SHOTS ═══
  // 0 · COVER (POV): inside the helmet, gloves fly up, frost bursts from the chest, red alarm, timer 0:14, 14 SECONDS
  { add({ id: 'C00', at: 0, note: 'COVER POV inside the bubble helmet: dark steel chamber, red alarm beacon, porthole glow ahead; two white gloves jerk up into view, white frost jet bursts up from the chest; timer 0:14 top; "14 SECONDS" one line bottom third', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); C.setAlarm(t + 0.17, true); pov(t, k); blit();
      { const w = Math.sin(t * 9) * 60, nx = 780 + w, ny = 1230 + Math.cos(t * 7) * 40; ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = '#1F1C33'; ctx.lineWidth = 64; ctx.beginPath(); ctx.moveTo(1120, 1960); ctx.quadraticCurveTo(1000 - w, 1500, nx, ny); ctx.stroke();
        ctx.strokeStyle = '#C8B060'; ctx.lineWidth = 50; ctx.stroke(); ctx.translate(nx, ny); ctx.rotate(-0.9 + w * 0.004); ctx.fillStyle = '#D8D8D0'; ctx.strokeStyle = '#1F1C33'; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-40, -70, 80, 90, 10); ctx.fill(); ctx.stroke(); ctx.restore(); }
      frostJet(560, 1960, -1.62, 1.6, t + 0.4, 900); frostJet(470, 1960, -1.85, 1.2, t + 0.9, 700); const up = eob(clamp(lt / 0.35 + 0.55));
      visor(t, { hands: [[lerp(150, 250, up), lerp(1900, 1500, up), 0.35, 1.05], [lerp(930, 830, up), lerp(1900, 1520, up), -0.3, 1.05]], fog: 0.08 });
      T0(t, { y: 230, size: 140 }); coverWords('14 SECONDS', 1, { y: 1470, size: 150 });
    } });
    cue(0, 'boom', { gain: 0.8 }); cue(0.05, 'alarm', { dur: 2.4, gain: 0.35 }); cue(0.1, 'zip', { dur: 0.7, gain: 0.5 }); }

  // 1 · "and you have fourteen seconds." low push on the suited man, hose whipping on the floor, frost from the chest
  { const s0 = W('and', 0) - 0.08;
    add({ id: 'C01', at: s0, note: 'low angle push-in on the suited man on the test stand, arms up in shock; the loose yellow hose whips on the grated floor; frost jet from his chest; red alarm sweeps the steel wall', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); C.setAlarm(t, true); jim.set({ mood: 'shock', armL: [140 + Math.sin(t * 7) * 8, -40], armR: [130, -30], blink: blink(t + 1), bob: breathe(t), sweat: 1, lean: -4 });
      const from = V3(lerp(1.6, 1.1, k), 0.75, lerp(3.4, 2.4, k)).add(shake(t, s0, 0.04)); hoseAt(from, 0.4 + k * 0.6, t);
      shoot(cs, [jim], from, null, V3(0, 1.45, 0), null, 0, { ...LKc, fov: 50 }); blit(); smear(GL(), (1 - clamp(lt / 0.2)) * 0.7, -1);
      const [cx, cy] = scr(chest(from)); frostJet(cx, cy, -0.6, 1, t, 300); topShade(0.45); T0(t);
    } });
    cue(s0, 'whoosh', { gain: 0.55 }); }

  // 2 · DRONE "Houston, 1966." night fly-over of a space-centre campus, dive toward the chamber building
  { const s0 = L(1) - 0.06;
    add({ id: 'DRONE', at: s0, note: 'DRONE: night fly-over of a generic space-centre campus (lit lab blocks, a tall building with a steel test cylinder + dome, red beacon), fast descending dive with zoom blur; chips HOUSTON, TEXAS / DEC 14, 1966', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const from = V3(lerp(-120, -46, k), lerp(110, 44, k), lerp(150, 62, k)), at = V3(0, lerp(0, 20, k), 0);
      shoot(ds, [], from, null, at, null, 0, { ...LKd, fov: 52 }, undefined, lerp(0.12, 0, k)); blit(); zoomBlur(GL(), (1 - k) * 0.6, { cy: 900 }); haze((1 - k) * 0.12, '120,150,210'); topShade(0.5);
      chip('HOUSTON, TEXAS', 540, 470, (lt - 0.05) / 0.25, { size: 52, bg: '#DDE8F2' }); chip('DEC 14, 1966', 540, 590, (t - W('1966.', 1)) / 0.25, { size: 46, bg: '#7FE6FF', rot: 0.03 }); T0(t);
    } });
    cue(s0, 'whoosh', { dur: 1.3, gain: 0.9 }); cue(W('1966.', 1), 'pop', { gain: 0.4 }); }

  // 3 · "It happened to NASA's Jim LeBlanc." before: calm, thumbs-up on the stand; orbit; name chip
  { const s0 = W('happened', 1) - 0.1;
    add({ id: 'C03', at: s0, note: 'BEFORE the failure: the suited test subject stands calm on the stand and gives a thumbs-up toward the porthole, cold white light, hose attached to his chest; slow orbit; chip JIM LeBLANC, NASA SUIT TEST', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); C.setAlarm(t, false); jim.set({ mood: 'happy', armR: [lerp(30, 150, eob(clamp(lt / 0.35))), -20], armL: [20, 10], blink: blink(t), bob: breathe(t), look: [-0.3, 0] });
      const a = lerp(0.55, 0.15, k), from = V3(Math.sin(a) * 3.2, lerp(1.9, 1.6, k), Math.cos(a) * 3.2); hoseAt(from, 0, t);
      shoot(cs, [jim], from, null, V3(0, 1.3, 0), null, 0, { ...LKc, fov: 48, warm: -0.06 }); blit(); topShade(0.45);
      chip('JIM LeBLANC', 540, 960, (t - W('jim', 1)) / 0.25, { size: 58, bg: '#FFFFFF' }); chip('NASA SUIT TEST', 540, 1060, (t - W('jim', 1) - 0.12) / 0.25, { size: 40, bg: '#7FE6FF', rot: 0.03 }); T0(t);
    } });
    cue(s0, 'whoosh', { gain: 0.45 }); cue(W('jim', 1), 'pop', { gain: 0.4 }); }

  // 4 · "His air hose popped loose" ECU on the chest port: the nozzle pops off and whips; frost
  { const s0 = L(2) - 0.06, wp = W('popped', 2);
    add({ id: 'C04', at: s0, note: 'EXTREME CLOSE-UP on the chest unit: the yellow hose nozzle snaps off the port on "popped", whips away; white frost blasts out; camera jolts', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); C.setAlarm(t, t > wp); jim.set({ mood: t > wp ? 'shock' : 'neutral', armL: [20, 10], armR: [20, 10], blink: blink(t), bob: 0 });
      const loose = clamp((t - wp) / 0.9); const from = V3(lerp(0.75, 0.62, k), lerp(1.35, 1.3, k), lerp(1.25, 1.0, k)).add(shake(t, wp, 0.05)); hoseAt(from, loose, t);
      const c = chest(from); shoot(cs, [jim], from, null, c.clone().add(V3(-0.05, 0.08, 0)), null, 0, { ...LKc, fov: 40, aperture: 0.0002 }); blit();
      if (t > wp) { const [cx, cy] = scr(c); frostJet(cx, cy, -0.4, (t - wp) / 0.3, t, 520); flashA((1 - clamp((t - wp) / 0.15)) * 0.35); }
      topShade(0.4); chip('AIR HOSE', 540, 470, (t - W('hose', 2)) / 0.25, { size: 54, bg: '#FFD43B' }); T0(t);
    } });
    cue(wp, 'slam', { gain: 0.6 }); cue(wp + 0.02, 'zip', { dur: 0.9, gain: 0.5 }); cue(wp, 'alarm', { dur: 2.0, gain: 0.3 }); }

  // 5 · "inside a vacuum chamber." crane up and out: tiny figure in the huge ribbed chamber
  { const s0 = W('inside', 2) - 0.08;
    add({ id: 'C05', at: s0, note: 'fast crane UP and back inside the huge ribbed steel chamber: the tiny suited figure on the stand below, cold strip lights, red alarm washing the walls; chip VACUUM CHAMBER', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); C.setAlarm(t, true); jim.set({ mood: 'shock', armL: [120, -30], armR: [140, -20], blink: blink(t), sweat: 1 });
      const from = V3(lerp(1.6, 2.6, k), lerp(2.2, 6.6, k), lerp(2.8, 4.4, k)); hoseAt(from, 1, t);
      shoot(cs, [jim], from, null, V3(0, lerp(1.2, 0.4, k), lerp(0, -0.6, k)), null, 0, { ...LKc, fov: 62, aperture: 0 }); blit(); topShade(0.4);
      chip('VACUUM CHAMBER', 540, 470, (t - W('vacuum', 2)) / 0.25, { size: 54, bg: '#DDE8F2' }); T0(t);
    } });
    cue(s0, 'whoosh', { dur: 0.8, gain: 0.6 }); cue(W('vacuum', 2), 'pop', { gain: 0.4 }); }

  // 6 · MID-HOOK "So what does vacuum do to your body?" altitude meter 0 -> 120,000 ft, ~0.1 psi; source tag
  { const s0 = L(3) - 0.06;
    add({ id: 'G06', at: s0, note: 'MOTION GRAPHIC on dark steel grid: altitude meter bar shoots up past SEA LEVEL and JETLINER 35,000 to EDGE OF SPACE, counter 0 -> 120,000 FEET, EQUIVALENT, then ~0.1 PSI; source tag Guinness World Records', draw(lt, d, t, blit) {
      steelGround(1, t); ctx.save(); const z = 1 + eio(clamp(lt / d)) * 0.05; ctx.translate(540, 700); ctx.scale(z, z); ctx.translate(-540, -700); altMeter(lt / (d * 0.95), t, { y: 700 }); ctx.restore();
      sourceTag('Source: Guinness World Records', clamp((lt - 0.4) / (d + 0.6))); T0(t, { y: 110, size: 70 });
    } });
    cue(s0, 'riser', { dur: 1.2, gain: 0.5 }); cue(s0 + 1.1, 'slam', { gain: 0.55 }); }

  // 7 · "Your blood won't boil. Your veins keep it under pressure." vessel card: NO stamp, pressure arrows
  { const s0 = L(4) - 0.06, wn = W("won't", 4);
    add({ id: 'G07', at: s0, note: 'MOTION GRAPHIC: cyan body outline with pulsing red vessels; BLOOD BOILS? title, red NO stamp slams on "won\'t"; yellow pressure arrows squeeze in on "veins"; slow push + slight rotate', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); steelGround(1, t); ctx.save(); ctx.translate(540, 780); ctx.scale(0.86 + k * 0.05, 0.86 + k * 0.05); ctx.rotate(lerp(-0.02, 0.015, k)); ctx.translate(-540, -780);
      vesselCard(lt / 0.25, t, (t - wn) / 0.4, (t - W('veins', 4)) / 0.6, { y: 800 }); ctx.restore(); T0(t, { y: 110, size: 70 });
    } });
    cue(s0, 'whoosh', { gain: 0.45 }); cue(wn, 'stamp', { gain: 0.6 }); cue(W('veins', 4), 'heartbeat', { dur: 2.0, gain: 0.45 }); }

  // 8 · "But the spit on your tongue does." ECU on his face in the helmet: shock, bubbles at the mouth
  { const s0 = L(5) - 0.06;
    add({ id: 'C08', at: s0, note: 'CLOSE-UP inside the bubble helmet: his face in shock, mouth open, small cyan bubbles fizzing up from his tongue; helmet starts to fog; slow push, Dutch tilt', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); C.setAlarm(t, true); jim.set({ mood: 'shock', talk: 0.9, armL: [20, 10], armR: [30, 10], blink: 0, sweat: 1, fog: lerp(0.05, 0.3, k) });
      const from = V3(lerp(0.6, 0.45, k), 1.8, lerp(2.2, 1.85, k)); hoseAt(from, 1, t);
      shoot(cs, [jim], from, null, V3(0, 1.8, 0), null, 0, { ...LKc, fov: 34, aperture: 0.0002 }, undefined, lerp(0.02, 0.09, k)); blit();
      const [mx, my] = scr(V3(0, 1.66, 0.02)); bubbles(mx, my, (t - W('tongue', 5)) / 0.3, t, { n: 18, spread: 110, rise: 240 }); bubbles(mx, my - 20, (t - W('tongue', 5)) / 0.3, t * 1.3 + 0.4, { n: 8, spread: 60, rise: 160 }); topShade(0.4); T0(t);
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); cue(W('tongue', 5), 'bubbles', { dur: 2.4, gain: 0.7 }); }

  // 9 · "LeBlanc felt it bubble." POV: bubbles + fog + tunnel vision closing
  { const s0 = W('leblanc', 5) - 0.08;
    add({ id: 'C09', at: s0, note: 'POV again: the view fogs and the edges darken (tunnel vision), bubbles drift up across the lower visor, the gloves sag down; timer near 0:03', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); C.setAlarm(t, true); pov(t, 0.5 + k * 0.5, { exposure: lerp(1.15, 0.95, k) }); blit(); bubbles(540, 1500, 1, t, { n: 22, spread: 520, rise: 700 });
      visor(t, { hands: [[lerp(260, 200, k), lerp(1560, 1780, k), lerp(0.3, 0.6, k), 1], [lerp(830, 900, k), lerp(1580, 1800, k), lerp(-0.3, -0.6, k), 1]], fog: lerp(0.3, 0.6, k), dark: lerp(0.15, 0.55, k) }); T0(t);
    } });
    cue(s0, 'heartbeat', { dur: 2.2, gain: 0.6 }); }

  // 10 · "Then everything went black." iris closes to black; timer hits 0:00
  { const s0 = L(6) - 0.06;
    add({ id: 'C10', at: s0, note: 'POV blackout: the vignette closes like an iris to full black on "black"; only the red timer glows and slides to centre, ticking to 0:00, pulsing; deliberate 1 s beat', draw(lt, d, t, blit) {
      const k = clamp((t - W('black.', 6) + 0.25) / 0.4); C.setAlarm(t, true); pov(t, 1, { exposure: 0.9 }); blit(); visor(t, { fog: 0.6, dark: lerp(0.6, 1, k) });
      const p = 0.5 + 0.5 * Math.sin(t * 10); timer(left(t), 1, { y: lerp(200, 860, eio(k)), size: lerp(110, 190, eio(k)), col: k > 0.5 ? `rgb(255,${Math.round(40 + 40 * p)},40)` : '#FF3B30' });
    } });
    cue(W('black.', 6), 'boom', { gain: 0.55 }); }

  // 11 · "The real danger isn't exploding." myth card: YOU'D EXPLODE -> FALSE
  { const s0 = L(7) - 0.06, wi = W("isn't", 7);
    add({ id: 'G11', at: s0, note: "COLLAGE on dark steel: torn paper card MYTH: YOU'D EXPLODE slides in with a tilt; red FALSE stamp slams on \"isn't\"; slow push", draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); steelGround(1, t); ctx.save(); ctx.translate(540, 640); ctx.scale(1 + k * 0.06, 1 + k * 0.06); ctx.translate(-540, -640); mythCard(lt / 0.25, (t - wi) / 0.35, { y: 640 }); ctx.restore();
    } });
    cue(s0, 'slide', { dur: 0.4, gain: 0.5 }); cue(wi, 'stamp', { gain: 0.7 }); }

  // 12 · "It's the clock." clock card: ~15 s awake, ~2 min without air
  { const s0 = W("it's", 7) - 0.08;
    add({ id: 'G12', at: s0, note: 'MOTION GRAPHIC: big clock dial whips in; cyan arc ~15 SEC AWAKE, then red ring ~2 MIN WITHOUT AIR; second hand sweeping; tick sounds', draw(lt, d, t, blit) {
      steelGround(1, t); clockCard(lt / 0.2, t, lt / (d * 0.9), { y: 680 });
    } });
    cue(s0, 'whoosh', { gain: 0.5 }); for (let i = 0; i < 6; i++) cue(s0 + 0.1 + i * 0.17, 'tock', { gain: 0.35 }); }

  // 13 · "Subscribe for tomorrow's what-if." he's slumped on the stand; crane down; SUBSCRIBE
  { const s0 = L(8) - 0.06;
    add({ id: 'C13', at: s0, note: 'high crane DOWN onto the man slumped sitting on the test stand, eyes shut, helmet fogged, hose on the floor, red alarm still sweeping; SUBSCRIBE button pops and gets pressed', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); C.setAlarm(t, true); jim.set({ mood: 'tired', legs: 'sit', armL: [12, 6], armR: [12, 6], blink: 1, lean: 10, fog: 0.55 });
      const from = V3(lerp(1.0, 1.5, k), lerp(5.2, 3.4, k), lerp(2.2, 2.9, k)); hoseAt(from, 1, t);
      shoot(cs, [jim], from, null, V3(0, 0.8, 0), null, 0, { ...LKc, fov: 52 }); blit(); topShade(0.5); followBtn((lt - 0.15) / 0.35 + (lt > 0.7 ? (lt - 0.7) * 1.6 : 0), t, 400);
    } });
    cue(s0, 'whoosh', { gain: 0.45 }); cue(s0 + 1.0, 'ding', { gain: 0.5 }); }

  // 14 · "Air started rushing back in within fifteen seconds," vents blast air, alarm off; source tag
  { const s0 = L(9) - 0.06;
    add({ id: 'C14', at: s0, note: 'wide low angle: white air streaks blast from the ceiling vents toward the slumped man, the red alarm cuts out, cold light brightens; chips AIR BACK IN / IN UNDER 15 SEC; source tag NASA account / Guinness', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); C.setAlarm(t, lt < 0.4); jim.set({ mood: 'tired', legs: 'sit', armL: [12, 6], armR: [12, 6], blink: 1, lean: lerp(10, 6, k), fog: lerp(0.55, 0.3, k) });
      const from = V3(lerp(-2.6, -2.0, k), 0.9, lerp(3.4, 2.8, k)); hoseAt(from, 1, t);
      shoot(cs, [jim], from, null, V3(0.3, lerp(2.4, 1.6, k), 0), null, 0, { ...LKc, fov: 60, exposure: lerp(1.1, 1.3, k) }); blit();
      const [px, py] = scr(V3(0, 1.3, 0)); C.vents.forEach((v) => { const [vx, vy] = scr(v); airStreaks(vx, vy, px, py, (lt - 0.05) / 0.25, t); }); topShade(0.45);
      chip('AIR BACK IN', 540, 330, (t - W('air', 9)) / 0.25, { size: 56, bg: '#2FE07A' }); chip('IN UNDER 15 SEC', 540, 445, (t - W('fifteen', 9)) / 0.25, { size: 42, bg: '#FFFFFF', rot: 0.03 });
      sourceTag('Source: NASA account; Guinness World Records', clamp((t - W('fifteen', 9) + 0.6) / 2.6));
    } });
    cue(s0, 'slide', { dur: 1.6, gain: 0.7 }); cue(s0 + 0.05, 'whoosh', { dur: 1.2, gain: 0.7 }); }

  // 15 · "and LeBlanc woke up unhurt." he lifts his head and gives a thumbs-up
  { const s0 = W('leblanc', 9) - 0.1;
    add({ id: 'C15', at: s0, note: 'medium: the helmet clears, he lifts his head, blinks awake, smiles and gives a thumbs-up; push-in; chip UNHURT', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); C.setAlarm(t, false); const up = eob(clamp((lt - 0.25) / 0.5)); jim.set({ mood: up > 0.5 ? 'happy' : 'tired', legs: 'sit', armL: [12, 6], armR: [lerp(20, 150, up), -20], blink: lt < 0.25 ? 1 : blink(t), lean: lerp(6, 0, up), fog: lerp(0.3, 0.05, k) });
      const from = V3(lerp(1.1, 0.9, k), 1.4, lerp(3.2, 2.7, k)); hoseAt(from, 1, t);
      shoot(cs, [jim], from, null, V3(0, 1.25, 0), null, 0, { ...LKc, fov: 46, warm: 0.0, exposure: 1.25 }); blit(); topShade(0.4); chip('UNHURT', 540, 400, (t - W('unhurt.', 9)) / 0.25, { size: 64, bg: '#2FE07A' });
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); cue(W('unhurt.', 9), 'ding', { gain: 0.5 }); }

  // 16 · LOOP: back to the cover POV framing, calm now: gloves up, timer reset 0:14 green
  { const s0 = W('unhurt.', 9) + 0.15;
    add({ id: 'C16', at: s0, note: 'LOOP to the cover: same POV framing inside the helmet, gloves raised in the same spots, calm cold light, porthole glow, timer reset to 0:14 in green AIR OK', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); C.setAlarm(t, false); pov(t, 1 - k * 0.9); blit(); const up = eio(clamp(lt / 0.6));
      visor(t, { hands: [[lerp(200, 250, up), lerp(1700, 1500, up), 0.35, 1.05], [lerp(880, 830, up), lerp(1720, 1520, up), -0.3, 1.05]], fog: 0.05 });
      timer(14, 1, { y: 230, size: 140, col: '#2FE07A', label: 'AIR OK' });
    } });
    cue(s0, 'whoosh', { gain: 0.35 }); }

  return { shots: S, cues: CUES };
}
