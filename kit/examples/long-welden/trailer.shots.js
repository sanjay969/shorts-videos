// TRAILER SHORT — "4 PM: She Asked How Far the Trail Went" (Paula Welden, Vermont, Dec 1 1946). 1080x1920, ~22 s.
// Reuses the long's Vermont sets (vt.js) with NEW vertical framings (review-lessons 20). Golden hour → snow. Generic toons.
import * as THREE from 'three';
import { ctx, clamp, lerp, eo, eio, eob } from './core/lib.js';
import { L, T } from './core/timing.js';
import { Toon } from './core/toon.js';
import { V3, talk, blink, hook, pill, stamp, makeShoot } from './jh.js';
import { bigNum, followBtn, zoomBlur, topShade } from './f19.js';
import { forestSet } from './vt.js';
import * as Q from './ov2.js';

const LOOKS = {
  paula: { body: '#C8282E', pattern: 'plain', hat: 'hood', hatCol: '#C8282E', band: '#EFE6D2', neck: 'none' },
  h1: { body: '#3C6FB6', pattern: 'plain', hat: 'cap', hatCol: '#2A3A5A', neck: 'scarf', neckCol: '#F2C230' },
  h2: { body: '#B88A3A', pattern: 'plain', hat: 'beanie', hatCol: '#2A3A2E', neck: 'none' },
};
const mk = (k) => new Toon({ ...LOOKS[k], extra: [...(LOOKS[k].extra || [])] });
const LK = { bloom: 0.12, bloomThreshold: 1.08, aperture: 0.00012, maxblur: 0.003, warm: 0.05, sat: 1.04, vignette: 0.3 };
const GL = () => document.getElementById('gl');
const K = (lt, d) => { const u = clamp(lt / d); return 0.72 * eio(u) + 0.28 * u; };

export function buildShots(E) {
  const S = [], CUES = [], cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const add = (s) => S.push(s);
  const { shoot } = makeShoot(E); const cam0 = new THREE.PerspectiveCamera(40, 9 / 16, 0.05, 900);
  const F = forestSet(E), fs = F.scene; const P = mk('paula'), H1 = mk('h1'), H2 = mk('h2'); fs.add(P.group, H1.group, H2.group);
  const only = (...ps) => [P, H1, H2].forEach((p) => (p.group.visible = ps.includes(p)));
  const up = (c, t, o) => { cam0.position.copy(c); return F.update(t, cam0, o); };
  // cover framing: low front angle on Paula on the trail, golden hour (also the loop target at the end)
  const cover = (lt, d, t, k, tod = 0.3) => { only(P); const p = F.trail(0.2), p2 = F.trail(0.21), dir = p2.clone().sub(p).normalize(), n = V3(-dir.z, 0, dir.x);
    P.at(p.x, 0.02, p.z); P.set({ mood: 'neutral', armR: [70, -60], armL: [20, 10], look: [0.5, -0.3], blink: blink(t + 1.5) });
    const c = p.clone().add(dir.clone().multiplyScalar(lerp(3.5, 3.1, k))).add(n.clone().multiplyScalar(lerp(0.8, 0.4, k))).add(V3(0, 0.8, 0));
    shoot(fs, [P], c, null, p.clone().add(V3(0, 1.75, 0)), null, 0, { ...LK, fov: 60, exposure: up(c, t, { tod }) }, undefined, 0.02); };

  const b = [0, L(1), L(2), L(3), L(4), L(5), L(6)];
  // 0 · cover + kinetic title (frame 0 = the cover)
  add({ id: 'S00', at: 0, note: 'COVER: Paula low front on the trail, golden hour; "RED PARKA. GONE." + 4 PM tag', draw(lt, d, t, blit) {
    const k = K(lt, d); cover(lt, d, t, k); blit(); Q.grade(); topShade(0.45);
    hook(['RED PARKA.', 'GONE.'], 1, { y: 330, size: 150, hiLine: 1, hi: '#FF3B3B' }); Q.dateCard('DEC', '1', '1946', clamp(0.6 + lt), { x: 60, y: 560, time: '4:00 PM' }); } });
  add({ id: 'S01', at: 2.3, note: 'trail side tracking: Paula walks up, trees passing', draw(lt, d, t, blit) {
    const k = K(lt, d); only(P); const u = 0.205 + lt * 0.008, p = F.trail(u), p2 = F.trail(u + 0.01), dir = p2.clone().sub(p).normalize(), n = V3(-dir.z, 0, dir.x);
    P.at(p.x, 0.02, p.z); P.set({ legs: 'walk', phase: t * 6.5, armR: [18 + Math.sin(t * 6.5) * 10, 10], armL: [18 - Math.sin(t * 6.5) * 10, 10], look: [0.4, -0.2], blink: blink(t), lean: 4 });
    const c = p.clone().add(n.clone().multiplyScalar(lerp(5.2, 4.4, k))).add(dir.clone().multiplyScalar(lerp(-1, 1, k))).add(V3(0, 1.5, 0));
    shoot(fs, [P], c, null, p.clone().add(V3(0, 1.2, 0)), null, 0, { ...LK, fov: 58, exposure: up(c, t, { tod: 0.35 }) }); blit(); Q.grade(); } });
  // 1 · hikers: "all the way to Canada"
  add({ id: 'S02', at: b[1] - 0.05, note: 'HIKERS coming down; one points north past Paula', draw(lt, d, t, blit) {
    const k = K(lt, d); only(P, H1, H2); const pp = F.trail(0.122), q1 = F.trail(0.14), q2 = F.trail(0.153);
    P.at(pp.x - 0.6, 0.02, pp.z); P.set({ mood: 'neutral', armR: [70, -100], look: [0.4, -0.2], blink: blink(t) });
    H1.at(q1.x + 0.6, 0.02, q1.z); H1.set({ mood: 'happy', armR: [150, 10], talk: talk(t) * 0.6, look: [-0.4, 0], blink: blink(t, 1) });
    H2.at(q2.x + 0.8, 0.02, q2.z); H2.set({ mood: 'neutral', armR: [20, 10], look: [-0.4, 0], blink: blink(t, 2) });
    const mid = pp.clone().lerp(q1, 0.5), dd = q1.clone().sub(pp).normalize(), nn = V3(-dd.z, 0, dd.x); const c = mid.clone().add(nn.clone().multiplyScalar(lerp(6.0, 5.2, k))).add(dd.clone().multiplyScalar(lerp(-1, 1, k))).add(V3(0, 1.6, 0));
    shoot(fs, [P, H1, H2], c, null, mid.clone().add(V3(0, 1.3, 0)), null, 0, { ...LK, fov: 70, exposure: up(c, t, { tod: 0.45 }) }); blit(); Q.grade();
    pill('"ALL THE WAY TO CANADA"', clamp(lt / 0.3), 300, 'rgba(31,28,51,0.88)', 52); } });
  // 2 · ridge drone at sunset + date
  add({ id: 'S03', at: b[2] - 0.05, note: 'DRONE: low over the treetops toward the purple ridge, sun going down', draw(lt, d, t, blit) {
    const k = K(lt, d); only(); const c = V3(lerp(-30, -10, k), lerp(30, 22, k), lerp(20, -40, k)); const at = V3(-20, 30, -420);
    shoot(fs, [], c, null, at, null, 0, { ...LK, fov: 62, aperture: 0, exposure: up(c, t, { tod: lerp(0.6, 0.95, k) }) }, undefined, 0.04 * (1 - k));
    blit(); zoomBlur(GL(), (1 - clamp(lt / 0.5)) * 0.6); Q.grade(); Q.dateCard('DEC', '1', 'VERMONT · 1946', clamp(lt / 0.3), { x: 60, y: 200 }); } });
  add({ id: 'S04', at: b[2] + 2.0, note: 'trail from behind: Paula climbs into the dusk', draw(lt, d, t, blit) {
    const k = K(lt, d); only(P); const u = 0.3 + lt * 0.006, p = F.trail(u), p2 = F.trail(u + 0.01), dir = p2.clone().sub(p).normalize();
    P.at(p.x, 0.02, p.z); P.set({ legs: 'walk', phase: t * 6.5, armR: [20, 10], armL: [20, 10], blink: blink(t), lean: 5 });
    const c = p.clone().add(dir.clone().multiplyScalar(-lerp(6, 4.6, k))).add(V3(0.8, 2.0, 0)); shoot(fs, [P], c, null, p.clone().add(V3(0, 1.4, 0)), null, 0, { ...LK, fov: 58, exposure: up(c, t, { tod: 1.05 }) }); blit(); Q.grade(); } });
  // 3 · she kept climbing → snow
  add({ id: 'S05', at: b[3] - 0.05, note: 'low angle: Paula stops, looks up the dark trail', draw(lt, d, t, blit) {
    const k = K(lt, d); only(P); const p = F.trail(0.33), p2 = F.trail(0.34), dir = p2.clone().sub(p).normalize(), n = V3(-dir.z, 0, dir.x);
    P.at(p.x, 0.02, p.z); P.set({ mood: 'worried', armR: [40, -20], armL: [20, 10], look: [0.8, -0.5], blink: blink(t) });
    const c = p.clone().add(dir.clone().multiplyScalar(3.6)).add(n.clone().multiplyScalar(lerp(1.6, -0.8, k))).add(V3(0, 0.5, 0)); shoot(fs, [P], c, null, p.clone().add(V3(0, 1.7, 0)), null, 0, { ...LK, fov: 60, exposure: up(c, t, { tod: 1.25 }) }, undefined, 0.03); blit(); Q.grade(); } });
  add({ id: 'S06', at: b[3] + 1.0, note: 'snow begins on the empty trail at night', draw(lt, d, t, blit) {
    const k = K(lt, d); only(); const p = F.trail(0.36), p2 = F.trail(0.41); const c = p.clone().lerp(p2, lerp(-0.2, 0.1, k)).add(V3(1.2, 1.6, 0));
    shoot(fs, [], c, null, p2.clone().add(V3(0, 1.4, 0)), null, 0, { ...LK, fov: 60, exposure: up(c, t, { tod: 2, snow: 1, ground: clamp(lt / d) * 0.6 }) }); blit(); Q.grade(); } });
  // 4 · never seen again
  add({ id: 'S07', at: b[4] - 0.05, note: 'snow-covered trail, stamp NEVER SEEN AGAIN', draw(lt, d, t, blit) {
    const k = K(lt, d); only(); const p = F.trail(0.26), p2 = F.trail(0.31); const c = p.clone().lerp(p2, lerp(-0.3, 0, k)).add(V3(-1.0, lerp(2.2, 1.7, k), 0));
    shoot(fs, [], c, null, p2.clone().add(V3(0, 1.3, 0)), null, 0, { ...LK, fov: 60, exposure: up(c, t, { tod: 2, snow: 0.7, ground: 1 }) }); blit(); Q.grade();
    stamp(['NEVER SEEN', 'AGAIN'], (lt - 0.4) * 3, { x: 540, y: 520, size: 96, col: '#C8283A' }); } });
  // 5 · 80 years: rise over the snowy mountain forest
  add({ id: 'S08', at: b[5] - 0.05, note: 'DRONE rise over the snowy forest at dawn-blue; 80 YEARS', draw(lt, d, t, blit) {
    const k = K(lt, d); only(); const tg = F.trail(0.35); const c = V3(tg.x + 6, lerp(4, 40, k), tg.z + lerp(8, 34, k)); const at = V3(tg.x, lerp(2, 26, k), tg.z - lerp(10, 110, k));
    shoot(fs, [], c, null, at, null, 0, { ...LK, fov: 62, aperture: 0, exposure: up(c, t, { tod: 1.5, ground: 0.8 }) }); blit(); Q.grade(); bigNum('80 YEARS', clamp(lt / 0.4), { y: 360, size: 190, label: 'STILL NO ANSWER', lcol: '#FFC46A' }); } });
  // 6 · end card + loop back to the cover framing
  add({ id: 'S09', at: b[6] - 0.05, note: 'END: push-in back to the cover framing (loop) while she waves + FULL STORY ON THE CHANNEL + SUBSCRIBE', draw(lt, d, t, blit) {
    const k = K(lt, d); only(P); const p = F.trail(0.2), p2 = F.trail(0.21), dir = p2.clone().sub(p).normalize(), n = V3(-dir.z, 0, dir.x);
    P.at(p.x, 0.02, p.z); P.set({ mood: lt < 2.5 ? 'happy' : 'neutral', armR: lt < 2.5 ? [130 + Math.sin(t * 7) * 18, -30] : [70, -60], armL: [20, 10], look: [0.5, -0.3], blink: blink(t + 0.7), talk: 0 });
    const c = p.clone().add(dir.clone().multiplyScalar(lerp(5.6, 3.1, k))).add(n.clone().multiplyScalar(lerp(-1.4, 0.4, k) + Math.sin(lt * 1.3) * 0.15)).add(V3(0, lerp(1.4, 0.8, k), 0));
    shoot(fs, [P], c, null, p.clone().add(V3(0, 1.75, 0)), null, 0, { ...LK, fov: 60, exposure: up(c, t, { tod: lerp(0.9, 0.3, k), snow: 1 - k }) }, undefined, lerp(-0.04, 0.02, k));
    blit(); Q.grade(); topShade(0.5);
    pill('FULL STORY ON THE CHANNEL', clamp(lt / 0.3), 300, 'rgba(31,28,51,0.9)', 54); followBtn(lt / 0.4 + (lt > 1.6 ? (lt - 1.6) * 1.3 : 0), t, 470); } });
  S.forEach((s, i) => cue(s.at, i === 0 ? 'boom' : (/DRONE/.test(s.note) ? 'whoosh' : 'slide'), { gain: i === 0 ? 0.7 : 0.4 }));
  cue(b[4] + 0.4, 'stamp', { gain: 0.6 }); cue(b[5] + 0.1, 'thud', { gain: 0.5 });
  return { shots: S, cues: CUES };
}
