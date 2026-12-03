// WHAT HAPPENS IF YOU EAT ONLY POTATOES — Chris Voigt (exec. director, Washington State Potato Commission), 20 potatoes a
// day for 60 days (1 Oct - 29 Nov 2010), only potatoes + seasoning + a little cooking oil; 197 -> 176 lb; cholesterol -67
// points; fasting glucose 104 -> 94; potatoes lack vitamin A / B12 (+ E, calcium, selenium) long-term. Generic toon.
// Look (3 Dec variety): bright daylight farm kitchen, butter-yellow + potato-brown, red-check cloth; viewer-question hook;
// day-counter diary; top-down cover with text LEFT; marimba; warm-yellow bouncing captions low (y 1420).
import * as THREE from 'three';
import { ctx, clamp, lerp, eo, eio, eob, rnd } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { Toon, INK } from './core/toon.js';
import { V3, blink, talk, makeShoot } from './jh.js';
import { followBtn, zoomBlur, haze, topShade, smear } from './f19.js';
import { chip } from './hic.js';
import { sourceTag, coverWords } from './vac.js';
import { farmKitchen, spudField, brownGround, spud2D, dayChip, spudGrid, scaleCard, labCard, nutrientCard } from './spud.js';

const LK = { bloom: 0.12, bloomThreshold: 1.08, aperture: 0.00012, maxblur: 0.003, warm: 0.12, sat: 1.08, vignette: 0.32, exposure: 1.12 };
const LKd = { bloom: 0.12, bloomThreshold: 1.08, aperture: 0, maxblur: 0.003, warm: 0.06, sat: 1.06, vignette: 0.22, exposure: 1.1 };
const GL = () => document.getElementById('gl');
const YEL = '#FFC83D';

// hand props (drawn into the toon canvas)
const spudHold = (g, x, y) => { g.save(); g.translate(x + 4, y - 44); g.rotate(-0.3); g.fillStyle = '#C8925A'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.ellipse(0, 0, 58, 38, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(110,70,35,0.8)'; [[-20, -8], [16, 10], [26, -14]].forEach(([a, b]) => { g.beginPath(); g.arc(a, b, 4, 0, 7); g.fill(); }); g.restore(); };
const shakerHold = (g, x, y) => { g.save(); g.translate(x, y - 50); g.rotate(2.6); g.fillStyle = '#F4F4F4'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.roundRect(-22, -40, 44, 70, 8); g.fill(); g.stroke(); g.fillStyle = '#B8BCC4'; g.beginPath(); g.roundRect(-24, -52, 48, 16, 6); g.fill(); g.stroke(); g.restore(); };
const paperHold = (g, x, y) => { g.save(); g.translate(x - 10, y - 90); g.rotate(-0.08); g.fillStyle = '#FFFDF4'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.rect(-70, -95, 140, 190); g.fill(); g.stroke(); g.fillStyle = '#D62839'; g.fillRect(-52, -75, 104, 14); g.fillStyle = '#9B958A'; for (let i = 0; i < 5; i++) g.fillRect(-52, -45 + i * 22, i === 2 ? 60 : 104, 8); g.fillStyle = '#2F9E5A'; g.font = '900 64px Inter'; g.textAlign = 'center'; g.fillText('✓', 34, 82); g.restore(); };
const forkHold = (g, x, y) => { g.save(); g.translate(x, y - 30); g.rotate(-0.5); g.strokeStyle = '#9AA0A8'; g.lineWidth = 8; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -90); g.stroke(); [-12, 0, 12].forEach((d) => { g.beginPath(); g.moveTo(d, -90); g.lineTo(d, -125); g.stroke(); }); g.fillStyle = '#E8D2A0'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.ellipse(0, -128, 26, 18, 0, 0, 7); g.fill(); g.stroke(); g.restore(); };

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const W = (w, l) => Wd(w, l);
  const { shoot, cam: CAMR } = makeShoot(E);
  const scr = (v) => { const p = v.clone().project(CAMR); return [(p.x + 1) / 2 * 1080, (1 - p.y) / 2 * 1920]; };
  const shake = (t, t0, a = 0.04, d = 0.4) => { const k = t - t0; if (k < 0 || k > d) return V3(0, 0, 0); const f = (1 - k / d) * a; return V3(Math.sin(k * 90) * f, Math.cos(k * 70) * f, 0); };
  const br = (t) => Math.sin(t * 2.3) * 3;

  // ── sets ──
  const K = farmKitchen(E), ks = K.scene;
  const chris = new Toon({ body: '#3C6FB6', pattern: 'apron', patCol: '#FFF6E8', hat: 'none', neck: 'tie', neckCol: '#D62839', extra: ['glasses'] }, { height: 1.82 }); ks.add(chris.group);
  const scale3D = new THREE.Group(); { const b = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.07, 0.5), new THREE.MeshStandardMaterial({ color: '#F0EDE4', roughness: 0.35 })); b.position.y = 0.035; b.castShadow = true; b.receiveShadow = true; scale3D.add(b);
    const d = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.01, 24), new THREE.MeshStandardMaterial({ color: '#2C3440' })); d.position.set(0, 0.072, 0.17); scale3D.add(d); } scale3D.position.set(1.9, 0, -1.2); ks.add(scale3D);
  const F = spudField(E), fs = F.scene;
  const TC = V3(0, 0.82, -2.6);                                   // table/pile centre
  K.cal.draw((g, w, h) => { g.fillStyle = '#FFFDF4'; g.fillRect(0, 0, w, h); g.fillStyle = '#D62839'; g.fillRect(0, 0, w, 70); g.fillStyle = '#FFF'; g.font = '900 44px Inter'; g.textAlign = 'center'; g.fillText('OCTOBER', w / 2, 50); g.fillStyle = '#1F1C33'; g.font = '900 150px Inter'; g.fillText('1', w / 2, 230); g.font = '800 34px Inter'; g.fillText('2010', w / 2, 300); });
  // pile settle: potatoes i >= 17 drop in during the cover
  const pileDrop = (t, t0 = 0) => K.pile.forEach((p, i) => { p.rotation.z = p.rotation.z; if (i < 17) { p.position.copy(p.home); return; } const k = clamp((t - t0 - (i - 17) * 0.12) / 0.45); const y = k < 1 ? (1 - k) * 1.2 + Math.abs(Math.sin(k * Math.PI * 2.2)) * (1 - k) * 0.18 : 0; p.position.set(p.home.x, p.home.y + y, p.home.z); });
  const props = (bx = 0, sx = 0) => { K.butter.position.x = -0.75 - bx; K.sour.position.x = -0.45 - sx; };
  const steam = (x, y, t, a = 1, n = 7) => { ctx.save(); for (let i = 0; i < n; i++) { const p = ((t * 0.55 + i / n) % 1); ctx.globalAlpha = (1 - p) * 0.5 * a * Math.min(1, p * 5); ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(x + Math.sin(p * 6 + i) * 30 * p, y - p * 260, 22 + p * 50, 0, 7); ctx.fill(); } ctx.restore(); };
  const xStamp = (x, y, k, s = 1) => { const q = eob(clamp(k)); if (q <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(q * s, q * s); ctx.rotate(-0.12); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-80, -80); ctx.lineTo(80, 80); ctx.moveTo(80, -80); ctx.lineTo(-80, 80); ctx.strokeStyle = '#1F1C33'; ctx.lineWidth = 46; ctx.stroke(); ctx.strokeStyle = '#FF3B30'; ctx.lineWidth = 30; ctx.stroke(); ctx.restore(); };
  const qMark = (x, y, k, t) => { const q = eob(clamp(k)); if (q <= 0) return; ctx.save(); ctx.translate(x, y + Math.sin(t * 5) * 8); ctx.scale(q, q); ctx.rotate(Math.sin(t * 3) * 0.08); ctx.font = '900 260px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 36; ctx.strokeStyle = INK; ctx.strokeText('?', 0, 0); ctx.fillStyle = YEL; ctx.fillText('?', 0, 0); ctx.restore(); };
  // cover text on the LEFT: "20" huge + "A DAY"
  const cover20 = (k, t, k2 = k) => { coverWords('20', k, { x: 70, y: 470, size: 330, col: YEL, align: 'left' }); coverWords('A DAY', k2, { x: 80, y: 700, size: 140, col: '#FFFFFF', align: 'left' }); };
  // top-down camera over the pile, table's long axis vertical on screen
  const topDown = (t, k, h0, h1, look = {}) => { const c = TC; const h = lerp(h0, h1, k); if (CAMR.fov !== 52) { CAMR.fov = 52; CAMR.updateProjectionMatrix(); }
    CAMR.position.set(c.x + 0.01, c.y + h, c.z + 0.32); const r = lerp(-0.12, 0.12, k) + 0.03 * Math.sin(t * 0.8); CAMR.up.set(-Math.cos(r), 0, Math.sin(r));
    CAMR.lookAt(V3(c.x, c.y, c.z + 0.3)); E.render(ks, CAMR, { ...LK, aperture: 0, ...look, focus: h }); CAMR.up.set(0, 1, 0); };

  // ═══ SHOTS ═══
  // 0 · COVER: top-down on the red-check table, 20 potatoes piled; last 3 drop in and bounce; "20 / A DAY" left
  { add({ id: 'P00', at: 0, note: 'COVER top-down: red-check tablecloth, a mound of 20 cartoon potatoes, butter + sour cream + oil at the edges; 3 potatoes drop in and bounce; huge yellow "20" + white "A DAY" on the LEFT; slow rotate + push', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); pileDrop(t, -0.15); props(); chris.group.visible = false; topDown(t, k, 2.75, 2.45); chris.group.visible = true; blit();
      cover20(lt / 0.28 + 0.7, t, (lt - 0.1) / 0.28 + 0.7);
    } });
    cue(0, 'plop', { gain: 0.6 }); cue(0.12, 'plop', { gain: 0.5 }); cue(0.25, 'plop', { gain: 0.45 }); cue(0.02, 'slam', { gain: 0.35 }); }

  // 1 · "every day to live on nothing else?" low table-level dolly across the pile, a big yellow ? pops above it
  { const s0 = W('need', 0) - 0.06;
    add({ id: 'P01', at: s0, note: 'table-level dolly sliding left->right past the potato mound (shallow focus), warm window light behind; a big yellow "?" pops above the pile + chip PER DAY?', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); pileDrop(99); props(); chris.group.visible = false;
      shoot(ks, [], V3(lerp(0.05, 1.0, k), 1.05, -1.35), null, V3(lerp(0.15, 0.35, k), 0.92, -2.65), null, 0, { ...LK, fov: 44, aperture: 0.0002 }); chris.group.visible = true; blit(); smear(GL(), (1 - clamp(lt / 0.2)) * 0.6, 1);
      qMark(540, 520, (t - W('every', 0)) / 0.3, t); chip('PER DAY?', 540, 760, (t - W('day', 0)) / 0.25, { size: 64, bg: YEL });
    } });
    cue(s0, 'whoosh', { gain: 0.5 }); cue(W('every', 0), 'boing', { gain: 0.45 }); cue(W('day', 0), 'pop', { gain: 0.4 }); }

  // 2 · DRONE "In 2010," over Washington potato fields, dive toward the farmhouse
  { const s0 = L(1) - 0.06;
    add({ id: 'DRONE', at: s0, note: 'DRONE: high fly-over of green potato rows on brown soil, far blue mountains, white farmhouse + red barn; fast descending dive with zoom blur; chips WASHINGTON STATE / OCT 1, 2010', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const from = V3(lerp(-60, 4, k), lerp(95, 22, k), lerp(150, 62, k)); F.sky.position.copy(from);
      shoot(fs, [], from, null, V3(lerp(10, 28, k), 0, lerp(-10, 18, k)), null, 0, { ...LKd, fov: 55 }, undefined, lerp(0.1, 0, k)); blit(); zoomBlur(GL(), (1 - k) * 0.55, { cy: 1000 }); haze((1 - k) * 0.1, '255,236,190'); topShade(0.35);
      chip('WASHINGTON STATE', 540, 420, (lt - 0.05) / 0.25, { size: 54, bg: '#FFFDF4' }); chip('OCT 1, 2010', 540, 540, (t - W('2010', 1)) / 0.25, { size: 50, bg: YEL, rot: 0.03 });
    } });
    cue(s0, 'whoosh', { dur: 1.2, gain: 0.85 }); cue(W('2010', 1), 'pop', { gain: 0.4 }); }

  // 3 · "potato boss Chris Voigt" kitchen medium: he lifts a potato up proudly; push-in; name chips
  { const s0 = W('chris', 1) - 0.25;
    add({ id: 'P03', at: s0, note: 'kitchen medium: the potato boss (apron, red tie, glasses) behind the pile raises one potato high like a trophy, smug grin; sunny window behind; push-in; chips CHRIS VOIGT / WA POTATO COMMISSION', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)), up = eob(clamp(lt / 0.35)); pileDrop(99); props(); chris.at(0, 0, -3.75); chris.set({ mood: 'smug', armR: [lerp(40, 150, up), lerp(-30, -10, up)], armL: [30, 40], holdR: spudHold, blink: blink(t, 0.7), bob: br(t) });
      shoot(ks, [chris], V3(lerp(0.9, 0.55, k), 1.45, lerp(0.4, -0.3, k)), null, V3(0, 1.35, -3.3), null, 0, { ...LK, fov: 46 }); blit();
      chip('CHRIS VOIGT', 540, 330, (t - W('chris', 1)) / 0.25, { size: 60, bg: '#FFFDF4' }); chip('WA POTATO COMMISSION', 540, 440, (t - W('chris', 1) - 0.12) / 0.25, { size: 40, bg: YEL, rot: 0.03 });
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); cue(s0 + 0.2, 'boing', { gain: 0.4 }); cue(W('chris', 1), 'pop', { gain: 0.4 }); }

  // 4 · "tried it for sixty days." whip to the wall calendar: OCTOBER 1; DAY 1 chip slams; 60 DAYS chip
  { const s0 = W('tried', 1) - 0.08;
    add({ id: 'P04', at: s0, note: 'whip-pan right to the wall calendar (OCTOBER 1, 2010) beside the shelf; a red DAY 1 tear-off card slams in front; chip 60 DAYS', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)), w = eo(clamp(lt / 0.3)); chris.at(0, 0, -3.75); chris.set({ mood: 'happy', armR: [20, 10], armL: [20, 10], blink: blink(t), bob: br(t) });
      shoot(ks, [chris], V3(lerp(1.1, 1.6, w), lerp(1.8, 1.95, k), lerp(-2.6, -3.4, k)), null, V3(lerp(1.7, 2.6, w), 2.0, -5.9), null, 0, { ...LK, fov: 40 }); blit(); smear(GL(), (1 - clamp(lt / 0.25)) * 0.8, 1);
      dayChip(1, (t - W('tried', 1) - 0.15) / 0.3, { x: 270, y: 1020, s: 0.9, rot: -0.1 }); chip('60 DAYS', 760, 1110, (t - W('sixty', 1)) / 0.25, { size: 74, bg: YEL, rot: 0.04 });
    } });
    cue(s0, 'whoosh', { gain: 0.6 }); cue(W('tried', 1) + 0.15, 'slam', { gain: 0.45 }); cue(W('sixty', 1), 'pop', { gain: 0.45 }); }

  // 5 · "No butter, no sour cream." ECU on butter + sour cream; red Xs slam; they slide off
  { const s0 = L(2) - 0.06, wb = W('butter', 2), ws = W('sour', 2);
    add({ id: 'P05', at: s0, note: 'close-up on the butter dish and sour-cream tub at the table edge; red X stamps slam on each on its word, then each one slides away left out of frame', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); pileDrop(99); const sb = eio(clamp((t - wb - 0.35) / 0.5)) * 1.4, ss = eio(clamp((t - ws - 0.35) / 0.5)) * 1.4; props(sb, ss); chris.group.visible = false;
      const from = V3(lerp(-0.35, -0.55, k), 1.25, lerp(-1.15, -1.35, k)).add(shake(t, wb, 0.02)).add(shake(t, ws, 0.02)); shoot(ks, [], from, null, V3(-0.62, 0.86, -2.28), null, 0, { ...LK, fov: 42, aperture: 0.0002 }); chris.group.visible = true; blit();
      const [bxp, byp] = scr(V3(-0.75 - sb, 0.9, -2.28)), [sxp, syp] = scr(V3(-0.45 - ss, 0.92, -2.18)); if (sb < 1) xStamp(bxp, byp - 40, (t - wb) / 0.2, 0.9); if (ss < 1) xStamp(sxp, syp - 60, (t - ws) / 0.2, 0.8);
      chip('NO BUTTER', 330, 330, (t - wb) / 0.25, { size: 52, bg: '#FFFDF4' }); chip('NO SOUR CREAM', 690, 460, (t - ws) / 0.25, { size: 52, bg: '#FFFDF4', rot: 0.03 });
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); cue(wb, 'stamp', { gain: 0.6 }); cue(ws, 'stamp', { gain: 0.6 }); cue(wb + 0.35, 'slide', { dur: 0.5, gain: 0.4 }); cue(ws + 0.35, 'slide', { dur: 0.5, gain: 0.4 }); }

  // 6 · "Just spuds, seasoning and a little oil." stove: pot steaming, he shakes seasoning in; checklist chips
  { const s0 = W('just', 2) - 0.08;
    add({ id: 'P06', at: s0, note: 'orbit at the stove: red pot steaming, the cook shakes a salt shaker over it (arm jiggles), happy; chips stack SPUDS ✓ / SEASONING ✓ / A LITTLE OIL ✓', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); chris.at(-1.75, 0, -4.75); chris.set({ mood: 'happy', armR: [110 + Math.sin(t * 22) * 10, -60], armL: [30, 30], holdR: shakerHold, blink: blink(t, 1.1), bob: br(t) });
      const a = lerp(0.65, 0.25, k), c = V3(-2.1, 1.2, -5.0); shoot(ks, [chris], V3(c.x + Math.sin(a) * 3.3, lerp(2.0, 1.7, k), c.z + Math.cos(a) * 3.3), null, V3(-1.95, 1.25, -5.0), null, 0, { ...LK, fov: 48 }); blit(); smear(GL(), (1 - clamp(lt / 0.2)) * 0.6, -1);
      const [px, py] = scr(V3(-2.45, 1.25, -5.35)); steam(px, py, t, 1);
      [['SPUDS ✓', W('spuds', 2)], ['SEASONING ✓', W('seasoning', 2)], ['A LITTLE OIL ✓', W('little', 2)]].forEach(([s, w], i) => chip(s, 330 + i * 40, 300 + i * 120, (t - w) / 0.25, { size: 52, bg: i === 0 ? YEL : '#FFFDF4', rot: -0.02 + i * 0.02 }));
    } });
    cue(s0, 'whoosh', { gain: 0.45 }); cue(W('spuds', 2), 'pop', { gain: 0.4 }); cue(W('seasoning', 2), 'pop', { gain: 0.4 }); cue(W('oil', 2), 'pop', { gain: 0.4 }); cue(s0 + 0.1, 'sizzle', { dur: 1.4, gain: 0.35 }); }

  // 7 · MID-HOOK "So what did sixty days do to him?" day counter flips 1 -> 60 while a potato grid fills to ~1,200
  { const s0 = L(3) - 0.06;
    add({ id: 'G07', at: s0, note: 'MOTION GRAPHIC on warm dark-brown ground: DAY card flips fast 1 -> 60 (top), below a grid of tiny potatoes fills up row by row to 1,200; label ≈1,200 POTATOES; slow push', draw(lt, d, t, blit) {
      const k = clamp(lt / (d * 0.85)); brownGround(1, t); const day = Math.max(1, Math.round(1 + eio(k) * 59)); ctx.save(); const z = 1 + eio(clamp(lt / d)) * 0.05; ctx.translate(540, 900); ctx.scale(z, z); ctx.translate(-540, -900);
      dayChip(day, lt / 0.2, { x: 540, y: 250, s: 0.85, flip: (day % 2) * 0.15 }); spudGrid(Math.round(eio(k) * 1200), 1200, t, { y: 880, cols: 30, size: 0.3 }); ctx.restore();
      chip('≈1,200 POTATOES', 540, 1260, (k - 0.6) / 0.15, { size: 60, bg: YEL });
    } });
    cue(s0, 'whoosh', { gain: 0.5 }); for (let i = 0; i < 9; i++) cue(s0 + 0.1 + i * 0.15, 'tock', { gain: 0.35 }); cue(s0 + 1.45, 'ding', { gain: 0.45 }); }

  // 8 · "He lost twenty-one pounds," he lands on the bathroom scale; dial counts 197 -> 176; -21 LB
  { const s0 = L(4) - 0.06, wl = W('lost', 4);
    add({ id: 'P08', at: s0, note: 'low angle at the bathroom scale: he lands on it (squash), looks down, shock -> proud as the dial (top, small) counts 197 -> 176 LB; chip −21 LB', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)), land = clamp(lt / 0.25), v = lerp(197, 176, eio(clamp((t - wl) / 1.2))); chris.at(1.9, 0.07 + (1 - eo(land)) * 0.25, -1.2);
      chris.set({ mood: v < 180 ? 'proud' : 'shock', look: [0, 0.6], armL: [50, 30], armR: [lerp(60, 140, clamp((t - wl - 1.0) / 0.3)), -20], blink: blink(t, 0.4), bob: br(t) });
      shoot(ks, [chris], V3(lerp(1.2, 1.35, k), lerp(0.45, 0.6, k), lerp(1.4, 0.9, k)), null, V3(1.9, 0.9, -1.2), null, 0, { ...LK, fov: 50 }); blit(); topShade(0.35);
      ctx.save(); ctx.translate(250, 330); ctx.scale(0.5, 0.5); ctx.translate(-540, -760); scaleCard(lt / 0.25, v, t, { x: 540, y: 760 }); ctx.restore();
      chip('−21 LB', 820, 640, (t - W('twenty', 4) - 0.3) / 0.25, { size: 80, bg: '#2FE07A', rot: 0.05 });
    } });
    cue(s0, 'thud', { gain: 0.6 }); cue(s0 + 0.3, 'boing', { gain: 0.35 }); cue(W('twenty', 4) + 0.3, 'ding', { gain: 0.5 }); }

  // 9 · "and his cholesterol dropped sixty-seven points." lab card; source tag
  { const s0 = W('cholesterol', 4) - 0.1;
    add({ id: 'G09', at: s0, note: 'MOTION GRAPHIC: clipboard BLOOD WORK slides up on the brown ground; CHOLESTEROL ▼ 67 POINTS slams on "dropped"; BLOOD SUGAR 104 → 94; source tag', draw(lt, d, t, blit) {
      brownGround(1, t); ctx.save(); const z = 0.92 + eio(clamp(lt / d)) * 0.05; ctx.translate(540, 760); ctx.scale(z, z); ctx.rotate(lerp(-0.01, 0.01, clamp(lt / d))); ctx.translate(-540, -760);
      labCard(lt / 0.25, (t - W('dropped', 4)) / 0.3, (t - W('sixty', 4) - 0.1) / 0.3, { y: 740 }); ctx.restore();
      sourceTag('Source: TODAY/NBC; PotatoPro, 2010', clamp((lt - 0.2) / (d + 0.4)), { y: 1240 });
    } });
    cue(s0, 'slide', { dur: 0.4, gain: 0.5 }); cue(W('dropped', 4), 'stamp', { gain: 0.55 }); cue(W('points', 4) + 0.1, 'pop', { gain: 0.4 }); }

  // 10 · "The catch?" he freezes mid-bite: Dutch-angle close-up, worried, fork in hand
  { const s0 = L(5) - 0.06;
    add({ id: 'P10', at: s0, note: 'tight Dutch-angle close-up: he freezes mid-bite with a forkful of potato, eyes slide sideways, worried + sweat; fast push-in', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); pileDrop(99); props(9, 9); chris.at(0, 0, -3.75); chris.set({ mood: 'worried', look: [0.6, 0], sweat: 1, armR: [125, -95], armL: [20, 20], holdR: forkHold, blink: 0, bob: br(t) });
      shoot(ks, [chris], V3(lerp(0.5, 0.35, k), 1.62, lerp(-1.6, -2.1, k)), null, V3(0, 1.55, -3.75), null, 0, { ...LK, fov: 40 }, undefined, 0.14); blit(); smear(GL(), (1 - clamp(lt / 0.2)) * 0.7, -1);
    } });
    cue(s0, 'whoosh', { gain: 0.5 }); cue(W('catch', 5), 'thud', { gain: 0.5 }); }

  // 11 · "Potatoes lack vitamin A and B12." nutrient card HAS ✓ / LACKS ✗
  { const s0 = W('potatoes', 5) - 0.08;
    add({ id: 'G11', at: s0, note: 'MOTION GRAPHIC: two cards slide in: green HAS (VITAMIN C ✓, POTASSIUM ✓, PROTEIN ✓) and red LACKS (VITAMIN A ✗, B12 ✗, CALCIUM ✗); potato icon bobs above', draw(lt, d, t, blit) {
      brownGround(1, t); ctx.save(); const z = 0.95 + eio(clamp(lt / d)) * 0.04; ctx.translate(540, 760); ctx.scale(z, z); ctx.translate(-540, -760);
      nutrientCard(lt / 0.25, (t - W('vitamin', 5) - 0.1) / 0.5, { y: 800 }); ctx.restore(); spud2D(540, 290 + Math.sin(t * 4) * 12, 1.6, Math.sin(t * 2) * 0.1);
    } });
    cue(s0, 'slide', { dur: 0.4, gain: 0.5 }); cue(W('vitamin', 5) + 0.1, 'stamp', { gain: 0.5 }); cue(W('b12', 5), 'stamp', { gain: 0.5 }); }

  // 12 · "You'd survive, not thrive." high angle: he slumps over the pile, bored; chips SURVIVE ✓ THRIVE ✗
  { const s0 = W("you'd", 5) - 0.08;
    add({ id: 'P12', at: s0, note: 'high angle crane down: the cook slumps forward over the potato mound, chin on fist, tired/bored, one potato rolls; chips SURVIVE ✓ (green) then THRIVE ✗ (red)', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); pileDrop(99); props(9, 9); chris.at(0, -0.05, -3.6); chris.set({ mood: 'tired', lean: 9, armL: [95, -120], armR: [30, 30], blink: blink(t, 0.3), bob: br(t) * 0.5 });
      const r = K.pile[19], rk = eio(clamp(lt / 1.2)); r.position.set(r.home.x + rk * 0.5, r.home.y - rk * 0.03, r.home.z + rk * 0.25); r.rotation.z = -lt * 4;
      shoot(ks, [chris], V3(lerp(-1.1, -0.8, k), lerp(2.9, 2.4, k), lerp(-1.0, -1.4, k)), null, V3(0, 1.1, -3.2), null, 0, { ...LK, fov: 50 }); blit(); topShade(0.3);
      chip('SURVIVE ✓', 330, 1000, (t - W('survive', 5)) / 0.25, { size: 64, bg: '#2FE07A' }); chip('THRIVE ✗', 760, 1120, (t - W('thrive', 5)) / 0.25, { size: 64, bg: '#FF5A4F', fg: '#FFFFFF', rot: 0.04 });
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); cue(W('survive', 5), 'pop', { gain: 0.4 }); cue(W('thrive', 5), 'stamp', { gain: 0.5 }); }

  // 13 · "Subscribe for tomorrow's what-if." he perks up and points at the SUBSCRIBE button; orbit
  { const s0 = L(6) - 0.06;
    add({ id: 'P13', at: s0, note: 'medium orbit: he perks up, potato in one hand, points up at a SUBSCRIBE button that pops and gets pressed; sunny window behind', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); K.pile[19].position.copy(K.pile[19].home); pileDrop(99); props(9, 9); chris.at(0, 0, -3.75); chris.set({ mood: 'happy', armL: [150, -30], armR: [60, 40], holdR: spudHold, blink: blink(t, 0.9), bob: br(t) });
      const a = lerp(-0.35, 0.05, k); shoot(ks, [chris], V3(Math.sin(a) * 2.9, 1.5, -3.75 + Math.cos(a) * 2.9), null, V3(0, 1.45, -3.75), null, 0, { ...LK, fov: 48 }); blit(); topShade(0.4);
      followBtn((lt - 0.1) / 0.3 + (lt > 0.65 ? (lt - 0.65) * 1.8 : 0), t, 380);
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); cue(s0 + 0.95, 'ding', { gain: 0.5 }); }

  // 14 · "So: twenty a day," back to the cover framing: 20 / A DAY slam back
  { const s0 = L(7) - 0.06;
    add({ id: 'P14', at: s0, note: 'back to the cover framing: top-down on the mound, "20" + "A DAY" slam back on the left on "twenty"', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); pileDrop(99); props(); chris.group.visible = false; topDown(t, k, 2.3, 2.5); chris.group.visible = true; blit(); zoomBlur(GL(), (1 - clamp(lt / 0.25)) * 0.5, { cy: 900 });
      cover20((t - W('twenty', 7)) / 0.28, t, (t - W('day', 7)) / 0.28);
    } });
    cue(s0, 'whoosh', { gain: 0.5 }); cue(W('twenty', 7), 'slam', { gain: 0.5 }); }

  // 15 · "and his blood work actually improved." he holds up the lab sheet, beaming; green BLOOD WORK ✓ chip
  { const s0 = W('and', 7) - 0.08;
    add({ id: 'P15', at: s0, note: 'low push-in: he holds up a lab sheet with a green check, beaming (laugh), confetti of potato skins; chip BLOOD WORK ✓ IMPROVED', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)), up = eob(clamp(lt / 0.3)); pileDrop(99); props(9, 9); chris.at(0, 0, -3.75); chris.set({ mood: t > W('actually', 7) ? 'laugh' : 'happy', armR: [lerp(40, 135, up), -40], armL: [lerp(20, 120, up), -30], holdR: paperHold, blink: blink(t, 0.2), bob: br(t) });
      shoot(ks, [chris], V3(lerp(-0.6, -0.35, k), lerp(1.2, 1.35, k), lerp(-0.6, -1.2, k)), null, V3(0, 1.55, -3.75), null, 0, { ...LK, fov: 46 }); blit(); smear(GL(), (1 - clamp(lt / 0.2)) * 0.6, 1); topShade(0.35);
      chip('BLOOD WORK ✓', 540, 360, (t - W('blood', 7)) / 0.25, { size: 64, bg: '#2FE07A' }); chip('IMPROVED', 540, 480, (t - W('improved', 7)) / 0.25, { size: 54, bg: '#FFFDF4', rot: 0.03 });
    } });
    cue(s0, 'whoosh', { gain: 0.45 }); cue(W('blood', 7), 'pop', { gain: 0.4 }); cue(W('improved', 7), 'ding', { gain: 0.5 }); }

  // 16 · LOOP: the cover framing again, calm (picture loops into frame 1)
  { const s0 = W('improved', 7) + 0.35;
    add({ id: 'P16', at: s0, note: 'LOOP: exact cover framing (top-down potato mound, "20 / A DAY" left) settling, so the replay is seamless', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); pileDrop(99); props(); chris.group.visible = false; topDown(t, 1 - k, 2.75, 2.6); chris.group.visible = true; blit(); zoomBlur(GL(), (1 - clamp(lt / 0.2)) * 0.4, { cy: 900 });
      cover20(lt / 0.25 + 0.5, t, lt / 0.25 + 0.4);
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); }

  return { shots: S, cues: CUES };
}
