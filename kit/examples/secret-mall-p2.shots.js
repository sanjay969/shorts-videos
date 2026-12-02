// HE HID AN APARTMENT IN A MALL FOR 4 YEARS (PART 2) — Providence Place mall, Providence RI. Oct 2007: mall security
// found the hidden ~750 sq ft apartment in the parking garage; Michael Townsend was charged with misdemeanor
// trespassing, got six months' probation and was barred from the mall (Brown Daily Herald); NPR: "Police say the free
// lease is up." The project was an art piece about living in the mall. Generic toons, invented mall, no real branding.
// Look (2 Dec variety): warm lamp-lit living room cut by a cold security flashlight beam; quote cold open; rewind.
import * as THREE from 'three';
import { ctx, clamp, lerp, eo, eio, eob, rnd } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { Toon, PROPS, INK } from './core/toon.js';
import { V3, blink, stamp, makeShoot } from './jh.js';
import { followBtn, topShade, smear } from './f19.js';
import { tornPaper, chip, sticker } from './hic.js';
import { mallAtrium, garage, hideout, staticBurst, walkie } from './mall.js';
import { sourceTag, coverWords } from './vac.js';

const LOOKS = {
  mike: { body: '#D8584A', pattern: 'check', patCol: '#A8382E', hat: 'beanie', hatCol: '#2E4E8A', band: '#F2C230', neck: 'scarf', neckCol: '#F2C230', extra: ['glasses'] },
  guard: { body: '#2E3A5A', pattern: 'plain', hat: 'cap', hatCol: '#1E2840', neck: 'tie', neckCol: '#141A2A', extra: ['mustache'] },
  guard2: { body: '#2E3A5A', pattern: 'plain', hat: 'cap', hatCol: '#1E2840', neck: 'tie', neckCol: '#141A2A' },
};
const mk = (k, o) => new Toon({ ...LOOKS[k], extra: [...(LOOKS[k].extra || [])] }, o);
const LKw = { bloom: 0.12, bloomThreshold: 1.08, aperture: 0.00014, maxblur: 0.003, warm: 0.14, sat: 1.1, vignette: 0.4, exposure: 1.1 };
const LKg = { bloom: 0.12, bloomThreshold: 1.08, aperture: 0.0001, maxblur: 0.003, warm: 0.06, sat: 1.0, vignette: 0.36, exposure: 1.12 };
const GL = () => document.getElementById('gl');
const TORCH = (g, x, y) => { g.save(); g.translate(x, y - 20); g.rotate(-0.25); g.fillStyle = '#2A2A30'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.roundRect(-18, -20, 36, 90, 8); g.fill(); g.stroke(); g.fillStyle = '#3A3A46'; g.beginPath(); g.roundRect(-28, -46, 56, 32, 8); g.fill(); g.stroke(); g.fillStyle = '#FFF6D0'; g.fillRect(-22, -50, 44, 8); g.restore(); };
const SKETCH = PROPS.book('SKETCH', 1);

// ── 2D (warm palette) ──
function warmGround(t) { const g = ctx.createRadialGradient(540, 760, 60, 540, 860, 1250); g.addColorStop(0, '#3A2418'); g.addColorStop(0.6, '#22150E'); g.addColorStop(1, '#120B07'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920);
  const o = ctx.createRadialGradient(220 + Math.sin(t) * 40, 300, 10, 220, 300, 760); o.addColorStop(0, 'rgba(255,182,72,0.28)'); o.addColorStop(1, 'rgba(255,182,72,0)'); ctx.fillStyle = o; ctx.fillRect(0, 0, 1080, 1920);
  ctx.fillStyle = 'rgba(255,230,200,0.04)'; for (let i = 0; i < 260; i++) ctx.fillRect(rnd(i) * 1080, (rnd(i * 3) * 1920 + t * 20 * (0.5 + rnd(i * 5))) % 1920, 2, 2); }
/** typewriter quote card; n = number of words shown */
function quoteCard(words, n, k, t, attr, attrK) {
  const q = eob(clamp(k)); if (q <= 0) return; ctx.save(); ctx.translate(540, 700); ctx.scale(q, q); ctx.rotate(-0.02 + Math.sin(t * 0.8) * 0.006);
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(-410, -300, 840, 620); ctx.fillStyle = '#F4ECDC'; ctx.fillRect(-430, -320, 840, 620);
  ctx.fillStyle = '#E2A23A'; ctx.font = '900 260px Georgia, serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText('“', -400, -330);
  ctx.fillStyle = INK; ctx.font = '900 104px Inter'; ctx.textBaseline = 'alphabetic'; const lines = [words.slice(0, 2), words.slice(2)]; let c = 0;
  lines.forEach((ln, i) => { let x = -340; ln.forEach((w) => { if (c < n) { ctx.fillText(w + ' ', x, -60 + i * 130); } x += ctx.measureText(w + ' ').width; c++; }); });
  if (n >= words.length && Math.sin(t * 12) > 0) { } else ctx.fillRect(-340 + 0, 120, 0, 0);
  ctx.globalAlpha = clamp(attrK); ctx.fillStyle = '#6A4A30'; ctx.font = '800 34px Inter'; ctx.fillText(attr[0], -340, 200); ctx.fillText(attr[1], -340, 246);
  ctx.restore();
}
/** VHS rewind overlay */
function rewind(k, t) { if (k <= 0) return; ctx.save(); ctx.globalAlpha = clamp(k); for (let i = 0; i < 7; i++) { const y = ((t * 900 + i * 300) % 2100) - 100; ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(0, y, 1080, 10 + rnd(i) * 26); }
  ctx.fillStyle = 'rgba(255,140,40,0.08)'; ctx.fillRect(0, 0, 1080, 1920); ctx.font = '900 64px Inter'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 12; ctx.strokeStyle = INK;
  ctx.strokeText('◀◀ YESTERDAY', 70, 360); ctx.fillStyle = '#FFFFFF'; ctx.fillText('◀◀ YESTERDAY', 70, 360); ctx.restore(); }
/** calendar pages tearing off: n of 6 torn */
function calendar(k, n, t) { const q = eob(clamp(k)); if (q <= 0) return; ctx.save(); ctx.translate(540, 720); ctx.scale(q, q); ctx.rotate(0.02);
  const M = ['NOV', 'DEC', 'JAN', 'FEB', 'MAR', 'APR', 'MAY']; const i0 = Math.min(6, Math.floor(n)), f = n - Math.floor(n);
  const page = (m, x, y, r, a) => { ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(-250, -250, 520, 560); ctx.fillStyle = '#FFFDF6'; ctx.fillRect(-260, -270, 520, 560); ctx.fillStyle = '#C8283A'; ctx.fillRect(-260, -270, 520, 130);
    ctx.fillStyle = '#FFFFFF'; ctx.font = '900 96px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(m, 0, -205); ctx.fillStyle = '#C8C0B0'; for (let r2 = 0; r2 < 4; r2++) for (let c = 0; c < 6; c++) ctx.fillRect(-220 + c * 74, -100 + r2 * 90, 52, 60); ctx.restore(); };
  page(M[Math.min(6, i0 + 1)], 0, 0, 0, 1); if (i0 < 6) page(M[i0], f * 600, -f * 300, f * 0.9, 1 - f * 0.6);
  ctx.restore(); }
/** gold picture frame around a cut of the 3D frame + museum-style label */
function gallery(cv, k, labK, t) { const q = eob(clamp(k)); if (q <= 0) return; ctx.save(); ctx.translate(540, 680); ctx.scale(q * (1 + t * 0.004), q * (1 + t * 0.004)); ctx.rotate(-0.015);
  ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(-350, -410, 720, 860); const gr = ctx.createLinearGradient(-370, -430, 370, 430); gr.addColorStop(0, '#E8C46A'); gr.addColorStop(0.5, '#A8782E'); gr.addColorStop(1, '#E8C46A'); ctx.fillStyle = gr; ctx.fillRect(-370, -430, 740, 860);
  ctx.strokeStyle = '#6A4A1E'; ctx.lineWidth = 6; ctx.strokeRect(-330, -390, 660, 780); const rx = cv.width / 1080, ry = cv.height / 1920; ctx.drawImage(cv, 160 * rx, 420 * ry, 760 * rx, 900 * ry, -320, -380, 640, 760);
  ctx.restore(); if (labK > 0) { ctx.save(); ctx.globalAlpha = clamp(labK * 3); ctx.translate(540, 1140); ctx.rotate(0.01); ctx.fillStyle = '#F4F0E6'; ctx.fillRect(-260, -50, 520, 100); ctx.fillStyle = INK; ctx.font = '900 54px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('AN ART PROJECT', 0, 2); ctx.restore(); } }

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const W = (w, l) => Wd(w, l);
  const { shoot, cam: CAMR } = makeShoot(E);
  const scr = (v) => { const p = v.clone().project(CAMR); return [(p.x + 1) / 2 * 1080, (1 - p.y) / 2 * 1920]; };
  const shake = (t, t0, a = 0.05) => { const k = t - t0; if (k < 0 || k > 0.4) return V3(0, 0, 0); const f = (1 - k / 0.4) * a; return V3(Math.sin(k * 90) * f, Math.cos(k * 70) * f, 0); };
  const breathe = (t, o = 0) => Math.sin(t * 2.2 + o) * 3;

  // ── sets ──
  const H = hideout(E), hs = H.scene; const mike = mk('mike'), gd = mk('guard'), gd2 = mk('guard2'); hs.add(mike.group, gd.group, gd2.group);
  H.couch.position.set(-0.3, 0, -4.2); H.couch.rotation.y = 0; H.tv.position.set(-2.9, 0, -1.4); H.tv.rotation.y = Math.PI * 0.75; H.tvL.position.set(-2.5, 0.9, -1.8); H.cabinet.position.set(-2.4, 0, -4.85); H.buildWall(1); H.feet.forEach((f) => (f.visible = false));
  // hinge the hideout door at its left edge (x 1.0) so it swings open; a warm-white doorway glow sits behind it
  H.door.children.forEach((c) => (c.position.x += 0.5)); H.door.position.x -= 0.5;
  const gap = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 2.08), new THREE.MeshBasicMaterial({ color: new THREE.Color('#FFF1D6').multiplyScalar(1.6), toneMapped: false })); gap.position.set(1.5, 1.04, -5.145); hs.add(gap);
  const beam = new THREE.SpotLight('#FFF4DC', 0, 14, 0.32, 0.45, 1.2); beam.castShadow = true; beam.shadow.mapSize.set(1024, 1024); hs.add(beam, beam.target);
  const torchOn = (from, to, i = 40) => { beam.position.copy(from); beam.target.position.copy(to); beam.intensity = i; };
  const honly = (...k) => [mike, gd, gd2].forEach((p) => (p.group.visible = k.includes(p)));
  const G = garage(E), gs = G.scene; const ggd = mk('guard'); gs.add(ggd.group);
  const A = mallAtrium(E), as = A.scene; const am = mk('mike'), ag = mk('guard'); as.add(am.group, ag.group);
  const SEAT = V3(0.15, 0.12, -4.0), DOORP = V3(1.5, 1.05, -5.12);
  const COVER = { from: V3(-0.9, 1.45, -0.4), at: V3(0.9, 1.0, -4.6) };
  const coverShot = (t, lt, open, look = {}, showG = true) => { honly(gd); H.setLights(0.85); H.door.rotation.y = open * 1.25; gap.visible = open > 0.02;
    gd.at(1.55, 0, lerp(-5.15, -4.85, eo(clamp(open * 1.6 - 0.5)))); gd.set({ mood: 'angry', armR: [95, -20], holdR: TORCH, armL: [20, 10], blink: blink(t + 1.4), look: [-0.6, 0], v: 'torch', flip: true }); gd.group.visible = showG && open > 0.3; honly(mike, gd); gd.group.visible = showG && open > 0.3;
    mike.at(SEAT.x, SEAT.y, SEAT.z); mike.set({ mood: 'shock', legs: 'sit', armL: [lerp(60, 120, eob(clamp(lt / 0.4))), -110], armR: [lerp(70, 130, eob(clamp(lt / 0.4))), -90], blink: 0, sweat: 1, look: [1, 0], bob: -Math.abs(Math.sin(lt * 10)) * 8 * (1 - clamp(lt / 0.8)) });
    torchOn(V3(1.75, 1.25, -4.7), V3(lerp(-0.6, 0.2, Math.sin(t * 1.3) * 0.5 + 0.5), 0.6, -2.6), open * 55);
    const pk = eio(clamp(lt / 1.3)); const from = COVER.from.clone().add(V3(Math.sin(t * 0.9) * 0.04 + pk * 0.35, -pk * 0.12, -pk * 0.7)); shoot(hs, [gd, mike], from, null, COVER.at, null, 0, { ...LKw, fov: 56, ...look });
    if (open > 0.3 && showG) { const [bx2, by2] = scr(V3(1.2, 1.25, -4.75)), [tx, ty] = scr(V3(0.1, 0.9, -3.9)); const a = Math.atan2(ty - by2, tx - bx2), L2 = Math.hypot(tx - bx2, ty - by2) * 1.3; ctx.save(); ctx.translate(bx2, by2); ctx.rotate(a); const g = ctx.createLinearGradient(0, 0, L2, 0); g.addColorStop(0, 'rgba(255,250,225,0.55)'); g.addColorStop(1, 'rgba(255,250,225,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(L2, -L2 * 0.22); ctx.lineTo(L2, L2 * 0.22); ctx.lineTo(0, 8); ctx.closePath(); ctx.globalCompositeOperation = 'lighter'; ctx.fill(); ctx.restore(); } };

  // ═══ SHOTS ═══
  // 0 · COVER: inside the hidden room, the door is swinging open, light + a security flashlight beam cut in; CAUGHT
  { add({ id: 'P00', at: 0, note: 'COVER: warm lamp-lit hidden room, low angle on the grey door in the cinder-block wall as it swings open; white doorway light and a guard (navy uniform, cap) with a flashlight beam slicing across the couch; CAUGHT one word, left-aligned, upper left', draw(lt, d, t, blit) {
      coverShot(t, lt, lerp(0.55, 1, eo(clamp(lt / 0.5))), {}, true); blit(); topShade(0.45); coverWords('CAUGHT', 1, { x: 70, y: 470, size: 190, align: 'left', col: '#FFFFFF' });
    } });
    cue(0, 'slam', { gain: 0.8 }); cue(0.05, 'boom', { gain: 0.5 }); }

  // 1 · quote: "the free lease is up." typewriter card + attribution
  { const s0 = W('the', 0) - 0.2;
    add({ id: 'Q01', at: s0, note: 'QUOTE CARD on warm dark ground: cream paper card, big amber quote mark, words THE FREE LEASE IS UP. type on as spoken; attribution "Police, as reported by NPR · Oct 4, 2007"; slow push + slight drift', draw(lt, d, t, blit) {
      warmGround(t); const ws = ['THE', 'FREE', 'LEASE', 'IS UP.']; const keys = [W('the', 0), W('free', 0), W('lease', 0), W('is', 0)]; const n = keys.filter((x) => t >= x - 0.04).length;
      ctx.save(); const z = 1 + lt * 0.03; ctx.translate(540, 700); ctx.scale(z, z); ctx.translate(-540, -700); quoteCard(ws, n, lt / 0.22, t, ['— Police, as reported by', 'NPR · Oct 4, 2007'], (lt - 0.3) / 0.3); ctx.restore();
    } });
    cue(s0, 'slide', { dur: 0.35, gain: 0.5 }); ['the', 'free', 'lease', 'is'].forEach((w) => cue(W(w, 0), 'tock', { gain: 0.45 })); }

  // 2 · "Mall security had found a living room" over the guard's shoulder: the flashlight beam sweeps couch, TV, cabinet
  { const s0 = L(1) - 0.06;
    add({ id: 'P02', at: s0, note: 'over the shoulder of the guard in the doorway (back to us): his flashlight beam sweeps across the warm room: couch, coffee table, TV, china cabinet; a second guard leans in; slow push into the room', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); honly(gd, gd2); H.setLights(0.8); H.door.rotation.y = 1.25; gap.visible = false;
      gd.at(1.2, 0, -4.55); gd.set({ mood: 'shock', armR: [100, -10], holdR: TORCH, v: 't', armL: [20, 10], blink: blink(t), look: [-0.5, 0] }); gd2.at(2.35, 0, -4.85); gd2.set({ mood: 'shock', armL: [90, -80], armR: [20, 10], blink: blink(t, 1.2), look: [-0.7, 0], lean: -8 });
      const sw = lerp(-2.4, 0.6, k); torchOn(V3(1.4, 1.3, -4.5), V3(sw, 0.5, lerp(-4.2, -2.2, k)), 60);
      gd2.group.visible = false; gd.group.visible = false; shoot(hs, [], V3(lerp(3.5, 3.2, k), 1.9, lerp(-4.9, -4.4, k)), null, V3(lerp(-0.4, -1.2, k), 0.9, -2.6), null, 0, { ...LKw, fov: 62, exposure: 1.0 }); blit(); { const ang = lerp(2.45, 3.0, k), L2 = 1500; ctx.save(); ctx.translate(1120, 820); ctx.rotate(ang); const g = ctx.createLinearGradient(0, 0, L2, 0); g.addColorStop(0, 'rgba(255,250,225,0.6)'); g.addColorStop(1, 'rgba(255,250,225,0)'); ctx.fillStyle = g; ctx.globalCompositeOperation = 'lighter'; ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(L2, -300); ctx.lineTo(L2, 300); ctx.lineTo(0, 20); ctx.closePath(); ctx.fill(); ctx.restore(); } topShade(0.45);
      chip('MALL SECURITY', 540, 330, (t - W('security', 1)) / 0.25, { size: 50, bg: '#FFFFFF' });
    } });
    cue(s0, 'whoosh', { gain: 0.5 }); cue(W('security', 1), 'pop', { gain: 0.4 }); }

  // 3 · "inside their own garage." pull back out of the door into the parking garage: light spills out, guard in the doorway
  { const s0 = W('inside', 1) - 0.08;
    add({ id: 'P03', at: s0, note: 'reverse: the concrete parking garage, the grey utility door wide open with warm light spilling out onto the floor, a guard standing in the doorway with his flashlight, parked cars; fast pull-back dolly; chip THEIR OWN GARAGE', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); G.door.rotation.y = 1.4; G.crowd.forEach((p) => (p.group.visible = false)); const dw = G.doorWorld;
      ggd.at(dw.x + 0.9, 0, dw.z + 0.4); ggd.set({ mood: 'worried', armR: [80, -30], holdR: TORCH, v: 't', armL: [20, 10], blink: blink(t), look: [0.5, 0] });
      shoot(gs, [ggd], V3(lerp(dw.x + 3.4, dw.x + 6.2, k), lerp(1.5, 2.2, k), lerp(dw.z + 2.2, dw.z + 4.4, k)), null, V3(dw.x + 0.3, 1.1, dw.z), null, 0, { ...LKg, fov: 54 }); blit(); { const [gx, gy] = scr(V3(dw.x, 1.0, dw.z)); const g = ctx.createRadialGradient(gx, gy, 10, gx, gy, 380); g.addColorStop(0, 'rgba(255,200,120,0.7)'); g.addColorStop(1, 'rgba(255,200,120,0)'); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920); ctx.restore(); } smear(GL(), (1 - clamp(lt / 0.2)) * 0.6, 1); topShade(0.45);
      chip('THEIR OWN GARAGE', 540, 330, (t - W('garage.', 1)) / 0.25, { size: 50, bg: '#FFB648' });
    } });
    cue(s0, 'whoosh', { gain: 0.6 }); cue(W('garage.', 1), 'pop', { gain: 0.4 }); }

  // 4 · "Yesterday:" REWIND: the artist walks backwards through the bright mall atrium
  { const s0 = L(2) - 0.06;
    add({ id: 'P04', at: s0, note: 'REWIND: VHS rewind lines + ◀◀ YESTERDAY tag over the bright mall atrium; the artist (red check shirt, blue beanie, glasses) walks BACKWARDS fast past shoppers, camera tracks backward', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const z = lerp(-5.5, -10, k); am.at(0.2, 0, z); am.set({ mood: 'sly', legs: 'walk', phase: -t * 9, armR: [60, -90], holdR: SKETCH, v: 'sk', armL: [20, 10], blink: blink(t), look: [0.3, 0] }); ag.group.visible = false;
      shoot(as, [am, ...A.crowd], V3(lerp(1.3, 0.9, k), 1.7, z + 3.2), null, V3(0.2, 1.3, z), null, 0, { ...LKg, fov: 52, warm: 0.1 }); blit(); rewind(1, t); topShade(0.3);
      chip('RHODE ISLAND', 540, 470, (t - W('rhode', 2)) / 0.25, { size: 48, bg: '#FFFFFF' });
    } });
    cue(s0, 'zip', { dur: 1.2, gain: 0.6 }); cue(W('rhode', 2), 'pop', { gain: 0.4 }); }

  // 5 · "secretly moved in" COLLAGE recap: two polaroid stickers of the room + the move-in, tape, 2003
  { const s0 = W('moved', 2) - 0.1;
    add({ id: 'P05', at: s0, note: 'COLLAGE recap on warm dark ground: two white-bordered polaroid stickers (the hidden room with the couch, the artist on the couch) slap down staggered with tape; torn note "2003 → 2007"; push', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); honly(mike); H.setLights(1); H.door.rotation.y = 0; gap.visible = false; beam.intensity = 0;
      mike.at(SEAT.x, SEAT.y, SEAT.z); mike.set({ mood: 'smug', legs: 'sit', armL: [60, -110], armR: [70, -90], blink: blink(t), bob: breathe(t) });
      shoot(hs, [mike], V3(0.8, 1.4, 0.3), null, V3(0.3, 1.0, -4.3), null, 0, { ...LKw, fov: 62 });
      warmGround(t); ctx.save(); ctx.translate(540, 720); ctx.scale(1 + k * 0.05, 1 + k * 0.05); ctx.translate(-540, -720);
      sticker(GL(), 60, 500, 960, 900, 360, 640, 520, lt / 0.22, -0.07); sticker(GL(), 300, 700, 520, 560, 730, 900, 400, (lt - 0.25) / 0.22, 0.06);
      tornPaper(560, 1110, 600, 120, (lt - 0.45) / 0.22, ['2003  →  2007'], { size: 52, seed: 4, rot: 0.03 }); ctx.restore();
    } });
    cue(s0, 'stamp', { gain: 0.4 }); cue(s0 + 0.25, 'stamp', { gain: 0.4 }); cue(s0 + 0.45, 'slide', { dur: 0.3, gain: 0.4 }); }

  // 6 · "That walkie-talkie outside his door" he freezes on the couch, KSSHH static; side angle
  { const s0 = L(3) - 0.06;
    add({ id: 'P06', at: s0, note: 'side angle in the warm room: the artist on the couch freezes, eyes snap to the door, sweat; KSSHH static rings + walkie-talkie icon burst in by the door; the light strip under the door flickers; quick push', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); honly(mike); H.setLights(1); H.door.rotation.y = 0; gap.visible = false; beam.intensity = 0; H.feet.forEach((f, i) => { f.visible = true; f.position.x = 1.5 + (i ? 0.18 : -0.18); });
      const ww = W('walkie-talkie', 3); mike.at(SEAT.x, SEAT.y, SEAT.z); mike.set({ mood: t > ww ? 'shock' : 'neutral', legs: 'sit', armL: [60, -110], armR: [70, -90], blink: t > ww ? 0 : blink(t), sweat: t > ww ? 1 : 0, look: t > ww ? [1, 0] : [0, 0.3] });
      shoot(hs, [mike], V3(lerp(-2.4, -2.0, k), 1.3, lerp(-1.6, -2.2, k)).add(shake(t, ww, 0.03)), null, V3(0.6, 1.0, -4.5), null, 0, { ...LKw, fov: 50 }, undefined, lerp(0, -0.06, k)); blit(); topShade(0.45);
      if (t > ww) { staticBurst(790, 560, (t - ww) / 0.3, t); walkie(900, 860, 0.8, (t - ww - 0.1) / 0.25); }
      chip('2007', 540, 330, (t - W('2007?', 3)) / 0.25, { size: 64, bg: '#FFFFFF' });
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); cue(W('walkie-talkie', 3), 'zip', { dur: 0.6, gain: 0.55 }); cue(W('walkie-talkie', 3), 'heartbeat', { dur: 1.6, gain: 0.5 }); }

  // 7 · "Security." his POV: the door bursts open, a guard + flashlight right into the lens
  { const s0 = W('security.', 3) - 0.35;
    add({ id: 'P07', at: s0, note: 'POV from the couch: the door bangs open, a guard steps in and points his flashlight straight at us; lens flare + white flash; chip SECURITY', draw(lt, d, t, blit) {
      const ws = W('security.', 3), open = eo(clamp((t - ws + 0.25) / 0.3)); honly(gd); H.setLights(0.9); H.door.rotation.y = open * 1.25; gap.visible = open > 0.02; H.feet.forEach((f) => (f.visible = false));
      gd.group.visible = open > 0.4; gd.at(1.45, 0, lerp(-5.6, -5.05, eo(clamp((t - ws) / 0.5)))); gd.set({ mood: 'angry', armR: [100, -5], holdR: TORCH, v: 't', armL: [70, -60], blink: blink(t), look: [-0.5, -0.2] });
      torchOn(V3(1.6, 1.3, -4.4), V3(0.2, 1.3, -3.0), open * 60);
      shoot(hs, [gd], V3(0.25, 1.15, -3.55).add(shake(t, ws, 0.05)), null, V3(1.3, 1.25, -5.0), null, 0, { ...LKw, fov: 56 }); blit();
      if (open > 0.5) { const [fx, fy] = scr(V3(1.6, 1.3, -4.5)); const g = ctx.createRadialGradient(fx, fy, 5, fx, fy, 520); g.addColorStop(0, 'rgba(255,250,230,0.85)'); g.addColorStop(1, 'rgba(255,250,230,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920); }
      topShade(0.45); chip('SECURITY', 540, 330, (t - ws) / 0.25, { size: 64, bg: '#FF3B30', fg: '#FFFFFF' });
    } });
    cue(W('security.', 3) - 0.1, 'slam', { gain: 0.8 }); }

  // 8 · "Michael Townsend was charged" he stands, hands up, in the flashlight beam; guards in front
  { const s0 = L(4) - 0.06;
    add({ id: 'P08', at: s0, note: 'wide in the room: the artist stands up from the couch with both hands raised, caught in the flashlight beam; the two guards in front of the door; slow orbit; chip MICHAEL TOWNSEND', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); honly(mike, gd, gd2); H.setLights(0.85); H.door.rotation.y = 1.25; gap.visible = true;
      const up = eob(clamp(lt / 0.4)); mike.at(-0.6, 0, -3.3); mike.set({ mood: 'worried', armL: [lerp(40, 150, up), -20], armR: [lerp(40, 150, up), -20], blink: blink(t), sweat: 1, bob: breathe(t) });
      gd.at(1.7, 0, -3.6); gd.set({ mood: 'angry', armR: [95, -5], holdR: TORCH, v: 't', armL: [20, 10], blink: blink(t, 0.7), look: [-1, 0] }); gd2.at(2.9, 0, -4.5); gd2.set({ mood: 'smug', armL: [70, -100], armR: [20, 10], blink: blink(t, 1.6), look: [-1, 0] });
      torchOn(V3(1.5, 1.3, -3.5), V3(-0.6, 1.1, -3.3), 55);
      const a = lerp(-0.2, 0.12, k); shoot(hs, [mike, gd, gd2], V3(0.7 + Math.sin(a) * 5.0, 1.7, -3.6 + Math.cos(a) * 5.0), null, V3(0.7, 1.05, -3.8), null, 0, { ...LKw, fov: 62 }); blit(); topShade(0.45);
      chip('MICHAEL TOWNSEND', 540, 330, (t - W('michael', 4)) / 0.25, { size: 48, bg: '#FFFFFF' });
    } });
    cue(s0, 'whoosh', { gain: 0.45 }); cue(W('michael', 4), 'pop', { gain: 0.4 }); }

  // 9 · "charged with misdemeanor trespassing." COLLAGE: torn charge sheet + CHARGED stamp; the music drops out
  { const s0 = W('charged', 4) - 0.08;
    add({ id: 'P09', at: s0, note: 'COLLAGE on warm dark ground: a typed torn charge note (CHARGE: misdemeanor trespassing / WHERE: mall parking garage / YEAR: 2007) slides in; red CHARGED stamp slams; music cuts out', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); warmGround(t); ctx.save(); ctx.translate(540, 700); ctx.scale(1 + k * 0.06, 1 + k * 0.06); ctx.rotate(lerp(0.01, -0.01, k)); ctx.translate(-540, -700);
      tornPaper(540, 680, 860, 520, lt / 0.2, ['CHARGE: misdemeanor', '        trespassing', 'WHERE:  mall garage', 'YEAR:   2007'], { head: 'PROVIDENCE, R.I.', size: 46, seed: 12, rot: -0.03 });
      stamp(['CHARGED'], (t - W('trespassing.', 4)) / 0.25, { x: 640, y: 900, rot: -0.12, size: 96 }); ctx.restore();
    } });
    cue(s0, 'slide', { dur: 0.3, gain: 0.5 }); cue(W('trespassing.', 4), 'stamp', { gain: 0.75 }); }

  // 10 · "Six months' probation," calendar pages tear off 6 times
  { const s0 = L(5) - 0.06;
    add({ id: 'P10', at: s0, note: 'MOTION GRAPHIC: a wall calendar on warm ground; six month pages rip off one after another; counter 6 MONTHS PROBATION slams above', draw(lt, d, t, blit) {
      warmGround(t); calendar(lt / 0.2, clamp((lt - 0.1) / (d * 0.9)) * 6, t);
      ctx.save(); const q = eob(clamp((t - W('probation,', 5)) / 0.25)); if (q > 0) { ctx.translate(540, 250); ctx.scale(q, q); ctx.font = '900 110px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 22; ctx.strokeStyle = INK; ctx.strokeText('6 MONTHS', 0, 0); ctx.fillStyle = '#FFB648'; ctx.fillText('6 MONTHS', 0, 0); ctx.font = '900 54px Inter'; ctx.lineWidth = 14; ctx.strokeText('PROBATION', 0, 90); ctx.fillStyle = '#FFFFFF'; ctx.fillText('PROBATION', 0, 90); } ctx.restore();
    } });
    for (let i = 0; i < 6; i++) cue(s0 + 0.15 + i * 0.2, 'slide', { dur: 0.18, gain: 0.35 }); cue(W('probation,', 5), 'slam', { gain: 0.5 }); }

  // 11 · "and banned from the mall." the guard walks him out through the bright atrium; BANNED stamp
  { const s0 = W('banned', 5) - 0.3;
    add({ id: 'P11', at: s0, note: 'bright mall atrium: a guard walks the artist out toward the exit (toward camera), the artist sulking; shoppers stare; red BANNED stamp slams across; tracking dolly back', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const z = lerp(-9, -6.6, k); am.at(-0.5, 0, z); am.set({ mood: 'sad', legs: 'walk', phase: t * 5, armL: [10, 6], armR: [10, 6], blink: blink(t) }); ag.group.visible = true; ag.at(0.75, 0, z - 0.4); ag.set({ mood: 'smug', legs: 'walk', phase: t * 5 + 1.5, armL: [50, -20], armR: [20, 10], blink: blink(t, 1), look: [-0.4, 0] });
      shoot(as, [am, ag, ...A.crowd], V3(lerp(0.9, 0.6, k), 1.6, z + 3.4), null, V3(0.1, 1.2, z), null, 0, { ...LKg, fov: 54 }); blit(); topShade(0.4);
      stamp(['BANNED'], (t - W('banned', 5)) / 0.25, { x: 540, y: 430, rot: -0.1, size: 110, fill: null });
    } });
    cue(W('banned', 5), 'stamp', { gain: 0.7 }); }

  // 12 · "The twist? It was never about rent." the artist sketching on his couch, documenting; orbit; THE TWIST
  { const s0 = L(6) - 0.06;
    add({ id: 'P12', at: s0, note: 'back in the warm room (flashback): the artist on his couch sketching in a SKETCH book, looking around the room like an artist studying it; slow orbit; chip THE TWIST', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); honly(mike); H.setLights(1); H.door.rotation.y = 0; gap.visible = false; beam.intensity = 0; H.feet.forEach((f) => (f.visible = false));
      mike.at(SEAT.x, SEAT.y, SEAT.z); mike.set({ mood: 'sly', legs: 'sit', armR: [70 + Math.sin(t * 9) * 6, -100], holdR: SKETCH, v: 'sk', armL: [60, -110], blink: blink(t), bob: breathe(t), look: [Math.sin(t * 1.5) * 0.6, 0.2] });
      const a = lerp(0.5, -0.1, k); shoot(hs, [mike], V3(SEAT.x + Math.sin(a) * 2.9, 1.45, SEAT.z + Math.cos(a) * 2.9), null, V3(SEAT.x, 1.0, SEAT.z), null, 0, { ...LKw, fov: 50 }); blit(); topShade(0.45);
      chip('THE TWIST', 540, 330, (t - W('twist?', 6)) / 0.25, { size: 60, bg: '#FFB648' });
    } });
    cue(s0, 'whoosh', { gain: 0.45 }); cue(W('twist?', 6), 'pop', { gain: 0.45 }); }

  // 13 · "It was an art project." the room hangs in a gold frame like a gallery piece
  { const s0 = W('art', 6) - 0.55;
    add({ id: 'P13', at: s0, note: 'COLLAGE/MOTION: the hidden room (live 3D frame) shrinks into a gold picture frame on a warm dark gallery wall, label card AN ART PROJECT; push-in', draw(lt, d, t, blit) {
      honly(mike); H.setLights(1); mike.at(SEAT.x, SEAT.y, SEAT.z); mike.set({ mood: 'proud', legs: 'sit', armR: [70, -100], holdR: SKETCH, v: 'sk', armL: [60, -110], blink: blink(t), bob: breathe(t) });
      shoot(hs, [mike], V3(0.6, 1.4, -0.6), null, V3(0.4, 1.0, -4.3), null, 0, { ...LKw, fov: 58 }); warmGround(t); gallery(GL(), lt / 0.3, (t - W('art', 6)) / 0.3, lt);
    } });
    cue(s0, 'slide', { dur: 0.35, gain: 0.5 }); cue(W('art', 6), 'ding', { gain: 0.5 }); }

  // 14 · "Subscribe for one strange true story every night." he waves from the couch; SUBSCRIBE
  { const s0 = L(7) - 0.06;
    add({ id: 'P14', at: s0, note: 'warm room, medium: the artist on his couch grins and waves at us; slow push; SUBSCRIBE button pops and gets pressed', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); honly(mike); H.setLights(1); H.door.rotation.y = 0; gap.visible = false; beam.intensity = 0;
      mike.at(SEAT.x, SEAT.y, SEAT.z); mike.set({ mood: 'happy', legs: 'sit', armR: [150 + Math.sin(t * 8) * 18, 10], armL: [60, -110], blink: blink(t), bob: breathe(t) });
      shoot(hs, [mike], V3(lerp(-0.4, -0.2, k), 1.35, lerp(-1.2, -1.8, k)), null, V3(SEAT.x, 1.0, SEAT.z), null, 0, { ...LKw, fov: 54 }); blit(); topShade(0.5); followBtn((lt - 0.15) / 0.35 + (lt > 0.9 ? (lt - 0.9) * 1.6 : 0), t, 380);
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); cue(s0 + 1.2, 'ding', { gain: 0.5 }); }

  // 15 · "Four years in a mall, and his only rent..." counter 4 YEARS / $0 RENT; source tag
  { const s0 = L(8) - 0.06;
    add({ id: 'P15', at: s0, note: 'MOTION GRAPHIC on warm ground: 4 YEARS slams, then a rent counter spins down to $0 RENT with a red line through RENT; source tag NPR / Brown Daily Herald', draw(lt, d, t, blit) {
      warmGround(t); const q = eob(clamp(lt / 0.22)); ctx.save(); ctx.translate(540 + Math.sin(t * 2.4) * 18, 560 + Math.cos(t * 1.9) * 10); ctx.rotate(Math.sin(t * 1.6) * 0.04); ctx.scale(q * (1 + lt * 0.08), q * (1 + lt * 0.08)); ctx.font = '900 190px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 30; ctx.strokeStyle = INK; ctx.strokeText('4 YEARS', 0, 0); ctx.fillStyle = '#FFFFFF'; ctx.fillText('4 YEARS', 0, 0); ctx.restore();
      { const r0 = clamp((lt - 0.2) / 1.3); if (r0 > 0 && lt < 1.6) { ctx.save(); ctx.translate(540, 830); ctx.rotate(-0.03); ctx.font = '900 120px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 22; ctx.strokeStyle = INK; const v = Math.round(lerp(0, 48, eio(r0))) + ' MONTHS'; ctx.strokeText(v, 0, 0); ctx.fillStyle = '#FFFFFF'; ctx.fillText(v, 0, 0); ctx.font = '800 40px Inter'; ctx.fillStyle = '#FFB648'; ctx.fillText('IN A MALL GARAGE', 0, 90); ctx.restore(); } }
      const q2 = eob(clamp((t - W('only', 8)) / 0.25)); if (q2 > 0 && lt > 1.6) { ctx.save(); ctx.translate(540, 830); ctx.scale(q2, q2); ctx.font = '900 150px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 26; ctx.strokeStyle = INK; ctx.strokeText('$0 RENT', 0, 0); ctx.fillStyle = '#FFB648'; ctx.fillText('$0 RENT', 0, 0); ctx.restore(); }
      sourceTag('Source: NPR, Oct 2007; Brown Daily Herald', clamp((lt + 0.2) / 3.2), { y: 1200 });
    } });
    cue(s0, 'slam', { gain: 0.6 }); cue(W('only', 8), 'pop', { gain: 0.5 }); }

  // 16 · LOOP: "...was probation." back to the cover framing: the door swinging open, flashlight beam
  { const s0 = W('probation.', 8) - 0.1;
    add({ id: 'P16', at: s0, note: 'LOOP to the cover framing: same low angle on the door in the cinder-block wall swinging open, doorway light and the flashlight beam across the couch; source tag fades', draw(lt, d, t, blit) {
      coverShot(t, lt, lerp(0.15, 0.55, eo(clamp(lt / 0.6))), {}, lt > 0.45); blit(); topShade(0.45); sourceTag('Source: NPR, Oct 2007; Brown Daily Herald', clamp(0.75 + lt / 4), { y: 1200 });
    } });
    cue(s0, 'slide', { dur: 0.5, gain: 0.4 }); }

  return { shots: S, cues: CUES };
}
