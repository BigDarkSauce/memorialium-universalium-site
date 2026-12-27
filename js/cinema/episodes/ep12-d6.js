/**
 * Episode 12, deep dive 6: "Saying theoremhood, and swapping a variable" (plan s4.dv23, docs/rebuild/geb-study/coverage/
 * s4.json). It branches from the two readings and follows Chapter XIV toward G: seals that say "is a theorem" (MUMON,
 * JOSHU, META-JOSHU, each pressed over the last, numerals growing past any picture); a seal that fits every theorem yet
 * cannot refuse a nontheorem (expressing, not representing); a tray of iron type where tweezers swap a for SS0 and the
 * number changes by powers of ten; and SUB, three wheels whose setting clicks only for a true substitution. Every number
 * and check is computed (js/core/geb/sub-cinema.js, mumon-cinema.js).
 */
import { godel, towerBound, substitute, substByArithmetic, checkTriple, pqEnumeration, confirmedBy, isTheorem } from '../../core/geb/sub-cinema.js';
import { toCodons, fromCodons, numeral } from '../../core/geb/mumon-cinema.js';
import { makeDive, indexOf, part, P, fail } from './ep16-kit.js';
import { stood, holdUp, under, rod, strut, legs, phonedPlay } from './ep12-stand-c.js';

const fadeIn = (local, a, b) => { const u = Math.min(1, Math.max(0, (local - a) / (b - a))); return u * u * (3 - 2 * u); };
const VIEW = (pos, look, span = 8.6) => ({ pos, look, span });

// ---- seals ---------------------------------------------------------------------------------------------------------------
const G00 = godel('0=0'); const GN00 = godel('~0=0');
const fmtN = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const SEALS = [
  { name: 'MUMON', says: 'MU is a theorem of MIU', count: '30' },
  { name: 'JOSHU', says: '0=0 is a theorem of TNT', count: fmtN(towerBound(1).exact) },
  { name: 'META-JOSHU', says: 'JOSHU is a theorem', count: `over 10^${fmtN(3n * towerBound(1).exact - 1n)}` },
  { name: 'META-META-JOSHU', says: 'META-JOSHU is a theorem', count: `a tower of ${towerBound(3).tens} tens` },
];
const SEAL_X = (i) => -3.0 + i * 2.0;
const pressAt = (local, i) => fadeIn(local, 3.0 + i * 3.2, 4.2 + i * 3.2);
const PLACES = [
  ['0=0 is a theorem', '∃a:PAIR{a, numeral of 666,111,666}'],
  ['0=0 is not a theorem', '~∃a:PAIR{a, numeral of 666,111,666}'],
  ['~0=0 is a theorem', `∃a:PAIR{a, numeral of ${fmtN(GN00)}}`],
  ['~0=0 is not a theorem', `~∃a:PAIR{a, numeral of ${fmtN(GN00)}}`],
];

// ---- a seal that cannot refuse ------------------------------------------------------------------------------------------
const STEPS = 30; const LIST = pqEnumeration(STEPS);
const PROBES = ['--p--q----', '-p-q---', '---p--q-----', '--p-q--'];
const stepAt = (local) => Math.max(0, Math.min(STEPS, Math.floor((local - 4.0) / 0.55)));

// ---- the tray -------------------------------------------------------------------------------------------------------------
const AA = 'a=a'; const AA2 = substitute(AA, 2);
const T1 = ['362,262,112,262,163,323,111,123,123,123,123,666', 2, '362,123,123,666,112,123,123,666,323,111,123,123,123,123,666'];
const T2 = ['223,362,123,666,236,123,666,323,111,262,163', 1, '223,362,262,236,262,323,111,262,163'];
const C1 = checkTriple(...T1); const C2 = checkTriple(...T2);
const swapAt = (local) => fadeIn(local, 6.0, 10.0);

// ---- SUB -------------------------------------------------------------------------------------------------------------------
const WHEEL_X = [-2.4, 0, 2.4];
const SETTINGS = [{ f: AA, k: 2, r: AA2, ok: true }, { f: 'SSS0', k: 2, r: 'S0', ok: false }];
const settingAt = (local) => (local < 12.4 ? 0 : 1);

export const RAW = Object.freeze({
  id: 'ep12d6',
  title: 'Saying theoremhood, and swapping a variable',
  scenes: [
    {
      id: 'seals', dur: 36, title: 'Seals over seals',
      beats: [
        { at: 0.4, say: 'MU is a theorem becomes: 30 is a MIU-theorem-number.' },
        { at: 5.4, say: 'In TNT: there exists an a forming a proof-pair with 30.' },
        { at: 10.6, say: `For TNT itself: 0=0 has number ${fmtN(G00)}. That sentence is JOSHU.` },
        { at: 16.2, say: 'Its numeral holds 666,111,666 Ss. Too long to see, not too long to exist.' },
        { at: 22.0, say: 'META-JOSHU says JOSHU is a theorem; then META-META. The ladder never ends.', concept: 'JOSHU' },
        { at: 28.2, say: 'Place ~ outside, or inside 0=0: four different claims, all in TNT.' },
      ],
      camera: [{ at: 3, ...VIEW([0, 1.6, 9.6], [0, -0.2, 0], 9.0) }, { at: 36, ...VIEW([0.6, 2.0, 9.2], [0, -0.1, 0], 9.0) }],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
    {
      id: 'expresses', dur: 26, title: 'A seal that cannot refuse',
      beats: [
        { at: 0.4, say: 'Turn out the theorems of a small system, one at a time.' },
        { at: 5.4, say: 'Every theorem is stamped, sooner or later: the formula expresses theoremhood.' },
        { at: 11.0, say: 'A nontheorem is never stamped, and never refused either.' },
        { at: 16.0, say: 'To represent the property, TNT would have to prove the refusals too.' },
        { at: 21.0, say: 'It cannot, says the chapter; that is shown later, not here.' },
      ],
      camera: [{ at: 3, ...VIEW([0, 0.8, 9.2], [0, 0.1, 0], 8.6) }, { at: 26, ...VIEW([-0.6, 1.2, 8.8], [0, 0.1, 0], 8.6) }],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
    {
      id: 'tray', dur: 32, title: 'Swapping a variable',
      beats: [
        { at: 0.4, say: 'A tray of iron type: a=a, number 262,111,262.' },
        { at: 6.0, say: 'Tweezers swap each free a for SS0, the numeral of 2.' },
        { at: 11.2, say: 'Now SS0=SS0, number 123,123,666,111,123,123,666: huge becomes huger.' },
        { at: 16.8, say: 'The step is arithmetic: multiply by powers of ten, and add.' },
        { at: 22.0, say: 'Two printed triples: the first checks; the second swaps the wrong letters.' },
        { at: 27.2, say: 'Checking a triple is bounded: no search, no hidden loops.' },
      ],
      camera: [{ at: 3, ...VIEW([0, 1.4, 9.4], [0, -0.1, 0], 8.8) }, { at: 32, ...VIEW([0.6, 1.8, 9.0], [0, 0, 0], 8.8) }],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
    {
      id: 'sub', dur: 26, title: 'Three wheels',
      beats: [
        { at: 0.4, say: 'SUB: three wheels for a formula, a number, and the result.' },
        { at: 5.4, say: 'Set a=a, 2, and SS0=SS0: it clicks. That instance is a theorem.' },
        { at: 12.4, say: 'Set SSS0, 2, and S0: no click. That one is certainly no theorem.' },
        { at: 18.0, say: 'Substitution is the bridge: soon a formula takes its own number.' },
      ],
      camera: [{ at: 3, ...VIEW([0, 0.8, 8.8], [0, 0.2, 0], 8.2) }, { at: 26, ...VIEW([0.6, 1.2, 8.4], [0, 0.2, 0], 8.2) }],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
  ],
});

const SETS = {
  seals: {
    layout: (local) => [
      { id: 'sheet', kind: 'slab', material: 'wax', channel: 1, pos: [0, -1.5, 0], size: [8.6, 0.2, 2.2], g: 500 },
      ...SEALS.flatMap((s, i) => {
        const u = pressAt(local, i); const y = -0.2 - 0.95 * u;
        return [
          { id: `seal${i}`, kind: 'disc', material: 'brass', channel: 2, pos: [SEAL_X(i), y, 0], radius: 0.6, thick: 0.18, rot: [Math.PI / 2, 0, 0], g: 160 },
          { id: `handle${i}`, kind: 'bar', material: 'brass', channel: 2, a: [SEAL_X(i), y + 0.1, 0], b: [SEAL_X(i), y + 1.0, 0], thick: 0.1, g: 70 },
          { id: `mark${i}`, kind: 'disc', material: 'wax', tint: '#a33a2a', channel: 1, pos: [SEAL_X(i), -1.37, 0], radius: 0.5 + 0.0 * i, thick: 0.04, rot: [Math.PI / 2, 0, 0], alpha: fadeIn(local, 4.2 + i * 3.2, 5.0 + i * 3.2), g: 80 },
        ];
      }),
    ],
    labels: (local, end) => {
      const out = SEALS.flatMap((s, i) => [
        { id: `n${i}`, text: s.name, at: [SEAL_X(i), 1.25 + (i % 2) * 0.4, 0], tone: 'gold', size: 'xs', alpha: fadeIn(local, 3.4 + i * 3.2, 4.0 + i * 3.2) * (1 - fadeIn(local, 27.8, 28.2)) },
        { id: `c${i}`, text: `S-count: ${s.count}`, at: [SEAL_X(i), -2.12 + (i % 2) * 0.44, 1.0], tone: 'light', size: 'xs', alpha: fadeIn(local, 4.4 + i * 3.2, 5.0 + i * 3.2) * (1 - fadeIn(local, 27.8, 28.2)) },
      ]);
      PLACES.forEach(([say, tnt], i) => out.push({ id: `p${i}`, text: `${say}: ${tnt}`, at: [0, 2.3 - i * 0.38, 0], tone: i % 2 ? 'ember' : 'gold', size: 'xs', alpha: fadeIn(local, 28.4 + i * 0.6, 28.8 + i * 0.6) * end(0) }));
      return out;
    },
  },
  expresses: {
    layout: (local) => {
      const k = stepAt(local); const stamped = LIST.slice(0, k);
      const pts = stamped.map((_, i) => [-3.4 + (i % 10) * 0.42, 1.6 - Math.floor(i / 10) * 0.42, 0]);
      return [
        { id: 'board', kind: 'slab', material: 'stone', channel: 1, pos: [-1.5, 1.2, -0.2], size: [4.6, 1.5, 0.2], g: 300 },
        { id: 'stamps', kind: 'spheres', material: 'gold', channel: 2, points: pts.length ? pts : [[-3.4, 1.6, 0]], radius: 0.13, alpha: pts.length ? 1 : 0, g: 100 },
        { id: 'seal', kind: 'disc', material: 'wax', tint: '#a33a2a', channel: 2, pos: [2.6, 0.6 + 0.2 * Math.sin(local * 2.4), 0.3], radius: 0.55, thick: 0.16, g: 160 },
        { id: 'table', kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.75, 0], size: [8.4, 0.2, 2.0], g: 300 },
        ...PROBES.map((s, i) => ({ id: `probe${i}`, kind: 'slab', material: 'chalk', channel: 2, pos: [-3.0 + i * 2.0, -1.2, 0.3], size: [1.6, 0.6, 0.06], tint: confirmedBy(s, k) ? '#f0d890' : undefined, g: 100 })),
      ];
    },
    labels: (local, end) => {
      const k = stepAt(local);
      return [
        { id: 'k', text: `step ${k}: ${k ? LIST[k - 1] : '—'}`, at: [-1.5, 2.3, 0], tone: 'gold', size: 'xs', alpha: end(3.6) },
        ...PROBES.map((s, i) => ({ id: `pl${i}`, text: `${s}: ${confirmedBy(s, k) ? `stamped at ${confirmedBy(s, k)}` : isTheorem(s) ? 'waiting' : 'waiting, forever'}`, at: [-3.0 + i * 2.0 + (i % 2 ? -0.25 : 0.2), -0.6 + (i % 2 ? 0 : 0.5), 0.3], tone: confirmedBy(s, k) ? 'gold' : isTheorem(s) ? 'light' : 'ember', size: 'xs', alpha: end(5.6) })),
      ];
    },
  },
  tray: {
    layout: (local) => {
      const u = swapAt(local); const text = u < 0.5 ? AA : AA2;
      return [
        { id: 'tray', kind: 'slab', material: 'stone', channel: 1, pos: [0, -0.9, 0], size: [5.6, 0.25, 1.8], g: 400 },
        { id: 'rim', kind: 'grid', material: 'iron', channel: 1, xs: [-2.8, 2.8], ys: [-0.75, -0.75], z: 0.9, thick: 0.04, g: 80 },
        { id: 'type', kind: 'text', text, font: 'mono', material: 'iron', channel: 2, pos: [0, -0.35, 0.3], height: 0.7, alpha: 1 - 0.85 * Math.sin(Math.PI * u), g: 400 },
        { id: 'tweezer-a', kind: 'bar', material: 'iron', channel: 2, a: [-0.6 + 0.8 * u, 2.0 - 1.2 * Math.sin(Math.PI * u), 0.4], b: [-0.9 + 0.8 * u, 0.4 - 0.6 * Math.sin(Math.PI * u), 0.35], thick: 0.035, g: 60 },
        { id: 'tweezer-b', kind: 'bar', material: 'iron', channel: 2, a: [-0.6 + 0.8 * u, 2.0 - 1.2 * Math.sin(Math.PI * u), 0.4], b: [-0.3 + 0.8 * u, 0.4 - 0.6 * Math.sin(Math.PI * u), 0.35], thick: 0.035, g: 60 },
        { id: 'counter', kind: 'gear', material: 'brass', channel: 3, pos: [3.4, 0.6, 0], radius: 0.55, teeth: 10, angle: -u * Math.PI * 2 - local * 0.1, thick: 0.15, g: 200 },
      ];
    },
    labels: (local, end) => {
      const u = swapAt(local);
      return [
        { id: 'num', text: u < 0.5 ? fmtN(godel(AA)) : fmtN(godel(AA2)), at: [0, 1.15, 0.3], tone: 'gold', size: 'sm', alpha: end(1.0) },
        { id: 'arith', text: `by powers of ten: ${substByArithmetic(toCodons(AA), 2) === godel(AA2) ? 'the same number' : 'differs'}`, at: [0, 1.6, 0.3], tone: 'light', size: 'xs', alpha: fadeIn(local, 17.0, 17.6) * end(0) },
        { id: 't1', text: `triple 1: ${fromCodons(T1[0])}, 2 → ${C1.ok ? 'checks' : 'fails'}`, at: [0, -1.55, 1.0], tone: C1.ok ? 'gold' : 'ember', size: 'xs', alpha: fadeIn(local, 22.2, 22.8) * end(0) },
        { id: 't2', text: `triple 2: ${fromCodons(T2[0])}, 1 → ${C2.ok ? 'checks' : `fails: should be ${fromCodons(C2.want)}`}`, at: [0, -1.95, 1.0], tone: C2.ok ? 'gold' : 'ember', size: 'xs', alpha: fadeIn(local, 23.2, 23.8) * end(0) },
      ];
    },
  },
  sub: {
    layout: (local) => {
      const s = SETTINGS[settingAt(local)]; const click = s.ok ? fadeIn(local, 7.0, 7.6) * (1 - fadeIn(local, 12.0, 12.4)) : 0;
      return [
        { id: 'base', kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.4, 0], size: [7.6, 0.3, 1.6], g: 400 },
        ...WHEEL_X.map((x, i) => ({ id: `wheel${i}`, kind: 'gear', material: 'brass', channel: 2, pos: [x, 0.2, 0], radius: 0.85, teeth: 12, angle: (i + 1) * 0.5 * (settingAt(local) ? 1 : 0) + local * 0.05 * (i - 1), thick: 0.2, g: 260 })),
        { id: 'axle', kind: 'bar', material: 'iron', channel: 1, a: [-3.2, 0.2, -0.2], b: [3.2, 0.2, -0.2], thick: 0.06, g: 80 },
        { id: 'click', kind: 'spheres', material: 'gold', channel: 2, points: [[0, 1.45, 0.2]], radius: 0.18, alpha: click, g: 60 },
      ];
    },
    labels: (local, end) => {
      const s = SETTINGS[settingAt(local)]; const ok = substitute(s.f, s.k) === s.r;
      return [
        { id: 'f', text: s.f, at: [WHEEL_X[0], 1.35, 0.3], tone: 'light', size: 'sm', alpha: end(1.0) },
        { id: 'k', text: String(s.k), at: [WHEEL_X[1], -0.95, 0.4], tone: 'light', size: 'sm', alpha: end(1.0) },
        { id: 'r', text: s.r, at: [WHEEL_X[2], 1.35, 0.3], tone: 'light', size: 'sm', alpha: end(1.0) },
        { id: 'v', text: ok ? 'SUB holds: a theorem' : 'SUB fails: no theorem', at: [0, 2.0, 0], tone: ok ? 'gold' : 'ember', size: 'xs', alpha: end(5.6) },
        { id: 'len', text: `numerals: ${fmtN(godel(AA) + 1n)} and ${fmtN(godel(AA2) + 1n)} symbols`, at: [0, -2.0, 1.0], tone: 'light', size: 'xs', alpha: fadeIn(local, 8.0, 8.6) * (1 - fadeIn(local, 12.0, 12.4)) },
      ];
    },
  },
};

// What holds it all up (ep12-stand-c.js): thin iron legs, posts and hoist arms on the channel and timing of what they hold.
// Each seal hangs from a hoist behind it whose arm rides down with the handle (the stamping seal's arm holds its top rim); the
// tweezers hang from an arm on a pole.
const TABLE_TOP = -1.65; const BASE_TOP = -1.25;
const hoist = (name, holder, y, x, zBack, zFront, top = 0.9, floorY = -1.9) => [
  rod(`${name}-post`, [x, top, zBack], holder, { floorY }), strut(`${name}-arm`, [x, y, zBack], [x, y, zFront], holder)];
const STOOD = {
  seals: stood(SETS.seals, (ps) => holdUp(ps, {
    sheet: (p) => legs('seals-sheet', p, { inset: 0.4 }),
    ...Object.fromEntries(SEALS.map((_, i) => [`handle${i}`, (p) => hoist(`seals-hoist${i}`, p, p.b[1] - 0.05, p.b[0], -1.2, -0.1)])),
  })),
  expresses: stood(SETS.expresses, (ps) => holdUp(ps, {
    board: (p) => under('expresses-board', p, { floorY: TABLE_TOP }),
    seal: (p) => hoist('expresses-seal', p, p.pos[1] + p.radius - 0.03, p.pos[0], -0.45, p.pos[2] - p.thick / 2 + 0.014, 1.4, TABLE_TOP),
    ...Object.fromEntries(PROBES.map((_, i) => [`probe${i}`, (p) => under(`expresses-probe${i}`, p, { floorY: TABLE_TOP })])),
  })),
  tray: stood(SETS.tray, (ps) => holdUp(ps, {
    tray: (p) => legs('tray-tray', p, { inset: 0.4 }),
    'tweezer-a': (p) => [rod('tray-tweezer-pole', [-3.1, 2.3, -0.2], p), strut('tray-tweezer-arm', [-3.1, p.a[1], -0.2], p.a, p)],
    counter: (p) => [rod('tray-counter-pin', [p.pos[0], p.pos[1] - p.radius * 0.88, p.pos[2]], p)],
  })),
  sub: stood(SETS.sub, (ps) => holdUp(ps, {
    base: (p) => legs('sub-base', p, { inset: 0.4 }),
    axle: (p) => [-3.1, 3.1].map((x, k) => rod(`sub-axle-post${k}`, [x, p.a[1] - p.thick, p.a[2]], p, { floorY: BASE_TOP })),
    click: () => 'the click: a flash of gold that shows the setting holds, not a part of the machine',
  })),
};

// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({
  seals: [[0, [0, 0, 0], 7.6], [29.0, [0, 0.9, 0], 3.7]],
  expresses: [[0, [0, 0.2, 0], 8]],
  tray: [[0, [0.3, 0.1, 0], 7.6]],
  sub: [[0, [0, 0.2, 0], 7.2]],
});
export const PLAY = Object.freeze(phonedPlay(RAW, PHONE));

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Gödel\'s incompleteness theorems; Substitution (logic); Gödel numbering, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Substitution_(logic)',
  note: 'A deep dive of episode 12. Captions are original; every Gödel number, triple, substitution and count is computed; numerals too long to write are described by their length.',
});

const FORMULAS = ['a=a', "(a+a')=SSSS0", "~∃a:∃a':a''=(SSa·SSa')", 'a=S0', '~a=S0', "∀a:(a+a')=a'", 'S(a+0)=Sa', "∃a':a=SSa'", "(a·a)=a'", '~(S0·S0)=a\'',
  "∀a':(a+Sa')=S(a+a')", 'Sa=0', "∃a:(a+a)=a'", "(a+S0)=(S0+a)", "~∃a':a=(a'+a')", "a''=a'", 'SSa=SS0', "∀a:~Sa=a'", '(a·0)=0', "∃a'':(a+a'')=a'",
  'a=SSSS0', "(a+a)=(a'+a')", "~a''=a", "∀a:(a·S0)=a", "∃a:a=a'", 'SSSa=a', "(S0·a)=a", "~∃a:Sa=a'", "(a'+0)=a'", "∀a':a=a'"];
const TRIPLES = Array.from({ length: 50 }, (_, i) => { const f = FORMULAS[i % 30]; const k = i % 5; const right = toCodons(substitute(f, k)); const wrong = toCodons(substitute(f, k + 1)); return { f: toCodons(f), k, r: i % 2 ? wrong : right, truth: !(i % 2) || right === wrong }; });
export const PROOFS = Object.freeze({
  'godelnum.joshu': P('0=0 has number 666,111,666 and ~0=0 has 223,666,111,666; each META level holds the numeral of the last level\'s number, so its S-count grows by a power of ten at every one of twenty levels', () => {
    let cases = 0;
    cases += 1; if (G00 !== 666111666n || GN00 !== 223666111666n) return fail(cases, 'the numbers');
    cases += 1; if (numeral(30).length !== 31) return fail(cases, 'the numeral of 30');
    for (let k = 2; k <= 20; k += 1) { cases += 1; if (towerBound(k).tens !== towerBound(k - 1).tens + 1) return fail(cases, `level ${k}`); }
    return { ok: true, cases };
  }),
  'godelnum.express': P('turning out pq theorems for thirty steps stamps exactly the listed strings, each a theorem; strings that are no theorem are never stamped at any step', () => {
    let cases = 0;
    for (const s of LIST) { cases += 1; if (!isTheorem(s)) return fail(cases, s); }
    for (const s of PROBES) { cases += 1; if (!isTheorem(s) && confirmedBy(s, STEPS)) return fail(cases, s); }
    return { ok: true, cases };
  }),
  'godelnum.subst': P('for thirty formulas and numerals 0 to 4, swapping the free variables in the string equals splicing digits by powers of ten; the chapter\'s first triple checks and its second fails', () => {
    let cases = 0;
    for (const f of FORMULAS) for (let k = 0; k < 5; k += 1) { cases += 1; if (substByArithmetic(toCodons(f), k) !== godel(substitute(f, k))) return fail(cases, `${f} / ${k}`); }
    cases += 1; if (!C1.ok || C2.ok) return fail(cases, 'the printed triples');
    return { ok: true, cases };
  }, { cases: 151, domain: '30 formulas × numerals 0 to 4, and the two printed triples' }),
  'godelnum.sub': P('fifty triples of formula, number and result are decided by a bounded check, true exactly for the right substitution; a=a, 2, SS0=SS0 holds and SSS0, 2, S0 does not', () => {
    let cases = 0;
    for (const t of TRIPLES) { cases += 1; if (checkTriple(t.f, t.k, t.r).ok !== t.truth) return fail(cases, fromCodons(t.f)); }
    cases += 1; if (substitute(AA, 2) !== 'SS0=SS0' || substitute('SSS0', 2) === 'S0') return fail(cases, 'the two settings');
    return { ok: true, cases };
  }),
});

export const CAST = Object.freeze([
  part('a sentence that says "is a theorem"', 'fingerprint', 'wax', 'seals', 'a TNT sentence asserts that some number forms a proof-pair with a given one', 'a seal pressed into wax, each new seal pressed over a picture of the last', 'godelnum.joshu',
    'a seal says; it does not decide whether what it says is so'),
  part('expressing without representing', 'clay', 'wax', 'expresses', 'every theorem is eventually confirmed; a nontheorem is never refused', 'soft wax that takes every stamp pressed into it and refuses none', 'godelnum.express',
    'that TNT cannot represent theoremhood is stated here and proved later'),
  part('substitution in the number', 'movable type', 'iron', 'tray', 'swapping a free variable for a numeral is arithmetic on the Gödel number', 'tweezers swapping iron type in a tray', 'godelnum.subst',
    'a real numeral for such numbers would not fit any tray; we show the small cases'),
  part('SUB', 'lock', 'brass', 'sub', 'a relation of three numbers holds exactly for a true substitution', 'three brass wheels that click only at the right setting', 'godelnum.sub',
    'the TNT formula for SUB is never written out; only its behaviour is checked'),
]);

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: STOOD, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
