// WHAT KILLED 21 PEOPLE IN BOSTON IN 1919? — the Great Molasses Flood, 15 Jan 1919 (~12:40 PM), Commercial Street, North
// End: a 50-ft tank holding 2.3 million gallons burst; rivets shot out (witnesses: a machine-gun rattle); a wave up to
// ~25 ft at 35 mph knocked a firehouse off its foundation; 21 dead, ~150 hurt; the tank leaked and was painted brown to
// hide it; 1925 auditor found the company liable (~$628,000); engineers had to sign + seal plans afterwards.
// Look (3 Dec variety): cold sepia winter 1919 harbor street, old-film grade; sound/object close-up hook (rivets);
// minute-by-minute clock chips; brass + ticking; cream Caladea typewriter captions low; cover = tank + wave, text bottom third.
import * as THREE from 'three';
import { ctx, clamp, lerp, eo, eio, eob, rnd } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { Toon, INK } from './core/toon.js';
import { V3, blink, talk, makeShoot } from './jh.js';
import { followBtn, zoomBlur, haze, topShade, smear } from './f19.js';
import { chip } from './hic.js';
import { sourceTag, coverWords } from './vac.js';
import { ladder } from './core/winter.js';
import { northEnd, office, TANK, oldFilm, sepiaGround, rivetShot, gallonCard, steelCard, rulingCard, seal, oText, splash } from './mol.js';

const LK = { bloom: 0.12, bloomThreshold: 1.08, aperture: 0, maxblur: 0.003, warm: 0.1, sat: 0.62, vignette: 0.42, exposure: 1.05, grain: 0.02 };
const LKr = { bloom: 0.1, bloomThreshold: 1.08, aperture: 0.00015, maxblur: 0.003, warm: 0.12, sat: 0.66, vignette: 0.42, exposure: 1.1, grain: 0.02 };
const GL = () => document.getElementById('gl');
const AMB = '#E8B04A', CREAM = '#F4E9D0';
const brushHold = (g, x, y) => { g.save(); g.translate(x, y - 40); g.rotate(-0.6); g.fillStyle = '#9A6A43'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.roundRect(-8, -10, 16, 90, 6); g.fill(); g.stroke(); g.fillStyle = '#6E4A2E'; g.beginPath(); g.roundRect(-34, -60, 68, 52, 8); g.fill(); g.stroke(); g.restore(); };
const penHold = (g, x, y) => { g.save(); g.translate(x, y - 30); g.rotate(0.5); g.fillStyle = '#1F1C33'; g.fillRect(-6, -70, 12, 80); g.fillStyle = '#C9A13B'; g.fillRect(-6, -78, 12, 10); g.restore(); };
const clockChip = (txt, x, y, k) => chip(txt, x, y, k, { size: 46, bg: '#1A140E', fg: AMB, rot: -0.02 });

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const W = (w, l) => Wd(w, l);
  const { shoot, cam: CAMR } = makeShoot(E);
  const scr = (v) => { const p = v.clone().project(CAMR); return [(p.x + 1) / 2 * 1080, (1 - p.y) / 2 * 1920]; };
  const shake = (t, t0, a = 0.06, d = 0.45) => { const k = t - t0; if (k < 0 || k > d) return V3(0, 0, 0); const f = (1 - k / d) * a; return V3(Math.sin(k * 90) * f, Math.cos(k * 70) * f, 0); };

  // ── sets + cast ──
  const N = northEnd(E), ns = N.scene;
  const looks = [{ body: '#4A4A58', pattern: 'plain', hat: 'cap', hatCol: '#3A3A44', neck: 'scarf', neckCol: '#A8322E' }, { body: '#6B4A3A', pattern: 'vest', patCol: '#3A2A22', hat: 'bowler', hatCol: '#2A2420', neck: 'tie', neckCol: '#2A2420', extra: ['mustache'] }, { body: '#2E4A6A', pattern: 'plain', hat: 'cap', hatCol: '#2A2A30', neck: 'collar', extra: [] }];
  const folk = looks.map((l) => { const p = new Toon(l, { height: 1.78 }); ns.add(p.group); return p; });
  const painter = new Toon({ body: '#8A7A6A', pattern: 'overalls', patCol: '#5A4A3A', hat: 'cap', hatCol: '#5A4A3A', neck: 'none' }, { height: 1.78 }); ns.add(painter.group); painter.group.visible = false;
  const lad = ladder(6.5); lad.position.set(1.2, 0, TANK.z + TANK.r + 0.8); lad.rotation.x = -0.12; ns.add(lad); lad.visible = false;
  const O = office(E), os = O.scene; const eng = new Toon({ body: '#3A4A5A', pattern: 'vest', patCol: '#2A2A30', hat: 'none', neck: 'bowtie', neckCol: '#A8322E', extra: ['glasses', 'mustache'] }, { height: 1.8 }); os.add(eng.group);
  const hideFolk = () => folk.forEach((p) => (p.group.visible = false));
  const runFolk = (t, zBase, spd = 4) => folk.forEach((p, i) => { p.group.visible = true; p.at([-2.6, 0.8, 3.2][i], 0, zBase + [0, -2.2, -1.1][i] + t * spd); p.set({ mood: 'shock', legs: 'run', phase: t * 14 + i * 2, armL: [70 + Math.sin(t * 14 + i) * 40, -40], armR: [70 - Math.sin(t * 14 + i) * 40, -40], sweat: 1, blink: 0 }); });
  const skyAt = (p) => N.sky.position.copy(p);
  const drips = (t, a = 1) => { ctx.save(); for (let i = 0; i < 9; i++) { const x = 120 + i * 105 + rnd(i) * 40, sp = 0.25 + rnd(i * 3) * 0.3, y0 = 500 + rnd(i * 7) * 500, len = 80 + ((t * sp * 400 + rnd(i * 5) * 300) % 420); const g = ctx.createLinearGradient(0, y0, 0, y0 + len); g.addColorStop(0, 'rgba(30,14,4,0)'); g.addColorStop(0.3, `rgba(30,14,4,${0.75 * a})`); g.addColorStop(1, `rgba(30,14,4,${0.9 * a})`); ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x - 7, y0, 14, len, 7); ctx.fill(); ctx.beginPath(); ctx.arc(x, y0 + len, 11, 0, 7); ctx.fill(); } ctx.restore(); };
  const qMark = (x, y, k, t) => { const q = eob(clamp(k)); if (q <= 0) return; ctx.save(); ctx.translate(x, y + Math.sin(t * 5) * 6); ctx.scale(q, q); oText('?', 0, 0, 300, AMB, 36); ctx.restore(); };
  const coverTxt = (k) => coverWords('25-FOOT WAVE', k, { y: 1150, size: 112, col: CREAM });

  // cover framing (also the loop shot): street level looking up the street at the tank, wave rearing up mid-street
  const coverCam = (t, k, wz, wh, burst = 1, look = {}) => { N.tank.burst(burst); N.setWave(wz, wh, wh > 0.2); N.debris.visible = false; const from = V3(lerp(-5.2, -4.8, k), lerp(1.2, 1.4, k), lerp(15, 14, k)); skyAt(from);
    shoot(ns, folk, from, null, V3(1.5, lerp(4.4, 4.7, k), -14), null, 0, { ...LK, fov: 60, ...look }); };

  // ═══ SHOTS ═══
  // 0 · COVER
  { add({ id: 'M00', at: 0, note: 'COVER: low street-level view up a snowy cobbled 1919 waterfront street, brick warehouses + elevated railway, a towering glossy brown wave mid-street rolling at camera, the burst brown tank behind; 3 men in caps/bowler run toward camera; "25-FOOT WAVE" one line in the bottom third; first rivet spark', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); runFolk(lt, 0.5, 2.5); coverCam(t, k, lerp(-8, -6, k), 7.6); blit(); { const [ax, ay] = scr(V3(-6, 8.6, -7)), [bx2] = scr(V3(6, 8.6, -7)); splash(ax, bx2, ay, t, 1); } oldFilm(t); coverTxt(lt / 0.2 + 0.6);
      rivetShot(820, 520, (t - W('pop', 0)) / 0.45, [0.3, -0.4]);
    } });
    cue(0.0, 'boom', { gain: 0.5 }); cue(W('pop', 0), 'slam', { gain: 0.55 }); }

  // 1 · "Pop. Pop." ECU on the riveted seam
  { const s0 = W('pop', 0) + 0.32;
    const pops = [W('pop', 0) + 0.4, W('rivets', 0) - 0.4, W('rivets', 0) - 0.02, W('rivets', 0) + 0.2];
    add({ id: 'M01', at: s0, note: 'EXTREME CLOSE-UP on the brown-painted riveted steel seam (rivet rows, leak streaks): rivet heads shoot out toward camera one per "Pop" with a spark burst, dark molasses oozes from the holes; camera jolts each time; clock chip JAN 15, 1919 · 12:40 PM', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); hideFolk(); N.tank.burst(0); N.setWave(0, 0, false); let from = V3(lerp(0.6, 0.2, k), lerp(4.3, 4.1, k), TANK.z + TANK.r + lerp(2.2, 1.6, k)); pops.forEach((p) => from.add(shake(t, p, 0.05, 0.3))); skyAt(from);
      shoot(ns, [], from, null, V3(0, 4.15, TANK.z + TANK.r), null, 0, { ...LKr, fov: 40, aperture: 0.0002 }); blit();
      const holes = [[420, 760], [610, 700], [520, 980], [700, 900]]; pops.forEach((p, i) => { rivetShot(holes[i][0], holes[i][1], (t - p) / 0.45, [i % 2 ? 0.5 : -0.5, -0.35]);
        if (t > p) { const o = clamp((t - p) / 1.5); ctx.save(); ctx.fillStyle = '#2A1406'; ctx.beginPath(); ctx.ellipse(holes[i][0], holes[i][1], 18, 18, 0, 0, 7); ctx.fill(); const g = ctx.createLinearGradient(0, holes[i][1], 0, holes[i][1] + 300 * o); g.addColorStop(0, '#3A1C08'); g.addColorStop(1, 'rgba(58,28,8,0.6)'); ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(holes[i][0] - 10, holes[i][1], 20, 300 * o, 10); ctx.fill(); ctx.restore(); } });
      oldFilm(t); clockChip('JAN 15, 1919 · 12:40 PM', 540, 300, (lt - 0.1) / 0.25);
    } });
    pops.slice(0, 3).forEach((p, i) => cue(p - 0.05, 'slam', { gain: 0.5 - i * 0.05 })); cue(pops[3], 'pop', { gain: 0.5 }); }

  // 2 · "Rivets shot out of a tank" crane back + up
  { const s0 = W('shot', 0) - 0.06;
    add({ id: 'M02', at: s0, note: 'fast crane BACK and UP from the seam: the whole brown riveted tank (50 ft, 90 ft wide) towers over the waterfront street, elevated railway on the right; chip 50 FT TALL', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); hideFolk(); N.tank.burst(0); N.setWave(0, 0, false); const from = V3(lerp(1.5, 3.2, k), lerp(4.5, 10, k), lerp(-40, -4, k)); skyAt(from);
      shoot(ns, [], from, null, V3(0, lerp(5, 8, k), TANK.z), null, 0, { ...LK, fov: lerp(48, 58, k) }); blit(); zoomBlur(GL(), (1 - clamp(lt / 0.3)) * 0.5, { cy: 800 }); oldFilm(t);
      chip('50 FT TALL', 540, 330, (t - W('tank', 0)) / 0.25, { size: 64, bg: CREAM });
    } });
    cue(s0, 'whoosh', { dur: 0.8, gain: 0.6 }); cue(W('tank', 0), 'pop', { gain: 0.4 }); }

  // 3 · gallon counter
  { const s0 = W('holding', 0) - 0.08;
    add({ id: 'G03', at: s0, note: 'MOTION GRAPHIC on dark sepia ground: a tank cutaway fills with glossy brown molasses while the counter runs 0 -> 2,300,000 GALLONS; "50 FT" tag; slow push', draw(lt, d, t, blit) {
      sepiaGround(1, t); ctx.save(); const z = 0.95 + eio(clamp(lt / d)) * 0.06; ctx.translate(540, 760); ctx.scale(z, z); ctx.translate(-540, -760); gallonCard(lt / 0.25, eio(clamp((lt - 0.15) / (d * 0.8))), { y: 820 }); ctx.restore(); oldFilm(t, 0.6);
    } });
    cue(s0, 'slide', { dur: 0.5, gain: 0.5 }); cue(s0 + 0.15, 'bubbles', { dur: 1.6, gain: 0.5 }); }

  // 4 · DRONE "Boston, 1919."
  { const s0 = L(1) - 0.06;
    add({ id: 'DRONE', at: s0, note: 'DRONE: high over the gray winter harbor, fast descending dive toward the waterfront: the brown tank by the wharf, the brick street and the elevated railway; zoom blur; chips BOSTON · NORTH END / JAN 15, 1919', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); hideFolk(); N.tank.burst(0); N.setWave(0, 0, false); const from = V3(lerp(-70, -24, k), lerp(110, 34, k), lerp(-260, -120, k)); skyAt(from); ns.fog.near = 220; ns.fog.far = 900;
      shoot(ns, [], from, null, V3(0, lerp(0, 6, k), lerp(-40, -30, k)), null, 0, { ...LK, fov: 56 }, undefined, lerp(-0.12, 0, k)); ns.fog.near = 40; ns.fog.far = 320; blit(); zoomBlur(GL(), (1 - k) * 0.55, { cy: 1000 }); haze((1 - k) * 0.12, '210,200,185'); oldFilm(t);
      chip('BOSTON · NORTH END', 540, 330, (lt - 0.05) / 0.25, { size: 52, bg: CREAM }); chip('JAN 15, 1919', 540, 450, (t - W('1919', 1)) / 0.25, { size: 50, bg: AMB, rot: 0.03 });
    } });
    cue(s0, 'whoosh', { dur: 1.2, gain: 0.85 }); cue(W('1919', 1), 'pop', { gain: 0.4 }); }

  // 5 · the burst + wave
  { const s0 = W('a', 1) - 0.12, wb = W('a', 1) - 0.05;
    add({ id: 'M05', at: s0, note: 'street level, camera tracking backward: the tank wall peels open and a glossy brown wave rears up and rolls down the street toward camera; 3 men run at camera; a ruler on the right measures the crest: 25 FT; clock chip 12:40 PM', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)), b = clamp((t - wb) / 0.6); N.tank.burst(b); const wz = lerp(TANK.z + TANK.r - 2, -14, eo(clamp((t - wb) / (d + 0.6)))), wh = lerp(2, 7.6, eo(clamp((t - wb) / 0.9)));
      N.setWave(wz, wh, true); runFolk(lt, -4, 3.2); const from = V3(lerp(-2.5, -1.5, k), lerp(2.2, 1.6, k), lerp(8, 12, k)).add(shake(t, wb, 0.08, 0.6)); skyAt(from);
      shoot(ns, folk, from, null, V3(0.5, 5, -25), null, 0, { ...LK, fov: 58 }); blit(); { const [ax, ay] = scr(V3(-6, wh, wz)), [bx2] = scr(V3(6, wh, wz)); splash(ax, bx2, ay, t, clamp((t - wb) / 0.5)); } oldFilm(t);
      const [cx, cy] = scr(V3(6.5, wh, wz)), [gx, gy] = scr(V3(6.5, 0, wz)); const rk = clamp((t - W('twenty', 1)) / 0.35); if (rk > 0) { const top = lerp(gy, cy, eo(rk)); ctx.save(); ctx.globalAlpha = rk; ctx.strokeStyle = CREAM; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(960, gy); ctx.lineTo(960, top); ctx.stroke(); for (let i = 0; i <= 5; i++) { const yy = lerp(gy, top, i / 5); ctx.beginPath(); ctx.moveTo(935, yy); ctx.lineTo(985, yy); ctx.stroke(); } ctx.restore(); chip('25 FT', 880, top - 60, rk * 1.2, { size: 58, bg: AMB }); }
      clockChip('12:40 PM', 540, 260, (lt - 0.1) / 0.25);
    } });
    cue(wb, 'boom', { gain: 0.9 }); cue(wb + 0.05, 'riser', { dur: 1.2, gain: 0.4 }); cue(W('twenty', 1), 'pop', { gain: 0.4 }); }

  // 6 · "tore through at thirty-five miles an hour."
  { const s0 = W('tore', 1) - 0.08;
    add({ id: 'M06', at: s0, note: 'fast side-tracking shot along the wave front as it slams past the brick firehouse, which lurches off its base; big 35 MPH + clock chip 12:41 PM', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); hideFolk(); N.tank.burst(1); const wz = lerp(-22, 2, k); N.setWave(wz, 7.2, true); N.fireHouse.rotation.z = -eob(clamp((wz + 10) / 6)) * 0.07; N.fireHouse.position.x = -13 + eo(clamp((wz + 10) / 6)) * 0.6;
      const from = V3(3.4, lerp(1.4, 2.0, k), wz + 9); skyAt(from); shoot(ns, [], from, null, V3(-6, 4.5, wz - 3), null, 0, { ...LK, fov: 60 }, undefined, 0.1); blit(); smear(GL(), (1 - clamp(lt / 0.25)) * 0.8, -1); oldFilm(t);
      const q = eob(clamp((t - W('thirty', 1)) / 0.3)); if (q > 0) { ctx.save(); ctx.translate(540, 420); ctx.scale(q, q); ctx.rotate(-0.05); oText('35 MPH', 0, 0, 170, AMB, 30); ctx.restore(); }
      clockChip('12:41 PM', 540, 230, (lt - 0.05) / 0.25);
    } });
    cue(s0, 'whoosh', { dur: 0.6, gain: 0.7 }); cue(s0 + 0.5, 'thud', { gain: 0.8 }); cue(W('thirty', 1), 'slam', { gain: 0.55 }); }

  // 7 · aftermath
  { const s0 = L(2) - 0.06;
    add({ id: 'M07', at: s0, note: 'somber slow crane over the aftermath: the street covered in a dark glossy brown sheet, splintered planks, the split-open tank at the end; colour drained further; chips 21 DEAD / 150 HURT', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); hideFolk(); N.tank.burst(1); N.setWave(0, 0, false); N.setFlood(0.7); N.debris.visible = true; N.fireHouse.rotation.z = -0.07; N.fireHouse.position.x = -12.4;
      const from = V3(lerp(-4, -2, k), lerp(16, 13, k), lerp(26, 20, k)); skyAt(from); shoot(ns, [], from, null, V3(0, 1, -30), null, 0, { ...LK, fov: 52, sat: 0.4, exposure: 0.98 }); blit(); oldFilm(t, 1.2);
      chip('21 DEAD', 540, 330, (t - W('twenty', 2)) / 0.3, { size: 66, bg: CREAM }); chip('150 HURT', 540, 450, (t - W('people', 2)) / 0.3, { size: 48, bg: '#BFB4A0', rot: 0.03 });
    } });
    cue(s0, 'boom', { gain: 0.35 }); }

  // 8 · "So why did it burst?"
  { const s0 = L(3) - 0.06;
    add({ id: 'M08', at: s0, note: 'push-in from the flooded street toward the peeled-open tank panels, a big amber "?" pops over the gap', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); hideFolk(); N.tank.burst(1); N.setFlood(0.7); N.debris.visible = true; const from = V3(lerp(5, 3, k), lerp(4, 6, k), lerp(-14, -26, k)); skyAt(from);
      shoot(ns, [], from, null, V3(0, 7, TANK.z + 6), null, 0, { ...LK, fov: 50 }); blit(); smear(GL(), (1 - clamp(lt / 0.2)) * 0.6, 1); oldFilm(t); qMark(540, 560, (t - W('why', 3)) / 0.3, t);
    } });
    cue(s0, 'whoosh', { gain: 0.5 }); cue(W('burst', 3), 'pop', { gain: 0.45 }); }

  // 9 · "The steel was too thin,"
  { const s0 = L(4) - 0.06;
    add({ id: 'G09', at: s0, note: 'MOTION GRAPHIC: cream cross-section card THE TANK WALL: brown molasses with amber pressure arrows pushing on a thin steel plate, a crack zig-zags down it on "thin"; red UNDER-DESIGNED stamp slams', draw(lt, d, t, blit) {
      sepiaGround(1, t); ctx.save(); const z = 0.95 + eio(clamp(lt / d)) * 0.05; ctx.translate(540, 760); ctx.scale(z, z); ctx.translate(-540, -760);
      steelCard(lt / 0.25, clamp((t - W('thin', 4)) / 0.4), (t - W('thin', 4) - 0.2) / 0.3, t, { y: 760 }); ctx.restore(); oldFilm(t, 0.6);
    } });
    cue(s0, 'slide', { dur: 0.4, gain: 0.5 }); cue(W('thin', 4), 'zip', { dur: 0.4, gain: 0.4 }); cue(W('thin', 4) + 0.2, 'stamp', { gain: 0.6 }); }

  // 10 · painted brown flashback
  { const s0 = W('and', 4) - 0.1;
    add({ id: 'M10', at: s0, note: 'FLASHBACK (before the disaster, warmer sepia): low angle on the intact tank with leak streaks; a painter on a tall ladder slaps brown paint over them; chips PAINTED BROWN / TO HIDE THE LEAKS; slow orbit', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); hideFolk(); N.tank.burst(0); N.setWave(0, 0, false); N.setFlood(0, false); N.debris.visible = false; lad.visible = true; painter.group.visible = true; painter.at(1.2, 3.3, TANK.z + TANK.r + 1.3);
      painter.set({ mood: 'sly', armR: [140 + Math.sin(t * 8) * 25, -40], armL: [60, 30], holdR: brushHold, blink: blink(t, 0.6), look: [-0.3, -0.5] });
      const a = lerp(-0.45, -0.15, k), c = V3(1.2, 4.6, TANK.z + TANK.r); const from = V3(c.x + Math.sin(a) * 4.6, lerp(3.2, 3.8, k), c.z + 1 + Math.cos(a) * 4.6); skyAt(from);
      shoot(ns, [painter], from, null, V3(1.0, 4.6, c.z), null, 0, { ...LK, fov: 54, warm: 0.2, sat: 0.7, exposure: 1.12 }); blit(); drips(t, 1 - clamp((t - W('painted', 4)) / 0.6)); oldFilm(t, 0.8);
      chip('BEFORE THE FLOOD', 540, 220, (lt - 0.05) / 0.25, { size: 38, bg: '#1A140E', fg: CREAM }); chip('PAINTED BROWN', 540, 330, (t - W('painted', 4)) / 0.25, { size: 60, bg: AMB }); chip('TO HIDE THE LEAKS', 540, 445, (t - W('brown', 4)) / 0.25, { size: 46, bg: CREAM, rot: 0.03 });
    } });
    cue(s0, 'whoosh', { gain: 0.45 }); cue(W('painted', 4), 'slide', { dur: 0.8, gain: 0.5 }); }

  // 11 · court clipping
  { const s0 = L(5) - 0.06;
    add({ id: 'G11', at: s0, note: 'COLLAGE on dark sepia: torn typeset clipping "1925 — AUDITOR: TANK WAS UNSAFE · Bomb theory rejected · about $628,000" slides in with tape; red LIABLE stamp on "blamed"; source tag', draw(lt, d, t, blit) {
      lad.visible = false; painter.group.visible = false; sepiaGround(1, t); ctx.save(); const z = 0.95 + eio(clamp(lt / d)) * 0.05; ctx.translate(540, 760); ctx.scale(z, z); ctx.rotate(lerp(-0.01, 0.01, clamp(lt / d))); ctx.translate(-540, -760);
      rulingCard(lt / 0.3, (t - W('blamed', 5)) / 0.3, { y: 760 }); ctx.restore(); oldFilm(t, 0.6);
      sourceTag('Source: City of Boston; NPR; History.com', clamp((lt - 0.2) / (d + 0.5)), { y: 1250 });
    } });
    cue(s0, 'slide', { dur: 0.4, gain: 0.5 }); cue(W('blamed', 5), 'stamp', { gain: 0.7 }); }

  // 12 · engineer signs
  { const s0 = W('massachusetts', 5) - 0.1;
    add({ id: 'M12', at: s0, note: '1920s engineering office: a mustached engineer at a desk signs a blue tank blueprint (arm scribbles); red SIGNED & SEALED seal slams on "sign"; chip NEW RULE; slow push', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); eng.at(0, 0, -3.95); eng.set({ mood: 'proud', look: [0, 0.5], armR: [70 + Math.sin(t * 18) * 6, -80 + Math.sin(t * 23) * 8], armL: [40, 40], holdR: penHold, blink: blink(t, 0.5) });
      shoot(os, [eng], V3(lerp(0.9, 0.5, k), lerp(1.9, 1.7, k), lerp(-0.6, -1.2, k)), null, V3(0, 1.2, -3.4), null, 0, { ...LKr, fov: 48 }); blit(); oldFilm(t, 0.8);
      chip('NEW RULE', 540, 300, (t - W('massachusetts', 5)) / 0.25, { size: 56, bg: AMB }); seal(300, 880, (t - W('sign', 5)) / 0.3);
    } });
    cue(s0, 'whoosh', { gain: 0.45 }); cue(W('sign', 5), 'stamp', { gain: 0.7 }); }

  // 13 · subscribe at dusk
  { const s0 = L(6) - 0.06;
    add({ id: 'M13', at: s0, note: 'quiet dusk on the same street years later: lamps glowing, snow banks, the elevated railway, no tank; crane down; SUBSCRIBE button pops and is pressed', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); hideFolk(); N.setWave(0, 0, false); N.setFlood(0, false); N.debris.visible = false; N.fireHouse.rotation.z = 0; N.fireHouse.position.x = -13; N.tank.visible = false;
      const from = V3(lerp(2, 1, k), lerp(9, 4, k), lerp(30, 24, k)); skyAt(from); shoot(ns, [], from, null, V3(0, 3, -20), null, 0, { ...LK, fov: 56, exposure: 0.85, warm: 0.2 }); N.tank.visible = true; blit(); ctx.save(); ctx.fillStyle = 'rgba(245,245,250,0.85)'; for (let i = 0; i < 90; i++) { const x = (rnd(i) * 1080 + Math.sin(t * 1.3 + i) * 30) % 1080, y = (rnd(i * 3) * 1920 + t * (90 + rnd(i * 5) * 80)) % 1920; ctx.beginPath(); ctx.arc(x, y, 2 + rnd(i * 7) * 4, 0, 7); ctx.fill(); } ctx.restore(); oldFilm(t);
      followBtn((lt - 0.1) / 0.3 + (lt > 0.8 ? (lt - 0.8) * 1.6 : 0), t, 380);
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); cue(s0 + 1.1, 'ding', { gain: 0.5 }); }

  // 14 · the painted tank, leaks bleeding through
  { const s0 = L(7) - 0.06;
    add({ id: 'M14', at: s0, note: 'slow push-in up the intact brown-painted tank wall where dark leak streaks bleed through the paint; chip 21 LIVES', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); hideFolk(); N.tank.burst(0); N.setWave(0, 0, false); N.setFlood(0, false); N.debris.visible = false; const from = V3(lerp(-3, -1.8, k), lerp(1.2, 2.4, k), TANK.z + TANK.r + lerp(9, 5.5, k)); skyAt(from);
      shoot(ns, [], from, null, V3(0, lerp(6, 8, k), TANK.z + TANK.r), null, 0, { ...LK, fov: 50 }); blit(); drips(t, 1); oldFilm(t); chip('21 LIVES', 540, 330, (t - W('twenty', 7)) / 0.3, { size: 66, bg: CREAM });
    } });
    cue(s0, 'whoosh', { gain: 0.35 }); }

  // 15 · LOOP to the cover
  { const s0 = W('painted', 7) - 0.1;
    add({ id: 'M15', at: s0, note: 'LOOP to the cover: same low street framing, the tank bursts and the brown wave rears up mid-street, men running; "25-FOOT WAVE" returns', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); runFolk(lt, -1, 2.5); const wz = lerp(-18, -7, eo(k)), wh = lerp(4, 7.6, eo(k)); coverCam(t, 0, wz, wh, clamp(lt / 0.4)); blit(); { const [ax, ay] = scr(V3(-6, wh, wz)), [bx2] = scr(V3(6, wh, wz)); splash(ax, bx2, ay, t, eo(k)); } oldFilm(t); zoomBlur(GL(), (1 - clamp(lt / 0.25)) * 0.5, { cy: 900 });
      coverTxt((lt - 0.4) / 0.25);
    } });
    cue(s0, 'boom', { gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
