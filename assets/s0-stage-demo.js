/**
 * Builder's demo of the object layer (slice S0). Not a lesson and not linked from the app.
 *   ?subject=circuit|channel|synthase  &pose=object|diagram  &lift=0..1  &ids=a,b,c  &on=1  &open=1
 * window.__demo = { ready, loaded (ms to the first settled frame), measure(frames, dpr), teardown(times) } for the shot tool.
 */
import { createStage } from '../js/stage2/index.js';

const SECTION_VIEW = Object.freeze({
  diagramDir: [0, 0, 1], diagramUp: [0, 1, 0], objectDir: [0.36, 0.3, 0.88], objectUp: [0, 1, 0],
  ground: false, section: { normal: [0, 0, -1], at: [0, 0, 0], size: 24, travel: 16 },
});

const SPECS = Object.freeze({
  circuit: {
    parts: [
      { id: 'board', part: 'board' },
      { id: 'battery', part: 'battery' }, { id: 'switch', part: 'switch-knife' },
      { id: 'resistor', part: 'resistor' }, { id: 'lamp', part: 'lamp' },
      { id: 'w1', part: 'wire', params: { colour: 0xb8322a, bulge: [-1.4, 0, 0] } },
      { id: 'w2', part: 'wire', params: { colour: 0xb8322a, bulge: [0, 0, 1.6] } },
      { id: 'w3', part: 'wire', params: { colour: 0x222326, bulge: [1.5, 0, 0] } },
      { id: 'w4', part: 'wire', params: { colour: 0x222326, bulge: [0, 0, -1.6] } },
    ],
    joins: [
      { a: 'board.nw', b: 'battery.base' }, { a: 'board.sw', b: 'switch.base' },
      { a: 'board.ne', b: 'resistor.base' }, { a: 'board.se', b: 'lamp.base' },
      { a: 'w1.a', b: 'battery.plus' }, { a: 'w1.b', b: 'switch.a' },
      { a: 'w2.a', b: 'switch.b' }, { a: 'w2.b', b: 'lamp.a' },
      { a: 'w3.a', b: 'lamp.b' }, { a: 'w3.b', b: 'resistor.a' },
      { a: 'w4.a', b: 'resistor.b' }, { a: 'w4.b', b: 'battery.minus' },
    ],
    tokens: [{ id: 'current', kind: 'current', along: ['w1', 'w2', 'w3', 'w4'] }],
  },
  channel: {
    parts: [{ id: 'membrane', part: 'bilayer', params: { x0: -7, x1: 7, z0: -6, z1: 0.4, slots: { s: [0, 0] } } }, { id: 'channel', part: 'kcsa' }],
    joins: [{ a: 'membrane.s', b: 'channel.mid' }],
    view: SECTION_VIEW,
  },
  synthase: {
    parts: [{ id: 'membrane', part: 'bilayer', params: { x0: -8, x1: 8, z0: -6, z1: 0.4, slots: { s: [0, 0] } } }, { id: 'synthase', part: 'atp-synthase' }],
    joins: [{ a: 'membrane.s', b: 'synthase.mid' }],
    view: SECTION_VIEW,
  },
});

const query = new URLSearchParams(location.search);
const subject = SPECS[query.get('subject')] ? query.get('subject') : 'circuit';
const spec = SPECS[subject];
const canvas = document.getElementById('stage');
document.documentElement.style.height = '100%';
Object.assign(document.body.style, { margin: '0', height: '100%', background: 'linear-gradient(#f3ecdc, #e6dcc6)', overflow: 'hidden' });
Object.assign(canvas.style, { display: 'block', width: '100vw', height: '100vh' });

async function start() {
  const stage = await createStage(canvas, { safeRect: null });
  const inset = () => ({ x: innerWidth * 0.06, y: innerHeight * 0.06, w: innerWidth * 0.88, h: innerHeight * 0.88 });
  stage.setSafeRect(inset());
  await stage.load(spec);
  const all = [...spec.parts.map((p) => p.id), ...(spec.tokens ?? []).map((t) => t.id)];
  const ids = query.get('ids') ? query.get('ids').split(',').filter(Boolean) : all;
  stage.show(ids);
  if (subject === 'circuit') {
    const open = query.get('open') === '1';
    const on = query.get('on') === '1' && !open;
    if (ids.includes('switch')) stage.set('switch', { closed: !open, instant: true });
    if (ids.includes('lamp')) stage.set('lamp', { glow: on ? 1 : 0, instant: true });
    if (ids.includes('current')) stage.set('current', { on, instant: true });
  }
  stage.pose(query.get('pose') === 'diagram' ? 'diagram' : 'object', query.has('lift') ? Number(query.get('lift')) : undefined);
  addEventListener('resize', () => stage.setSafeRect(inset()));
  stage.onPick(({ id }) => { document.title = `picked: ${id}`; });
  return stage;
}

const t0 = performance.now();
const ready = start();
const loaded = ready.then(async (stage) => { await stage.settled(4000); return Math.round(performance.now() - t0); });

/** Create a stage on a fresh canvas, load the circuit, draw it, and dispose it: `times` times, then once more and keep it. */
async function teardown(times) {
  const make = async () => {
    const c = document.createElement('canvas');
    Object.assign(c.style, { position: 'fixed', left: '0', top: '0', width: '480px', height: '300px', visibility: 'hidden' });
    document.body.append(c);
    const stage = await createStage(c, { safeRect: null });
    await stage.load(SPECS.circuit);
    stage.show([...SPECS.circuit.parts.map((p) => p.id), 'current']);
    stage.pose('object');
    return { c, stage };
  };
  const errors = [];
  for (let i = 0; i < times; i += 1) {
    try {
      const { c, stage } = await make();
      stage.onError((e) => errors.push(`frame ${i}: ${e.message}`));
      stage.framing();
      stage.dispose();
      c.remove();
    } catch (error) { errors.push(`round ${i}: ${error.message}`); }
  }
  const last = await make();
  const framing = last.stage.framing();
  const info = last.stage.info();
  last.stage.dispose();
  last.c.remove();
  return { rounds: times, errors, lastFill: framing.fill, lastEmpty: framing.empty, lastTriangles: info.triangles };
}

window.__demo = {
  ready,
  loaded,
  teardown,
  async measure(frames, dpr) {
    const stage = await ready;
    const times = [];
    for (let i = 0; i < frames; i += 1) times.push(stage.measure(dpr));
    times.sort((a, b) => a - b);
    const mean = times.reduce((a, b) => a + b, 0) / times.length;
    return { mean, p95: times[Math.floor(times.length * 0.95)], max: times[times.length - 1], ...stage.info() };
  },
};
ready.catch((error) => { document.title = `error: ${error.message}`; });
