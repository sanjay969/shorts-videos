// Martin family long (16:9). Shot list is data: each script line carries "v": "set:mode;overlay;args|..." specs.
import * as THREE from 'three';
import { ctx, clamp, lerp, eio } from './core/lib.js';
import { T, L } from './core/timing.js';
import { Actor } from './actor3d.js';
import { V3, talk, blink, makeShoot } from './jh.js';
import * as R from './river.js';
import * as G from './ov.js';
const base = { bloom: 0.1, bloomThreshold: 1.08, aperture: 0, vignette: 0.3, sat: 1.03, warm: 0.02 };
const LOOK = {
  det: { skin: '#E0AC90', shirt: '#7A6A52', pants: '#3A342E', shoes: '#26221E', hair: '#5A4A3A', glasses: true },
  cop: { skin: '#C8946C', shirt: '#4A5A44', pants: '#2E3828', shoes: '#1E1A18', hair: '#2A1C14', cap: '#2E3828' },
  wait: { skin: '#E8B8A0', shirt: '#3F8F7A', pants: '#2E4A44', shoes: '#F0F0EA', hair: '#8A4A22', bun: true },
  sci: { skin: '#B47A5A', shirt: '#F2F3F7', pants: '#3A4258', shoes: '#26262C', hair: '#241812', bun: true, glasses: true },
  sci2: { skin: '#E0AC90', shirt: '#EEF0F6', pants: '#33405A', shoes: '#26262C', hair: '#8A7458' },
  diver: { skin: '#D8A282', shirt: '#1C2630', pants: '#1C2630', shoes: '#E8B030', hair: '#8A7458' },
};
const GFX = { counter: G.counter, date: G.date, rewind: G.rewind, dna: G.dna, compare: G.compare, tree: G.tree, stamp: G.stamp, paper: G.paper, timeline: G.timeline, board: G.board, car: G.car, candle: G.candle, receipt: G.receipt, paint: G.paint, theory: G.theory, scale: G.scale, three: G.three, sub: G.sub, map: G.map, five: G.five, names: G.names };

export function buildShots(E) {
  const S = [], CUES = [], cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const { shoot, cam } = makeShoot(E);
  const D = R.deep(E), SF = R.surface(E), RD = R.road(E), HM = R.home(E), DN = R.diner(E), SH = R.sheriff(E), LB = R.lab(E);
  const mk = (sc, k) => { const a = new Actor(LOOK[k]); sc.add(a.group); return a; };
  const dv = mk(SF.scene, 'diver'), det = mk(SH.scene, 'det'), cop = mk(SH.scene, 'cop'), wt = mk(DN.scene, 'wait'), s1 = mk(LB.scene, 'sci'), s2 = mk(LB.scene, 'sci2');
  const go = (scene, people, c, at, fov, look = {}) => shoot(scene, people, c, null, at, null, 0, { ...base, fov, ...look });
  const road = (t, c, at, fov, o, look = {}) => { RD.update(t, null, o); go(RD.scene, [], c, at, fov, { exposure: o.mode === 'night' ? 1.2 : 0.98, ...look }); };
  const surf = (t, c, at, fov, o) => { SF.update(t, o); go(SF.scene, dv.group.visible ? [dv] : [], c, at, fov, { exposure: 0.98 }); };
  const deep = (t, c, at, fov, o = {}) => { D.update(t, o); go(D.scene, [], c, at, fov, { exposure: 1.1, vignette: 0.45, warm: -0.02 }); };

  const V = {
    deep(m, k, sd, t) { D.diver.visible = false;
      if (m === 'wide') deep(t, V3(sd * lerp(15, 8, k), lerp(7.5, 4.5, k), lerp(15, 11, k)), V3(0, 1, 0), 42);
      else if (m === 'approach') deep(t, V3(sd * lerp(9, 3.5, k), lerp(5, 2.6, k), lerp(19, 7.5, k)), V3(0, 1.1, 0), 40);
      else if (m === 'car') deep(t, V3(sd * lerp(7.5, 3.5, k), lerp(3.8, 2.6, k), lerp(6.5, 7.2, k)), V3(sd * lerp(1, -0.5, k), 0.9, 0), 40);
      else if (m === 'orbit') { const a = lerp(-0.9, 0.5, k) * sd; deep(t, V3(Math.sin(a) * 9, lerp(4.6, 3.2, k), Math.cos(a) * 9), V3(0, 0.9, 0), 40); }
      else if (m === 'silt') deep(t, V3(sd * lerp(4.6, 2.8, k), lerp(1.3, 1.8, k), lerp(4.2, 3.4, k)), V3(sd * 0.8, 0.7, 0), 38, { murk: 0.5 });
      else if (m === 'murk') deep(t, V3(sd * lerp(-12, -3, k), lerp(2.6, 3.4, k), lerp(11, 9, k)), V3(sd * lerp(-5, 1, k), 1, 0), 44, { murk: 0.9 });
      else if (m === 'pass') deep(t, V3(sd * lerp(-14, 10, k), 4.2, 12), V3(sd * lerp(-12, 12, k), 1.4, -2), 44, { murk: 0.8 });
      else deep(t, V3(sd * lerp(1.5, 4.5, k), lerp(11, 8, k), lerp(8, 5.5, k)), V3(0, 0, 0), 40); },
    diver(m, k, sd, t) {
      if (m === 'down') { D.diver.visible = true; const x = lerp(-9, -3.4, k), y = lerp(6.5, 3.4, k) + Math.sin(t * 1.5) * 0.15; D.diver.position.set(x * sd, y, 2.6); D.diver.rotation.set(0, sd > 0 ? 0 : Math.PI, -0.2);
        deep(t, V3(x * sd * 0.7 + sd * 2, lerp(5.8, 4.2, k), lerp(11, 8.5, k)), V3(x * sd * 0.65, y - 0.6, 1.5), 40, { murk: 0.25 }); return; }
      dv.group.visible = true; const close = m === 'boat2'; SF.boat.position.x = 0; SF.boat.position.z = 6; dv.at(-0.2, 0.96, 6); dv.set({ mood: 'neutral', armR: close ? [70, -60] : [20, -20], armL: [15, -10], look: [Math.sin(t * 0.6) * 0.6, close ? -0.7 : -0.2], blink: blink(t) });
      const c = close ? V3(sd * lerp(4.5, 3.2, k), lerp(2.9, 2.4, k), lerp(11.5, 10.2, k)) : V3(sd * lerp(14, 7, k), lerp(5.5, 3.6, k), lerp(20, 15, k));
      surf(t, c, V3(0, 1.7, 6), 36, { mode: 'day', show: ['boat'] }); dv.group.visible = false; },
    surf(m, k, sd, t, lt) { dv.group.visible = false; SF.boat.position.x = 0; SF.boat.position.z = 6;
      if (m === 'drone') { const a = lerp(-0.5, 0.2, k) * sd; surf(t, V3(Math.sin(a) * 62, lerp(36, 24, k), Math.cos(a) * 62), V3(0, 4, -25), 46, { mode: 'day', show: ['boat'] }); }
      else if (m === 'water') surf(t, V3(sd * lerp(-14, -4, k), lerp(5, 3, k), lerp(34, 24, k)), V3(0, 2, -10), 40, { mode: 'day' });
      else if (m === 'town') surf(t, V3(sd * lerp(40, 14, k), lerp(8, 11, k), lerp(30, 22, k)), V3(0, 9, -60), 44, { mode: 'day' });
      else if (m === 'spring') surf(t, V3(sd * lerp(-30, -8, k), lerp(4, 8, k), lerp(26, 20, k)), V3(0, 6, -50), 44, { mode: 'spring' });
      else if (m === 'dawn') surf(t, V3(sd * lerp(-6, 4, k), lerp(3, 16, k), lerp(24, 48, k)), V3(0, lerp(2, 8, k), -30), 44, { mode: 'dawn', show: ['boat'] });
      else if (m === 'barge') surf(t, V3(sd * lerp(30, 14, k), lerp(13, 8, k), lerp(34, 26, k)), V3(3, 4.5, 0), 40, { mode: 'day', show: ['barge'], lift: 0.05 });
      else if (m === 'cable') surf(t, V3(lerp(20, 15, k), lerp(5, 3.4, k), sd * lerp(12, 8, k) + 6), V3(8, lerp(4, 1.2, k), 0), 38, { mode: 'day', show: ['barge'], lift: 0.1 });
      else if (m === 'lift') surf(t, V3(sd * lerp(12, 8, k) + 8, lerp(4, 5.5, k), lerp(19, 14, k)), V3(8, lerp(2.6, 4.2, k), 0), 38, { mode: 'day', show: ['barge'], lift: lerp(0.35, 0.8, k) });
      else if (m === 'lift2') surf(t, V3(lerp(16, 2, k), lerp(7.5, 6.5, k), lerp(8, 11, k)), V3(8, 4.2, 0), 36, { mode: 'day', show: ['barge'], lift: 0.8 });
      else if (m === 'search') surf(t, V3(sd * lerp(-22, -8, k), lerp(9, 6, k), lerp(30, 22, k)), V3(2, 1, 0), 40, { mode: 'day', show: ['search'] });
      else surf(t, V3(sd * lerp(24, -6, k), lerp(16, 10, k), lerp(44, 32, k)), V3(-14, 6, -45), 46, { mode: 'spring', show: ['dam'] }); },
    road(m, k, sd, t) {
      if (m === 'drive') { const x = lerp(-14, 12, k); road(t, V3(x + sd * lerp(11, 7, k), lerp(3.4, 2.4, k), lerp(12, 9, k)), V3(x, 1.2, 1.4), 40, { x, show: ['car'] }); }
      else if (m === 'aerial') { const x = lerp(-26, 14, k); road(t, V3(x - 22 + sd * 6, lerp(26, 18, k), 34), V3(x + 6, 0, -4), 44, { x, show: ['car'] }); }
      else if (m === 'dusk') { const x = lerp(10, -16, k); road(t, V3(x + lerp(-14, -9, k), lerp(4, 2.6, k), sd * 3 + 8), V3(x, 1.2, 1.4), 40, { mode: 'dusk', x, ry: Math.PI, show: ['car'], lights: true }); }
      else if (m === 'night') { const x = lerp(-8, 8, k); road(t, V3(x + sd * lerp(13, 9, k), lerp(2.2, 3.2, k), lerp(9, 11, k)), V3(x, 1.1, 1.4), 40, { mode: 'night', x, show: ['car'], lights: true }); }
      else if (m === 'cliff') road(t, V3(sd * lerp(-2, 6, k) + 12, lerp(3.6, 6.5, k), lerp(-3, -7, k)), V3(14, -1.5, 16), 46, { mode: 'dusk', show: ['tracks'] });
      else if (m === 'tracks') road(t, V3(lerp(3, 8, k), lerp(7, 3.4, k), sd * 1.5 - lerp(5, 2.5, k)), V3(13, 0, lerp(3.5, 6, k)), 42, { mode: 'day', show: ['tracks'], snowOn: 0 });
      else if (m === 'station') road(t, V3(-30 + sd * lerp(14, 6, k), lerp(5, 3, k), lerp(17, 11, k)), V3(-30, 2, -3), 42, { mode: 'dusk', x: -30 + lerp(-1.2, 0, k), z: -1.6, show: ['station', 'car'] });
      else if (m === 'stolen') road(t, V3(sd * lerp(2, -3, k) - 8, lerp(4, 2.2, k), lerp(7, 4.5, k)), V3(-8, 1.1, -5), 38, { mode: 'night', show: ['stolen'] });
      else if (m === 'greens') road(t, V3(sd * lerp(6, 2.5, k), lerp(4.6, 3.4, k), lerp(8, 6, k)), V3(-0.8, 2, 1.4), 36, { show: ['car', 'greens'] });
      else { const x = lerp(-6, 6, k); road(t, V3(sd * lerp(-3, 3, k), lerp(8, 2.6, k), lerp(20, 14, k)), V3(0, 3, -8), 46, { x, show: ['car', 'greens'] }); } },
    home(m, k, sd, t) { HM.update(t); let c, at, fov = 40;
      if (m === 'wreath') { c = V3(sd * lerp(1.6, 0.3, k), lerp(2.4, 2.7, k), lerp(1.4, -0.4, k)); at = V3(0, 2.6, -3.9); }
      else if (m === 'table') { c = V3(sd * lerp(2.8, 0.8, k), lerp(3.0, 2.3, k), lerp(2.6, 1.4, k)); at = V3(0, 0.9, -1.3); }
      else if (m === 'morning') { c = V3(sd * lerp(-4, -1.5, k), lerp(2.2, 1.9, k), lerp(6, 4.4, k)); at = V3(0, 1.7, -3); fov = 44; }
      else { c = V3(sd * lerp(4.2, 1.6, k), lerp(2.7, 2.3, k), lerp(6.4, 4.8, k)); at = V3(sd * lerp(0.8, -0.4, k), 1.4, -2.4); fov = 46; }
      go(HM.scene, [], c, at, fov, { warm: 0.06, exposure: 0.95 }); },
    diner(m, k, sd, t) { DN.update(t); wt.at(m === 'wide' ? lerp(-1.4, 0.2, k) * sd : 0.3, 0, -2.9); wt.set({ mood: m === 'wide' ? 'happy' : 'neutral', legs: m === 'wide' ? 'walk' : undefined, phase: t * 0.9, armR: [75, -80], armL: [20, -20], talk: m === 'wide' ? 0 : talk(t) * 0.5, look: [Math.sin(t * 0.7) * 0.5, -0.1], blink: blink(t) });
      const c = m === 'wide' ? V3(sd * lerp(3.8, 1.6, k), lerp(2.7, 2.2, k), lerp(4.6, 3.4, k)) : V3(sd * lerp(1.7, 0.7, k), lerp(2.1, 1.9, k), lerp(1.5, 0.7, k));
      go(DN.scene, [wt], c, m === 'wide' ? V3(0, 1.4, -2.2) : V3(0.2, 1.6, -2.8), m === 'wide' ? 44 : 36, { warm: 0.06, exposure: 0.95 }); },
    sheriff(m, k, sd, t) { SH.update(t); det.at(0.9, 0, -2.3); cop.at(-1.9, 0, -2.9);
      det.set({ mood: 'worried', armR: [55 + Math.sin(t * 1.4) * 8, -60], armL: [40, -40], lean: 1, look: [0.2, -0.7], blink: blink(t) }); cop.set({ mood: 'neutral', armR: [95 + Math.sin(t * 1.1) * 10, 40], armL: [10, 5], talk: talk(t) * 0.4, look: [0.6, 0.1], blink: blink(t, 1.4) });
      const c = m === 'board' ? V3(sd * lerp(-2.6, -0.8, k), lerp(2.7, 2.4, k), lerp(2.4, 0.9, k)) : V3(sd * lerp(3.4, 1.7, k), lerp(2.4, 2.0, k), lerp(3.6, 2.4, k));
      go(SH.scene, [det, cop], c, m === 'board' ? V3(-0.8, 2.0, -3.6) : V3(0.5, 1.4, -2), 40, { exposure: 0.98 }); },
    lab(m, k, sd, t) { LB.update(t); s1.at(-1.2, 0, -2.3); s2.at(0.8, 0, -2.35);
      s1.set({ mood: 'neutral', armR: [65 + Math.sin(t * 1.7) * 9, -60], armL: [45, -40], look: [0.3, -0.8], lean: 1, blink: blink(t) }); s2.set({ mood: 'neutral', armL: [60 + Math.sin(t * 1.3) * 10, -70], armR: [20, -20], talk: talk(t) * 0.4, look: [-0.5, -0.4], blink: blink(t, 1) });
      let c, at, fov = 40; if (m === 'wide') { c = V3(sd * lerp(3.8, 1.4, k), lerp(2.9, 2.35, k), lerp(5, 3.8, k)); at = V3(0.2, 1.4, -1.8); }
      else if (m === 'bench') { c = V3(sd * lerp(-2.2, -1, k), lerp(2.4, 2.0, k), lerp(1.8, 1.0, k)); at = V3(-0.9, 1.2, -1.4); fov = 38; }
      else { c = V3(lerp(0.2, 1.4, k) * sd, lerp(2.2, 1.9, k), lerp(2.0, 1.2, k)); at = V3(0.3, 1.45, -2.3); fov = 38; }
      go(LB.scene, [s1, s2], c, at, fov); },
  };

  // ── build the shot list from script lines ──
  const script = window.__script;
  let last = '', n = 0, lastCue = -9;
  script.lines.forEach((ln, i) => {
    const a = i === 0 ? 0 : L(i) - 0.15, b = i < script.lines.length - 1 ? L(i + 1) - 0.15 : T.dur;
    let parts = ln.v.split('|').map((s) => { const [head, ov, ...args] = s.split(';'); const [set, mode] = head.split(':'); return { set, mode, ov, args, raw: s }; });
    // g:name;a;b  → the "mode" is the card name
    const dur = (b - a) / parts.length;
    parts.forEach((p, j) => {
      const s0 = a + j * dur, pieces = p.set !== 'g' && p.set !== 'sonar' && dur > 4.4 ? 2 : 1;
      for (let q = 0; q < pieces; q++) {
        const at0 = s0 + q * dur / pieces, v = n++, sd = v % 2 ? -1 : 1, first = q === 0;
        S.push({ at: at0, id: `${i}.${j}.${q}`, note: p.raw, draw(lt, d, t, blit) {
          const u = clamp(lt / d), k = 0.45 * eio(u) + 0.55 * u;
          if (p.set === 'g') { const args = [p.ov, ...p.args].filter((x) => x !== undefined); const fn = GFX[p.mode];
            if (p.mode === 'paint' || p.mode === 'scale') fn(lt, d, t); else if (['board', 'car', 'stamp', 'tree', 'map', 'five', 'names'].includes(p.mode)) fn(args[0] ?? '', lt, d, t); else if (p.mode === 'three') fn(args[0], args[1], args[2], lt, d, t); else fn(args[0] ?? '', args[1] ?? '', lt, d, t); return; }
          if (p.set === 'sonar') { G.sonar(p.mode, lt, d, t); if (p.ov === 'big') G.over('big', p.args, lt, d, t); return; }
          V[p.set](p.mode, k, sd, t, lt); blit(); G.over(first ? p.ov : (p.ov === 'big' ? null : p.ov), p.args, first ? lt : lt + 3, d, t);
        } });
        const key = p.set + p.mode;
        if (first && key !== last && at0 - lastCue > 2.2) { const type = p.set === 'sonar' ? 'ding' : p.mode === 'stamp' ? 'stamp' : p.mode === 'candle' ? null : p.set === 'g' ? 'pop' : p.set === 'deep' ? 'bubbles' : 'whoosh'; if (type) { cue(at0 + (type === 'stamp' ? 0.45 : 0.02), type, type === 'bubbles' ? { dur: 1.6 } : {}); lastCue = at0; } }
        last = key;
      }
    });
  });
  cue(0.05, 'boom'); script.chapters.forEach((c) => { if (c.n) { cue(L(c.line) - 1.2, 'riser', { dur: 1.1, gain: 0.7 }); cue(L(c.line) - 0.2, 'thud'); } });
  return { shots: S, cues: CUES };
}
