// $550 TO FLY HOME IN A WOODEN CRATE (PART 1) — Charles McKinley, 25, New York shipping clerk, homesick + short on cash,
// Sept 2003: crate 42 x 36 x 15 in, paperwork said computer + clothes; truck from JFK to New Jersey, cargo planes Newark ->
// Niagara Falls -> Fort Wayne -> Dallas; 15 hours, no food or water; $550 freight billed to his employer (Pilot Air
// Freight CEO: "he could have flown first-class"); delivered to his parents' home in DeSoto, Texas; the driver saw a pair
// of eyes. Part 1 ends there. Generic toons, no logos. Look (3 Dec variety): dark cargo hold, amber lights, handheld sway;
// document close-up hook; 3-leg route board + hour counter; engine hum bed; Courier captions; cover = crate + stencil text.
import * as THREE from 'three';
import { ctx, clamp, lerp, eo, eio, eob, rnd } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { Toon, INK } from './core/toon.js';
import { V3, blink, talk, makeShoot } from './jh.js';
import { followBtn, zoomBlur, haze, topShade, smear } from './f19.js';
import { chip } from './hic.js';
import { sourceTag } from './vac.js';
import { crate, CR, cargoHold, warehouse, tarmac, texasHouse, stencil, shipLabel, routeBoard, freightBill, slatEyes, oText } from './crate.js';

const LKh = { bloom: 0.12, bloomThreshold: 1.08, aperture: 0.00015, maxblur: 0.003, warm: 0.16, sat: 1.0, vignette: 0.5, exposure: 1.15, grain: 0.015 };
const LKw = { bloom: 0.1, bloomThreshold: 1.08, aperture: 0.00012, maxblur: 0.003, warm: -0.06, sat: 0.95, vignette: 0.35, exposure: 1.1 };
const LKn = { bloom: 0.12, bloomThreshold: 1.08, aperture: 0, maxblur: 0.003, warm: 0.0, sat: 1.0, vignette: 0.4, exposure: 1.2 };
const LKt = { bloom: 0.12, bloomThreshold: 1.08, aperture: 0.0001, maxblur: 0.003, warm: 0.1, sat: 1.08, vignette: 0.28, exposure: 1.1 };
const GL = () => document.getElementById('gl');
const AMB = '#FFB45A';
const phoneHold = (g, x, y) => { g.save(); g.translate(x, y - 50); g.rotate(-0.2); g.fillStyle = '#2A2A30'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.roundRect(-26, -46, 52, 92, 8); g.fill(); g.stroke(); g.fillStyle = '#7FD0F0'; g.fillRect(-18, -36, 36, 60); g.restore(); };
const photoHold = (g, x, y) => { g.save(); g.translate(x, y - 60); g.rotate(0.1); g.fillStyle = '#C9A13B'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.rect(-60, -50, 120, 100); g.fill(); g.stroke(); g.fillStyle = '#BFE3F2'; g.fillRect(-48, -38, 96, 76); g.fillStyle = '#F7F7FA'; [[-20, 0], [20, 0]].forEach(([a, b]) => { g.beginPath(); g.arc(a, b - 6, 14, 0, 7); g.fill(); g.fillStyle = '#E8734A'; g.fillRect(a - 12, b + 8, 24, 26); g.fillStyle = '#F7F7FA'; }); g.restore(); };
const truckHold = (g, x, y) => { g.save(); g.strokeStyle = '#3A3A44'; g.lineWidth = 10; g.beginPath(); g.moveTo(x, y - 20); g.lineTo(x + 60, y + 300); g.stroke(); g.restore(); };

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const W = (w, l) => Wd(w, l);
  const { shoot, cam: CAMR } = makeShoot(E);
  const scr = (v) => { const p = v.clone().project(CAMR); return [(p.x + 1) / 2 * 1080, (1 - p.y) / 2 * 1920]; };
  const sway = (t, a = 1) => V3(Math.sin(t * 1.7) * 0.03 * a + Math.sin(t * 4.1) * 0.008 * a, Math.sin(t * 2.3) * 0.02 * a, 0);
  const shake = (t, t0, a = 0.04, d = 0.4) => { const k = t - t0; if (k < 0 || k > d) return V3(0, 0, 0); const f = (1 - k / d) * a; return V3(Math.sin(k * 90) * f, Math.cos(k * 70) * f, 0); };
  const br = (t) => Math.sin(t * 2.3) * 3;

  // ── sets + cast ──
  const H = cargoHold(E), hs = H.scene; const box1 = crate(); hs.add(box1); box1.position.set(0, 0, 0);
  const man = new Toon({ body: '#D8603A', pattern: 'plain', hat: 'cap', hatCol: '#2A3A5A', neck: 'none', extra: [] }, { height: 1.75 }); hs.add(man.group); man.group.visible = false;
  const Wh = warehouse(E), ws = Wh.scene; const clerk = new Toon({ body: '#D8603A', pattern: 'plain', hat: 'cap', hatCol: '#2A3A5A', neck: 'none' }, { height: 1.75 }); ws.add(clerk.group); const box2 = crate(); ws.add(box2); box2.position.set(0.9, 0, -2.6);
  const Tm = tarmac(E), ts = Tm.scene; const box4 = crate(); ts.add(box4); box4.position.set(-6, 0, 5);
  const boss = new Toon({ body: '#4A5A7A', pattern: 'vest', patCol: '#2A2A30', hat: 'none', neck: 'tie', neckCol: '#B5372E', extra: ['glasses'] }, { height: 1.8 }); ws.add(boss.group); boss.group.visible = false;
  const billHold = (g, x, y) => { g.save(); g.translate(x - 10, y - 90); g.rotate(-0.08); g.fillStyle = '#EEF0E8'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.rect(-70, -95, 140, 190); g.fill(); g.stroke(); g.fillStyle = '#2A2A30'; g.fillRect(-52, -75, 104, 12); g.fillStyle = '#1A8A4A'; g.font = '900 44px Inter'; g.textAlign = 'center'; g.fillText('$550', 0, 20); g.strokeStyle = '#C8283A'; g.lineWidth = 5; g.strokeRect(-56, 44, 112, 34); g.restore(); };
  const X = texasHouse(E), xs = X.scene; const box3 = crate(); xs.add(box3); const driver = new Toon({ body: '#5A6A3A', pattern: 'plain', hat: 'cap', hatCol: '#3A4A2A', neck: 'collar', extra: ['mustache'] }, { height: 1.8 }); xs.add(driver.group);
  const swing = (t) => { H.lights.forEach((l, i) => (l.intensity = 7 + Math.sin(t * 3 + i) * 1.2)); H.key.position.x = 0.6 + Math.sin(t * 1.1) * 0.5; };
  // the man inside the crate (x-ray): sitting folded, seen through the see-through front
  const inside = (st) => { man.group.visible = true; man.at(0, 0.02, 0); man.group.scale.set(0.62, 0.62, 0.62); man.set({ legs: 'sit', armL: [40, 120], armR: [40, 120], ...st }); };
  const coverStencil = (k) => { stencil('$550.', 540, 820, 230, k); stencil('ONE CRATE.', 540, 1040, 128, (k - 0.15) * 1.4); };
  const coverCam = (t, k, lk = {}) => { swing(t); man.group.visible = false; box1.xray(0); const from = V3(lerp(0.45, 0.3, k), lerp(0.7, 0.62, k), lerp(2.15, 1.95, k)).add(sway(t)); shoot(hs, [], from, null, V3(0, 0.55, 0), null, 0, { ...LKh, fov: 46, ...lk }, undefined, Math.sin(t * 1.3) * 0.03); };

  // ═══ SHOTS ═══
  // 0 · COVER: the crate fills the frame under amber cargo light; "$550. / ONE CRATE." stenciled across it; hold sways
  { add({ id: 'K00', at: 0, note: 'COVER: close on the plain wooden crate standing in the dark cargo hold, amber light raking across the slats, THIS SIDE UP arrow + shipping label; white stencil "$550." + "ONE CRATE." centred on the wood; the crate jolts (turbulence) in the first 0.3 s, light swings', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); box1.position.y = Math.max(0, Math.sin(clamp(lt / 0.3) * Math.PI) * 0.03); coverCam(t, k); blit(); coverStencil(lt / 0.2 + 0.6);
    } });
    cue(0.0, 'thud', { gain: 0.7 }); cue(0.05, 'whoosh', { gain: 0.3 }); }

  // 1 · "The shipping label said computer and clothes." document close-up: the label fills the frame; boxes get ticked
  { const s0 = W('label', 0) - 0.12;
    add({ id: 'K01', at: s0, note: 'DOCUMENT CLOSE-UP: the air-freight shipping label fills the frame (FROM NEW YORK / TO DeSOTO, TX / 1 WOODEN CRATE / 42 x 36 x 15 IN), CONTENTS: COMPUTER & CLOTHES; a blue pen tick lands in each box on its word; slow handheld drift + push', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); coverCam(t, 1, { exposure: 0.7 }); blit(); ctx.save(); ctx.fillStyle = 'rgba(10,6,2,0.55)'; ctx.fillRect(0, 0, 1080, 1920); ctx.restore();
      ctx.save(); const z = 1.0 + k * 0.08; ctx.translate(540 + Math.sin(t * 1.7) * 10, 820 + Math.sin(t * 2.3) * 8); ctx.scale(z, z); ctx.translate(-540, -820); shipLabel(lt / 0.2 + 0.4, ((t - W('computer', 0)) / 0.5 + (t > W('clothes', 0) ? 0.5 : 0)) , { y: 800, s: 1 }); ctx.restore();
    } });
    cue(s0, 'slide', { dur: 0.35, gain: 0.5 }); cue(W('computer', 0), 'zip', { dur: 0.2, gain: 0.35 }); cue(W('clothes', 0), 'zip', { dur: 0.2, gain: 0.35 }); }

  // 2 · "Inside was a twenty-five-year-old man." pull back + x-ray: the front turns see-through, a man folded inside
  { const s0 = W('inside', 0) - 0.1;
    add({ id: 'K02', at: s0, note: 'pull back from the label to the whole crate, then X-RAY: the front slats fade see-through and a young man (cap, orange shirt) is folded up inside, knees to chest, eyes wide, holding his breath; chip AGE 25', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)), xr = eio(clamp((t - W('was', 0)) / 0.5)); swing(t); box1.xray(xr); inside({ mood: 'worried', look: [0.3, 0], sweat: 1, blink: blink(t, 0.5) });
      const from = V3(lerp(0.3, 0.7, k), lerp(0.7, 0.9, k), lerp(1.5, 2.3, k)).add(sway(t)); shoot(hs, [man], from, null, V3(0, 0.5, 0), null, 0, { ...LKh, fov: 46 }); blit(); man.group.scale.set(1, 1, 1);
      chip('AGE 25', 540, 360, (t - W('twenty', 0)) / 0.25, { size: 64, bg: AMB });
    } });
    cue(s0, 'whoosh', { gain: 0.5 }); cue(W('was', 0), 'riser', { dur: 0.6, gain: 0.3 }); cue(W('twenty', 0), 'pop', { gain: 0.45 }); }

  // 3 · "Charles McKinley was homesick in New York," warehouse: he looks at a framed photo of his parents, sad
  { const s0 = L(1) - 0.06;
    add({ id: 'K03', at: s0, note: 'New York warehouse under cold fluorescent light: the clerk (cap, orange shirt) holds a small framed photo of two parents, sad, shoulders slumped; slow push; chips CHARLES McKINLEY / SHIPPING CLERK, NEW YORK', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); clerk.at(-0.6, 0, -2.8); clerk.set({ mood: 'sad', look: [0.2, 0.4], armR: [70, 80], armL: [60, 90], holdR: photoHold, blink: blink(t, 0.8), bob: br(t) });
      shoot(ws, [clerk], V3(lerp(0.4, 0.1, k), lerp(1.6, 1.5, k), lerp(0.6, -0.2, k)), null, V3(-0.3, 1.3, -2.8), null, 0, { ...LKw, fov: 46 }); blit(); smear(GL(), (1 - clamp(lt / 0.2)) * 0.6, 1);
      chip('CHARLES McKINLEY', 540, 320, (t - W('charles', 1)) / 0.25, { size: 56, bg: '#F2EEE4' }); chip('SHIPPING CLERK · NEW YORK', 540, 430, (t - W('homesick', 1)) / 0.25, { size: 38, bg: AMB, rot: 0.03 });
    } });
    cue(s0, 'whoosh', { gain: 0.45 }); cue(W('charles', 1), 'pop', { gain: 0.4 }); }

  // 4 · "and short on cash." he turns his pockets out: empty; chip $0
  { const s0 = W('and', 1) - 0.08;
    add({ id: 'K04', at: s0, note: 'medium low angle: he pulls both trouser pockets inside-out, a single moth flutters out, shrug + tired face; Dutch tilt; chip SHORT ON CASH', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)), up = eob(clamp(lt / 0.3)); clerk.at(-0.6, 0, -2.8); clerk.set({ mood: 'tired', armR: [lerp(10, 40, up), 60], armL: [lerp(10, 40, up), 60], blink: blink(t, 0.3), bob: br(t) });
      shoot(ws, [clerk], V3(lerp(-1.3, -1.0, k), 0.8, lerp(0.2, -0.3, k)), null, V3(-0.6, 1.0, -2.8), null, 0, { ...LKw, fov: 50 }, undefined, -0.1); blit();
      const [hx, hy] = scr(V3(-0.6, 0.95, -2.8)); [-1, 1].forEach((s) => { ctx.save(); ctx.translate(hx + s * 90, hy); ctx.fillStyle = '#F2EEE4'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(0, 0, 30 * up, 42 * up, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); });
      const m = clamp((lt - 0.3) / 1.0); if (m > 0) { ctx.save(); ctx.translate(hx + 40 + m * 160, hy - m * 380 + Math.sin(t * 18) * 14); ctx.fillStyle = '#B8AA90'; [-1, 1].forEach((s) => { ctx.beginPath(); ctx.ellipse(s * 18, 0, 20, 10 + Math.abs(Math.sin(t * 30)) * 8, s * 0.5, 0, 7); ctx.fill(); }); ctx.restore(); }
      chip('SHORT ON CASH', 540, 340, (t - W('short', 1)) / 0.25, { size: 58, bg: '#F2EEE4' });
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); cue(s0 + 0.3, 'boing', { gain: 0.3 }); }

  // 5 · "So in 2003, he shipped himself to his parents in Texas." he climbs in; the lid slams; SEPT 2003
  { const s0 = L(2) - 0.06;
    add({ id: 'K05', at: s0, note: 'warehouse, high angle: the clerk climbs into the open crate and folds down, the lid swings shut on "shipped" with a slam; chips SEPT 2003 / NEW YORK → TEXAS', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)), ws_ = W('shipped', 2), dn = eio(clamp((t - L(2)) / 0.8)), lid = eio(clamp((t - ws_ + 0.25) / 0.35)); box2.open(1 - lid);
      clerk.at(0.9, 0.02 + (1 - dn) * 0.4, -2.6); clerk.group.scale.setScalar(lerp(1, 0.62, dn)); clerk.group.visible = lid < 0.95; clerk.set({ mood: dn > 0.6 ? 'smug' : 'neutral', legs: dn > 0.5 ? 'sit' : 'jump', armL: [120, -20], armR: [120, -20], blink: blink(t, 0.2) });
      shoot(ws, [clerk], V3(lerp(2.4, 2.0, k), lerp(2.8, 2.4, k), lerp(-0.4, -0.8, k)).add(shake(t, ws_, 0.05)), null, V3(0.9, 0.7, -2.6), null, 0, { ...LKw, fov: 50 }); clerk.group.scale.setScalar(1); clerk.group.visible = true; blit();
      chip('SEPT 2003', 540, 320, (t - W('2003', 2)) / 0.25, { size: 64, bg: AMB }); chip('NEW YORK → TEXAS', 540, 440, (t - W('parents', 2)) / 0.25, { size: 48, bg: '#F2EEE4', rot: 0.03 });
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); cue(W('shipped', 2) - 0.1, 'slam', { gain: 0.7 }); cue(W('2003', 2), 'pop', { gain: 0.4 }); }

  // 5b · "to his parents in Texas." night tarmac: the crate is wheeled toward a cargo jet's glowing door
  { const s0 = W('to', 2) - 0.08;
    add({ id: 'K05b', at: s0, note: 'cargo hold, low angle on the roller floor: the crate slides in along the rollers toward camera and thuds to a stop between netted pallets; amber lights swing; chip NEW YORK → TEXAS', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)), sl = eo(clamp(lt / 0.8)); swing(t); man.group.visible = false; box1.xray(0); box1.position.set(0, 0, lerp(-5, 0, sl));
      const from = V3(lerp(0.9, 0.7, k), lerp(0.35, 0.5, k), lerp(2.4, 2.0, k)).add(sway(t)).add(shake(t, 0.8 + s0, 0.03)); shoot(hs, [], from, null, V3(0, 0.6, lerp(-2, 0, sl)), null, 0, { ...LKh, fov: 52 }); box1.position.set(0, 0, 0); blit(); smear(GL(), (1 - clamp(lt / 0.2)) * 0.6, -1);
      chip('NEW YORK → TEXAS', 540, 340, (t - W('parents', 2)) / 0.25, { size: 50, bg: '#F2EEE4' });
    } });
    cue(s0, 'slide', { dur: 0.8, gain: 0.5 }); cue(s0 + 0.8, 'thud', { gain: 0.6 }); }

  // 6 · "Cargo planes," in flight at night: the cargo jet banks over city lights far below
  { const s0 = L(3) - 0.06;
    add({ id: 'K06', at: s0, note: 'in flight at night: the white cargo jet seen from slightly above and behind, banking over grids of amber city/runway lights far below, moonlit; fast lateral fly-by; chip CARGO JETS', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); box4.position.set(-6, -50, 4); Tm.jet.position.set(lt * 40, 90, 0); Tm.jet.rotation.x = 0.12; const from = V3(lt * 40 + lerp(-26, -12, k), 95, lerp(22, 17, k)); Tm.sky.position.copy(from);
      shoot(ts, [], from, null, V3(lt * 40 + 2, 90, 0), null, 0, { ...LKn, fov: 50 }, undefined, 0.08); Tm.jet.position.set(0, 0, 0); Tm.jet.rotation.x = 0; blit(); zoomBlur(GL(), (1 - clamp(lt / 0.3)) * 0.5, { cy: 900 });
      chip('CARGO JETS', 540, 340, (lt - 0.05) / 0.25, { size: 56, bg: AMB });
    } });
    cue(s0, 'whoosh', { dur: 0.8, gain: 0.75 }); }

  // 7 · "five airports, fifteen hours." route board: JFK -> EWR -> IAG -> FWA -> DFW + hour counter
  { const s0 = W('five', 3) - 0.1;
    add({ id: 'G07', at: s0, note: 'MOTION GRAPHIC on the dark hold (blurred behind): zig-zag airport-code route JFK (TRUCK) → EWR → IAG → FWA → DFW lights up stop by stop as a plane icon flies the dashed line; amber hour counter 0 → 15 HRS', draw(lt, d, t, blit) {
      coverCam(t, 1, { exposure: 0.55, aperture: 0.0002 }); blit(); ctx.save(); ctx.fillStyle = 'rgba(8,5,2,0.72)'; ctx.fillRect(0, 0, 1080, 1920); ctx.restore();
      const p = eio(clamp(lt / (d * 0.92))); ctx.save(); const z = 0.96 + eio(clamp(lt / d)) * 0.05; ctx.translate(540, 700); ctx.scale(z, z); ctx.translate(-540, -700); routeBoard(lt / 0.2 + 0.3, p, 15 * eio(clamp((t - W('fifteen', 3) + 0.4) / 0.9)), t, { y: 660 }); ctx.restore();
    } });
    cue(s0, 'slide', { dur: 0.4, gain: 0.5 }); for (let i = 0; i < 5; i++) cue(s0 + 0.12 + i * 0.28, 'pop', { gain: 0.35 }); }

  // 8 · "No food, no water." x-ray in the swaying hold: he's curled up, sweating; chips NO FOOD ✗ NO WATER ✗
  { const s0 = W('no', 3) - 0.1;
    add({ id: 'K08', at: s0, note: 'inside the cargo hold, handheld sway, amber lights swinging: X-RAY crate between netted pallets, the man folded inside, tired + sweating, licks dry lips; chips NO FOOD ✗ / NO WATER ✗', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); swing(t); box1.xray(1); inside({ mood: 'tired', sweat: 1, look: [-0.2, -0.3], blink: blink(t, 1.2) });
      const from = V3(lerp(-0.55, -0.35, k), lerp(1.5, 1.2, k), lerp(2.0, 1.7, k)).add(sway(t, 1.6)); shoot(hs, [man], from, null, V3(0, 0.5, 0), null, 0, { ...LKh, fov: 50 }, undefined, Math.sin(t * 1.3) * 0.05); blit(); man.group.scale.set(1, 1, 1);
      chip('NO FOOD ✗', 360, 330, (t - W('food', 3)) / 0.25, { size: 56, bg: '#F2EEE4' }); chip('NO WATER ✗', 720, 450, (t - W('water', 3)) / 0.25, { size: 56, bg: '#FF5A4F', fg: '#FFFFFF', rot: 0.03 });
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); cue(W('food', 3), 'stamp', { gain: 0.45 }); cue(W('water', 3), 'stamp', { gain: 0.5 }); }

  // 9 · "The bill? Five hundred fifty dollars, charged to his employer." freight bill + stamp
  { const s0 = L(4) - 0.06;
    add({ id: 'G09', at: s0, note: 'MOTION GRAPHIC: a FREIGHT BILL slides up over the dark hold (1 CRATE · NY → DALLAS · OVERNIGHT AIR · TOTAL $550 in green); red BILLED TO EMPLOYER stamp slams on "charged"; source tag', draw(lt, d, t, blit) {
      coverCam(t, 1, { exposure: 0.5 }); blit(); ctx.save(); ctx.fillStyle = 'rgba(8,5,2,0.7)'; ctx.fillRect(0, 0, 1080, 1920); ctx.restore();
      ctx.save(); const z = 0.95 + eio(clamp(lt / d)) * 0.05; ctx.translate(540, 760); ctx.scale(z, z); ctx.rotate(lerp(-0.01, 0.01, clamp(lt / d))); ctx.translate(-540, -760); freightBill(lt / 0.25, (t - W('charged', 4)) / 0.3, { y: 740 }); ctx.restore();
      sourceTag('Source: AP / CBS News, Sept 2003', clamp((lt - 0.3) / (d + 0.4)), { y: 1260 });
    } });
    cue(s0, 'slide', { dur: 0.4, gain: 0.5 }); cue(W('five', 4), 'ding', { gain: 0.4 }); cue(W('charged', 4), 'stamp', { gain: 0.7 }); }

  // 9b · "charged to his employer." warehouse: his boss reads the $550 bill and does a double take
  { const s0 = W('charged', 4) - 0.1;
    add({ id: 'K09b', at: s0, note: 'back in the New York warehouse: the boss (vest, red tie, glasses) reads the $550 freight bill and does a double take, "!" pops; quick push-in; chip BILLED TO HIS EMPLOYER', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)), sh2 = lt > 0.35; clerk.group.visible = false; boss.group.visible = true; boss.at(-0.4, 0, -2.8); boss.set({ mood: sh2 ? 'shock' : 'neutral', look: sh2 ? [0, 0] : [0.3, 0.5], armR: [95, -100], armL: [30, 20], holdR: billHold, sweat: sh2 ? 1 : 0, blink: blink(t, 0.6), bob: br(t) });
      shoot(ws, [boss], V3(lerp(0.6, 0.2, k), 1.6, lerp(0.4, -0.6, k)), null, V3(-0.3, 1.45, -2.8), null, 0, { ...LKw, fov: 46 }); boss.group.visible = false; clerk.group.visible = true; blit(); smear(GL(), (1 - clamp(lt / 0.2)) * 0.6, 1);
      if (sh2) { const q = eob(clamp((lt - 0.35) / 0.25)); ctx.save(); ctx.translate(760, 560); ctx.scale(q, q); oText('!', 0, 0, 170, '#FFD43B', 26); ctx.restore(); }
      chip('BILLED TO HIS EMPLOYER', 540, 330, (t - W('employer', 4)) / 0.25, { size: 46, bg: '#FF5A4F', fg: '#FFFFFF' });
    } });
    cue(s0, 'whoosh', { gain: 0.45 }); cue(s0 + 0.35, 'boing', { gain: 0.45 }); }

  // 10 · "For that money, he could have flown first class." x-ray: thought bubble of a plush first-class seat
  { const s0 = L(5) - 0.06;
    add({ id: 'K10', at: s0, note: 'X-RAY crate close-up: the folded man daydreams; a thought bubble shows a plush red first-class seat with a drink; chip FIRST CLASS ≈ $550; push-in with sway', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); swing(t); box1.xray(1); inside({ mood: 'sad', look: [0.5, -0.6], blink: blink(t, 0.4) });
      const from = V3(lerp(0.6, 0.35, k), lerp(0.85, 0.75, k), lerp(1.7, 1.35, k)).add(sway(t)); shoot(hs, [man], from, null, V3(0, 0.55, 0), null, 0, { ...LKh, fov: 46 }); blit(); man.group.scale.set(1, 1, 1);
      const q = eob(clamp((lt - 0.15) / 0.35)); if (q > 0) { ctx.save(); ctx.translate(690, 470); ctx.scale(q, q); ctx.fillStyle = '#F2EEE4'; ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.ellipse(0, 0, 250, 190, 0, 0, 7); ctx.fill(); ctx.stroke(); [[-150, 220, 30], [-200, 290, 18]].forEach(([a, b, r]) => { ctx.beginPath(); ctx.arc(a, b, r, 0, 7); ctx.fill(); ctx.stroke(); });
        ctx.fillStyle = '#B5372E'; ctx.beginPath(); ctx.roundRect(-110, -110, 120, 200, 30); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.roundRect(-130, 40, 200, 70, 20); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#F2EEE4'; ctx.fillRect(-100, -100, 100, 30);
        ctx.fillStyle = '#BFE3F2'; ctx.beginPath(); ctx.moveTo(90, -20); ctx.lineTo(150, -20); ctx.lineTo(140, 50); ctx.lineTo(100, 50); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
      chip('FIRST CLASS ≈ $550', 540, 300, (t - W('first', 5)) / 0.25, { size: 52, bg: AMB });
    } });
    cue(s0, 'whoosh', { gain: 0.35 }); cue(s0 + 0.15, 'sparkle', { dur: 0.8, gain: 0.4 }); cue(W('first', 5), 'pop', { gain: 0.4 }); }

  // 11 · "Then, at his parents' door," sunny Texas house: the driver wheels the crate up the walk; chips
  { const s0 = L(6) - 0.06;
    add({ id: 'K11', at: s0, note: 'bright Texas morning: a white delivery van in the driveway, the driver (green cap, mustache) wheels the crate up the walk to the porch of a beige house; wide crane down; chips DeSOTO, TEXAS / SAT, SEPT 6', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const z = lerp(8, 4.6, eio(clamp(lt / (d * 0.9)))); box3.position.set(0.3, 0, z); box3.rotation.x = -0.25 + eio(clamp(lt / d)) * 0.25; driver.at(0.3, 0, z + 0.9); driver.set({ mood: 'neutral', legs: 'walk', phase: t * 9, armL: [80, -20], armR: [80, -20], blink: blink(t, 0.3), bob: br(t) });
      const from = V3(lerp(5, 3.2, k), lerp(5, 2.4, k), lerp(16, 12.5, k)); X.sky.position.copy(from); shoot(xs, [driver], from, null, V3(0, 1.4, 4), null, 0, { ...LKt, fov: 50 }); blit();
      chip('DeSOTO, TEXAS', 540, 320, (lt - 0.1) / 0.25, { size: 56, bg: '#F2EEE4' }); chip('SAT, SEPT 6', 540, 430, (t - W('door', 6)) / 0.25, { size: 46, bg: AMB, rot: 0.03 });
    } });
    cue(s0, 'whoosh', { gain: 0.45 }); cue(s0 + 0.2, 'chirp', { dur: 1.2, gain: 0.3 }); }

  // 12 · "the driver saw a pair of eyes in the crate." over-the-shoulder push to the slats: two eyes open in the dark gap; driver shock
  { const s0 = W('driver', 6) - 0.3;
    add({ id: 'K12', at: s0, note: 'on the porch, over the driver\'s shoulder: slow push into the crate\'s slat gap; on "eyes" two human eyes open and glint in the dark gap; the driver jerks back in shock (!); music drops', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)), we = W('eyes', 6); box3.position.set(0.3, 0, 4.6); box3.rotation.x = 0; box3.xray(0); driver.at(1.15, 0, 5.35); const sh_ = t > we + 0.1; driver.set({ mood: sh_ ? 'shock' : 'neutral', armL: sh_ ? [130, -30] : [30, 20], armR: sh_ ? [140, -40] : [30, 20], lean: sh_ ? -8 : 0, sweat: sh_ ? 1 : 0, blink: 0 });
      const from = V3(lerp(0.0, 0.1, k), lerp(1.35, 0.85, k), lerp(7.8, 6.3, k)).add(shake(t, we + 0.1, 0.03)); X.sky.position.copy(from); shoot(xs, [driver], from, null, V3(0.55, lerp(0.9, 0.62, k), 4.8), null, 0, { ...LKt, fov: 48, exposure: 1.05 }); blit();
      const [ex, ey] = scr(V3(0.3, 0.535, 4.6 + CR.d / 2 + 0.02)); slatEyes(ex, ey, (t - we) / 0.25, t, lerp(0.6, 1.1, k));
      if (sh_) { const q = eob(clamp((t - we - 0.1) / 0.25)); ctx.save(); const [dx, dy] = scr(V3(1.15, 2.05, 5.35)); ctx.translate(dx, dy); ctx.scale(q, q); oText('!', 0, 0, 160, '#FFD43B', 26); ctx.restore(); }
    } });
    cue(W('eyes', 6), 'heartbeat', { gain: 0.7 }); cue(W('eyes', 6) + 0.1, 'slam', { gain: 0.5 }); }

  // 13 · "Part 2 tomorrow. Subscribe so you don't miss it." hold on the eyes in the slats; PART 2 TOMORROW + SUBSCRIBE
  { const s0 = L(7) - 0.06;
    add({ id: 'K13', at: s0, note: 'CLIFFHANGER hold: extreme close-up of the dark slat gap with the two eyes blinking, slow push; big PART 2 TOMORROW title; SUBSCRIBE button pops and is pressed', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); box3.position.set(0.3, 0, 4.6); box3.xray(0); const from = V3(0.32, 0.56, 4.6 + lerp(1.4, 1.0, k)); X.sky.position.copy(from); shoot(xs, [], from, null, V3(0.3, 0.54, 4.6), null, 0, { ...LKt, fov: 40, exposure: 0.95, vignette: 0.6 }); blit();
      const [ex, ey] = scr(V3(0.3, 0.535, 4.6 + CR.d / 2 + 0.02)); slatEyes(ex, ey, 1, t, lerp(1.7, 2.0, k));
      const q = eob(clamp(lt / 0.3)); if (q > 0) { ctx.save(); ctx.translate(540, 320); ctx.scale(q, q); oText('PART 2', 0, 0, 150, AMB, 26); oText('TOMORROW', 0, 130, 84, '#F2EEE4', 18); ctx.restore(); }
      followBtn((t - W('subscribe', 7)) / 0.3 + (t > W('subscribe', 7) + 0.6 ? (t - W('subscribe', 7) - 0.6) * 1.6 : 0), t, 1180);
    } });
    cue(s0, 'boom', { gain: 0.45 }); cue(W('subscribe', 7) + 0.9, 'ding', { gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
