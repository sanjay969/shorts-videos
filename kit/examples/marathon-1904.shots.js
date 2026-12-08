// HE WON THE 1904 MARATHON ON RAT POISON — St. Louis, 30 Aug 1904. Hot dusty ochre road, ragtime, plate captions.
import * as THREE from 'three';
import { ctx, clamp, lerp, eo, eio, eob, rnd } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import { Toon, INK } from './core/toon.js';
import * as WD from './core/world.js';
import { V3, blink, talk, makeShoot } from './jh.js';
import { followBtn, zoomBlur, smear, haze } from './f19.js';
import { chip, tornPaper } from './hic.js';
import { sourceTag, coverWords } from './vac.js';

const LK = { bloom: 0.1, bloomThreshold: 1.08, aperture: 0, warm: 0.07, sat: 1.08, vignette: 0.25, exposure: 1.0, grain: 0.012 };
const OCH = '#E9B44C', TEAL = '#1F6F6B', CREAM = '#FFF6E0', BROWN = '#3A2212', YEL = '#FFD43B', RED = '#E0402F';

export function buildShots(E) {
  const S = [], CUES = [], add = (at, id, draw) => S.push({ id, at, note: id, draw }), cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const { shoot } = makeShoot(E);

  // ── set: dusty country road ──
  const sc = new THREE.Scene(); sc.fog = new THREE.Fog('#EBD3A0', 30, 130);
  WD.sky(sc, { top: '#3F9C9A', horizon: '#F6DFA6', ground: '#D9A862' });
  WD.sunlight(sc, E, { col: '#FFE7B0', i: 2.6, pos: [8, 12, 6], box: 14, sky: '#FFF0CC', ground: '#B88448' });
  const plane = (w, h, col, x, y, z, map) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), WD.mat(map ? { map } : { color: col })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; sc.add(m); return m; };
  plane(400, 400, '#C9A24E', 0, 0, 0);
  plane(5.2, 400, '#B8844E', 0, 0.01, 0, WD.T.dirt ? WD.T.dirt('#C28F55', [2, 90]) : null);
  [-1.1, 1.1].forEach((x) => plane(0.35, 400, '#9A6A3C', x, 0.02, 0));
  for (let i = 0; i < 70; i++) { const side = i % 2 ? 1 : -1; const tr = WD.tree(0.7 + rnd(i) * 0.8, ['#8E9A3A', '#6F8A36', '#B0963C'][i % 3]); tr.position.set(side * (5 + rnd(i * 3) * 14), 0, 30 - i * 1.7); sc.add(tr); }
  for (let i = 0; i < 14; i++) { const f = WD.fence(5, '#8A5A34'); f.rotation.y = Math.PI / 2; f.position.set(-3.6, 0, 25 - i * 6.2); sc.add(f); }
  for (let i = 0; i < 8; i++) { const p = WD.pole(7); p.position.set(4, 0, 20 - i * 13); sc.add(p); }
  WD.hills(sc, { col: '#A9A04A', z: -95 }); WD.clouds(sc, [[-30, 34, -90, 9], [28, 46, -100, 12], [4, 28, -110, 7]], '#FFF1D0');
  const car = WD.car('#2E5A4A'); sc.add(car);
  const banner = new THREE.Group(); const sb = WD.signBoard('FINISH', { w: 3.6, h: 0.8, bg: '#9E2E2A', fg: '#FFF6E0' }); sb.position.y = 3.1; banner.add(sb);
  [-1.95, 1.95].forEach((x) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 3.5, 10), WD.mat({ color: '#7A5236' })); p.position.set(x, 1.75, 0); banner.add(p); }); sc.add(banner);

  const mk = (look, h = 1.75) => { const p = new Toon(look, { height: h }); sc.add(p.group); return p; };
  const hicks = mk({ body: '#F4EFE4', pattern: 'stripes', patCol: '#E4D9C4', hat: 'hair', hatCol: '#7A4A24', extra: ['mustache'] });
  const lorz = mk({ body: '#C0432F', pattern: 'plain', hat: 'hair', hatCol: '#2A2420' });
  const tr1 = mk({ body: '#3E4A5A', pattern: 'vest', patCol: '#222A36', hat: 'bowler', hatCol: '#2A2420', neck: 'tie', neckCol: '#E9B44C', extra: ['mustache'] });
  const tr2 = mk({ body: '#6B5A3A', pattern: 'vest', patCol: '#4A3A22', hat: 'boater', hatCol: '#E9D7A5', neck: 'bowtie', neckCol: '#9E2E2A', extra: ['glasses'] });
  const off = mk({ body: '#2E3A5A', pattern: 'vest', patCol: '#1E2840', hat: 'tophat', hatCol: '#1E1E24', neck: 'collar' });
  const all = [hicks, lorz, tr1, tr2, off];
  const reset = () => { all.forEach((p) => { p.group.visible = false; p.group.rotation.z = 0; }); car.visible = false; banner.visible = false; };
  const run = (p, x, z, t, o = {}) => { p.group.visible = true; p.at(x, Math.abs(Math.sin(t * 9)) * 0.05, z); p.set({ mood: 'tired', legs: 'run', phase: t * 11, armL: [45 + Math.sin(t * 11) * 35, -60], armR: [45 - Math.sin(t * 11) * 35, -60], sweat: 1, blink: blink(t), ...o }); };
  const stand = (p, x, z, st) => { p.group.visible = true; p.at(x, 0, z); p.set(st); };

  // hand props
  const spoon = (g, x, y) => { g.save(); g.translate(x, y - 30); g.rotate(-0.5); g.strokeStyle = INK; g.lineWidth = 7; g.fillStyle = '#D7DCE2'; g.beginPath(); g.roundRect(-9, -60, 18, 90, 8); g.fill(); g.stroke(); g.beginPath(); g.ellipse(0, -88, 40, 30, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#FFFBEA'; g.beginPath(); g.ellipse(0, -92, 28, 18, 0, 0, 7); g.fill(); g.restore(); };
  const bottleProp = (g, x, y) => { g.save(); g.translate(x, y - 60); g.strokeStyle = INK; g.lineWidth = 6; g.fillStyle = '#3E7A46'; g.beginPath(); g.roundRect(-34, -50, 68, 110, 14); g.fill(); g.stroke(); g.fillRect(-14, -82, 28, 34); g.strokeRect(-14, -82, 28, 34); g.fillStyle = CREAM; g.fillRect(-26, -20, 52, 50); g.fillStyle = INK; g.beginPath(); g.arc(0, 0, 14, 0, 7); g.fill(); g.restore(); };

  // ── 2D graphics ──
  const skull = (x, y, s) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, -14, 52, 0, 7); ctx.fill(); ctx.beginPath(); ctx.roundRect(-30, 14, 60, 42, 10); ctx.fill(); ctx.fillStyle = CREAM; [-21, 21].forEach((dx) => { ctx.beginPath(); ctx.arc(dx, -14, 15, 0, 7); ctx.fill(); }); ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(-9, 18); ctx.lineTo(9, 18); ctx.fill(); [-12, 0, 12].forEach((dx) => ctx.fillRect(dx - 3, 36, 6, 20)); ctx.restore(); };
  const bottle = (x, y, s, rot, label = 'STRYCHNINE') => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.roundRect(-150, -190, 330, 470, 50); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 14; ctx.fillStyle = '#2F7A4A'; ctx.beginPath(); ctx.roundRect(-165, -210, 330, 470, 50); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.rect(-60, -300, 120, 96); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#B8844E'; ctx.beginPath(); ctx.roundRect(-72, -352, 144, 60, 14); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(-135, -180, 34, 400);
    ctx.fillStyle = CREAM; ctx.beginPath(); ctx.roundRect(-130, -110, 260, 290, 18); ctx.fill(); ctx.stroke(); skull(0, -20, 1.15); ctx.fillStyle = INK; ctx.font = '900 36px Inter'; ctx.textAlign = 'center'; ctx.fillText(label, 0, 120); ctx.fillStyle = RED; ctx.fillText('POISON', 0, 162); ctx.restore(); };
  const ground = (t, c0 = '#F3C766', c1 = '#B9692C') => { const g = ctx.createRadialGradient(540, 760, 80, 540, 800, 1300); g.addColorStop(0, c0); g.addColorStop(1, c1); ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920); ctx.save(); ctx.translate(540, 760); ctx.rotate(t * 0.12); ctx.fillStyle = 'rgba(255,246,224,0.09)'; for (let i = 0; i < 16; i++) { ctx.rotate(Math.PI / 8); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(1500, -120); ctx.lineTo(1500, 120); ctx.fill(); } ctx.restore(); };
  const dust = (t, a = 1, y = 1500) => { ctx.save(); for (let i = 0; i < 26; i++) { const p = (t * (0.25 + rnd(i) * 0.4) + rnd(i * 5)) % 1, x = (rnd(i * 9) * 1400 - 160) + p * 160, yy = y + rnd(i * 2) * 360 - p * 260, r = 40 + p * 130; const g = ctx.createRadialGradient(x, yy, 0, x, yy, r); g.addColorStop(0, `rgba(232,196,130,${0.34 * a * (1 - p)})`); g.addColorStop(1, 'rgba(232,196,130,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, yy - r, 2 * r, 2 * r); } ctx.restore(); };
  const outline = (txt, x, y, size, col, k = 1) => { const q = eob(clamp(k)); if (q <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(q, q); ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = size * 0.2; ctx.strokeStyle = BROWN; ctx.strokeText(txt, 0, 0); ctx.fillStyle = col; ctx.fillText(txt, 0, 0); ctx.restore(); };
  const stamp = (txt, x, y, k, size = 110, col = '#B3201A') => { if (k <= 0) return; const s = lerp(2.2, 1, eo(clamp(k))); ctx.save(); ctx.translate(x, y); ctx.rotate(-0.13); ctx.scale(s, s); ctx.globalAlpha = clamp(k * 2); ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(txt).width + 60; ctx.fillStyle = 'rgba(255,246,224,0.93)'; ctx.fillRect(-w / 2, -size * 0.75, w, size * 1.5); ctx.strokeStyle = col; ctx.lineWidth = 14; ctx.strokeRect(-w / 2, -size * 0.75, w, size * 1.5); ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 0, 6); ctx.restore(); };
  const medal = (x, y, s, spin) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = INK; ctx.lineWidth = 10; [[-1, RED], [1, TEAL]].forEach(([d, c]) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(d * 190, -420); ctx.lineTo(d * 60, -420); ctx.lineTo(0, -120); ctx.lineTo(d * 70, -100); ctx.closePath(); ctx.fill(); ctx.stroke(); }); ctx.scale(Math.max(0.15, Math.abs(Math.cos(spin))), 1); ctx.fillStyle = '#F2B21E'; ctx.beginPath(); ctx.arc(0, 50, 220, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#FFD964'; ctx.beginPath(); ctx.arc(0, 50, 168, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = BROWN; ctx.font = '900 190px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('1', 0, 40); ctx.font = '900 44px Inter'; ctx.fillText('1904', 0, 160); ctx.restore(); };

  // cover framing (also the loop): dizzy runner close, trainer's spoon coming in, poison bottle
  const cover = (lt, t, k, blit) => { reset(); run(hicks, -0.45, 0, t * 0.7, { mood: 'dizzy', sweat: 1 }); stand(tr1, 0.65, -0.5, { mood: 'sly', armL: [92 + Math.sin(t * 6) * 5, -8], holdL: spoon, blink: blink(t, 1), look: [-1, 0] }); banner.visible = true; banner.position.set(0, 0, -14);
    shoot(sc, [hicks, tr1], V3(lerp(0.25, 0.05, k), lerp(1.3, 1.38, k), lerp(4.3, 3.8, k)), null, V3(0.08, 1.15, 0), null, 0, { ...LK, fov: 40 }); blit(); dust(t, 0.8); bottle(875, 400 + Math.sin(t * 4) * 10, 0.54, 0.2);
    coverWords('RAT POISON', 1, { y: 1180, size: 158, col: YEL }); chip('1904 OLYMPICS', 330, 250, 1, { size: 52, bg: CREAM }); };

  // ═ SHOTS ═
  add(0, 'COVER', (lt, d, t, blit) => cover(lt, t, eio(clamp(lt / d)), blit));
  cue(0, 'boom', { gain: 0.5 });

  const s1 = Wd('rat', 0) - 0.06;
  add(s1, 'SPOON', (lt, d, t, blit) => { ground(t); const k = eio(clamp(lt / d)), z = 1 + k * 0.1; ctx.save(); ctx.translate(540, 760); ctx.scale(z, z); ctx.translate(-540, -760); bottle(660 - k * 30, 590, 1.15, 0.55 - k * 0.25);
    ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.fillStyle = '#D7DCE2'; ctx.save(); ctx.translate(330, 1010); ctx.rotate(-0.35); ctx.beginPath(); ctx.roundRect(-360, -22, 360, 44, 20); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(80, 0, 130, 82, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#FFFBEA'; ctx.beginPath(); ctx.ellipse(80, -8, 100 * clamp(lt * 3), 54 * clamp(lt * 3), 0, 0, 7); ctx.fill(); ctx.restore(); ctx.restore();
    outline('RAT KILLER', 540, 280, 130, CREAM, (lt - 0.15) / 0.25); });
  cue(s1, 'slam', { gain: 0.5 });

  const s2 = Wd('middle', 0) - 0.06;
  add(s2, 'RACE', (lt, d, t, blit) => { reset(); const k = eio(clamp(lt / d)), z = lt * 3; run(hicks, -0.7, z, t); run(lorz, 0.8, z - 1.6, t + 0.4); shoot(sc, [hicks, lorz], V3(lerp(-1.6, 0.4, k), lerp(0.7, 1.8, k), z + 4.8), null, V3(0, 1.1, z - 0.6), null, 0, { ...LK, fov: 46 }); blit(); dust(t, 1); smear(document.getElementById('gl'), (1 - clamp(lt / 0.2)) * 0.8);
    chip('OLYMPIC MARATHON', 540, 320, (lt - 0.2) / 0.25, { size: 62 }); });
  cue(s2, 'whoosh', { gain: 0.6 });

  add(L(1) - 0.05, 'MAP', (lt, d, t) => { ground(t, '#4AA39C', '#14423F'); const k = eio(clamp(lt / d)), z = lerp(0.95, 1.12, k); ctx.save(); ctx.translate(540, 760); ctx.scale(z, z); ctx.translate(-540, -760);
    ctx.fillStyle = CREAM; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); [[150, 520], [330, 500], [520, 530], [700, 520], [790, 470], [940, 450], [930, 540], [860, 640], [880, 700], [800, 800], [740, 900], [820, 1060], [770, 1080], [690, 960], [560, 950], [520, 1040], [440, 960], [330, 930], [180, 860], [130, 700]].forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.closePath(); ctx.fill(); ctx.stroke();
    const q = eob(clamp((lt - 0.15) / 0.35)); const px = 610, py = 715 - (1 - q) * 400; ctx.fillStyle = RED; ctx.beginPath(); ctx.moveTo(px, py); ctx.bezierCurveTo(px - 90, py - 100, px - 70, py - 200, px, py - 200); ctx.bezierCurveTo(px + 70, py - 200, px + 90, py - 100, px, py); ctx.fill(); ctx.stroke(); ctx.fillStyle = CREAM; ctx.beginPath(); ctx.arc(px, py - 132, 28, 0, 7); ctx.fill(); ctx.restore();
    chip('ST. LOUIS, MISSOURI', 540, 320, (lt - 0.1) / 0.25, { size: 58 }); outline('AUG 30, 1904', 540, 1160, 110, YEL, (t - Wd('1904', 1)) / 0.25); });
  cue(L(1), 'slide', { dur: 0.4, gain: 0.5 }); cue(Wd('1904', 1), 'pop', { gain: 0.5 });

  const s4 = Wd('ninety', 1) - 0.06;
  add(s4, 'HEAT', (lt, d, t) => { ground(t * 3, '#FFC25A', '#B8381E'); const k = eo(clamp(lt / (d * 0.8))), z = 1 + eio(clamp(lt / d)) * 0.08; ctx.save(); ctx.translate(540, 700); ctx.scale(z, z); ctx.translate(-540, -700);
    ctx.fillStyle = CREAM; ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.beginPath(); ctx.roundRect(250, 300, 130, 700, 65); ctx.fill(); ctx.stroke(); ctx.fillStyle = RED; ctx.beginPath(); ctx.roundRect(285, 960 - 580 * k, 60, 580 * k + 60, 30); ctx.fill(); ctx.beginPath(); ctx.arc(315, 1040, 110, 0, 7); ctx.fill(); ctx.stroke(); for (let i = 0; i < 9; i++) ctx.fillRect(390, 360 + i * 65, i % 2 ? 30 : 55, 8); ctx.restore();
    outline(Math.round(lerp(60, 90, k)) + '°F', 740, 700, 190, CREAM); });
  cue(s4, 'riser', { dur: 1.0, gain: 0.4 });

  const s5 = Wd('thick', 1) - 0.08;
  add(s5, 'DUSTCAR', (lt, d, t, blit) => { reset(); const k = eio(clamp(lt / d)); run(hicks, -0.8, 0, t, { mood: 'angry', armR: [130, -110] }); car.visible = true; car.position.set(1.2, 0, lerp(-7, 2.5, k)); car.rotation.y = 0;
    shoot(sc, [hicks], V3(lerp(0.9, -0.2, k), 1.9, 7.4), null, V3(0, 1.0, -0.5), null, 0, { ...LK, fov: 46 }); blit(); dust(t * 2, 2.2, 900); chip('DIRT ROADS + CARS', 540, 320, (lt - 0.1) / 0.25, { size: 56, bg: CREAM }); });
  cue(s5, 'chug', { dur: 1.0, gain: 0.5 }); cue(s5, 'whoosh', { gain: 0.4 });

  const s6 = Wd('barely', 1) - 0.08;
  add(s6, 'WATER', (lt, d, t) => { ground(t); const z = 1 + eio(clamp(lt / d)) * 0.09; ctx.save(); ctx.translate(540, 760); ctx.scale(z, z); ctx.translate(-540, -760);
    [[330, 0.05], [750, 0.25]].forEach(([x, dl]) => { const q = eob(clamp((lt - dl) / 0.3)); ctx.save(); ctx.translate(x, 760); ctx.scale(q, q); ctx.fillStyle = '#4FB6D9'; ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(0, -190); ctx.bezierCurveTo(60, -80, 150, 0, 150, 80); ctx.arc(0, 80, 150, 0, Math.PI); ctx.bezierCurveTo(-150, 0, -60, -80, 0, -190); ctx.fill(); ctx.stroke(); ctx.restore(); }); ctx.restore();
    outline('ONLY 2', 540, 330, 170, CREAM, lt / 0.25); outline('WATER STOPS', 540, 1130, 100, CREAM, (lt - 0.2) / 0.25); });
  cue(s6, 'plop', { gain: 0.7 }); cue(s6 + 0.22, 'plop', { gain: 0.7 });

  add(L(2) - 0.05, 'LORZ', (lt, d, t, blit) => { reset(); const k = eio(clamp(lt / d)); stand(lorz, -0.2, 0, { mood: 'sly', lean: 6, armL: [30, -90], armR: [95 + Math.sin(t * 8) * 18, -30], sweat: 1, blink: blink(t), look: [1, 0] }); car.visible = true; car.position.set(1.6, 0, lerp(-9, -2.6, k)); car.rotation.y = 0;
    shoot(sc, [lorz], V3(lerp(-0.9, 0.1, k), 1.5, lerp(6, 4.8, k)), null, V3(0.25, 1.15, 0), null, 0, { ...LK, fov: 42 }); blit(); dust(t, 0.6); chip('FRED LORZ', 540, 320, (lt - 0.1) / 0.25, { size: 66 }); });
  cue(L(2), 'whoosh', { gain: 0.45 });

  const s8 = Wd('eleven', 2) - 0.08;
  add(s8, 'RIDE', (lt, d, t, blit) => { reset(); const k = eio(clamp(lt / d)), z = -lt * 7; car.visible = true; car.position.set(0, 0, z); car.rotation.y = Math.PI / 2 * 0.75; lorz.group.visible = true; lorz.at(0.1, 1.2, z + 0.2); lorz.set({ mood: 'smug', legs: 'sit', armR: [140 + Math.sin(t * 10) * 20, -20], blink: blink(t) });
    shoot(sc, [lorz], V3(lerp(3.2, 1.0, k), lerp(2.4, 2.0, k), z + 7), null, V3(0, 1.5, z), null, 0, { ...LK, fov: 46 }); blit(); dust(t * 2.5, 1.4, 1100);
    chip('BY CAR', 540, 230, (t - Wd('car', 2)) / 0.25, { size: 52, bg: CREAM }); outline(Math.round(11 * clamp(lt / (d * 0.75))) + ' MILES', 540, 390, 140, YEL); });
  cue(s8, 'chug', { dur: 1.5, gain: 0.6 }); cue(Wd('car', 2), 'pop', { gain: 0.4 });

  const s9 = Wd('jogs', 2) - 0.08;
  add(s9, 'FAKEWIN', (lt, d, t, blit) => { reset(); const k = eio(clamp(lt / d)), z = -1 + lt * 1.6; banner.visible = true; banner.position.set(0, 0, 0); run(lorz, 0, z, t, { mood: 'proud', armL: [155, -10], armR: [155, -10], sweat: 0 });
    shoot(sc, [lorz], V3(lerp(-1, 0.3, k), 1.1, lerp(7, 6, k)), null, V3(0, 1.8, 0), null, 0, { ...LK, fov: 48 }); blit(); for (let i = 0; i < 70; i++) { const x = rnd(i) * 1080, y = (rnd(i * 3) * 900 + lt * 700 * (0.5 + rnd(i * 7))) % 1200; ctx.save(); ctx.translate(x, y); ctx.rotate(t * 5 + i); ctx.fillStyle = [RED, YEL, TEAL, CREAM][i % 4]; ctx.fillRect(-10, -6, 20, 12); ctx.restore(); }
    chip('"WINNER"?', 540, 300, (t - Wd('first', 2)) / 0.25, { size: 72 }); });
  cue(s9, 'sparkle', { dur: 0.8, gain: 0.5 });

  const s10 = Wd('busted', 2) - 0.28;
  add(s10, 'BUSTED', (lt, d, t, blit) => { reset(); const k = eio(clamp(lt / d)); stand(lorz, -0.55, 0, { mood: 'shock', sweat: 1, armL: [100, -100], armR: [100, -100] }); stand(off, 0.75, -0.3, { mood: 'angry', armL: [95, -5], talk: talk(t), look: [-1, 0] });
    shoot(sc, [lorz, off], V3(0.1, 1.4, lerp(6.2, 5.2, k)), null, V3(0.05, 1.2, 0), null, 0, { ...LK, fov: 40 }); blit(); stamp('DISQUALIFIED', 540, 380, (t - Wd('busted', 2)) / 0.18, 104); });
  cue(Wd('busted', 2), 'stamp', { gain: 0.8 });

  add(L(3) - 0.04, 'GOLD', (lt, d, t) => { ground(t, '#3E9690', '#123A37'); const k = eio(clamp(lt / d)); medal(540, 720 - (1 - eob(clamp(lt / 0.4))) * 500, 1.0 + k * 0.12, (1 - clamp(lt / 0.7)) * 9); chip('GOLD MEDAL', 540, 240, (t - Wd('gold', 3)) / 0.25, { size: 64 }); outline('THOMAS HICKS', 540, 1140, 112, CREAM, (t - Wd('thomas', 3)) / 0.25); });
  cue(L(3), 'whoosh', { gain: 0.4 }); cue(Wd('gold', 3), 'ding', { gain: 0.7 });

  add(L(4) - 0.05, 'TRAINERS', (lt, d, t, blit) => { reset(); const k = eio(clamp(lt / d)); stand(hicks, 0, 0.2, { mood: 'tired', legs: 'walk', phase: t * 5, lean: 8, sweat: 1, tears: 0, blink: blink(t) }); stand(tr1, -1.15, -0.3, { mood: 'sly', armR: [98, -12], holdR: spoon, legs: 'walk', phase: t * 6 }); stand(tr2, 1.15, -0.5, { mood: 'happy', armL: [80, -60], holdL: bottleProp, legs: 'walk', phase: t * 6 + 2, talk: talk(t) });
    shoot(sc, [hicks, tr1, tr2], V3(lerp(1.4, -0.3, k), lerp(1.9, 1.4, k), lerp(7.0, 6.0, k)), null, V3(0, 1.15, 0), null, 0, { ...LK, fov: 46 }); blit(); dust(t, 0.7); chip('HIS OWN TRAINERS', 540, 320, (lt - 0.1) / 0.25, { size: 58, bg: CREAM }); });
  cue(L(4), 'whoosh', { gain: 0.45 });

  const s13 = Wd('strychnine', 4) - 0.05;
  add(s13, 'DOSES', (lt, d, t) => { ground(t); const k = eio(clamp(lt / d)); ctx.save(); ctx.translate(540, 760); ctx.scale(1 + k * 0.08, 1 + k * 0.08); ctx.translate(-540, -760); bottle(540, 720, 1.05, Math.sin(lt * 7) * 0.05); ctx.restore(); stamp('DOSE 1', 290, 330, (lt - 0.1) / 0.18, 82, BROWN); stamp('DOSE 2', 780, 1110, (t - Wd('twice', 4)) / 0.18, 82); });
  cue(s13 + 0.1, 'stamp', { gain: 0.6 }); cue(Wd('twice', 4), 'stamp', { gain: 0.7 });

  const s14 = Wd('with', 4) - 0.06;
  add(s14, 'EGGS', (lt, d, t) => { ground(t, '#D9873F', '#5A2A12'); const k = eio(clamp(lt / d)); ctx.save(); ctx.translate(540, 760); ctx.scale(1 + k * 0.07, 1 + k * 0.07); ctx.translate(-540, -760);
    const card = (x, y, dl, rot, label, art) => { const q = eob(clamp((t - dl) / 0.3)); if (q <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(q, q); ctx.fillStyle = CREAM; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.roundRect(-215, -270, 430, 540, 22); ctx.fill(); ctx.stroke(); art(); ctx.fillStyle = INK; ctx.font = '900 56px Inter'; ctx.textAlign = 'center'; ctx.fillText(label, 0, 225); ctx.restore(); };
    card(300, 620, Wd('egg', 4) - 0.2, -0.08, 'EGG WHITES', () => { ctx.fillStyle = '#E8E2D0'; ctx.beginPath(); ctx.ellipse(0, -20, 160, 120, 0.2, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#F2B21E'; ctx.beginPath(); ctx.arc(15, -25, 55, 0, 7); ctx.fill(); ctx.stroke(); });
    card(780, 880, Wd('brandy', 4) - 0.1, 0.08, 'BRANDY', () => { ctx.fillStyle = '#A8561E'; ctx.beginPath(); ctx.roundRect(-90, -90, 180, 240, 40); ctx.fill(); ctx.stroke(); ctx.fillRect(-35, -190, 70, 100); ctx.strokeRect(-35, -190, 70, 100); ctx.fillStyle = CREAM; ctx.fillRect(-70, -20, 140, 90); ctx.strokeRect(-70, -20, 140, 90); }); ctx.restore(); outline('THE "RECIPE"', 540, 240, 100, CREAM, lt / 0.25); });
  cue(Wd('egg', 4) - 0.2, 'pop', { gain: 0.6 }); cue(Wd('brandy', 4) - 0.1, 'pop', { gain: 0.6 });

  add(L(5) - 0.05, 'DIZZY', (lt, d, t, blit) => { reset(); const k = eio(clamp(lt / d)); run(hicks, Math.sin(t * 4) * 0.25, 0, t * 0.5, { mood: 'dizzy', lean: Math.sin(t * 5) * 9 });
    shoot(sc, [hicks], V3(Math.sin(t * 2.2) * 0.5, 1.45, lerp(5.4, 3.9, k)), null, V3(0, 1.2, 0), null, 0, { ...LK, fov: 42, sat: 1.35 }, undefined, Math.sin(t * 3) * 0.12); blit();
    ctx.save(); ctx.globalAlpha = 0.3; ctx.drawImage(document.getElementById('gl'), Math.sin(t * 6) * 60, Math.cos(t * 5) * 30, 1080, 1920); ctx.restore();
    for (let i = 0; i < 5; i++) { const a = t * 3 + i * 1.256; outline(i % 2 ? '★' : '?', 540 + Math.cos(a) * 280, 470 + Math.sin(a) * 90, 100, YEL); } });
  cue(L(5), 'boing', { gain: 0.5 }); cue(L(5) + 0.1, 'heartbeat', { gain: 0.8 });

  const s16 = Wd('carried', 5) - 0.35;
  add(s16, 'CARRIED', (lt, d, t, blit) => { reset(); const k = eio(clamp(lt / d)), z = -1.6 + lt * 1.7; banner.visible = true; banner.position.set(0, 0, 0); hicks.group.visible = true; hicks.at(0, 0.28 + Math.abs(Math.sin(t * 8)) * 0.05, z); hicks.set({ mood: 'dizzy', legs: 'walk', phase: t * 9, armL: [95, -5], armR: [95, -5], sweat: 1 }); run(tr1, -1.1, z - 0.15, t * 0.7, { mood: 'worried', armR: [100, 10] }); run(tr2, 1.1, z - 0.15, t * 0.7 + 1, { mood: 'worried', armL: [100, 10] });
    shoot(sc, [hicks, tr1, tr2], V3(lerp(1, -0.4, k), lerp(1.0, 1.4, k), lerp(7.6, 6.8, k)), null, V3(0, 1.5, z * 0.6), null, 0, { ...LK, fov: 48 }); blit(); dust(t, 0.9); chip('ACROSS THE LINE', 540, 680, (lt - 0.1) / 0.25, { size: 60 }); });
  cue(s16, 'whoosh', { gain: 0.45 }); cue(s16 + 0.5, 'thud', { gain: 0.6 });

  add(L(6) - 0.04, 'RULES', (lt, d, t) => { ground(t, '#3E9690', '#123A37'); const z = 0.97 + eio(clamp(lt / d)) * 0.1; ctx.save(); ctx.translate(540, 720); ctx.scale(z, z); ctx.translate(-540, -720); tornPaper(540, 720, 760, 600, lt / 0.25 + 0.2, ['', 'Banned drugs:', '', '', ''], { head: '1904 RULES', size: 56, seed: 4 }); ctx.restore(); stamp('NONE', 560, 850, (t - Wd('none', 6) - 0.1) / 0.2, 170); sourceTag('Source: Smithsonian, Wikipedia', lt / d * 0.98 + 0.01, { y: 1190 }); });
  cue(L(6), 'slide', { dur: 0.4, gain: 0.4 }); cue(Wd('none', 6) + 0.1, 'slam', { gain: 0.6 });

  add(L(7) - 0.05, 'SUB', (lt, d, t, blit) => { reset(); const k = eio(clamp(lt / d)); stand(hicks, -0.1, 0, { mood: 'proud', armR: [150, -20], armL: [30, -90], talk: 0, blink: blink(t), bob: Math.sin(t * 6) * 3 }); banner.visible = true; banner.position.set(0, 0, -5);
    shoot(sc, [hicks], V3(lerp(-0.8, 0.5, k), lerp(1.2, 1.6, k), lerp(6.2, 5.2, k)), null, V3(0, 1.35, 0), null, 0, { ...LK, fov: 44 }); blit(); dust(t, 0.5); medal(860, 780 + Math.sin(t * 4) * 12, 0.34, Math.sin(t * 3) * 0.5); followBtn((t - L(7)) / 0.4 + 0.2, t, 330); });
  cue(L(7), 'pop', { gain: 0.6 }); cue(L(7) + 0.75, 'ding', { gain: 0.5 });

  const sl = Wd('every', 7) - 0.05;
  add(sl, 'LOOP', (lt, d, t, blit) => { const k = eio(clamp(lt / d)); cover(lt, t, 1 - k, blit); zoomBlur(document.getElementById('gl'), (1 - clamp(lt / 0.25)) * 0.5); });
  cue(sl, 'whoosh', { gain: 0.5 });

  return { shots: S, cues: CUES };
}
