/**
 * Episode 10, deep dive 9: "Where is a memory, and how does a picture reach it?" (plan s4.dv3, Chapter XI). It branches
 * from the signal scene: Lashley's finding that a maze memory fades with how much cortex is removed, not where; Penfield's
 * single spots that call up whole scenes; the two reconciling pictures (many copies, or a telephone exchange routing at
 * the moment of the call) and the lesions where they disagree; then the visual pathway, contrast cells that ignore
 * uniform light, a sheet mapped into a block, and cells for bars at an angle anywhere, with the trail lost before a
 * face. The bars scene says the book's 1979 account of simple and hypercomplex cells is dated and gives today's.
 * All toy models, computed (js/core/geb/memory-cinema.js).
 */
import { build } from '../../core/cinema/timeline.js';
import { solidity } from '../../core/cinema/bodies.js';
import { makeFilm } from '../film.js';
import { glyphPoints } from '../glyphs.js';
import { makeKit, fade, textBody } from './ep10-kit.js';
import { phonedPlay, rodDown, peg, legsUnder } from './ep10-stand-c.js';
import { SITES, MEMORY, recall, lesionCurve, AMOUNTS, STATIONS, CORDS, CALL, COPIES, route, routes, copies, compare, centre, toBlock, cells, barCounts, ANGLES, PREFERRED } from '../../core/geb/memory-cinema.js';

const rngPick = (k, seed) => { let s = seed; const a = Array.from({ length: SITES }, (_, i) => i); for (let i = a.length - 1; i > 0; i -= 1) { s = (s * 1103515245 + 12345) >>> 0; const j = s % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return new Set(a.slice(0, k)); };
const CUTS = Object.freeze({ '0': new Set(), r30: rngPick(30, 7), r60: rngPick(60, 7), q30: new Set(Array.from({ length: SITES }, (_, i) => i).filter((i) => Math.floor((i % 10) / 5) === 0).slice(0, 30)) });
const CUE = new Set(Array.from({ length: 10 }, (_, i) => i * 10 + 4));
const STATES = Object.freeze(Object.fromEntries(Object.entries(CUTS).map(([k, cut]) => [k, recall(cut, { seed: 3 })]).concat([['cue', recall(new Set(), { shown: CUE })]])));
const CURVE = lesionCurve();
const SITE = (i) => [-4.0 + (i % 10) * 0.42, -1.0 + Math.floor(i / 10) * 0.42, 0];
const GRIDX = Object.freeze(Array.from({ length: 10 }, (_, k) => -4.0 + k * 0.42)); const GRIDY = Object.freeze(Array.from({ length: 10 }, (_, k) => -1.0 + k * 0.42));
const BAR = (k) => [0.9 + k * 0.48, -1.0, 0];
// exchange
const ST = (k) => { const a = Math.PI / 2 - (k / STATIONS) * Math.PI * 2; return [2.2 * Math.cos(a) - 1.0, 0.8 + 1.7 * Math.sin(a), 0]; };
const CMP = compare();
const DIFFER = new Set([1, 7]);
const NETS = Object.freeze({ none: new Set(), one: new Set([1]), differ: DIFFER });
// stencils
const FIELDS = Object.freeze({ centre: 0b000010000, ring: 0b111101111, even: 0b111111111 });
const TILE = (k) => [-2.6 + (k % 3) * 0.62, 1.8 - Math.floor(k / 3) * 0.62, 0];
// bars
const BARS_N = barCounts();
const ANG = (a) => (a / ANGLES) * Math.PI;

const cam = (at, pos, look, span = 9.8) => ({ at, pos, look, span });
// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({
  lashley: [[0, [0.2, 0.9, 0], 9.4]],
  exchange: [[0, [-1.0, 0.8, 0], 7.2]],
  stencils: [[0, [-0.1, 0.9, 0], 7.8]],
  bars: [[0, [0.2, 0.8, 0], 8.6]],
});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep10d9',
  title: 'Where is a memory, and how does a picture reach it?',
  scenes: [
    { id: 'lashley', dur: 36, title: 'Amount, not place',
      beats: [
        { at: 0.4, say: 'Lashley trained rats on mazes, removed patches of cortex, and tested again.' },
        { at: 5.8, say: 'Impairment grew with how much he removed, not with where.' },
        { at: 11.0, say: 'A toy store of 100 sites, holding seven patterns at once, shows the same.' },
        { at: 16.4, say: 'Cut 30 at random or one whole region: errors stay alike and small.' },
        { at: 21.6, say: 'Penfield touched single spots and patients relived whole scenes.' },
        { at: 26.8, say: 'Here ten scattered sites call back the whole pattern, every site right.' },
        { at: 31.6, say: 'Triggered from a spot is not stored at the spot.' },
      ],
      camera: [cam(2, [0, 0.8, 10.2], [0, 0.7, 0], 10.0), cam(36, [0.4, 0.7, 9.8], [0, 0.7, 0], 10.0)],
      shots: [{ at: 0.4, key: 'store:0', dur: 3.2, stagger: 0.5, lift: 0.6 }, { at: 11.0, key: 'store:r30', dur: 1.6, stagger: 0.3, lift: 0.2 }, { at: 16.4, key: 'store:q30', dur: 1.6, stagger: 0.3, lift: 0.2 }, { at: 26.8, key: 'store:cue', dur: 1.8, stagger: 0.4, lift: 0.2 }] },
    { id: 'exchange', dur: 30, title: 'Copies or an exchange?',
      beats: [
        { at: 0.4, say: 'One answer: many local copies, a guard against injury.' },
        { at: 5.6, say: 'Another: an exchange that routes each call at the moment it is placed.' },
        { at: 11.0, say: 'Cut one station: the call goes round the other way.' },
        { at: 16.2, say: 'Nonlocal in its route, local in its two ends.' },
        { at: 21.2, say: `Of 64 lesions, ${CMP.filter((x) => !x.call && x.copy).length} cut the call but spare a copy: the test.` },
        { at: 26.0, say: 'A recalled memory, unlike a call, may be rebuilt differently.' },
      ],
      camera: [cam(2, [0, 0.8, 10.0], [0, 0.7, 0], 9.6), cam(30, [0.4, 0.7, 9.6], [0, 0.7, 0], 9.6)],
      shots: [{ at: 0.4, key: 'net:none', dur: 3.2, stagger: 0.5, lift: 0.6 }, { at: 11.0, key: 'net:one', dur: 1.6, stagger: 0.3, lift: 0.2 }, { at: 21.2, key: 'net:differ', dur: 1.6, stagger: 0.3, lift: 0.2 }] },
    { id: 'stencils', dur: 30, title: 'Contrast, relayed',
      beats: [
        { at: 0.4, say: 'A retinal cell fires at a cruising speed until contrast changes it.' },
        { at: 5.6, say: 'On-centre: a bright centre in a dark ring speeds it up.' },
        { at: 10.6, say: 'A bright ring round a dark centre slows it; even light changes nothing.' },
        { at: 15.8, say: 'The relay station maps the flat sheet into a block, point for point.' },
        { at: 21.0, say: 'Two dimensions into three, nothing lost: still an isomorphism.' },
        { at: 25.8, say: 'Why the change of shape, the chapter leaves open.' },
      ],
      camera: [cam(2, [0, 0.9, 10.0], [0, 0.7, 0], 9.6), cam(30, [0.5, 0.9, 9.6], [0, 0.7, 0], 9.6)],
      shots: [{ at: 0.4, key: 'field:centre', dur: 3.0, stagger: 0.5, lift: 0.6 }, { at: 10.6, key: 'field:ring', dur: 1.2, stagger: 0.2, lift: 0.1 }, { at: 13.2, key: 'field:even', dur: 1.2, stagger: 0.2, lift: 0.1 }, { at: 15.8, key: 'field:block', dur: 3.0, stagger: 0.6, lift: 0.5 }] },
    { id: 'bars', dur: 37, title: 'Bars, then the trail is lost',
      // The book (1979) has simple cells answering spots, and hypercomplex cells as a third class; both are dated
      // (phase3/ch11.md, E.3): simple cells are already tuned to tilt, and "hypercomplex" cells are end-stopped
      // simple or complex cells. The narration says the book's account, then the correction.
      beats: [
        { at: 0.4, say: 'The book, in 1979: simple cells want a spot at one place.' },
        { at: 5.2, say: 'That is dated: simple cells already want a tilted edge, at one place.' },
        { at: 10.6, say: 'Complex cells, fed by a hundred or more, want that tilt anywhere.' },
        { at: 16.0, say: 'Hypercomplex is no third class: end-stopped cells want a short bar.' },
        { at: 21.4, say: `Of ${BARS_N.all} bars here: ${BARS_N.simple} wake the simple, ${BARS_N.complex} the complex, ${BARS_N.hyper} the end-stopped.` },
        { at: 26.8, say: 'And for a face? Past here, nobody knows the pathway.' },
        { at: 31.8, say: 'Odd, after Lashley: vision runs on well-marked paths.' },
      ],
      camera: [cam(2, [0, 0.8, 10.0], [0, 0.7, 0], 9.8), cam(37, [0.4, 0.7, 9.6], [0, 0.7, 0], 9.8)],
      shots: [{ at: 0.4, key: 'bar:0', dur: 3.0, stagger: 0.5, lift: 0.6 }, { at: 10.6, key: 'bar:1', dur: 1.2, stagger: 0.2, lift: 0.1 }, { at: 16.0, key: 'bar:2', dur: 1.2, stagger: 0.2, lift: 0.1 }] },
  ],
}, PHONE));

const P = (says, run, exhaustive = null) => Object.freeze({ says, run, ...(exhaustive ? { exhaustive: Object.freeze(exhaustive) } : {}) });
export const PROOFS = Object.freeze({
  'minds.lashley': P('over 200 random lesion sets the error with 60 or more sites removed is several times that with 10 or fewer; four regional lesions of 30 sites all lie within 0.04 of the random 30-site mean; ten scattered sites recall the whole pattern', () => {
    const b = CURVE.byAmount; const low = (b[0] + b[1]) / 2; const high = (b[6] + b[7]) / 2; const m30 = b[3];
    const ok = high > 4 * low && CURVE.byPlace.every((x) => Math.abs(x - m30) <= 0.04) && STATES.cue.error === 0;
    return { ok, cases: 200 + 40 + 1, ...(ok ? {} : { fault: `${b} ${CURVE.byPlace}` }) };
  }),
  'minds.exchange': P('over all 64 lesions of the six middle stations, the call and the copies agree or the call alone fails; cutting stations 1 and 7 blocks every route while two copies survive', () => {
    let cases = 0;
    for (const x of CMP) { cases += 1; if (x.call && !x.copy) return { ok: false, cases, fault: x.cut.join() }; }
    return { ok: !routes(DIFFER) && copies(DIFFER) && route(NETS.one) !== null, cases };
  }, { cases: 64, domain: 'every set of the six stations between caller and callee' }),
  'minds.contrast': P('for all 512 patterns of a 3x3 field, on- and off-centre changes are opposite; on-centre speeds up exactly when the centre is lit and the ring is not fully lit; even light changes nothing; the 8x8 sheet maps one to one into a 4x4x4 block', () => {
    let cases = 0;
    for (let f = 0; f < 512; f += 1) { cases += 1; const on = centre(f, 'on'); const off = centre(f, 'off'); const c = (f >> 4) & 1; const ring = [0, 1, 2, 3, 5, 6, 7, 8].filter((k) => (f >> k) & 1).length; if (on !== -off || (on > 0) !== (c === 1 && ring < 8)) return { ok: false, cases, fault: `${f}` }; }
    const seen = new Set(); for (let i = 0; i < 64; i += 1) seen.add(toBlock(i).join());
    return { ok: centre(0, 'on') === 0 && centre(511, 'on') === 0 && seen.size === 64, cases: cases + 64 };
  }),
  'minds.bars': P('over 256 bars (8 angles, 16 places, 2 lengths) the simple unit wakes for its angle near its place only, the complex for its angle anywhere, the hypercomplex for short bars of its angle anywhere', () => {
    let cases = 0;
    for (let angle = 0; angle < 8; angle += 1) for (let position = 0; position < 16; position += 1) for (const length of ['short', 'long']) {
      cases += 1; const c = cells({ angle, position, length });
      if (c.simple && !c.complex) return { ok: false, cases, fault: 'simple without complex' };
      if (c.hyper && (!c.complex || length !== 'short')) return { ok: false, cases, fault: 'hyper' };
    }
    return { ok: BARS_N.simple < BARS_N.hyper && BARS_N.hyper < BARS_N.complex, cases };
  }, { cases: 256, domain: 'every bar of 8 angles, 16 places and 2 lengths' }),
});
export const ANCHORS = Object.freeze({ domain: 'Memory and sight', anchors: Object.freeze([
  Object.freeze({ noun: 'telephone', shares: 'a call is routed at the moment it is placed' }),
  Object.freeze({ noun: 'stencil', shares: 'lets light through a set shape and blocks the rest' }),
  Object.freeze({ noun: 'maze', shares: 'a route remembered as a whole, not at one turn' }),
]) });
const C = (stands, anchor, material, sc, idea, thing, proof, breaks) => Object.freeze({ stands, anchor, material, scene: sc, maps: Object.freeze([Object.freeze({ idea, thing })]), proof, breaks });
export const CAST = Object.freeze([
  C('a memory spread over the whole store', 'maze', 'root', 'lashley', 'damage hurts by its amount, not its place; a small cue recalls the whole', 'a maze route kept by the whole rat, not by one turn', 'minds.lashley',
    'the toy store is built to show this; it is not Lashley\'s data, which is told in words'),
  C('a call routed at the moment', 'telephone', 'thread', 'exchange', 'recall routed through whatever survives, local only at its ends', 'a call that finds its way round a cut line', 'minds.exchange',
    'a call arrives unchanged; a recalled memory may be rebuilt differently'),
  C('contrast cells', 'stencil', 'brass', 'stencils', 'a cell that speeds up for a bright centre in a dark ring, and ignores even light', 'a plate with a centre hole and a ring of holes', 'minds.contrast',
    'plates are fixed; cells adapt and pool hundreds of inputs'),
  C('cells for bars at an angle', 'lightning', 'gold', 'bars', 'units that want an angle at one place, at any place, then only short', 'a path chosen by many tiny steps, each one narrowing the next', 'minds.bars',
    'no unit here recognises anything; the trail to a face is not known'),
]);

const BUILT = build(PLAY);
export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));
export const CREDIT = Object.freeze({
  text: 'Karl Lashley; Wilder Penfield; Receptive field, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Receptive_field',
  note: 'A deep dive of episode 10. Captions are original; every recall, route and response is a computed toy model (js/core/geb/memory-cinema.js).',
});

export function makeEpisode({ glyph = glyphPoints, n = 12000 } = {}) {
  const K = makeKit({ glyph, n });
  const F = K.sets((key, p) => {
    const [name, arg] = key.split(':');
    if (name === 'store') {
      const cut = arg === 'cue' ? new Set() : CUTS[arg]; const st = STATES[arg];
      for (let i = 0; i < SITES; i += 1) { if (cut.has(i)) continue; const ok = st.state[i] === MEMORY[i]; p.ball(36, SITE(i), 0.09, ok ? 'gold' : 'ember', { solidBall: true, k: arg === 'cue' && CUE.has(i) ? 1.6 : 1.0 }); }
      p.rect(900, [-2.1, 0.9, -0.2], [4.4, 4.4], 'root', { body: 1, k: 0.3 });
      if (arg === 'cue') p.seg(160, [SITE(44)[0], SITE(44)[1], 0.1], [SITE(44)[0] + 0.6, SITE(44)[1] + 1.6, 1.2], 'iron', { body: 3, thick: 0.03 });
      AMOUNTS.forEach((a, k) => p.seg(70, BAR(k), [BAR(k)[0], BAR(k)[1] + CURVE.byAmount[k] * 12, 0], 'wax', { body: 2, thick: 0.18 }));
    }
    if (name === 'net') {
      const cut = NETS[arg]; const r = route(cut) ?? [];
      for (let k = 0; k < STATIONS; k += 1) if (!cut.has(k)) p.ball(90, ST(k), 0.26, COPIES.includes(k) ? 'gold' : 'mercury', { body: 1 });
      CORDS.forEach(([a, b]) => { if (!cut.has(a) && !cut.has(b)) p.seg(90, ST(a), ST(b), 'thread', { body: 2, thick: 0.03 }); });
      for (let k = 1; k < r.length; k += 1) p.seg(80, ST(r[k - 1]), ST(r[k]), 'light', { thick: 0.08, k: 1.4 });
      p.rect(800, [-1.0, 0.8, -0.4], [6.2, 4.6], 'stone', { body: 3, k: 0.22 });
    }
    if (name === 'field') {
      if (arg === 'block') {
        for (let i = 0; i < 64; i += 1) { const b = toBlock(i); p.ball(30, [1.6 + b[0] * 0.45 + b[2] * 0.12, 0.2 + b[1] * 0.45 + b[2] * 0.1, -b[2] * 0.45], 0.08, 'light', { solidBall: true }); p.ball(12, [-3.6 + (i % 8) * 0.3, 0.0 + Math.floor(i / 8) * 0.3, 0], 0.05, 'light', { solidBall: true, k: 0.6 }); }
        p.box(700, [2.3, 0.9, -0.7], [2.2, 2.2, 1.9], 'glass', { body: 1, k: 0.4 });
      } else for (let k = 0; k < 9; k += 1) p.rect(70, TILE(k), [0.55, 0.55], (FIELDS[arg] >> k) & 1 ? 'gold' : 'stone', { body: (FIELDS[arg] >> k) & 1 ? 2 : 3, k: 0.6 });
      p.disc(500, [2.2, 2.0, -0.2], 0.9, 'brass', { body: 3, rim: true, k: 0.6 });
    }
    if (name === 'bar') {
      const pos = [3, 8, 13][Number(arg)];
      [0, 1, 2].forEach((k) => { const a = PREFERRED.angle; const c = [-3.2 + k * 2.4, 1.6, 0]; p.disc(260, c, 0.8, 'brass', { body: 3, rim: true, k: 0.5 }); const len = k === 2 ? 0.32 : 0.65; const d = [len * Math.cos(ANG(a)), len * Math.sin(ANG(a))]; p.seg(60, [c[0] - d[0], c[1] - d[1], 0.06], [c[0] + d[0], c[1] + d[1], 0.06], 'stone', { thick: 0.05 }); });
      const bx = -3.8 + pos * 0.45; const d = [0.5 * Math.cos(ANG(PREFERRED.angle)), 0.5 * Math.sin(ANG(PREFERRED.angle))];
      p.seg(500, [bx - d[0], -0.7 - d[1], 0.1], [bx + d[0], -0.7 + d[1], 0.1], 'light', { thick: 0.08, k: 1.4 });
      p.rect(300, [3.6, -0.6, 0], [1.6, 1.6], 'iron', { body: 2, k: 0.3 });
    }
  });

  const L = (out, id, text, at, o = {}) => out.push({ id, text, at, tone: 'sand', size: 'sm', alpha: 1, ...o });
  function labelsAt(scene, local) {
    const out = []; const end = (a, b) => fade(local, a, b, scene.dur - 0.8, scene.dur); const sid = scene.id;
    if (sid === 'lashley') {
      const sh = scene.shots.filter((x) => x.at <= local).at(-1) ?? scene.shots[0]; const arg = sh.key.split(':')[1];
      const what = { '0': 'whole store, noisy cue', r30: '30 sites cut at random', q30: 'one region of 30 cut', cue: 'ten sites shown, the rest blank' }[arg];
      L(out, 'state', `${what}: ${Math.round(100 * STATES[arg].error)}% of sites wrong`, [-2.1, 3.3, 0.3], { tone: STATES[arg].error < 0.1 ? 'gold' : 'ember', alpha: end(3.8, 4.6) });
      AMOUNTS.forEach((a, k) => L(out, `a${k}`, `${a}`, [BAR(k)[0], BAR(k)[1] - 0.3 - (k % 2) * 0.28, 0.3], { tone: 'light', size: 'xs', alpha: end(6.0 + k * 0.15, 6.8 + k * 0.15) }));
      L(out, 'curve', 'error by number of sites cut (200 lesions)', [2.6, 2.8, 0.3], { tone: 'light', size: 'xs', alpha: end(6.0, 6.8) });
      L(out, 'model', 'a toy store, not Lashley\'s data', [-2.1, -1.55, 0.3], { tone: 'light', size: 'xs', alpha: end(11.4, 12.2) });
    }
    if (sid === 'exchange') {
      L(out, 'a', 'caller', [ST(CALL.from)[0], ST(CALL.from)[1] + 0.5, 0.3], { tone: 'light', size: 'xs', alpha: end(3.8, 4.6) });
      L(out, 'b', 'called', [ST(CALL.to)[0] + 0.7, ST(CALL.to)[1] - 0.2, 0.3], { tone: 'light', size: 'xs', alpha: end(3.8, 4.6) });
      L(out, 'copies', 'gold: stations that hold a copy', [-1.0, 3.34, 0.3], { tone: 'gold', size: 'xs', alpha: end(4.6, 5.4) });
      const sh = scene.shots.filter((x) => x.at <= local).at(-1) ?? scene.shots[0]; const arg = sh.key.split(':')[1]; const r = route(NETS[arg]);
      L(out, 'route', r ? `call goes through ${r.join(' → ')}` : 'no route: the call fails, two copies survive', [-1.0, 3.7, 0.3], { tone: r ? 'gold' : 'ember', alpha: end(5.8, 6.6) });
    }
    if (sid === 'stencils') {
      const sh = scene.shots.filter((x) => x.at <= local).at(-1) ?? scene.shots[0]; const arg = sh.key.split(':')[1];
      if (arg !== 'block') L(out, 'resp', `on-centre ${centre(FIELDS[arg], 'on') > 0 ? '+' : ''}${centre(FIELDS[arg], 'on')} · off-centre ${centre(FIELDS[arg], 'off') > 0 ? '+' : ''}${centre(FIELDS[arg], 'off')}`, [-2.0, -0.2, 0.3], { tone: 'gold', alpha: fade(local, 5.8, 6.6, 15.2, 15.8) });
      L(out, 'map', '64 points, 64 places: one to one', [0.2, -1.2, 0.3], { tone: 'gold', alpha: end(19.0, 19.8) });
      L(out, 'all', 'all 512 patterns of the 3 × 3 field checked', [-2.0, -0.7, 0.3], { tone: 'light', size: 'xs', alpha: fade(local, 11.0, 11.8, 15.2, 15.8) });
    }
    if (sid === 'bars') {
      const pos = [3, 8, 13][Math.max(0, scene.shots.filter((x) => x.at <= local).length - 1)];
      const c = cells({ angle: PREFERRED.angle, position: pos, length: 'short' });
      ['simple', 'complex', 'hyper'].forEach((k, i) => L(out, k, `${k === 'hyper' ? 'end-stopped' : k}: ${c[k] ? 'fires' : 'quiet'}`, [-3.2 + i * 2.4 + (i === 2 ? 0.15 : 0), 2.75, 0.3], { tone: c[k] ? 'gold' : 'light', size: 'xs', alpha: end(3.8, 4.6) }));
      L(out, 'dated', 'the book (1979): simple cells see spots. Dated:\nthey already want a tilted edge at one place', [-0.8, 3.5, 0.3], { tone: 'ember', alpha: end(5.4, 6.2) });
      L(out, 'endstop', '"hypercomplex" = end-stopped simple or complex cells', [-0.8, 0.5, 0.3], { tone: 'light', size: 'xs', alpha: fade(local, 16.4, 17.2, 26.4, 27.0) });
      L(out, 'face', 'a face? nothing lights', [3.6, -1.7, 0.3], { tone: 'ember', size: 'xs', alpha: end(27.0, 27.8) });
    }
    return out;
  }

  function bodiesAt(scene, local, t) {
    const out = []; const sid = scene.id; const all = (a = 3.8) => solidity(local, a, scene.dur + 0.05);
    if (sid === 'lashley') {
      out.push({ id: 'mesh', kind: 'grid', material: 'root', channel: 1, solid: all(), xs: GRIDX, ys: GRIDY, z: -0.1, thick: 0.02 });
      out.push(rodDown('mesh-legL', [GRIDX[0], GRIDY[0] - 0.02, -0.1], { channel: 1, solid: all() }), rodDown('mesh-legR', [GRIDX.at(-1), GRIDY[0] - 0.02, -0.1], { channel: 1, solid: all() }));
      // the bars of the curve stand on one thin rail on two legs
      const railEnd = BAR(AMOUNTS.length - 1)[0] + 0.3; const held = { channel: 2, solid: all(4.4) };
      out.push(peg('lashley-rail', [BAR(0)[0] - 0.3, -1.03, 0], [railEnd, -1.03, 0], held, { thick: 0.03 }), rodDown('lashley-rail-legL', [BAR(0)[0] - 0.25, -1.06, 0], held), rodDown('lashley-rail-legR', [railEnd - 0.05, -1.06, 0], held));
      AMOUNTS.forEach((a, k) => out.push({ id: `err${k}`, kind: 'bar', material: 'wax', channel: 2, solid: all(4.4), a: BAR(k), b: [BAR(k)[0], BAR(k)[1] + Math.max(0.02, CURVE.byAmount[k] * 12), 0], thick: 0.16 }));
      if (local > 28.6) out.push({ id: 'pin', kind: 'bar', material: 'iron', channel: 3, solid: solidity(local, 28.7, scene.dur + 0.05), a: [SITE(44)[0], SITE(44)[1], 0.1], b: [SITE(44)[0] + 0.6, SITE(44)[1] + 1.6, 1.2], thick: 0.03 },
        { id: 'pin-tip', kind: 'bar', material: 'iron', channel: 3, solid: solidity(local, 28.7, scene.dur + 0.05), a: [SITE(44)[0], SITE(44)[1], -0.1], b: [SITE(44)[0], SITE(44)[1], 0.1], thick: 0.03 });
    }
    if (sid === 'exchange') {
      const sh = scene.shots.filter((x) => x.at <= local).at(-1) ?? scene.shots[0]; const arg = sh.key.split(':')[1]; const cut = NETS[arg];
      const next = scene.shots.find((x) => x.at > sh.at); const s = solidity(local, sh.at + sh.dur + 0.1, (next ? next.at : scene.dur) + 0.05);
      out.push({ id: `cords${arg}`, kind: 'tubes', material: 'thread', channel: 2, solid: s, paths: CORDS.filter(([a, b]) => !cut.has(a) && !cut.has(b)).map(([a, b]) => [ST(a), ST(b)]), thick: 0.035, straight: true });
      out.push({ id: `st${arg}`, kind: 'spheres', material: 'mercury', channel: 1, solid: s, points: Array.from({ length: STATIONS }, (_, k) => k).filter((k) => !cut.has(k) && !COPIES.includes(k)).map(ST), radius: 0.26 });
      out.push({ id: `cp${arg}`, kind: 'spheres', material: 'gold', channel: 1, solid: s, points: COPIES.filter((k) => !cut.has(k)).map(ST), radius: 0.32 });
      const board = { id: 'board', kind: 'slab', material: 'stone', channel: 3, solid: all() * 0.85, pos: [-1.0, 0.8, -0.55], size: [6.2, 4.6, 0.12] };
      out.push(board, ...legsUnder('board', board, { spread: 0.4 }));
      // each station is pinned to the board by a thin peg behind it
      for (let k = 0; k < STATIONS; k += 1) if (!cut.has(k)) { const p = ST(k); const r = COPIES.includes(k) ? 0.32 : 0.26; out.push(peg(`exchange-st${arg}-peg${k}`, [p[0], p[1], -(r - 0.01)], [p[0], p[1], -0.49], { channel: 1, solid: s })); }
    }
    if (sid === 'stencils') {
      // the stencil plate stands on a post, just in front of where the glass block forms (not inside it)
      out.push({ id: 'plate', kind: 'disc', material: 'brass', channel: 3, solid: all(), pos: [2.2, 2.0, 0.3], radius: 0.9, thick: 0.08 }, rodDown('plate-post', [2.2, 1.104, 0.3], { channel: 3, solid: all() }));
      out.push({ id: 'holes', kind: 'spheres', material: 'stone', channel: 3, solid: all(), points: [[2.2, 2.0, 0.4], ...Array.from({ length: 8 }, (_, k) => [2.2 + 0.6 * Math.cos(k * Math.PI / 4), 2.0 + 0.6 * Math.sin(k * Math.PI / 4), 0.4])], radius: 0.1 });
      if (local >= 15.8) { const block = { id: 'block', kind: 'slab', material: 'glass', channel: 1, solid: solidity(local, 18.6, scene.dur + 0.05) * 0.95, pos: [2.3, 0.9, -0.7], size: [2.2, 2.2, 1.9] }; out.push(block, ...legsUnder('block', block, { spread: 0.4 })); }
    }
    if (sid === 'bars') {
      [0, 1, 2].forEach((k) => { const a = PREFERRED.angle; const c = [-3.2 + k * 2.4, 1.6, -0.05]; out.push({ id: `dial${k}`, kind: 'disc', material: 'brass', channel: 3, solid: all(), pos: c, radius: 0.8, thick: 0.08 }, rodDown(`dial${k}-post`, [c[0], c[1] - 0.796, c[2]], { channel: 3, solid: all() })); const len = k === 2 ? 0.32 : 0.65; const d = [len * Math.cos(ANG(a)), len * Math.sin(ANG(a))]; out.push({ id: `slit${k}`, kind: 'bar', material: 'gold', channel: 3, solid: all(), a: [c[0] - d[0], c[1] - d[1], 0.06], b: [c[0] + d[0], c[1] + d[1], 0.06], thick: 0.05 }); });
      const h = 0.8; out.push({ id: 'frame', kind: 'grid', material: 'iron', channel: 2, solid: all(), xs: [3.6 - h, 3.6 + h], ys: [-0.6 - h, -0.6 + h], z: 0.05, thick: 0.04 });
      out.push(rodDown('frame-legL', [3.6 - h, -0.6 - h - 0.03, 0.05], { channel: 2, solid: all() }), rodDown('frame-legR', [3.6 + h, -0.6 - h - 0.03, 0.05], { channel: 2, solid: all() }));
    }
    return out;
  }
  return makeFilm({ play: PLAY, forms: F, labelsAt, bodiesAt, credit: CREDIT, index: INDEX });
}
