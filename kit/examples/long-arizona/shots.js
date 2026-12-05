// USS ARIZONA UNKNOWNS — long-form 16:9, ~8 min. Dawn gold + navy. Structure: one family's story, the ship, the graves,
// the 60 % rule, the Oklahoma proof, the science, what families can do. War dead: respectful, no bodies, generic figures.
import * as THREE from 'three';
import { ctx, clamp, lerp, eo, eio } from './core/lib.js';
import { L, T, lineWords } from './core/timing.js';
import { Actor } from './actor3d.js';
import { V3, talk, blink, makeShoot } from './jh.js';
import * as A from './az.js';
import * as G from './ov3.js';

const LOOK = {
  sailor: { skin: '#E0A888', shirt: '#F1F1EC', pants: '#E6E6E0', shoes: '#1E1E24', hair: '#6A4A2A', iris: '#3C5A78', cap: '#F6F6F0', scarf: '#14213D' },
  sailor2: { skin: '#C8946C', shirt: '#F1F1EC', pants: '#E6E6E0', shoes: '#1E1E24', hair: '#2A1C14', cap: '#F6F6F0', scarf: '#14213D' },
  kevin: { skin: '#DCA484', shirt: '#2F5A8A', pants: '#3A3630', shoes: '#4A3020', hair: '#7A6450', glasses: true },
  elder: { skin: '#E4B49C', shirt: '#8A3A52', pants: '#4A4458', shoes: '#3A2A24', hair: '#C8C4BE', bun: true, glasses: true },
  young: { skin: '#B47A5A', shirt: '#C8902E', pants: '#2E3A5C', shoes: '#E8E4DC', hair: '#241812', long: true },
  sci: { skin: '#B47A5A', shirt: '#F2F3F7', pants: '#3A4258', shoes: '#26262C', hair: '#241812', bun: true, glasses: true },
  sci2: { skin: '#E0AC90', shirt: '#EEF0F6', pants: '#33405A', shoes: '#26262C', hair: '#8A7458' },
};
const mk = (k) => new Actor(LOOK[k]);
const K = (lt, d) => { const u = clamp(lt / d); return 0.55 * eio(u) + 0.45 * u; };
const base = { bloom: 0.1, bloomThreshold: 1.08, aperture: 0, vignette: 0.28, sat: 1.04, warm: 0.04 };

export function buildShots(E) {
  const S = [], CUES = [], cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const { shoot } = makeShoot(E);
  const H = A.harbor(E), R = A.row1941(E), D = A.deep(E), C = A.cemetery(E), LB = A.lab(E), KT = A.kitchen(E);
  const add = (sc, ks) => ks.map((k) => { const a = mk(k); sc.add(a.group); return a; });
  const [rs, rs2, rs3] = add(R.scene, ['sailor', 'sailor2', 'sailor']);
  const [hk, he] = add(H.scene, ['kevin', 'elder']);
  const [ck, ce, cy] = add(C.scene, ['kevin', 'elder', 'young']);
  const [l1, l2] = add(LB.scene, ['sci', 'sci2']);
  const [kk, ke, ky, ks] = add(KT.scene, ['kevin', 'elder', 'young', 'sailor']);
  const only = (all, ...on) => all.forEach((a) => (a.group.visible = on.includes(a)));
  const blitDone = (blit, o, k, lt, d, t, sh = 0.4) => { blit(); G.shade(sh); o.ov && o.ov(k, lt, d, t); };

  const tpl = {};
  tpl.H = (o, v) => ({ note: `HARBOR ${o.m}`, draw(lt, d, t, blit) {
    const k = K(lt, d), sd = v % 2 ? -1 : 1; only([hk, he]); let c, at, fov = 40;
    const m = o.m;
    if (m === 'oil') { c = V3(lerp(-5, -2.5, k) * sd, lerp(5.2, 4.0, k), lerp(29, 24, k)); at = V3(0, 0.8, 7); fov = 38; }
    else if (m === 'drone') { const a = lerp(-0.55, 0.05, k) * sd + 0.25 * sd; c = V3(Math.sin(a) * 50, lerp(30, 24, k), Math.cos(a) * 50); at = V3(0, 1.5, -1); fov = 42; }
    else if (m === 'dive') { c = V3(sd * lerp(46, 12, k), lerp(44, 8, k), lerp(70, 30, k)); at = V3(0, lerp(0, 3, k), -4); fov = 44; }
    else if (m === 'mem') { c = V3(sd * lerp(-22, 10, k), lerp(4, 8, k), lerp(26, 19, k)); at = V3(sd * lerp(-4, 3, k), 4, -6); }
    else if (m === 'ring') { c = V3(sd * lerp(11, 6, k), lerp(5.5, 3.6, k), lerp(23, 19, k)); at = V3(0, 0.8, 9); fov = 36; }
    else if (m === 'water') { c = V3(sd * lerp(-8, -3, k), lerp(12, 9, k), lerp(26, 22, k)); at = V3(1, 0, 14); fov = 32; }
    else if (m === 'people') { only([hk, he], hk, he); hk.at(-0.6, 5.35 - 4.0, 0); c = null; }
    else { c = V3(sd * lerp(42, 12, k), lerp(3, 10, k), lerp(40, 24, k)); at = V3(-2, 5, -14); fov = 44; }
    H.update(t, { position: c }, m !== 'mem');
    shoot(H.scene, [], c, null, at, null, 0, { ...base, fov, exposure: 1.0, warm: 0.06 });
    blitDone(blit, o, k, lt, d, t); } });
  tpl.R = (o, v) => ({ note: `1941 ${o.m}`, draw(lt, d, t, blit) {
    const k = K(lt, d), sd = v % 2 ? -1 : 1; only([rs, rs2, rs3]); let c, at, fov = 40, roll = 0, people = [], burn = 0, age = 10, planes = 0, flashA = 0;
    const m = o.m;
    if (m === 'drone') { c = V3(sd * lerp(-62, -20, k), lerp(32, 24, k), lerp(62, 44, k)); at = V3(lerp(-6, 6, k) * sd, 3, -4); fov = 44; }
    else if (m === 'side') { c = V3(sd * lerp(-24, 8, k), lerp(5, 7, k), lerp(36, 31, k)); at = V3(sd * lerp(-6, 4, k), 5, 0); }
    else if (m === 'bow') { c = V3(lerp(40, 31, k), lerp(11, 7, k), sd * lerp(20, 13, k)); at = V3(6, 4, 0); fov = 40; }
    else if (m === 'planes') { planes = 1; c = V3(sd * lerp(12, -6, k), lerp(9, 12, k), 44); at = V3(0, lerp(14, 18, k), -20); fov = 50; }
    else if (m === 'blast') { c = V3(lerp(34, 28, k), lerp(14, 18, k), lerp(44, 52, k)); at = V3(8, lerp(7, 12, k), 0); const hit = o.hit ?? 0.8; age = lt - hit; burn = lt > hit ? 1 : 0; planes = 1; flashA = lt > hit ? Math.max(0, 0.55 - (lt - hit) * 0.9) : 0; if (lt > hit && lt < hit + 0.7) roll = Math.sin(lt * 60) * 0.012 * (1 - (lt - hit) / 0.7); fov = 46; }
    else if (m === 'burn') { burn = 1; c = V3(sd * lerp(52, 38, k), lerp(14, 20, k), lerp(52, 46, k)); at = V3(8, 11, 0); fov = 44; }
    else if (m === 'sailor') { rs.at(14.9, 2.23, 0.9); people = [rs]; rs.set({ mood: o.mood || 'neutral', armL: [10, 5], armR: o.salute ? [140, 100] : [10, 5], look: [Math.sin(t * 0.5) * 0.5, 0.05], blink: blink(t) }); c = V3(lerp(19.6, 18.4, k), lerp(4.1, 3.8, k), sd * lerp(3.4, 1.6, k) + 1.2); at = V3(14.7, 3.5, 0.8); fov = 36; }
    else { rs.at(13.6, 2.23, 1.2); rs2.at(15.1, 2.23, -0.3); rs3.at(16.4, 2.23, 1.1); people = [rs, rs2, rs3]; people.forEach((p, i) => p.set({ mood: o.mood || (i === 1 ? 'happy' : 'neutral'), armR: i === 1 ? [60, -60] : [10, 5], armL: [10, 5], talk: i === 1 ? talk(t) * 0.5 : 0, look: [(1 - i) * 0.5, 0], blink: blink(t, i) })); c = V3(lerp(22.5, 20.8, k), lerp(4.6, 4.1, k), sd * lerp(4.6, 2.4, k) + 0.5); at = V3(14.9, 3.4, 0.6); fov = 40; }
    only([rs, rs2, rs3], ...people);
    R.update(t, { position: c }, { planesOn: planes, burn, age });
    shoot(R.scene, people, c, null, at, null, 0, { ...base, fov, exposure: 0.98, warm: burn ? 0.09 : 0.03, sat: o.sepia ? 0.45 : 1.0 }, undefined, roll);
    blit(); if (burn) G.tint(0.1, '#401800'); G.flash(flashA); G.shade(0.42); o.ov && o.ov(k, lt, d, t); } });
  tpl.D = (o, v) => ({ note: `UNDERWATER ${o.m}`, draw(lt, d, t, blit) {
    const k = K(lt, d), sd = v % 2 ? -1 : 1; let c, at, fov = 44;
    if (o.m === 'along') { c = V3(sd * lerp(-24, -4, k), lerp(8, 6, k), lerp(20, 16, k)); at = V3(sd * lerp(-8, 6, k), 2, 0); }
    else if (o.m === 'bow') { c = V3(lerp(32, 24, k), lerp(5, 9, k), sd * lerp(16, 10, k)); at = V3(11, 2, 0); }
    else if (o.m === 'down') { c = V3(sd * lerp(8, -4, k), lerp(24, 16, k), lerp(18, 13, k)); at = V3(0, 0, 0); }
    else { c = V3(lerp(1, 5, k), lerp(3, 7, k), lerp(14, 11, k)); at = V3(4, lerp(3, 9, k), 3); fov = 40; }
    D.update(t); shoot(D.scene, [], c, null, at, null, 0, { ...base, fov, exposure: 1.1, warm: -0.02, vignette: 0.45 });
    blitDone(blit, o, k, lt, d, t); } });
  tpl.C = (o, v) => ({ note: `CEMETERY ${o.m}`, draw(lt, d, t, blit) {
    const k = K(lt, d), sd = v % 2 ? -1 : 1; only([ck, ce, cy]); let c, at, fov = 40, people = [];
    const m = o.m;
    if (m === 'drone') { const a = lerp(-0.5, 0.15, k) * sd; c = V3(Math.sin(a) * 54, lerp(34, 25, k), Math.cos(a) * 54 - 8); at = V3(0, 0, -12); fov = 46; }
    else if (m === 'dive') { c = V3(sd * lerp(26, 4, k), lerp(34, 4.2, k), lerp(46, 19, k)); at = V3(0, 0, lerp(-14, 2, k)); fov = 44; }
    else if (m === 'rows') { c = V3(sd * lerp(7, 2.4, k), lerp(2.3, 1.5, k), lerp(15, 10.5, k)); at = V3(0, 0, -2); fov = 40; }
    else if (m === 'plate') { c = V3(sd * lerp(0.9, 0.15, k), lerp(2.0, 1.45, k), lerp(10.2, 9.35, k)); at = V3(0.1, 0, 8.02); fov = 34; }
    else if (m === 'flag') { c = V3(lerp(-6, 9, k), lerp(1.0, 3.6, k), lerp(16, 8, k)); at = V3(9, 5, -9); fov = 46; }
    else if (m === 'visit') { ce.at(-0.9, 0, 6.8); cy.at(0.95, 0, 6.6); people = [ce, cy]; ce.set({ mood: 'worried', armR: [40, -80], armL: [10, 5], look: [0.3, -0.7], blink: blink(t) }); cy.set({ mood: 'neutral', armL: [30, -40], armR: [10, 5], talk: o.talk ? talk(t) * 0.5 : 0, look: [-0.5, -0.4], blink: blink(t, 2) }); c = V3(sd * lerp(2.8, 1.2, k), lerp(2.1, 1.75, k), lerp(13.6, 12.2, k)); at = V3(0, 1.05, 7); }
    else { ck.at(-0.2, 0, 6.5); people = [ck]; ck.set({ mood: o.mood || 'neutral', armR: [20, -20], armL: [10, 5], look: [Math.sin(t * 0.4) * 0.4, -0.4], blink: blink(t) }); c = V3(sd * lerp(3.4, 2.0, k), lerp(1.8, 1.65, k), lerp(11.6, 10.4, k)); at = V3(-0.1, 1.15, 6.4); }
    only([ck, ce, cy], ...people); C.update(t);
    shoot(C.scene, people, c, null, at, null, 0, { ...base, fov, exposure: 0.96, warm: 0.07 });
    blitDone(blit, o, k, lt, d, t); } });
  tpl.B = (o, v) => ({ note: `LAB ${o.m}`, draw(lt, d, t, blit) {
    const k = K(lt, d), sd = v % 2 ? -1 : 1; only([l1, l2], l1, l2); let c, at, fov = 40, people = [l1, l2];
    l1.at(-1.35, 0, -2.45); l2.at(0.75, 0, -2.5);
    l1.set({ mood: 'neutral', armR: [65 + Math.sin(t * 1.7) * 8, -60], armL: [45, -40], look: [0.3, -0.8], lean: 1, blink: blink(t) });
    l2.set({ mood: 'neutral', armL: [60 + Math.sin(t * 1.3) * 10, -70], armR: [20, -20], talk: talk(t) * 0.45, look: [-0.5, -0.4], blink: blink(t, 1) });
    if (o.m === 'wide') { c = V3(sd * lerp(3.8, 1.4, k), lerp(2.9, 2.35, k), lerp(5.6, 4.2, k)); at = V3(0.2, 1.35, -1.8); }
    else if (o.m === 'bench') { c = V3(sd * lerp(-1.8, -0.8, k), lerp(2.2, 1.9, k), lerp(1.6, 0.9, k)); at = V3(-0.8, 1.15, -1.4); fov = 38; }
    else if (o.m === 'dna') { c = V3(lerp(1.2, 2.6, k), lerp(2.0, 2.7, k), lerp(3.6, 2.2, k)); at = V3(3.2, 2.35, -2.6); }
    else { c = V3(lerp(0.4, 1.4, k) * sd, lerp(2.1, 1.85, k), lerp(1.9, 1.1, k)); at = V3(0.5, 1.4, -2.4); fov = 38; }
    LB.update(t); shoot(LB.scene, people, c, null, at, null, 0, { ...base, fov, exposure: 0.95 });
    blitDone(blit, o, k, lt, d, t); } });
  tpl.K = (o, v) => ({ note: `KITCHEN ${o.m}`, draw(lt, d, t, blit) {
    const k = K(lt, d), sd = v % 2 ? -1 : 1; only([kk, ke, ky, ks]); let c, at, fov = 40, people = [];
    const m = o.m;
    if (m === 'photo') { c = V3(sd * lerp(0.75, 0.25, k), lerp(1.65, 1.35, k), lerp(-1.4, -2.2, k)); at = V3(0.1, 1.04, -3.35); fov = 36; }
    else if (m === 'kevin') { kk.at(0.75, 0, -4.15); people = [kk]; kk.set({ mood: o.mood || 'neutral', armR: [60 + Math.sin(t * 1.5) * 6, -80], armL: [35, -40], look: [-0.5, -0.6], blink: blink(t), lean: 1 }); c = V3(lerp(1.9, 0.9, k) * sd, lerp(1.85, 1.65, k), lerp(0.1, -0.7, k)); at = V3(0.45, 1.3, -3.9); }
    else if (m === 'phone') { kk.at(1.0, 0, -4.1); people = [kk]; kk.set({ mood: 'neutral', armR: [100, -150], armL: [30, -40], talk: talk(t) * 0.7, look: [-0.2, 0], blink: blink(t) }); c = V3(lerp(-0.6, 0.5, k) * sd, lerp(1.7, 1.8, k), lerp(0.2, -0.6, k)); at = V3(0.7, 1.45, -4); }
    else if (m === 'elder') { ke.at(-0.8, 0, -4.1); ky.at(0.85, 0, -4.1); people = [ke, ky]; ke.set({ mood: 'neutral', armR: [55, -70], armL: [20, -10], talk: talk(t) * 0.6, look: [0.5, -0.1], blink: blink(t) }); ky.set({ mood: o.mood || 'worried', armL: [50, -60], armR: [10, 5], look: [-0.6, 0], blink: blink(t, 2) }); c = V3(sd * lerp(2.0, 0.8, k), lerp(1.9, 1.7, k), lerp(0.7, -0.1, k)); at = V3(0, 1.25, -3.8); }
    else if (m === 'swab') { ky.at(0.8, 0, -4.1); people = [ky]; ky.set({ mood: 'happy', armR: [95, -140], armL: [25, -20], look: [-0.2, 0], blink: blink(t) }); c = V3(lerp(1.4, 0.5, k) * sd, lerp(1.8, 1.65, k), lerp(-0.4, -1.2, k)); at = V3(0.7, 1.4, -4); }
    else { c = V3(sd * lerp(2.8, 1.2, k), lerp(2.3, 1.9, k), lerp(1.6, 0.6, k)); at = V3(-0.6, 1.4, -4); fov = 46; }
    only([kk, ke, ky, ks], ...people);
    shoot(KT.scene, people, c, null, at, null, 0, { ...base, fov, exposure: 0.84 });
    blitDone(blit, o, k, lt, d, t); } });
  tpl.G = (o, v) => ({ note: `GRAPHIC ${o.n}`, card: 1, draw(lt, d, t) {
    const u = clamp(lt / d), k = clamp(lt / Math.min(1.8, d * 0.65)), sd = v % 2 ? -1 : 1;
    G.bg(t); ctx.save(); const s = 0.98 + 0.1 * (v % 2 ? 1 - u : u); ctx.translate(960 + (u - 0.5) * 100 * sd + Math.sin(t * 1.9) * 14, 520 + Math.sin(t * 2.6) * 9); ctx.scale(s, s); ctx.translate(-960, -520);
    o.f(o.a != null ? o.a + (o.b - o.a) * u : k, u, t); ctx.restore(); } });

  // ═══ SHOT TABLE ═══
  const h = (m, ov) => ['H', { m, ov }], r = (m, ov, x = {}) => ['R', { m, ov, ...x }], dp = (m, ov) => ['D', { m, ov }], c = (m, ov, x = {}) => ['C', { m, ov, ...x }], b = (m, ov) => ['B', { m, ov }], kt = (m, ov, x = {}) => ['K', { m, ov, ...x }], g = (n, f, x = {}) => ['G', { n, f, ...x }];
  const tg = (s, x = 960, y = 110, size) => (k, lt) => G.tag(s, lt * 2.2, x, y, size);
  const lo = (n, ro) => (k, lt) => G.lower(n, ro, lt / 1.3);
  const st = (s, x = 1380, y = 300, size = 84, col) => (k, lt) => G.stamp(s, (lt - 0.5) * 2.6, { x, y, size, col });
  const nm = (s, l, size = 200, y = 330) => (k, lt) => G.big(s, l, lt / 0.9, { size, y });
  const sub = (a) => (k, lt) => G.subscribe(lt / 1.2 - (a || 0));
  const tl = (hi) => g('timeline', (k) => { G.title('85 YEARS', 'FROM THE ATTACK TO THE GRAVES BEING OPENED', k); G.timeline([['1941', 'The attack'], ['1949', 'Unknowns at Punchbowl'], ['2015', 'Oklahoma graves opened'], ['APR 2026', 'Arizona DNA threshold met'], ['NOV 2026', 'First Arizona graves opened']], k, hi); });
  const meter = (a, bb, status) => g('meter', (k, u) => G.meter(lerp(a, bb, eio(u)), clamp(u * 2.5), 'FAMILIES WITH DNA SAMPLES', status && u > 0.35 ? status : ''));
  const tree = (mode, ttl, s2, a = 0, bb = 1) => g(`tree ${mode}`, (k) => { G.tree(mode, k); G.title(ttl, s2, k); }, { a, b: bb });
  const ev = (list, ttl) => g('chips', (k) => { G.title(ttl, null, k); G.chips(list, k, { y: 530 }); });

  const TABLE = [
    [0, h('oil', (k, lt) => { G.big('STILL LEAKING', null, 0.55 + lt * 0.8, { size: 150, y: 220 }); })],
    [1, h('water', tg('PEARL HARBOR, HAWAII')), h('ring', nm('85 YEARS', 'AND THE OIL STILL RISES', 170, 250))],
    [2, h('mem'), c('dive')],
    [3, c('rows'), c('plate', st('UNKNOWN', 1420, 300, 90))],
    [4, c('drone', nm('2026', 'THE GRAVES ARE BEING OPENED', 210, 260)), c('flag')],
    [5, g('q1', (k) => { G.title('BY THE END OF THIS VIDEO', null, k); G.chips([['q', 'WHY', '85 years?'], ['dna', 'HOW', 'a bone gets a name'], ['swab', 'YOU', 'what families can do']], k * 0.45, { y: 530 }); })],
    [6, g('q2', (k) => { G.title('BY THE END OF THIS VIDEO', null, 1); G.chips([['q', 'WHY', '85 years?'], ['dna', 'HOW', 'a bone gets a name'], ['swab', 'YOU', 'what families can do']], 0.45 + k * 0.32, { y: 530 }); })],
    [7, kt('elder')],
    [8, kt('wide'), kt('photo')],
    [9, r('sailor', lo('Robert Edwin Kline', 'U.S.S. ARIZONA · ILLUSTRATIVE FIGURE'))],
    [10, r('sailor', lo('Gunner’s Mate 2nd Class', 'ILLUSTRATIVE FIGURE, NOT A LIKENESS')), r('side', tg('U.S.S. ARIZONA'), { sepia: 1 })],
    [11, r('drone', tg('SUNDAY · DECEMBER 7, 1941'), { sepia: 1 }), r('sailor', undefined, { salute: 1 })],
    [12, kt('photo', st('NEVER NAMED', 1420, 300, 80)), kt('wide')],
    [13, kt('elder')],
    [14, dp('down', tg('INSIDE THE SHIP?', 560, 150, 60)), c('rows', tg('OR UNDER “UNKNOWN”?', 1360, 150, 60))],
    [15, kt('kevin', lo('Kevin Kline', 'GREAT-NEPHEW · ILLUSTRATIVE FIGURE')), kt('phone')],
    [16, g('wall', (k) => { G.title('THE WALL', null, k); G.chips([['paper', 'RULES', 'Defense Department policy'], ['q', 'MONEY', 'a long, costly effort'], ['dna', 'MATH', 'enough family DNA']], k, { y: 530 }); })],
    [17, r('drone', nm('1941', null, 220, 260), { sepia: 1 })],
    [18, r('bow', lo('U.S.S. Arizona (BB-39)', 'IN SERVICE SINCE 1916')), r('side', undefined, { sepia: 1 })],
    [19, g('map1', (k) => G.oahu(k, { focus: 0.9, pins: 1 })), r('drone', tg('BATTLESHIP ROW'))],
    [20, r('planes', tg('JUST BEFORE 8:00 A.M.')), r('group', undefined, { mood: 'shock' })],
    [21, r('planes', tg('ABOUT 8:10 A.M.')), r('bow', nm('8:10', 'A BOMB STRIKES FORWARD', 220, 250))],
    [22, g('mag', (k, u, t) => { G.title('BELOW THE DECK', 'SIMPLIFIED DIAGRAM', k); ctx.fillStyle = '#9AA3AE'; ctx.beginPath(); ctx.moveTo(240, 470); ctx.lineTo(1700, 470); ctx.lineTo(1580, 760); ctx.lineTo(330, 760); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#5E6772'; [[1250, 400, 170], [1000, 340, 170], [420, 400, 170]].forEach(([x, y, w]) => { ctx.fillRect(x, y, w, 70); ctx.fillRect(x + w - 10, y + 24, 190, 16); }); ctx.fillRect(650, 330, 260, 140); const pl = 0.6 + 0.4 * Math.sin(t * 9); ctx.fillStyle = `rgba(216,72,58,${0.5 + 0.5 * pl})`; ctx.fillRect(1020, 600, 380, 120); G.txt('AMMUNITION MAGAZINES', 1210, 830, 44, '#E8B04A', { stroke: 10 }); const dy = lerp(180, 590, clamp(k * 1.1)); ctx.fillStyle = '#FFF'; ctx.beginPath(); ctx.ellipse(1215, dy, 16, 44, 0, 0, 7); ctx.fill(); })],
    [23, r('blast', undefined, { hit: 0.35 }), r('burn')],
    [24, r('burn', nm('2+ DAYS', 'THE FIRES BURNED', 180, 240))],
    [25, g('dots', (k) => G.dots(k, 0), {})],
    [26, g('half', (k) => { G.big('NEARLY HALF', 'OF ALL AMERICAN DEATHS THAT DAY', k, { size: 160, y: 320 }); const x = 360, w = 1200; ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.fillRect(x, 620, w, 90); ctx.fillStyle = '#E8B04A'; ctx.fillRect(x, 620, w * 0.49 * eo(clamp(k * 1.2 - 0.2)), 90); G.txt('ARIZONA 1,177', x, 760, 36, '#E8B04A', { al: 'left' }); G.txt('ALL U.S. DEATHS ≈ 2,400', x + w, 760, 36, '#FFF', { al: 'right' }); })],
    [27, g('lost', (k) => { G.title('LOST WITH THE SHIP', null, k); G.chips([['ink', 'CAPTAIN', 'Franklin Van Valkenburgh'], ['ink', 'ADMIRAL', 'Isaac C. Kidd']], k, { y: 520, w: 560 }); })],
    [28, r('group', nm('21 OF 21', 'MEMBERS OF THE SHIP’S BAND', 140, 150))],
    [29, r('group'), r('side', undefined, { sepia: 1 })],
    [30, g('dots900', (k) => G.dots(k, 1))],
    [31, dp('along', tg('THE SHIP IS A WAR GRAVE')), h('drone', lo('U.S.S. Arizona Memorial', 'DEDICATED 1962'))],
    [32, h('mem'), h('dive')],
    [33, r('burn', undefined, { sepia: 1 }), dp('bow')],
    [34, ev([['tag', 'NAMED', 'on the spot'], ['q', 'NOT NAMED', 'no way to tell']], 'SOME COULD BE NAMED. OTHERS NOT.')],
    [35, g('y1941', (k) => { G.big('1941', 'HOW DO YOU PROVE WHO SOMEONE IS?', k, { size: 260, y: 400 }); })],
    [36, ev([['tag', 'ID TAG', 'metal disc'], ['tooth', 'DENTAL', 'paper chart'], ['ink', 'TATTOO', 'if recorded'], ['face', 'A FACE', 'a friend’s memory']], 'IDENTIFICATION IN 1941')],
    [37, g('erase', (k) => { G.chips([['tag', 'ID TAG', 'metal disc'], ['tooth', 'DENTAL', 'paper chart'], ['ink', 'TATTOO', 'if recorded'], ['face', 'A FACE', 'a friend’s memory']], 1, { y: 450 }); G.stamp('FIRE + SEAWATER', k * 1.6 - 0.2, { y: 790, size: 96 }); })],
    [38, g('papers', (k) => G.collage([[560, 450, -0.07, 'PERSONNEL FILE', 'INCOMPLETE'], [1010, 560, 0.05, 'DENTAL CHART', 'MISSING'], [1420, 430, -0.03, 'SHIP’S RECORDS', 'LOST WITH THE SHIP']], k))],
    [39, b('dna', st('NO DNA TEST', 600, 320, 80)), tl(0)],
    [40, c('rows', undefined), c('plate')],
    [41, tl(1), c('drone', tg('NATIONAL MEMORIAL CEMETERY OF THE PACIFIC', 960, 110, 38))],
    [42, g('map2', (k, u) => G.oahu(u, { focus: 0.7, pins: 2, route: clamp(u * 1.5) })), c('dive', lo('The Punchbowl', 'AN EXTINCT VOLCANIC CRATER ABOVE HONOLULU'))],
    [43, c('plate'), c('rows', st('UNKNOWN', 1420, 280, 90))],
    [44, c('visit'), c('flag')],
    [45, c('kevin', tg('SO WHY NOT OPEN THEM?', 1330, 170, 54)), kt('kevin', undefined, { mood: 'worried' })],
    [46, g('rule', (k) => G.collage([[960, 480, -0.03, 'DISINTERMENT RULE', 'FOR MIXED (COMMINGLED) REMAINS']], k)), c('rows')],
    [47, meter(0, 0.42), g('sixty', (k) => G.big('60%', 'OF FAMILIES MUST BE ON FILE', k, { size: 330, y: 400 }))],
    [48, c('visit'), g('why', (k) => { G.title('WHY THE RULE EXISTS', null, k); G.chips([['bone', 'OPEN', 'a grave'], ['q', 'NOTHING', 'to compare against'], ['paper', 'RESULT', 'disturbed, still unnamed']], k, { y: 530 }); })],
    [49, g('dots2', (k) => G.dots(0.75 + k * 0.25, 0))],
    [50, g('scatter', (k) => G.collage([[480, 380, -0.08, 'THEY MOVED', 'NEW STATE, NEW ADDRESS'], [1440, 420, 0.07, 'THEY MARRIED', 'NEW SURNAMES'], [960, 640, 0.02, '80+ YEARS', 'GENERATIONS APART']], k)), kt('wide')],
    [51, meter(0.2, 0.28, 'GRAVES STAY CLOSED'), c('flag')],
    [52, kt('kevin'), kt('photo')],
    [53, kt('phone', lo('Operation 85', 'A FAMILY-LED CAMPAIGN')), tree('search', 'ONE FAMILY TREE AT A TIME', 'ILLUSTRATIVE FAMILY TREE')],
    [54, g('detective', (k) => G.collage([[500, 420, -0.06, 'GENEALOGY', 'WHO ARE THE LIVING RELATIVES?'], [1060, 600, 0.05, 'OLD LETTERS', 'NAMES, TOWNS, DATES'], [1450, 380, -0.02, 'COLD CALLS', '“DID YOU HAVE A GREAT-UNCLE…?”']], k)), kt('phone')],
    [55, kt('elder', undefined, { mood: 'neutral' }), kt('swab', tg('A CHEEK SWAB', 560, 170, 60))],
    [56, meter(0.34, 0.57)],
    [57, h('drone', sub(0)), h('far', sub(0.6))],
    [58, tl(3), g('apr', (k) => G.big('APRIL 2026', 'THE ACCOUNTING AGENCY ANNOUNCES IT', k, { size: 190, y: 400 }))],
    [59, meter(0.57, 0.63, 'THRESHOLD MET')],
    [60, tl(4), c('rows', tg('FALL 2026: FIRST GRAVES OPENED'))],
    [61, c('drone', nm('NEARLY 150', 'COULD NOW BE IDENTIFIED (AS REPORTED)', 180, 260)), c('dive')],
    [62, b('wide'), r('side', tg('ANOTHER SHIP'))],
    [63, r('planes', tg('SAME MORNING')), r('drone', lo('U.S.S. Oklahoma', 'HIT BY TORPEDOES, SHE ROLLED OVER · ILLUSTRATIVE HARBOR'), { sepia: 1 })],
    [64, g('429', (k) => G.big('429', 'OKLAHOMA CREW KILLED', k, { size: 330, y: 400 }))],
    [65, c('rows'), c('plate')],
    [66, g('2015', (k) => G.big('2015', 'THE GRAVES ARE DUG UP', k, { size: 300, y: 400 })), c('flag')],
    [67, g('mixed', (k) => { G.title('ONE CASKET, MANY MEN', 'ABSTRACT ILLUSTRATION', k); G.mixed(k, 0); }), b('bench')],
    [68, b('hands', tg('CAN ANYONE SORT THIS OUT?'))],
    [69, g('sorted', (k) => { G.title('SIX YEARS OF SORTING', 'ABSTRACT ILLUSTRATION', k); G.mixed(1, k); })],
    [70, g('350', (k) => G.big(`${Math.min(350, Math.round(350 * k * 1.15))}+`, 'OKLAHOMA SAILORS AND MARINES IDENTIFIED', k, { size: 320, y: 400 }))],
    [71, c('visit'), c('flag', nm('HOME', 'UNDER THEIR OWN NAMES', 190, 250))],
    [72, h('far', tg('MY TAKE', 960, 120, 56))],
    [73, g('take', (k) => G.quote(['Not “can this be done?”', 'but “why not for the Arizona?”'], 'OUR VIEW', k)), h('mem')],
    [74, b('wide', tg('HOW DO YOU NAME SOMEONE 85 YEARS LATER?', 960, 110, 40)), ev([['bone', 'BONES', 'anthropology'], ['tooth', 'TEETH', 'old records'], ['paper', 'HISTORY', 'files + reports'], ['dna', 'DNA', 'family samples']], 'SEVERAL PROOFS THAT MUST AGREE')],
    [75, b('bench', lo('Step 1: Anthropology', 'HOW MANY PEOPLE ARE REALLY THERE?')), b('wide')],
    [76, g('study', (k) => { G.title('WHAT BONE CAN SHOW', null, k); G.bigChecklist(['Approximate age', 'Height', 'Old injuries'], k, { x: 550, y: 340 }); })],
    [77, g('teeth', (k) => { G.title('STEP 2: TEETH', null, k); G.chips([['tooth', 'TODAY', 'what was recovered'], ['paper', '1941', 'surviving dental record']], k, { y: 520, w: 520 }); G.stamp('COMPARE', k * 2 - 0.9, { y: 800, size: 76, col: '#2E7A4A' }); })],
    [78, b('dna', tg('STEP 3: DNA'))],
    [79, tree('mito', 'MITOCHONDRIAL DNA', 'PASSED FROM A MOTHER TO HER CHILDREN', 0, 0.45), tree('mito', 'THE LINE OF WOMEN', 'SIMPLIFIED, ILLUSTRATIVE FAMILY TREE', 0.4, 0.8), tree('mito', 'THE LINE OF WOMEN', 'CAN LINK A SAILOR TO A LIVING RELATIVE', 0.8, 1.1)],
    [80, tree('y', 'Y-CHROMOSOME DNA', 'DOWN THE LINE OF MEN')],
    [81, tree('auto', 'THE REST OF YOUR GENETIC CODE', 'WORKS BEST WITH CLOSE RELATIVES', 0, 0.8), b('hands')],
    [82, g('frag', (k, u, t) => { G.title('OLD DNA BREAKS APART', 'SIMPLIFIED ILLUSTRATION', k); const br = eio(clamp(u * 1.4 - 0.15)); for (let i = 0; i < 34; i++) { const seg = Math.floor(i / 5), x = 360 + i * 36 + (seg - 3) * 56 * br, dy = Math.sin(seg * 2.7) * 90 * br; for (const s of [1, -1]) { ctx.fillStyle = s > 0 ? '#E8B04A' : '#6AA8E0'; ctx.beginPath(); ctx.arc(x, 520 + dy + Math.sin(i * 0.55 + t * 2) * 110 * s, 15, 0, 7); ctx.fill(); } ctx.fillStyle = 'rgba(255,255,255,0.5)'; const a = Math.sin(i * 0.55 + t * 2) * 100; ctx.fillRect(x - 2, 520 + dy - Math.abs(a), 4, Math.abs(a) * 2); } }), c('rows')],
    [83, b('bench', tg('ONLY PART OF THE PICTURE'))],
    [84, tree('mito', 'ONE BRANCH IS GOOD', null, 0.5, 1), tree('y', 'TWO BRANCHES CAN BE BETTER', null)],
    [85, ev([['bone', 'BONES', ''], ['tooth', 'TEETH', ''], ['paper', 'HISTORY', ''], ['dna', 'DNA', '']], 'ALL POINTING TO ONE MAN'), g('name', (k) => G.nameCard('? ? ?', k))],
    [86, b('wide', tg('EXPECT YEARS, NOT WEEKS')), c('drone')],
    [87, g('some', (k) => { G.title('THE HONEST ODDS', null, k); G.bigChecklist(['Some quickly', 'Some after a long wait', 'Some perhaps never'], k, { x: 550, y: 340 }); }), c('plate')],
    [88, h('drone', nm('900+', 'STAY WITH THE SHIP', 190, 250)), dp('along', tg('NOT BEING DISTURBED'))],
    [89, c('dive'), c('rows')],
    [90, kt('elder', tg('DID SOMEONE IN YOUR FAMILY SERVE ON HER?', 960, 110, 40)), kt('photo')],
    [91, g('swab', (k) => { G.title('HOW FAMILIES CAN HELP', null, k); G.chips([['paper', 'CONTACT', 'U.S. Navy casualty office'], ['swab', 'SWAB', 'inside of the cheek'], ['dna', 'COMPARE', 'family reference sample']], k, { y: 530, w: 460 }); }), kt('swab')],
    [92, tree('auto', 'EVEN A COUSIN CAN MATTER', 'ASK THE OLDEST PERSON IN YOUR FAMILY'), kt('elder', undefined, { mood: 'happy' })],
    [93, r('sailor', lo('Robert Edwin Kline', 'ILLUSTRATIVE FIGURE')), kt('photo')],
    [94, c('kevin', tg('ONLY THE EVIDENCE CAN SAY', 1330, 170, 50)), c('drone')],
    [95, g('why85', (k) => { G.title('WHY IT TOOK 85 YEARS', null, k * 3); G.bigChecklist(['The science arrived late', 'The rule demanded families', 'Finding them took persistence'], k, { x: 550, y: 340 }); }, {}), tl(4), kt('wide')],
    [96, h('water', tg('STILL LEAKING, DROP BY DROP')), h('ring')],
    [97, c('dive'), c('plate')],
    [98, h('mem', sub(0.1)), h('drone', (k, lt) => { G.subscribe(1.5 + lt); })],
    // end card tail
  ];

  const cutAt = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const CH = new Set((E.chapters || [10, 18, 33, 46, 63, 74, 88]));
  TABLE.forEach(([i, ...parts0], j) => {
    const parts = parts0.slice();
    const s0 = cutAt(i), s1 = j < TABLE.length - 1 ? cutAt(TABLE[j + 1][0]) : T.dur, dur = s1 - s0;
    const need = Math.min(4, Math.ceil(dur / 4.1));
    while (parts.length < need) { const [n, o] = parts[parts.length - 1]; if (n === 'G') { const alt = { H: ['H', { m: 'drone' }], }; parts.push(i >= 46 && i < 62 ? ['C', { m: 'rows' }] : i >= 74 && i < 88 ? ['B', { m: 'wide' }] : ['H', { m: 'drone' }]); }
      else { const next = { H: { oil: 'water', water: 'ring', ring: 'mem', mem: 'drone', drone: 'ring', dive: 'water', far: 'drone' }, R: { sailor: 'side', side: 'bow', bow: 'drone', drone: 'group', planes: 'drone', burn: 'bow', group: 'side', blast: 'burn' }, D: { along: 'down', down: 'bow', bow: 'up', up: 'along' }, C: { drone: 'rows', rows: 'plate', plate: 'drone', dive: 'visit', visit: 'rows', flag: 'rows', kevin: 'flag' }, B: { wide: 'bench', bench: 'hands', hands: 'dna', dna: 'wide' }, K: { elder: 'photo', wide: 'kevin', kevin: 'photo', photo: 'wide', phone: 'photo', swab: 'elder' } }[n][o.m] || o.m; const keep = { ...o, m: next, ov: undefined }; if (n === 'R' && o.m === 'blast') keep.m = 'burn'; parts.push([n, keep]); } }
    const n = parts.length, ws = lineWords(i); let prev = s0;
    const fr = i === 95 ? [0, 0.62, 0.82] : null;
    parts.forEach(([name, o], p) => {
      let at = s0;
      if (p > 0) { const target = s0 + dur * (fr ? fr[p] : p / n); const w = ws.reduce((bb, w) => (Math.abs(w.s - target) < Math.abs(bb - target) ? w.s : bb), target); at = Math.max(prev + 1.1, Math.min(w - 0.05, s1 - 1.1)); }
      prev = at;
      const sh = tpl[name](o, p + j); S.push({ id: `S${String(S.length).padStart(3, '0')}`, at, note: `L${i}: ${sh.note}`, draw: sh.draw });
      cue(at, p === 0 && CH.has(i) ? 'riser' : sh.note.startsWith('HARBOR dive') || sh.note.includes('drone') ? 'whoosh' : name === 'G' ? 'slide' : 'tock', { gain: p === 0 && CH.has(i) ? 0.6 : name === 'G' ? 0.35 : 0.18 });
      const src = String(o.ov || ''); if (/G\.stamp|st\(/.test(src)) cue(at + 0.55, 'stamp', { gain: 0.4 }); if (o.m === 'blast') cue(at + (o.hit ?? 0.8), 'boom', { gain: 1.0 }); if (o.n === 'name' || o.n === 'sixty' || o.n === 'apr') cue(at + 0.1, 'thud', { gain: 0.6 }); if (/subscribe|sub\(/.test(src)) cue(at + 1.4, 'ding', { gain: 0.5 });
    });
  });
  cue(0.05, 'boom', { gain: 0.65 }); cue(L(8) - 0.1, 'sparkle', { gain: 0.2 }); cue(L(59), 'boom', { gain: 0.6 });
  // soft drifting water motion under everything is in the music bed
  return { shots: S, cues: CUES };
}
