/**
 * Builder's demo of the object layer for slice S1. Not a lesson and not linked from the app.
 *
 *   ?subject=thylakoid|synthase|circuit   &ids=a,b,c (default: everything)   &pose=object|diagram   &lift=0..1
 *   &close=0..1  &slice=0..1 (the b6f slice)  &run=1 (tokens run)  &turning=1 (the rotor turns)
 *   &rot=yaw,pitch (degrees)  &fit=bottom  &inset=0..0.4 (safe rectangle margin, share of the frame)
 *
 * window.__demo = { ready, spec, measure(frames, dpr), stage } for the shot tool.
 */
import { createStage } from '../js/stage2/index.js';

const SECTION_VIEW = Object.freeze({
  diagramDir: [0, 0, 1], diagramUp: [0, 1, 0], objectDir: [0.36, 0.3, 0.88], objectUp: [0, 1, 0],
  ground: false, section: { normal: [0, 0, -1], at: [0, 0, 0], size: 80, travel: 16 },
});

const MEMBRANE = { x0: -32, x1: 32, z0: -3.6, z1: 0.4, slots: { psii: [-19, 0], b6f: [0, 0], synthase: [19, 0] }, sides: { above: 'lumen', below: 'stroma' } };

const SPECS = Object.freeze({
  thylakoid: {
    parts: [
      { id: 'membrane', part: 'bilayer', params: MEMBRANE },
      { id: 'psii', part: 'psii' }, { id: 'b6f', part: 'cytb6f' }, { id: 'synthase', part: 'atp-synthase' },
    ],
    joins: [{ a: 'membrane.psii', b: 'psii.mid' }, { a: 'membrane.b6f', b: 'b6f.mid' }, { a: 'membrane.synthase', b: 'synthase.mid' }],
    features: [
      { id: 'oec', of: 'psii', site: 'oec' }, { id: 'p680', of: 'psii', site: 'p680' }, { id: 'qb', of: 'psii', site: 'qb' },
      { id: 'qo', of: 'b6f', site: 'qo' }, { id: 'qi', of: 'b6f', site: 'qi' }, { id: 'fes', of: 'b6f', site: 'fes' }, { id: 'heme-f', of: 'b6f', site: 'hemeF' },
      { id: 'carriers', of: 'synthase', site: 'proton-carriers' }, { id: 'nucleotides', of: 'synthase', site: 'nucleotide-sites' },
    ],
    tokens: [
      { id: 'light', kind: 'photon', along: ['psii.light'] },
      { id: 'electrons', kind: 'electron', along: ['psii.electron'] },
      { id: 'quinol', kind: 'plastoquinone', along: ['psii.quinol-out', 'b6f.quinol-in'] },
      { id: 'h-water', kind: 'proton', along: ['psii.release'] },
      { id: 'h-pump', kind: 'proton', along: ['b6f.pump'] },
      { id: 'h-synthase', kind: 'proton', along: ['synthase.through'] },
      { id: 'atp', kind: 'atp', along: ['synthase.atp-out'] },
      { id: 'lumen-h', kind: 'proton', in: 'membrane.lumen', max: 90 },
      { id: 'stroma-h', kind: 'proton', in: 'membrane.stroma', max: 40, seed: 11 },
    ],
    lifts: [{ kind: 'close', strip: 'membrane' }, { id: 'slice', kind: 'slice', body: 'b6f', normal: [0, 0, -1], children: ['qo', 'qi'] }],
    view: SECTION_VIEW,
  },
  synthase: {
    parts: [{ id: 'membrane', part: 'bilayer', params: { x0: -8, x1: 8, z0: -6, z1: 0.4, slots: { s: [0, 0] } } }, { id: 'synthase', part: 'atp-synthase' }],
    joins: [{ a: 'membrane.s', b: 'synthase.mid' }],
    features: [{ id: 'nucleotides', of: 'synthase', site: 'nucleotide-sites' }, { id: 'carriers', of: 'synthase', site: 'proton-carriers' }],
    tokens: [{ id: 'h-synthase', kind: 'proton', along: ['synthase.through'] }],
    view: { ...SECTION_VIEW, section: { normal: [0, 0, -1], at: [0, 0, 0], size: 24, travel: 16 } },
  },
  circuit: {
    parts: [
      { id: 'board', part: 'board' }, { id: 'battery', part: 'battery' }, { id: 'switch', part: 'switch-knife' },
      { id: 'resistor', part: 'resistor' }, { id: 'lamp', part: 'lamp' },
      { id: 'w1', part: 'wire', params: { tone: 'red', bulge: [-1.4, 0, 0] } }, { id: 'w2', part: 'wire', params: { tone: 'red', bulge: [0, 0, 1.6] } },
      { id: 'w3', part: 'wire', params: { bulge: [1.5, 0, 0] } }, { id: 'w4', part: 'wire', params: { bulge: [0, 0, -1.6] } },
    ],
    joins: [
      { a: 'board.nw', b: 'battery.base' }, { a: 'board.sw', b: 'switch.base' }, { a: 'board.ne', b: 'resistor.base' }, { a: 'board.se', b: 'lamp.base' },
      { a: 'w1.a', b: 'battery.plus' }, { a: 'w1.b', b: 'switch.a' }, { a: 'w2.a', b: 'switch.b' }, { a: 'w2.b', b: 'lamp.a' },
      { a: 'w3.a', b: 'lamp.b' }, { a: 'w3.b', b: 'resistor.a' }, { a: 'w4.a', b: 'resistor.b' }, { a: 'w4.b', b: 'battery.minus' },
    ],
    tokens: [{ id: 'current', kind: 'current', along: ['w1', 'w2', 'w3', 'w4'] }],
  },
});

const query = new URLSearchParams(location.search);
const subject = Object.hasOwn(SPECS, query.get('subject') ?? '') ? query.get('subject') : 'thylakoid';
const spec = SPECS[subject];
const canvas = document.getElementById('stage');
const number = (key, fallback) => (query.has(key) && Number.isFinite(Number(query.get(key))) ? Number(query.get(key)) : fallback);
document.documentElement.style.height = '100%';
Object.assign(document.body.style, { margin: '0', height: '100%', background: 'linear-gradient(#f3ecdc, #e6dcc6)', overflow: 'hidden' });
Object.assign(canvas.style, { display: 'block', width: '100vw', height: '100vh', touchAction: 'none' });

async function start() {
  const stage = await createStage(canvas, { safeRect: null });
  const margin = Math.max(0, Math.min(0.4, number('inset', 0.05)));
  const inset = () => ({ x: innerWidth * margin, y: innerHeight * margin, w: innerWidth * (1 - 2 * margin), h: innerHeight * (1 - 2 * margin) });
  const fit = query.get('fit') === 'bottom' ? 'bottom' : 'centre';
  stage.setSafeRect(inset(), { fit });
  await stage.load(spec);
  const all = [...spec.parts, ...(spec.tokens ?? []), ...(spec.features ?? [])].map((p) => p.id);
  const ids = query.get('ids') ? query.get('ids').split(',').filter(Boolean) : all;
  stage.show(ids);
  const running = query.get('run') === '1';
  for (const t of spec.tokens ?? []) {
    if (!ids.includes(t.id)) continue;
    if (t.in !== undefined) stage.set(t.id, { count: running ? Math.round((t.max ?? 60) * (t.in.endsWith('lumen') ? 1 : 0.3)) : 0, instant: true });
    else stage.set(t.id, { running, instant: true });
  }
  if (subject === 'circuit') {
    stage.set('switch', { closed: true, instant: true });
    stage.set('lamp', { glow: running ? 1 : 0, instant: true });
  }
  if (query.get('turning') === '1' && ids.includes('synthase')) stage.set('synthase', { turning: true });
  // &look=psii:0.4,membrane:1 (realism per body, 0 diagram .. 1 real); &look=all:0.5 sets every body that has two looks
  for (const pair of (query.get('look') ?? '').split(',').filter(Boolean)) {
    const [id, value] = pair.split(':');
    for (const l of id === 'all' ? stage.looks() : [{ id }]) stage.look(l.id, Number(value));
  }
  stage.pose(query.get('pose') === 'diagram' ? 'diagram' : 'object', query.has('lift') ? number('lift', 1) : undefined);
  for (const lift of stage.lifts()) {
    if (query.has(lift.id)) stage.lift(lift.id, number(lift.id, 0));
  }
  if (query.has('rot')) { const [yaw, pitch] = query.get('rot').split(',').map(Number); stage.rotate(yaw || 0, pitch || 0); }
  addEventListener('resize', () => stage.setSafeRect(inset(), { fit }));
  stage.onPick(({ id }) => { document.title = `picked: ${id}`; });
  stage.onError((error) => { document.title = `error: ${error.message}`; });
  return stage;
}

const ready = start();
window.__demo = {
  ready,
  spec,
  async measure(frames, dpr) {
    const stage = await ready;
    const times = [];
    for (let i = 0; i < frames; i += 1) times.push(stage.measure(dpr));
    times.sort((a, b) => a - b);
    return { mean: times.reduce((a, b) => a + b, 0) / times.length, p95: times[Math.floor(times.length * 0.95)], max: times[times.length - 1], ...stage.info() };
  },
};
ready.catch((error) => { document.title = `error: ${error.message}`; });
