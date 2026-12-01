// HE HID AN APARTMENT IN A MALL FOR 4 YEARS (PART 1) — artist Michael Townsend and friends, Providence Place mall,
// Providence RI, 2003-2007: ~750 sq ft hidden space in the parking garage, behind a utility door; couch, TV, PlayStation,
// china cabinet; cinder-block wall; power from the mall by extension cord. Ends on the 2007 walkie-talkie. Generic toons.
import * as THREE from 'three';
import { ctx, clamp, lerp, eo, eio, eob, rnd } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { Toon, PROPS, INK } from './core/toon.js';
import { V3, talk, blink, hook, ribbon, pill, stamp, flash, tint, speedLines, stars, mark, makeShoot, confetti } from './jh.js';
import { redCircle, redArrow, bigNum, followBtn, zoomBlur, haze, topShade, smear } from './f19.js';
import { gesture } from './core/town.js';
import { navyGround, tornPaper, chip, sticker, yearFlip, outlineText } from './hic.js';
import { mallAtrium, garage, hideout, mallCity, floorPlan, staticBurst, walkie, itemSticker } from './mall.js';

const LOOKS = {
  mike: { body: '#D8584A', pattern: 'check', patCol: '#A8382E', hat: 'beanie', hatCol: '#2E4E8A', band: '#F2C230', neck: 'scarf', neckCol: '#F2C230', extra: ['glasses'] },
  f1: { body: '#4FB3A9', pattern: 'plain', hat: 'cap', hatCol: '#2E4E8A', neck: 'collar', neckCol: '#FFFFFF' },
  f2: { body: '#8C6FC9', pattern: 'stripes', patCol: '#6A4FA9', hat: 'bun', hatCol: '#3A2A22', neck: 'none' },
};
const mk = (k, o) => new Toon({ ...LOOKS[k], extra: [...(LOOKS[k].extra || [])] }, o);
const LKr = { bloom: 0.12, bloomThreshold: 1.08, aperture: 0.00014, maxblur: 0.003, warm: 0.08, sat: 1.08, vignette: 0.36, exposure: 1.1 };
const LKm = { bloom: 0.12, bloomThreshold: 1.08, aperture: 0.0001, maxblur: 0.003, warm: 0.04, sat: 1.1, vignette: 0.28, exposure: 1.05 };
const LKg = { ...LKm, warm: -0.04, sat: 1.0, vignette: 0.36, exposure: 1.12 };
const GL = () => document.getElementById('gl');
const PAD = (g, x, y) => { g.save(); g.translate(x, y - 30); g.fillStyle = '#2A2A30'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.ellipse(0, 0, 64, 36, 0, 0, 7); g.fill(); g.stroke(); ['#FF3B30', '#2FB35A', '#3C6FB6', '#FFD43B'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(22 + (i % 2) * 18, -10 + Math.floor(i / 2) * 18, 7, 0, 7); g.fill(); }); g.fillStyle = '#5A5A66'; g.fillRect(-40, -6, 26, 10); g.fillRect(-32, -14, 10, 26); g.restore(); };

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const W = (w, l) => Wd(w, l);
  const { shoot, cam: CAMR } = makeShoot(E);
  const scr = (v) => { const p = v.clone().project(CAMR); return [(p.x + 1) / 2 * 1080, (1 - p.y) / 2 * 1920]; };
  const shake = (t, t0, a = 0.06) => { const k = t - t0; if (k < 0 || k > 0.4) return V3(0, 0, 0); const f = (1 - k / 0.4) * a; return V3(Math.sin(k * 90) * f, Math.cos(k * 70) * f, 0); };
  const breathe = (t, o = 0) => Math.sin(t * 2.2 + o) * 3;

  // ── sets ──
  const H = hideout(E), hs = H.scene; const mike = mk('mike'), f1 = mk('f1'), f2 = mk('f2'); hs.add(mike.group, f1.group, f2.group);
  const honly = (...k) => { [mike, f1, f2].forEach((p) => (p.group.visible = k.includes(p))); H.couch.visible = true; };
  H.couch.position.set(-0.3, 0, -4.2); H.couch.rotation.y = 0; H.tv.position.set(-2.9, 0, -1.4); H.tv.rotation.y = Math.PI * 0.75; H.tvL.position.set(-2.5, 0.9, -1.8); H.cabinet.position.set(-2.4, 0, -4.85);
  const G = garage(E), gs = G.scene; const gm = mk('mike'), g1 = mk('f1'), g2 = mk('f2'); gs.add(gm.group, g1.group, g2.group);
  const gonly = (...k) => [gm, g1, g2].forEach((p) => (p.group.visible = k.includes(p)));
  const gcouch = (() => { const c = H.couch.clone(); gs.add(c); return c; })();
  const A = mallAtrium(E), as = A.scene; const am = mk('mike'); as.add(am.group);
  const C = mallCity(E), cs = C.scene;
  const SEAT = V3(0.15, 0.12, -4.0), DOOR = V3(1.5, 1.05, -5.12);
  const COVER = { from: V3(0.8, 1.4, 0.5), at: V3(0.8, 1.0, -4.3) };
  const mikeCover = (t, s = {}) => { mike.at(SEAT.x, SEAT.y, SEAT.z); mike.set({ mood: 'sly', legs: 'sit', armL: [60, -110], armR: [70 + Math.sin(t * 5) * 6, -90], holdR: PAD, blink: blink(t + 1.5), bob: breathe(t), look: [0.5, 0], ...s }); };

  // ═══ SHOTS ═══
  // 0b cut-in after "a man": close orbit on him tossing the controller, smug
  { const s0 = W('had', 0) - 0.1;
    add({ id: 'M00b', at: s0, note: 'close orbit on the artist on his couch, tossing a game controller and catching it, smug grin, TV glow on his face; red circle stays on the door behind', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); honly(mike); H.buildWall(1); H.setLights(1); H.feet.forEach((f) => (f.visible = false)); const toss = Math.abs(Math.sin(lt * 4.2));
      mike.at(SEAT.x, SEAT.y, SEAT.z); mike.set({ mood: 'smug', legs: 'sit', armR: [lerp(70, 120, toss), -60], armL: [60, -110], holdR: PAD, blink: blink(t), bob: breathe(t), look: [0.4, 0.2] });
      const a = lerp(-0.45, -0.1, k); shoot(hs, [mike], V3(SEAT.x + Math.sin(a) * 2.6, 1.35, SEAT.z + Math.cos(a) * 2.6), null, V3(SEAT.x + 0.3, 1.0, SEAT.z), null, 0, { ...LKr, fov: 50 });
      blit(); topShade(0.5); chip('SECRET APARTMENT', 540, 330, (t - W('secret', 0)) / 0.25, { size: 50 });
    } });
    cue(s0, 'whoosh', { gain: 0.45 }); cue(W('secret', 0), 'pop', { gain: 0.45 }); }

  // 0 · COVER: Mike lounging on his couch in a concrete room behind a cinder-block wall; red circle on the hidden door; SECRET / MALL HOME
  { add({ id: 'M00', at: 0, note: 'COVER: warm clamp-lit concrete room: the artist (red check shirt, blue beanie, glasses) lounges smugly on a couch, TV glow, china cabinet, cinder-block wall with a grey door circled red; hook SECRET / MALL HOME', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); honly(mike); H.couch.visible = true; H.buildWall(1); H.setLights(1); H.feet.forEach((f) => (f.visible = false)); mikeCover(t); const sl = eo(clamp(lt / 0.35));
      shoot(hs, [mike], V3(COVER.from.x + Math.sin(t * 0.9) * 0.05, COVER.from.y, lerp(-0.4, COVER.from.z, sl) - k * 0.35), null, COVER.at, null, 0, { ...LKr, fov: 60 });
      blit(); topShade(0.6); const [dx, dy] = scr(DOOR); redCircle(dx, dy, 130 + Math.sin(t * 8) * 5, 210, 1);
      hook(['SECRET', 'MALL HOME'], 1, { y: 280, size: 160, hiLine: 1, hi: '#FFD43B' });
    } });
    cue(0, 'boom', { gain: 0.8 }); cue(0.22, 'stamp', { gain: 0.45 }); }

  // 1 · DRONE "inside a Rhode Island mall": dusk dive over the city to the mall roof and its parking garage
  { const s0 = W('apartment', 0) - 0.1;
    add({ id: 'DRONE', at: s0, note: 'DRONE: dusk fly-over of a city with lit windows, diving toward a huge mall and its multi-level parking garage; zoom blur; chip PROVIDENCE, RHODE ISLAND', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const from = V3(lerp(-70, 30, k), lerp(70, 22, k), lerp(140, 52, k)), at = V3(lerp(0, 40, k), lerp(0, 6, k), lerp(0, 4, k));
      shoot(cs, [], from, null, at, null, 0, { ...LKm, fov: 54, aperture: 0, warm: 0.12 }, undefined, lerp(0.15, 0, k));
      blit(); zoomBlur(GL(), (1 - k) * 0.6, { cy: 1000 }); haze((1 - k) * 0.15, '255,190,170'); topShade(0.5);
      chip('PROVIDENCE, RHODE ISLAND', 540, 320, (t - W('rhode', 0) + 0.2) / 0.25, { size: 46 }); const [gx, gy] = scr(V3(48, 8, 14)); redArrow(gx - 150, gy - 220, 0.9, (t - W('mall', 0)) / 0.25, 170);
    } });
    cue(s0, 'whoosh', { dur: 1.4, gain: 0.9 }); cue(W('mall', 0), 'pop', { gain: 0.45 }); }

  // 2 · "In 2003, artist Michael Townsend" atrium: he walks among shoppers with a sketchbook; pill 2003; name chip
  { const s0 = cut(1), wy = W('2003', 1), wn = W('michael', 1);
    add({ id: 'M02', at: s0, note: 'bright two-level mall atrium with invented shops and skylights: the artist walks toward camera among shoppers, sketchbook in hand; pill 2003; chip MICHAEL TOWNSEND, ARTIST; tracking dolly back', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); am.at(0.2, 0, lerp(-9, -6.5, k)); am.set({ mood: 'happy', legs: 'walk', phase: t * 5, armR: [60, -90], holdR: PROPS.book('SKETCH', 0), v: 'sk', armL: [20, 10], blink: blink(t), look: [0.3, 0] });
      shoot(as, [am, ...A.crowd], V3(lerp(1.4, 0.8, k), 1.6, lerp(-3.4, -1.6, k)), null, V3(0.2, 1.3, lerp(-9, -6.5, k)), null, 0, { ...LKm, fov: 52 });
      blit(); topShade(0.45); pill('2003', (t - wy) / 0.25, 330, 'rgba(31,28,51,0.9)', 76); chip('MICHAEL TOWNSEND, ARTIST', 540, 470, (t - wn) / 0.25, { size: 44 });
    } });
    cue(s0, 'whoosh', { gain: 0.5 }); cue(W('2003', 1), 'pop', { gain: 0.45 }); }
  // 3 · "found an empty space in the mall's garage." garage: he squeezes past the utility door, flashlight beam into the dark; '!'
  { const s0 = W('found', 1) - 0.08, we = W('empty', 1);
    add({ id: 'M03', at: s0, note: 'concrete parking garage, fluorescent strips, parked cars: the artist pulls open the grey UTILITY door in the wall and peeks into darkness with a flashlight; "!" pops; push-in', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); gonly(gm); gcouch.visible = false; G.crowd.forEach((p) => (p.group.visible = true)); const op = eo(clamp((t - we + 0.3) / 0.6)); G.door.rotation.y = op * 1.4;
      const st2 = eo(clamp((lt - d * 0.55) / (d * 0.45))); gm.at(lerp(-10.4, -10.9, st2), 0, lerp(-6.0, -6.6, st2)); gm.set({ mood: t > we ? 'shock' : 'sly', legs: st2 > 0 && st2 < 1 ? 'walk' : 'stand', phase: t * 5, armL: [100 + Math.sin(t * 3) * 10, -20], armR: [70, -60], lean: lerp(8, 12, st2), blink: blink(t), look: [-0.6, 0] });
      shoot(gs, [gm, ...G.crowd], V3(lerp(-6.4, -8.4, k), lerp(1.7, 1.4, k), lerp(-2.4, -4.2, k)), null, V3(-10.8, 1.25, lerp(-6.4, -6.9, k)), null, 0, { ...LKg, fov: 52 });
      blit(); topShade(0.5); if (t > we) mark('!', 760, 560, (t - we) / 0.2, '#FFD43B'); chip("MALL'S GARAGE", 540, 330, (lt - 0.1) / 0.25, { size: 50 });
    } });
    cue(s0, 'whoosh', { gain: 0.45 }); cue(W('empty', 1) - 0.25, 'slide', { dur: 0.5, gain: 0.4 }); cue(W('empty', 1), 'pop', { gain: 0.5 }); }

  // 4 · "Seven hundred fifty square feet," blueprint draws itself on navy; 750 SQ FT counter
  { const s0 = cut(2), wf = W('feet', 2);
    add({ id: 'M04', at: s0, note: 'MOTION GRAPHIC on navy: a cyan blueprint floor plan draws its walls, DOOR tag appears; counter rolls 0 → 750 SQ FT and slams', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); navyGround(1, t); ctx.save(); ctx.translate(540, 640); ctx.scale(1 + k * 0.06, 1 + k * 0.06); ctx.rotate(lerp(-0.02, 0.01, k)); ctx.translate(-540, -640);
      floorPlan(lt / 1.1, t, { y: 700 }); ctx.restore(); const n = Math.round(lerp(0, 750, eo(clamp(lt / (wf - s0 + 0.1))))); bigNum(n + ' SQ FT', lt / 0.2, { y: 300, size: 130, col: '#FFD43B' });
    } });
    cue(s0, 'zip', { dur: 0.9, gain: 0.45 }); cue(W('feet', 2), 'slam', { gain: 0.7 }); }
  // 5 · "behind a utility door." slow push on the grey utility door between parked cars; red circle; it closes
  { const s0 = W('behind', 2) - 0.08, wd = W('door', 2);
    add({ id: 'M05', at: s0, note: 'garage: slow low push past a parked car toward the plain grey UTILITY door in the concrete wall; red circle on it; nobody around', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); gonly(); G.door.rotation.y = 0; gcouch.visible = false; G.crowd.forEach((p) => (p.group.visible = true));
      shoot(gs, G.crowd, V3(lerp(-6.0, -8.2, k), lerp(0.8, 1.1, k), lerp(-9.0, -8.0, k)), null, V3(-11.3, 1.1, -7.0), null, 0, { ...LKg, fov: 50 });
      blit(); topShade(0.45); const [dx, dy] = scr(G.doorWorld); redCircle(dx, dy, 120, 200, (t - wd + 0.25) / 0.3); chip('UTILITY DOOR', 540, 330, (t - wd) / 0.25, { bg: '#FF3B30', fg: '#FFFFFF' });
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); cue(W('door', 2), 'stamp', { gain: 0.5 }); }

  // 6 · "He and his friends carried in a couch, a TV," two friends haul the couch through the garage in daylight
  { const s0 = cut(3), wc = W('couch', 3);
    add({ id: 'M06', at: s0, note: 'garage, tracking sideways: the artist and a friend haul a green couch between parked cars toward the utility door, a third friend follows carrying a TV; everyone casual; whip in from the right', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); gonly(gm, g1, g2); G.crowd.forEach((p) => (p.group.visible = false)); const z = lerp(-1.0, -4.5, k);
      gcouch.visible = true; gcouch.position.set(-6.0, 0.25 + Math.abs(Math.sin(t * 8)) * 0.04, z); gcouch.rotation.y = Math.PI / 2;
      gm.at(-6.0, 0, z - 1.45); gm.set({ mood: 'happy', legs: 'walk', phase: t * 5, armL: [95, -10], armR: [95, -10], lean: 6, blink: blink(t) });
      g1.at(-6.0, 0, z + 1.45); g1.set({ mood: 'sly', legs: 'walk', phase: t * 5 + 1, armL: [95, -10], armR: [95, -10], lean: -6, blink: blink(t, 1) });
      g2.at(-6.0, 0, z + 3.0); g2.set({ mood: 'happy', legs: 'walk', phase: t * 5 + 2, armL: [80, -90], armR: [80, -90], holdR: PROPS.paper ? undefined : undefined, blink: blink(t, 2) });
      shoot(gs, [gm, g1, g2], V3(lerp(2.8, 2.2, k), 1.8, z + 0.3), null, V3(-5.8, 1.0, z + 0.3), null, 0, { ...LKg, fov: 56 });
      blit(); smear(GL(), (1 - clamp(lt / 0.2)) * 0.8, 1); topShade(0.45); chip('IN BROAD DAYLIGHT', 540, 330, (lt - 0.2) / 0.25, { size: 48 });
    } });
    cue(s0, 'whoosh', { gain: 0.6 }); cue(s0 + 0.3, 'slide', { dur: 1.2, gain: 0.3 }); cue(W('couch', 3), 'pop', { gain: 0.4 }); cue(W('tv', 3), 'pop', { gain: 0.4 }); }
  // 7 · "a PlayStation, even a china cabinet." COLLAGE inventory: torn list + item stickers slam in
  { const s0 = W('playstation', 3) - 0.3, wch = W('china', 3);
    add({ id: 'M07', at: s0, note: 'COLLAGE B-ROLL on navy: torn-paper MOVE-IN LIST typed out, then white-bordered stickers of a couch, TV, game console and china cabinet slap in staggered with tape, a sticker of the artist, red circle on the china cabinet', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); honly(mike); mikeCover(t, { mood: 'laugh' }); shoot(hs, [mike], V3(SEAT.x, 1.2, -2.0), null, V3(SEAT.x, 1.0, -4.0), null, 0, { ...LKr, fov: 40 });
      navyGround(1, t); ctx.save(); ctx.translate(540, 700); ctx.scale(1 + k * 0.06, 1 + k * 0.06); ctx.translate(-540, -700);
      tornPaper(560, 260, 700, 260, lt / 0.22, ['couch ......... ✓', 'TV ............. ✓', 'game console ... ✓', 'china cabinet .. ✓'], { head: 'MOVE-IN LIST', size: 32, seed: 9, rot: -0.03 });
      itemSticker('couch', 250, 560, (lt - 0.05) / 0.2, -0.08); itemSticker('tv', 800, 540, (lt - 0.15) / 0.2, 0.07); itemSticker('console', 300, 830, (t - W('playstation', 3)) / 0.2, 0.05); itemSticker('cabinet', 780, 860, (t - wch) / 0.2, -0.05);
      sticker(GL(), 380, 560, 320, 620, 540, 1010, 170, (lt - 0.3) / 0.25, 0.04);
      if (t > wch + 0.1) redCircle(780, 860, 170, 130, (t - wch - 0.1) / 0.3); ctx.restore();
    } });
    cue(s0, 'slide', { dur: 0.3, gain: 0.5 }); [0.05, 0.15].forEach((o) => cue(s0 + o, 'stamp', { gain: 0.35 })); cue(W('playstation', 3), 'stamp', { gain: 0.4 }); cue(W('china', 3), 'stamp', { gain: 0.5 }); }

  // 8 · "They built a cinder block wall" timelapse: the blocks stack up row by row as two friends work; orbit
  { const s0 = cut(4), ww = W('wall', 4);
    add({ id: 'M08', at: s0, note: 'TIMELAPSE in the hidden room: cinder blocks stack up row by row into a wall while the artist and a friend work with trowels; fast orbit; clock-tick sounds', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); honly(mike, f1); H.setLights(1); H.buildWall(clamp(lt / (ww - s0 + 0.3))); H.couch.visible = false;
      mike.at(-0.9, 0, -4.5); mike.set({ mood: 'happy', ...gesture('dig', t * 2), blink: blink(t) }); f1.at(0.9, 0, -4.5); f1.set({ mood: 'smug', ...gesture('dig', t * 2, 2), blink: blink(t, 1) });
      const a = lerp(-0.5, 0.3, k); shoot(hs, [mike, f1], V3(Math.sin(a) * 4.6, lerp(1.9, 1.6, k), -4.6 + Math.cos(a) * 4.6), null, V3(0, 1.1, -4.8), null, 0, { ...LKr, fov: 56 });
      blit(); topShade(0.45); chip('CINDER BLOCK WALL', 540, 330, (t - ww) / 0.25, { size: 50 });
    } });
    cue(s0, 'whoosh', { gain: 0.45 }); for (let i = 0; i < 8; i++) cue(s0 + 0.1 + i * 0.16, 'tock', { gain: 0.3 }); cue(W('wall', 4), 'thud', { gain: 0.6 }); }
  // 9 · "and ran power from the mall itself." follow the orange extension cord to the outlet; clamp lights snap on
  { const s0 = W('ran', 4) - 0.08, wm = W('mall', 4);
    add({ id: 'M09', at: s0, note: 'low tracking shot along an orange extension cord on the garage floor, out under the door, along the concrete wall to a mall outlet; cut on "mall": the clamp lights in the room snap on; chip MALL POWER', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); if (t < wm) { gonly(); gcouch.visible = false; G.door.rotation.y = 0.25; const q = eio(clamp(lt / (wm - s0)));
        shoot(gs, [], V3(-10.3, lerp(0.5, 0.7, q), lerp(-7.0, -11.4, q)), null, V3(-11.2, 0.25, lerp(-9.0, -12.6, q)), null, 0, { ...LKg, fov: 50 }); blit(); topShade(0.45); const [ox, oy] = scr(V3(-11.3, 0.6, -12.6)); redCircle(ox, oy, 90, 80, (lt - 0.4) / 0.3); }
      else { honly(mike); const on = clamp((t - wm) / 0.12); H.setLights(on); H.buildWall(1); mikeCover(t, { mood: 'laugh', armL: [150, -10], armR: [150, -10] });
        shoot(hs, [mike], V3(0.3, 1.6, lerp(-0.6, -1.0, clamp((t - wm) / 1))), null, V3(-0.2, 1.4, -4.2), null, 0, { ...LKr, fov: 56, exposure: lerp(0.6, 1.1, on) }); blit(); topShade(0.45); flash((1 - clamp((t - wm) / 0.15)) * 0.4, '#FFE8B0'); }
      chip('MALL POWER', 540, 330, (t - wm) / 0.25, { size: 52, bg: '#FFD43B' });
    } });
    cue(s0, 'zip', { dur: 0.8, gain: 0.35 }); cue(W('mall', 4), 'ding', { gain: 0.45 }); cue(W('mall', 4) + 0.02, 'pop', { gain: 0.5 }); }

  // 10 · MID-HOOK "Nobody noticed for years." shoppers walk right past the door in the garage; calendar 2004 → 2007
  { const s0 = cut(5);
    add({ id: 'M10', at: s0, note: 'garage, wide low angle: shoppers walk right past the plain utility door, a car pulls into the spot next to it; year counter flips 2004 → 2007; slow lateral dolly', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); gonly(); gcouch.visible = false; G.door.rotation.y = 0; G.crowd.forEach((p) => (p.group.visible = true)); G.crowd.forEach((p, i) => { p.at(-9.6 + i * 0.1, 0, lerp(-1 - i * 3, -13 - i * 3, k)); p.set({ legs: 'walk', phase: t * 5 + i, mood: 'neutral', armL: [8, 6], armR: [8, 6] }); });
      shoot(gs, G.crowd, V3(lerp(-4.5, -5.5, k), 0.9, lerp(-5.0, -8.0, k)), null, V3(-10.8, 1.2, lerp(-6.5, -7.5, k)), null, 0, { ...LKg, fov: 58 });
      blit(); topShade(0.45); yearFlip(2004, 2007, lt / d, { y: 320, label: 'NOBODY NOTICED' }); const [dx, dy] = scr(G.doorWorld); redCircle(dx, dy, 100, 170, (lt - 0.2) / 0.3);
    } });
    cue(s0, 'whoosh', { gain: 0.45 }); for (let i = 0; i < 4; i++) cue(s0 + 0.15 + i * 0.28, 'tock', { gain: 0.3 }); }

  // 11 · "Then in 2007, he heard a walkie-talkie" he freezes on the couch mid-game; KSSHH static burst; walkie icon
  { const s0 = cut(6), wy = W('2007', 6), ww = W('walkie', 6);
    add({ id: 'M11', at: s0, note: 'hidden room, warm light: the artist on the couch freezes mid-game, eyes snap to the door; KSSHH static rings + walkie-talkie icon burst in; pill 2007; quick push-in, slight Dutch', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); honly(mike); H.setLights(1); H.buildWall(1); H.feet.forEach((f) => (f.visible = false)); mikeCover(t, { mood: t > ww ? 'shock' : 'happy', look: t > ww ? [1, 0] : [0, 0.3], blink: t > ww ? 0 : blink(t), sweat: t > ww ? 1 : 0, armL: [60, -110], armR: [70, -90] });
      shoot(hs, [mike], V3(lerp(0.6, 0.4, k), 1.35, lerp(-1.0, -1.9, k)).add(shake(t, ww, 0.04)), null, V3(0.3, 1.0, -4.1), null, 0, { ...LKr, fov: 52 }, undefined, lerp(0, 0.08, k));
      blit(); topShade(0.45); pill('2007', (t - wy) / 0.25, 330, 'rgba(31,28,51,0.9)', 76); if (t > ww) { staticBurst(760, 620, (t - ww) / 0.3, t); walkie(820, 900, 0.9, (t - ww - 0.1) / 0.25); }
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); cue(W('walkie', 6), 'zip', { dur: 0.6, gain: 0.55 }); cue(W('walkie', 6), 'heartbeat', { dur: 2.6, gain: 0.55 }); }
  // 12 · "right outside the door." slow push to the door: two shadows of feet break the light under it; red circle
  { const s0 = W('right', 6) - 0.08, wd = W('door', 6);
    add({ id: 'M12', at: s0, note: 'CLIFFHANGER: slow push across the dark room to the door in the cinder-block wall; the thin light strip under it is broken by two shadows of feet; red circle; lights dim', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); honly(); H.setLights(lerp(1, 0.55, k)); H.buildWall(1); H.feet.forEach((f, i) => { f.visible = t > wd - 0.2; f.position.x = 1.5 + (i ? 0.18 : -0.18) + Math.sin(t * 3 + i) * 0.02; });
      shoot(hs, [], V3(lerp(1.2, 1.5, k), lerp(1.2, 0.8, k), lerp(-1.2, -3.2, k)), null, V3(1.5, lerp(0.9, 0.12, k), -5.12), null, 0, { ...LKr, fov: 50 });
      blit(); topShade(0.5); const [fx, fy] = scr(V3(1.5, 0.03, -5.06)); redCircle(fx, fy, 170, 70, (t - wd) / 0.3); redArrow(fx - 230, fy - 230, 0.8, (t - wd - 0.1) / 0.25, 150);
    } });
    cue(s0, 'riser', { dur: 1.6, gain: 0.55 }); cue(W('door', 6), 'thud', { gain: 0.5 }); }
  // 13 · "Part 2 tomorrow. Follow so you don't miss it." Mike stares at the door, frozen; PART 2 TOMORROW + follow button
  { const s0 = cut(7);
    add({ id: 'P2', at: s0, note: 'END (cliffhanger): back to the cover framing, the artist frozen on the couch staring at the circled door, lights dim; PART 2 TOMORROW card + FOLLOW button pressed', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); honly(mike); H.setLights(0.6); H.buildWall(1); H.feet.forEach((f) => (f.visible = true)); mikeCover(t, { mood: 'shock', look: [1, 0], blink: 0, sweat: 1, armL: [40, -30], armR: [40, -30] });
      shoot(hs, [mike], V3(lerp(1.1, COVER.from.x, k), COVER.from.y, lerp(-0.9, COVER.from.z - 0.15, k)), null, COVER.at, null, 0, { ...LKr, fov: 60, exposure: 0.95 });
      blit(); topShade(0.6); const [dx, dy] = scr(DOOR); redCircle(dx, dy, 130, 210, 1);
      bigNum('PART 2', lt / 0.25, { y: 280, size: 170, col: '#FFD43B', label: 'TOMORROW' }); followBtn((lt - 0.5) / 0.35 + (lt > 1.0 ? (lt - 1.0) * 1.4 : 0), t, 560);
    } });
    cue(s0, 'slam', { gain: 0.6 }); cue(s0 + 1.4, 'ding', { gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
