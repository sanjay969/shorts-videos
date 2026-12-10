// SHE WAS MAILED TO GRANDMA FOR 53 CENTS — May Pierstorff, Idaho, 19 Feb 1914. Snowy post office, mail train, waltz.
import * as THREE from 'three';
import { ctx, clamp, lerp, eo, eio, eob, rnd } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { Toon, INK } from './core/toon.js';
import * as WD from './core/world.js';
import { V3, blink, talk, makeShoot } from './jh.js';
import { followBtn, zoomBlur, smear } from './f19.js';
import { chip, tornPaper } from './hic.js';
import { sourceTag } from './vac.js';

const LK = { bloom: 0.08, bloomThreshold: 1.08, aperture: 0, warm: 0.04, sat: 1.06, vignette: 0.24, exposure: 1.0, grain: 0.012 };
const KRAFT = '#C9995C', CREAM = '#FFF2D6', RED = '#C8231B', BLUE = '#274C7A', BROWN = '#3A2412', SNOW = '#EEF4FA';

export function buildShots(E) {
  const S = [], CUES = [], add = (at, id, draw) => S.push({ id, at, note: id, draw }), cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const { shoot } = makeShoot(E);
  const box = (w, h, d, col, x, y, z, par) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), WD.mat({ color: col })); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; par.add(m); return m; };

  // ── set 1: post office ──
  const po = WD.interior(E, { wall: '#4F7286', motif: '#5E8398', floor: '#8F5E34', ceiling: '#2C4254', signText: null, picture: false, counterOn: false, litter: false, bulbs: false });
  const sb = WD.signBoard('U.S. POST OFFICE', { w: 3.0, h: 0.5, bg: '#7A1F18', fg: CREAM }); sb.position.set(0, 3.45, -po.depth + 0.28); po.scene.add(sb);
  const counter = new THREE.Group(); po.scene.add(counter); counter.position.set(1.9, 0, -2.2); box(1.5, 1.0, 0.7, '#7A4A26', 0, 0.5, 0, counter); box(1.62, 0.08, 0.82, '#C9995C', 0, 1.04, 0, counter);
  [[-3.1, 0.35, -4.6], [-2.4, 0.3, -5.4], [3.0, 0.32, -5.2]].forEach(([x, r, z], i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r + 0.1, 14, 10), WD.mat({ color: '#B7A27A' })); m.scale.set(1, 1.25, 1); m.position.set(x, r + 0.1, z); m.castShadow = true; po.scene.add(m); });
  const scale = new THREE.Group(); po.scene.add(scale); box(1.1, 0.16, 0.8, '#3B3F46', 0, 0.08, 0, scale); box(1.0, 0.05, 0.72, '#8C939C', 0, 0.185, 0, scale);

  // ── set 2: snowy Idaho outdoors + rail ──
  const sn = new THREE.Scene(); sn.fog = new THREE.Fog('#D5E4F2', 35, 130);
  WD.sky(sn, { top: '#5F8FC4', horizon: '#E3EEF8', ground: '#E3EEF8' });
  WD.sunlight(sn, E, { col: '#FFF1DA', i: 2.0, pos: [8, 12, 8], box: 16, sky: '#DCEBFF', ground: '#B7C6D8' });
  const gp = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), WD.mat({ color: SNOW })); gp.rotation.x = -Math.PI / 2; gp.receiveShadow = true; sn.add(gp);
  WD.hills(sn, { col: '#B9CBDD', z: -75 }); WD.clouds(sn, [[-30, 36, -90, 9], [28, 44, -100, 12]], '#FFFFFF');
  const pine = (x, z, s) => { const g = new THREE.Group(); box(0.22 * s, 0.8 * s, 0.22 * s, '#6B4A30', 0, 0.4 * s, 0, g); [[1.1, 1.3, 1.2], [0.85, 1.15, 1.95], [0.6, 1.0, 2.65]].forEach(([r, h, y], i) => { const c = new THREE.Mesh(new THREE.ConeGeometry(r * s, h * s, 9), WD.mat({ color: i === 2 ? '#7FA394' : '#2F5C4C' })); c.position.y = y * s; c.castShadow = true; g.add(c); }); g.position.set(x, 0, z); sn.add(g); };
  for (let i = 0; i < 60; i++) { const side = i % 2 ? 1 : -1; pine(side * (6 + rnd(i * 3) * 18), 14 - i * 1.5 - (side > 0 && i < 14 ? 10 : 0), 0.8 + rnd(i) * 0.9); }
  const house = new THREE.Group(); box(3.2, 2.2, 2.4, '#A84B3A', 0, 1.1, 0, house); const roof = new THREE.Mesh(new THREE.ConeGeometry(2.6, 1.3, 4), WD.mat({ color: '#F4F8FC' })); roof.position.y = 2.85; roof.rotation.y = Math.PI / 4; house.add(roof); box(0.8, 1.3, 0.08, '#5A3320', 0, 0.65, 1.22, house); [-1.05, 1.05].forEach((x) => box(0.6, 0.6, 0.08, '#FFD98A', x, 1.25, 1.22, house)); house.position.set(1.6, 0, -4.5); sn.add(house);
  const rail = new THREE.Group(); sn.add(rail); for (let i = 0; i < 90; i++) box(0.4, 0.06, 1.6, '#6B4A30', -60 + i * 1.35, 0.03, -3.2, rail); [-3.75, -2.65].forEach((z) => box(130, 0.1, 0.1, '#4A4E57', 0, 0.11, z, rail));
  const train = new THREE.Group(); sn.add(train);
  const wheel = (x) => [-3.75, -2.65].forEach((z) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.14, 16), WD.mat({ color: '#22252C' })); w.rotation.x = Math.PI / 2; w.position.set(x, 0.5, z); train.add(w); });
  // mail car
  box(4.4, 1.9, 1.7, '#8E2A22', 0, 1.7, -3.2, train); box(4.6, 0.2, 1.85, '#3A2A28', 0, 2.75, -3.2, train); [-1.6, 1.6].forEach((x) => box(0.55, 0.6, 0.05, '#FFD98A', x, 2.05, -2.33, train));
  const ms = WD.signBoard('U.S. MAIL', { w: 2.0, h: 0.5, bg: '#8E2A22', fg: '#FFE7A8' }); ms.position.set(0, 1.6, -2.3); train.add(ms); [-1.7, -0.9, 0.9, 1.7].forEach(wheel);
  // locomotive (in front, +x)
  const boiler = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 2.6, 18), WD.mat({ color: '#262A33' })); boiler.rotation.z = Math.PI / 2; boiler.position.set(5.0, 1.6, -3.2); boiler.castShadow = true; train.add(boiler);
  box(1.5, 2.0, 1.6, '#262A33', 3.2, 1.8, -3.2, train); box(1.7, 0.2, 1.8, '#8E2A22', 3.2, 2.9, -3.2, train); box(0.4, 0.9, 0.4, '#262A33', 5.7, 2.6, -3.2, train); box(0.4, 0.8, 1.7, '#8E2A22', 6.4, 0.9, -3.2, train); [3.2, 4.4, 5.4].forEach(wheel);

  // ── set 3: inside the mail car ──
  const mc = new THREE.Scene(); mc.background = new THREE.Color('#2A1A12');
  mc.add(new THREE.HemisphereLight('#FFE9C8', '#4A2E1E', 1.6)); const ml = new THREE.DirectionalLight('#FFDCA8', 1.8); ml.position.set(2, 5, 5); mc.add(ml);
  box(12, 0.2, 8, '#7A4E2C', 0, -0.1, -2, mc); box(12, 4.5, 0.2, '#8E5A34', 0, 2.25, -3.2, mc);
  for (let i = -5; i <= 5; i++) box(0.06, 4.5, 0.05, '#6B3F22', i * 0.85, 2.25, -3.07, mc);
  const win = box(2.0, 1.2, 0.05, '#BFD8F0', 0, 2.35, -3.04, mc); win.material = new THREE.MeshBasicMaterial({ color: '#BFD8F0', toneMapped: false }); [-1.05, 0, 1.05].forEach((x) => box(0.1, 1.3, 0.1, '#3A2412', x, 2.35, -3.0, mc)); [1.72, 2.98].forEach((y) => box(2.2, 0.1, 0.1, '#3A2412', 0, y, -3.0, mc));
  const passing = []; for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.55, 8), new THREE.MeshBasicMaterial({ color: '#41705E' })); c.position.set(0, 2.05, -3.01); c.scale.z = 0.05; mc.add(c); passing.push(c); }
  [[-1.9, -2.2], [-2.5, -1.2], [1.9, -2.3], [2.5, -1.3], [-1.2, -2.6]].forEach(([x, z], i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.42 + rnd(i) * 0.12, 16, 12), WD.mat({ color: i % 2 ? '#B7A27A' : '#A89270' })); m.scale.y = 1.2; m.position.set(x, 0.45, z); mc.add(m); const k = box(0.14, 0.16, 0.14, '#5A4128', x, 1.0, z, mc); k.rotation.y = i; });

  // ── cast ──
  const MAY = { body: '#C8231B', kid: true, hat: 'bow', hatCol: '#274C7A', hairCol: '#8A5A2E', stamps: 8 };
  const mk = (sc, look, h = 1.75) => { const p = new Toon(look, { height: h }); sc.add(p.group); return p; };
  const may = mk(po.scene, { ...MAY }, 1.55), dad = mk(po.scene, { body: '#5A4A3A', pattern: 'vest', patCol: '#3A2E22', hat: 'cap', hatCol: '#4A3A2A', extra: ['mustache'] }), mom = mk(po.scene, { body: '#3E6A5A', hat: 'bun', hatCol: '#6B4A3A', neck: 'collar', neckCol: CREAM }), clerk = mk(po.scene, { body: '#274C7A', hat: 'mailcap', hatCol: '#1E3556', neck: 'tie', neckCol: RED, extra: ['glasses'] });
  const may2 = mk(sn, { ...MAY }, 1.55), gran = mk(sn, { body: '#7A5A8A', hat: 'bun', hatCol: '#D8D8DE', neck: 'scarf', neckCol: '#E9B44C', extra: ['glasses'] }, 1.7);
  const may3 = mk(mc, { ...MAY }, 1.55), rel = mk(mc, { body: '#274C7A', pattern: 'vest', patCol: '#1E3556', hat: 'mailcap', hatCol: '#1E3556', extra: ['mustache'] });
  const all = [may, dad, mom, clerk, may2, gran, may3, rel];
  const reset = () => { sb.visible = true; all.forEach((p) => { p.group.visible = false; }); scale.visible = false; counter.visible = false; house.visible = false; train.visible = false; };
  const put = (p, x, y, z, st) => { p.group.visible = true; p.at(x, y, z); p.set(st); };
  const mst = (n) => { [may, may2, may3].forEach((p) => { if (p.look.stamps !== n) p.restyle({ stamps: n }); }); };

  // ── 2D helpers ──
  const snow = (t, a = 1) => { ctx.save(); ctx.fillStyle = `rgba(255,255,255,${0.85 * a})`; for (let i = 0; i < 70; i++) { const y = (rnd(i * 3) * 1920 + t * (90 + rnd(i) * 160)) % 1920, x = (rnd(i * 7) * 1080 + Math.sin(t + i) * 30); ctx.beginPath(); ctx.arc(x, y, 3 + rnd(i * 11) * 6, 0, 7); ctx.fill(); } ctx.restore(); };
  const paper = (t, c0 = '#E2B87C', c1 = '#9A6B38') => { const g = ctx.createRadialGradient(540, 760, 80, 540, 820, 1300); g.addColorStop(0, c0); g.addColorStop(1, c1); ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920); ctx.save(); ctx.fillStyle = 'rgba(58,36,18,0.12)'; for (let i = 0; i < 500; i++) ctx.fillRect(rnd(i) * 1080, rnd(i * 5) * 1920, 3, 3); ctx.strokeStyle = 'rgba(255,242,214,0.10)'; ctx.lineWidth = 26; for (let i = -4; i < 12; i++) { ctx.beginPath(); ctx.moveTo(i * 220 + (t * 40) % 220, 0); ctx.lineTo(i * 220 + (t * 40) % 220 - 700, 1920); ctx.stroke(); } ctx.restore(); };
  const zoom = (lt, d, f, a = 0.09, cy = 760) => { const z = 0.98 + eio(clamp(lt / d)) * a; ctx.save(); ctx.translate(540, cy); ctx.scale(z, z); ctx.translate(-540, -cy); f(); ctx.restore(); };
  const word = (txt, x, y, size, col, k = 1, line = BROWN) => { const q = eob(clamp(k)); if (q <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(q, q); ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillText(txt, 7, 12); ctx.lineWidth = size * 0.19; ctx.strokeStyle = line; ctx.strokeText(txt, 0, 0); ctx.fillStyle = col; ctx.fillText(txt, 0, 0); ctx.restore(); };
  const slam = (txt, x, y, k, size = 110, col = RED) => { if (k <= 0) return; const s = lerp(2.2, 1, eo(clamp(k))); ctx.save(); ctx.translate(x, y); ctx.rotate(-0.12); ctx.scale(s, s); ctx.globalAlpha = clamp(k * 2); ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(txt).width + 60; ctx.fillStyle = 'rgba(255,242,214,0.95)'; ctx.fillRect(-w / 2, -size * 0.75, w, size * 1.5); ctx.strokeStyle = col; ctx.lineWidth = 14; ctx.strokeRect(-w / 2, -size * 0.75, w, size * 1.5); ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 0, 6); ctx.restore(); };
  const postage = (x, y, s, rot, val, col = RED) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-168, -208, 360, 440); ctx.fillStyle = '#FFFDF4'; ctx.fillRect(-180, -220, 360, 440); ctx.fillStyle = KRAFT; for (let i = 0; i <= 9; i++) { [[-180 + i * 40, -220], [-180 + i * 40, 220]].forEach(([a, b]) => { ctx.beginPath(); ctx.arc(a, b, 13, 0, 7); ctx.fill(); }); } for (let i = 0; i <= 11; i++) { [[-180, -220 + i * 40], [180, -220 + i * 40]].forEach(([a, b]) => { ctx.beginPath(); ctx.arc(a, b, 13, 0, 7); ctx.fill(); }); } ctx.fillStyle = col; ctx.fillRect(-145, -185, 290, 370); ctx.fillStyle = CREAM; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '900 29px Inter'; ctx.fillText('U.S. PARCEL POST', 0, -140); ctx.font = '900 170px Inter'; ctx.fillText(val, 0, 15); ctx.font = '900 44px Inter'; ctx.fillText('1914', 0, 145); ctx.restore(); };
  const postmark = (x, y, k) => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(-0.25); const s = lerp(1.8, 1, eo(clamp(k))); ctx.scale(s, s); ctx.globalAlpha = clamp(k * 2) * 0.9; ctx.strokeStyle = BROWN; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(0, 0, 130, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 100, 0, 7); ctx.stroke(); ctx.fillStyle = BROWN; ctx.font = '900 40px Inter'; ctx.textAlign = 'center'; ctx.fillText('IDAHO', 0, -14); ctx.fillText('1914', 0, 40); for (let i = 0; i < 4; i++) { ctx.beginPath(); for (let j = 0; j <= 20; j++) { const px = 140 + j * 12, py = -60 + i * 40 + Math.sin(j) * 10; j ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); } ctx.restore(); };
  const tag = (x, y, t, s = 1) => { ctx.save(); ctx.translate(x, y); ctx.rotate(0.14 + Math.sin(t * 3.2) * 0.07); ctx.scale(s, s); ctx.strokeStyle = BROWN; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-30, -90, 10, -170); ctx.stroke(); ctx.fillStyle = KRAFT; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-60, -20); ctx.lineTo(60, -20); ctx.lineTo(165, 70); ctx.lineTo(165, 300); ctx.lineTo(-165, 300); ctx.lineTo(-165, 70); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = CREAM; ctx.beginPath(); ctx.arc(0, 18, 22, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = RED; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '900 150px Inter'; ctx.fillText('53¢', 0, 175); ctx.restore(); };

  // cover framing (also the loop)
  const cover = (t, k, blit, q = 1) => { reset(); sb.visible = false; mst(8); scale.visible = true; scale.position.set(0, 0, -0.6); put(may, -0.05, 0.2, -0.6, { mood: 'happy', armL: [40, -20], armR: [125 + Math.sin(t * 7) * 18, -20], blink: blink(t, 1) }); 
    shoot(po.scene, [may], V3(lerp(0.55, 0.2, k), lerp(1.2, 1.1, k), lerp(3.2, 2.75, k)), null, V3(0.22, 1.1, -0.6), null, 0, { ...LK, fov: 42 }); blit(); tag(865, 660, t, 0.9); word('MAILED?', 540, 330, 220, CREAM, q, '#7A1F18'); };

  // ═ SHOTS ═
  add(0, 'COVER', (lt, d, t, blit) => cover(t, eio(clamp(lt / d)), blit));
  cue(0, 'boom', { gain: 0.45 }); cue(0.05, 'stamp', { gain: 0.7 });

  const s1 = Wd("that's", 0) - 0.06;
  add(s1, 'STAMP53', (lt, d, t) => { paper(t); zoom(lt, d, () => { postage(540, 700 - (1 - eob(clamp(lt / 0.25))) * 300, 1.45, -0.07, '53¢'); postmark(660, 1000, (lt - 0.45) / 0.18); }, 0.12); word('THE PRICE', 540, 240, 110, CREAM, (lt - 0.05) / 0.25); });
  cue(s1, 'slam', { gain: 0.5 }); cue(s1 + 0.45, 'stamp', { gain: 0.8 });

  const s2 = Wd('this', 0) - 0.06;
  add(s2, 'COAT', (lt, d, t, blit) => { reset(); mst(8); const k = eio(clamp(lt / d)); put(may, 0, 0, -0.6, { mood: 'proud', armL: [55, -10], armR: [55, -10], blink: blink(t), look: [0, 0] });
    shoot(po.scene, [may], V3(lerp(-0.5, 0.35, k), lerp(0.75, 1.0, k), lerp(2.6, 2.9, k)), null, V3(0, 0.82, -0.6), null, 0, { ...LK, fov: 40 }); blit(); chip('A REAL PACKAGE?', 540, 280, (lt - 0.1) / 0.25, { size: 64, bg: CREAM }); });
  cue(s2, 'whoosh', { gain: 0.5 });

  add(L(1) - 0.05, 'MAP', (lt, d, t) => { paper(t, '#6C93B8', '#1F3A57'); zoom(lt, d, () => {
      ctx.fillStyle = CREAM; ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.beginPath(); [[420, 330], [520, 330], [520, 480], [580, 560], [560, 620], [640, 700], [660, 780], [720, 800], [700, 860], [780, 850], [860, 880], [860, 1150], [330, 1150], [340, 870], [390, 800], [370, 760], [420, 680]].forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.closePath(); ctx.fill(); ctx.stroke();
      const a = [500, 850], b = [405, 700], q = eio(clamp((lt - 0.35) / 0.8)); ctx.strokeStyle = RED; ctx.lineWidth = 12; ctx.setLineDash([22, 16]); ctx.beginPath(); ctx.moveTo(...a); ctx.quadraticCurveTo(520, 760, lerp(a[0], b[0], q), lerp(a[1], b[1], q)); ctx.stroke(); ctx.setLineDash([]);
      [[a, 'GRANGEVILLE', 640, 910, 0.1], [b, 'LEWISTON', 590, 675, 1.0]].forEach(([p, n, tx, ty, dl]) => { const k = eob(clamp((lt - dl) / 0.3)); if (k <= 0) return; ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(p[0], p[1], 24 * k, 0, 7); ctx.fill(); ctx.fillStyle = INK; ctx.font = '900 46px Inter'; ctx.textAlign = 'center'; ctx.fillText(n, tx, ty); }); { const u = eio(clamp((lt - 0.35) / (d - 0.45))), x = (1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * 520 + u * u * b[0], y = (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * 760 + u * u * b[1]; ctx.save(); ctx.translate(x - 90, y - 20 + Math.sin(t * 14) * 7); ctx.rotate(Math.sin(t * 9) * 0.1); ctx.fillStyle = RED; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-85, -50, 170, 100, 14); ctx.fill(); ctx.stroke(); ctx.fillStyle = CREAM; ctx.font = '900 42px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('MAIL', 0, 3); ctx.fillStyle = INK; [-48, 48].forEach((w) => { ctx.beginPath(); ctx.arc(w, 56, 22, 0, 7); ctx.fill(); }); ctx.restore(); } }, 0.3);
    snow(t, 0.7); word('IDAHO, 1914', 540, 240, 120, CREAM, lt / 0.25); chip('FEBRUARY 19', 540, 1230, (lt - 1.35) / 0.25, { size: 60 }); });
  cue(L(1), 'slide', { dur: 0.4, gain: 0.5 }); cue(L(1) + 1.0, 'pop', { gain: 0.5 }); cue(L(1) + 1.35, 'pop', { gain: 0.45 });

  const s4 = Wd('may', 1) - 0.08;
  add(s4, 'MAYSNOW', (lt, d, t, blit) => { reset(); mst(0); const k = eio(clamp(lt / d)), x = -0.9 + lt * 0.35; put(may2, x, 0, 0, { mood: 'happy', legs: 'walk', phase: t * 8, armL: [35 + Math.sin(t * 8) * 25, -20], armR: [35 - Math.sin(t * 8) * 25, -20], blink: blink(t) });
    shoot(sn, [may2], V3(lerp(0.9, -0.1, k), lerp(0.8, 1.1, k), lerp(4.6, 3.7, k)), null, V3(x * 0.6, 0.95, 0), null, 0, { ...LK, fov: 42 }); blit(); snow(t); chip('MAY PIERSTORFF', 540, 290, (lt - 0.1) / 0.25, { size: 66 }); chip('ALMOST 6', 540, 420, (t - Wd('almost', 1)) / 0.25, { size: 56, bg: CREAM }); });
  cue(s4, 'whoosh', { gain: 0.45 }); cue(Wd('six', 1), 'pop', { gain: 0.5 });

  const s5 = Wd('wants', 1) - 0.08;
  add(s5, 'GRANDMA', (lt, d, t, blit) => { reset(); const k = eio(clamp(lt / d)); house.visible = true; put(gran, -0.35, 0, -1.4, { mood: 'happy', armL: [10, 10], armR: [135 + Math.sin(t * 8) * 22, -15], blink: blink(t) });
    shoot(sn, [gran], V3(lerp(-1.2, 0.2, k), lerp(2.0, 1.4, k), lerp(5.8, 4.2, k)), null, V3(0.2, 1.2, -1.6), null, 0, { ...LK, fov: 46, warm: 0.12 }); blit(); snow(t); chip("TO SEE GRANDMA", 540, 290, (lt - 0.1) / 0.25, { size: 52, bg: CREAM }); });
  cue(s5, 'sparkle', { dur: 0.7, gain: 0.4 });

  add(L(2) - 0.05, 'PARENTS', (lt, d, t, blit) => { reset(); mst(0); const k = eio(clamp(lt / d)); counter.visible = true; put(dad, -0.75, 0, -1.2, { mood: 'sly', armR: [80, -100], look: [1, 0], blink: blink(t) }); put(mom, 0.55, 0, -1.5, { mood: 'happy', armL: [60, -110], talk: talk(t), look: [-1, 0], blink: blink(t, 1) }); put(may, -0.05, 0, -0.2, { mood: 'neutral', look: [0, -1], blink: blink(t, 2) });
    shoot(po.scene, [dad, mom, may], V3(lerp(-1.1, 0.4, k), lerp(1.7, 1.4, k), lerp(5.4, 4.7, k)), null, V3(0, 1.1, -1), null, 0, { ...LK, fov: 44 }); blit(); word('?', 300, 380, 190, '#FFD43B', (lt - 0.1) / 0.25); word('!', 760, 380, 190, '#FFD43B', (lt - 0.5) / 0.25); });
  cue(L(2), 'whoosh', { gain: 0.45 });

  const s7 = Wd('loophole', 2) - 0.08;
  add(s7, 'LOOPHOLE', (lt, d, t) => { paper(t); zoom(lt, d, () => tornPaper(540, 700, 800, 620, lt / 0.2 + 0.3, ['Started: 1913', '', 'Packages up to', '50 pounds', ''], { head: 'PARCEL POST', size: 66, seed: 7 }), 0.1); slam('LOOPHOLE', 540, 1090, (lt - 0.15) / 0.18, 130); });
  cue(s7, 'slide', { dur: 0.35, gain: 0.45 }); cue(s7 + 0.15, 'stamp', { gain: 0.7 });

  add(L(3) - 0.05, 'WEIGH', (lt, d, t, blit) => { reset(); mst(0); const k = eio(clamp(lt / d)), land = clamp(lt / 0.35); scale.visible = true; scale.position.set(0, 0, -0.6); put(may, 0, 0.2 + (1 - eo(land)) * 0.5, -0.6, { mood: lt < 0.8 ? 'worried' : 'proud', armL: [75, -10], armR: [75, -10], squash: lt > 0.35 && lt < 0.55 ? -0.08 : 0, blink: blink(t) });
    shoot(po.scene, [may], V3(lerp(0.8, -0.2, k), lerp(1.3, 0.95, k), lerp(4.6, 4.0, k)), null, V3(0, 1.05, -0.6), null, 0, { ...LK, fov: 42 }); blit();
    const w = 48.5 * eo(clamp(lt / 1.1)); ctx.save(); ctx.translate(540, 410); ctx.fillStyle = CREAM; ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(0, 0, 215, 0, 7); ctx.fill(); ctx.stroke(); for (let i = 0; i <= 12; i++) { const a = Math.PI * (0.8 + 1.4 * i / 12); ctx.lineWidth = i === 10 ? 18 : 8; ctx.strokeStyle = i === 10 ? RED : INK; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 165, Math.sin(a) * 165); ctx.lineTo(Math.cos(a) * 200, Math.sin(a) * 200); ctx.stroke(); } const a = Math.PI * (0.8 + 1.4 * w / 60); ctx.strokeStyle = RED; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 160, Math.sin(a) * 160); ctx.stroke(); ctx.fillStyle = INK; ctx.font = '900 74px Inter'; ctx.textAlign = 'center'; ctx.fillText(w.toFixed(1) + ' LB', 0, 110); ctx.restore();
    chip('LIMIT: 50 LB', 540, 690, (t - Wd('fifty', 3)) / 0.25, { size: 54 }); });
  cue(L(3) + 0.3, 'thud', { gain: 0.7 }); cue(L(3) + 0.4, 'riser', { dur: 0.8, gain: 0.3 }); cue(Wd('limit', 3), 'ding', { gain: 0.5 });

  const s9 = L(4) - 0.04;
  add(s9, 'STICK', (lt, d, t, blit) => { reset(); const k = eio(clamp(lt / d)), n = Math.min(8, Math.floor(lt / 0.16)); mst(n); counter.visible = true; put(may, -0.15, 0, -0.9, { mood: 'happy', armL: [45, -10], armR: [45, -10], blink: blink(t) }); put(clerk, 0.95, 0, -1.4, { mood: 'happy', armL: [88 + Math.sin(t * 12) * 12, -6], look: [-1, 0], blink: blink(t, 1) });
    shoot(po.scene, [may, clerk], V3(lerp(-0.8, 0.1, k), lerp(1.2, 1.05, k), lerp(4.3, 3.6, k)), null, V3(0.2, 0.98, -0.9), null, 0, { ...LK, fov: 42 }); blit(); word('53¢ IN STAMPS', 540, 540, 96, CREAM, (lt - 0.15) / 0.25); });
  cue(s9, 'whoosh', { gain: 0.4 }); [0.2, 0.55, 0.9].forEach((o) => cue(s9 + o, 'pop', { gain: 0.5 }));

  const s10 = Wd('at', 4) - 0.06;
  add(s10, 'CHICK', (lt, d, t) => { paper(t, '#F5D36A', '#B9792C'); zoom(lt, d, () => { const hop = Math.abs(Math.sin(t * 7)) * 40; ctx.save(); ctx.translate(540, 820 - hop); const q = eob(clamp(lt / 0.25)); ctx.scale(q, q); ctx.strokeStyle = INK; ctx.lineWidth = 12;
      ctx.strokeStyle = '#E8861E'; [-70, 70].forEach((x) => { ctx.beginPath(); ctx.moveTo(x, 170); ctx.lineTo(x, 255); ctx.lineTo(x - 45, 275); ctx.moveTo(x, 255); ctx.lineTo(x + 45, 275); ctx.stroke(); }); ctx.strokeStyle = INK; ctx.fillStyle = '#FFE14D'; ctx.beginPath(); ctx.arc(0, 40, 210, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(0, -190, 150, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = INK; [-60, 60].forEach((x) => { ctx.beginPath(); ctx.arc(x, -215, 20, 0, 7); ctx.fill(); }); ctx.fillStyle = '#F08A1E'; ctx.beginPath(); ctx.moveTo(-45, -170); ctx.lineTo(45, -170); ctx.lineTo(0, -110); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#FFD21E'; ctx.beginPath(); ctx.ellipse(-180, 40, 60, 110, 0.5 + Math.sin(t * 12) * 0.2, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(180, 40, 60, 110, -0.5 - Math.sin(t * 12) * 0.2, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); }, 0.08);
    slam('BABY CHICK RATE', 540, 300, (t - Wd('chicken', 4) + 0.15) / 0.2, 92); });
  cue(s10, 'boing', { gain: 0.5 }); cue(Wd('chicken', 4), 'chirp', { dur: 0.7, gain: 0.6 });

  add(L(5) - 0.04, 'NOBOX', (lt, d, t) => { paper(t, '#6C93B8', '#1F3A57'); zoom(lt, d, () => { ctx.save(); ctx.translate(540, 740); const q = eob(clamp(lt / 0.2)); ctx.scale(q, q); ctx.fillStyle = KRAFT; ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.beginPath(); ctx.rect(-270, -220, 540, 460); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#B07A42'; ctx.fillRect(-60, -214, 120, 448); ctx.beginPath(); ctx.moveTo(-270, -220); ctx.lineTo(-190, -320); ctx.lineTo(350, -320); ctx.lineTo(270, -220); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); const x = eo(clamp((lt - 0.2) / 0.2)); ctx.strokeStyle = RED; ctx.lineWidth = 60; ctx.lineCap = 'round'; if (x > 0) { ctx.beginPath(); ctx.moveTo(220, 420); ctx.lineTo(220 + 640 * x, 420 + 640 * x); ctx.moveTo(860, 420); ctx.lineTo(860 - 640 * x, 420 + 640 * x); ctx.stroke(); } }, 0.1); word('NO BOX', 540, 240, 150, CREAM, lt / 0.2); });
  cue(L(5), 'thud', { gain: 0.6 }); cue(L(5) + 0.2, 'slam', { gain: 0.6 });

  const s12 = Wd('she', 5) - 0.08;
  add(s12, 'TRAIN', (lt, d, t, blit) => { reset(); const k = eio(clamp(lt / d)); train.visible = true; train.position.x = -3.5 + lt * 3.0; const cx = train.position.x + 1.6;
    shoot(sn, [], V3(cx + lerp(8.5, 4.0, k), lerp(1.6, 3.4, k), lerp(11.5, 13.5, k)), null, V3(cx + 0.2, 1.5, -3.2), null, 0, { ...LK, fov: 52 }); blit(); for (let i = 0; i < 7; i++) { const p = (t * 1.3 + i / 7) % 1; ctx.fillStyle = `rgba(245,248,252,${0.7 * (1 - p)})`; ctx.beginPath(); ctx.arc(760 - p * 520, 560 - p * 260, 30 + p * 80, 0, 7); ctx.fill(); } snow(t); smear(document.getElementById('gl'), (1 - clamp(lt / 0.2)) * 0.7); chip('MAIL TRAIN', 540, 260, (t - Wd('mail', 5) + 0.2) / 0.25, { size: 66 }); });
  cue(s12, 'chug', { dur: 1.4, gain: 0.7 }); cue(s12, 'whoosh', { gain: 0.4 });

  const s13 = Wd('with', 5) - 0.08;
  add(s13, 'MAILCAR', (lt, d, t, blit) => { reset(); mst(8); const k = eio(clamp(lt / d)), sway = Math.sin(t * 8) * 0.012; passing.forEach((c, i) => { c.position.x = 0.85 - ((t * 1.4 + i * 0.43) % 1.7); }); put(may3, -0.5, sway, -0.4, { mood: 'happy', armL: [25, -30], armR: [110, -30], blink: blink(t), look: [1, 0], lean: Math.sin(t * 8) * 1.5 }); put(rel, 0.75, 0, -1.0, { mood: 'happy', armL: [60, -100], look: [-1, 0], talk: talk(t), blink: blink(t, 1), lean: Math.sin(t * 8) * 1.2 });
    shoot(mc, [may3, rel], V3(lerp(0.9, -0.3, k), lerp(1.5, 1.2, k), lerp(4.6, 3.9, k)), null, V3(0.1, 1.15, -0.8), null, 0, { ...LK, fov: 42 }); blit(); chip("HER MOM'S COUSIN, A MAIL CLERK", 540, 290, (lt - 0.15) / 0.25, { size: 46, bg: CREAM }); });
  cue(s13, 'whoosh', { gain: 0.4 }); cue(s13 + 0.2, 'chug', { dur: 1.2, gain: 0.35 });

  add(L(6) - 0.04, 'TICKET', (lt, d, t) => { paper(t); zoom(lt, d, () => { const f = eio(clamp((t - Wd('cheap', 6) + 0.35) / 0.4)); if (f < 0.5) { ctx.save(); ctx.translate(540, 700); ctx.scale(1 - f * 2, 1); ctx.translate(-540, -700); postage(540, 700, 1.35, 0.05, '53¢'); ctx.restore(); } else { ctx.save(); ctx.translate(540, 700); ctx.rotate(-0.08); ctx.scale((f - 0.5) * 2, 1); ctx.fillStyle = CREAM; ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.beginPath(); ctx.roundRect(-440, -240, 880, 480, 30); ctx.fill(); ctx.stroke(); ctx.setLineDash([20, 18]); ctx.beginPath(); ctx.moveTo(220, -240); ctx.lineTo(220, 240); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = BLUE; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '900 80px Inter'; ctx.fillText('TRAIN TICKET', -110, -130); ctx.fillStyle = RED; ctx.font = '900 220px Inter'; ctx.fillText('53¢', -110, 70); ctx.save(); ctx.translate(330, 0); ctx.rotate(-Math.PI / 2); ctx.fillStyle = BLUE; ctx.font = '900 70px Inter'; ctx.fillText('1 CHILD', 0, 0); ctx.restore(); ctx.restore(); } }, 0.12);
    word('REALLY...', 540, 260, 130, CREAM, lt / 0.25); });
  cue(L(6), 'slide', { dur: 0.35, gain: 0.45 }); cue(Wd('cheap', 6) - 0.1, 'sparkle', { dur: 0.7, gain: 0.5 });

  add(L(7) - 0.04, 'BAN', (lt, d, t) => { paper(t, '#6C93B8', '#1F3A57'); zoom(lt, d, () => tornPaper(540, 700, 800, 640, lt / 0.2 + 0.3, ['', 'Mailing people:', '', '', ''], { head: 'POST OFFICE, 1914', size: 62, seed: 3 }), 0.12); { const q = eob(clamp((lt - 0.55) / 0.3)); if (q > 0) { ctx.save(); ctx.translate(540, 810); ctx.scale(q, q); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, -80 + Math.sin(t * 6) * 5, 42, 0, 7); ctx.fill(); ctx.beginPath(); ctx.roundRect(-55, -30, 110, 140, 40); ctx.fill(); ctx.strokeStyle = RED; ctx.lineWidth = 24; ctx.beginPath(); ctx.arc(0, 0, 150, 0, 7); ctx.moveTo(-105, -105); ctx.lineTo(105, 105); ctx.stroke(); ctx.restore(); } } slam('NOT ALLOWED', 540, 1040, (t - Wd('no', 7)) / 0.18, 108); sourceTag('Source: Smithsonian National Postal Museum', clamp(lt / d) * 0.9 + 0.05, { y: 1180 }); });
  cue(L(7), 'slide', { dur: 0.4, gain: 0.45 }); cue(Wd('no', 7) + 0.05, 'stamp', { gain: 0.9 });

  const sub = L(8) - 0.05;
  add(sub, 'SUB', (lt, d, t, blit) => { reset(); mst(8); const k = eio(clamp(lt / d)); house.visible = true; put(gran, 0.5, 0, -1.2, { mood: 'happy', armL: [85, -20], armR: [20, 20], look: [-1, 0], blink: blink(t) }); put(may2, -0.6, Math.abs(Math.sin(t * 7)) * 0.12, -0.7, { mood: 'happy', armL: [140, -15], armR: [140, -15], blink: blink(t, 1) });
    shoot(sn, [gran, may2], V3(lerp(1.0, -0.3, k), lerp(1.2, 1.6, k), lerp(5.6, 4.8, k)), null, V3(0, 1.3, -1), null, 0, { ...LK, fov: 46, warm: 0.12 }); blit(); snow(t); followBtn((t - sub) / 0.4 + 0.2, t, 330); });
  cue(sub, 'pop', { gain: 0.6 }); cue(sub + 0.75, 'ding', { gain: 0.5 });

  const sl = Wd('every', 8) - 0.05;
  add(sl, 'LOOP', (lt, d, t, blit) => { const k = eio(clamp(lt / d)); cover(t, 1 - k, blit, clamp(lt / 0.25)); zoomBlur(document.getElementById('gl'), (1 - clamp(lt / 0.2)) * 0.4); });
  cue(sl, 'whoosh', { gain: 0.5 });

  return { shots: S, cues: CUES };
}
