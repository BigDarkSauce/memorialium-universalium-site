// Figure 2: a proton gradient built and spent, as a schematic cross-section linked to two graphs.
// The bars and the trace are counted from the proton dots themselves (which side of the membrane each is on).
import { P, mulberry32 } from './engine.js';
import { membrane, pump, synthaseStator, ring, proton, atp } from './glyphs.js';

const MEM_Y = 390, MEM_X = 650, MEM_W = 460, PX = 540, SX = 770, TOTAL = 18, C_RING = 14;
const rnd = mulberry32(7);
const jit = (a) => (rnd() - 0.5) * 2 * a;
const lumenSlot = Array.from({ length: TOTAL }, (_, k) => ({ x: 492 + (k % 6) * 72 + jit(12), y: 215 + Math.floor(k / 6) * 44 + jit(8) }));
const stromaSlot = Array.from({ length: TOTAL }, (_, k) => ({ x: 440 + (k % 6) * 45 + jit(7), y: 472 + Math.floor(k / 6) * 50 + jit(7) }));
const GAP_PUMP = [PX - MEM_X - 38, PX - MEM_X + 38], GAP_SYN = [SX - MEM_X - 68, SX - MEM_X + 40];

const up = (k, at, dur) => ({ op: 'move', id: `h.${k}`, at, dur, path: [[PX, MEM_Y + 56], [PX, MEM_Y - 54], [lumenSlot[k].x, lumenSlot[k].y]] });
const down = (k, at, dur) => ({ op: 'move', id: `h.${k}`, at, dur, path: [[SX - 44, MEM_Y - 46], [SX - 44, MEM_Y - 7], [SX - 48, MEM_Y + 9], [SX - 48, MEM_Y + 44], [stromaSlot[k].x, stromaSlot[k].y]] });

const BAR_BASE = 340, PER = 9, BX = [985, 1075], BW = 54, TR = { x: 975, y: 640, w: 255, h: 180 };
const label = (id, x, y, text, extra = {}) => ({ op: 'create', id, kind: 'text', props: { x, y, text, size: 13, fill: P.ink3, track: 0.6, ...extra }, dur: 0.3 });

export const scene = {
  name: 'Proton gradient',
  view: '150 100 1110 694',
  trackers: { turn: 0 },
  beats: [
    { title: 'A membrane, two sides', body: 'The thylakoid membrane separates the lumen from the stroma. Protons start mostly in the stroma.',
      ops: [
        { op: 'create', id: 'mem', kind: 'g', props: { x: MEM_X, y: MEM_Y, children: membrane(MEM_W), key: 'm0', z: 1 }, dur: 0.4 },
        label('lab.lumen', 490, 172, 'LUMEN'), label('lab.stroma', 430, 650, 'STROMA'), label('lab.mem', 408, MEM_Y + 4, 'MEMBRANE', { anchor: 'end' }),
        ...Array.from({ length: TOTAL }, (_, k) => { const s = k < 16 ? stromaSlot[k] : lumenSlot[k]; return { op: 'create', id: `h.${k}`, kind: 'g', at: 0.3 + (k / TOTAL) * 0.5, dur: 0.2, props: { x: s.x, y: s.y, children: proton(), z: 4 } }; }),
      ] },
    { title: 'A pump with a channel', body: 'A protein spans the membrane. Its channel is the only way through here.',
      ops: [
        { op: 'move', id: 'mem', to: { children: membrane(MEM_W, [GAP_PUMP]), key: 'm1' }, dur: 0.4 },
        { op: 'create', id: 'pump', kind: 'g', fromPos: { x: PX, y: MEM_Y - 70 }, props: { x: PX, y: MEM_Y, children: pump(), z: 2 }, at: 0.2, dur: 0.6 },
        label('lab.pump', PX, MEM_Y - 66, 'PROTON PUMP', { anchor: 'middle', fill: P.verdigris, weight: 600 }),
      ] },
    { title: 'Light drives the pump', body: 'Each proton is pushed up the channel into the lumen. The bars count both sides.',
      ops: [
        label('bars.t', BX[0] - 10, 152, 'PROTONS ON EACH SIDE'),
        { op: 'create', id: 'bars.base', kind: 'line', props: { x: BX[0] - 14, y: BAR_BASE, x2: BX[1] + BW + 14, y2: BAR_BASE, stroke: P.ink, sw: 1.6 }, dur: 0.2 },
        { op: 'create', id: 'bar.l', kind: 'rect', props: { x: BX[0], y: BAR_BASE, w: BW, h: 0, fill: P.madder, rx: 2 }, dur: 0.2 },
        { op: 'create', id: 'bar.s', kind: 'rect', props: { x: BX[1], y: BAR_BASE, w: BW, h: 0, fill: '#d79a88', rx: 2 }, dur: 0.2 },
        { op: 'create', id: 'bar.l.n', kind: 'text', props: { x: BX[0] + BW / 2, y: BAR_BASE, text: '', anchor: 'middle', size: 18, weight: 700, fill: P.madder }, dur: 0.2 },
        { op: 'create', id: 'bar.s.n', kind: 'text', props: { x: BX[1] + BW / 2, y: BAR_BASE, text: '', anchor: 'middle', size: 18, weight: 700, fill: P.madder }, dur: 0.2 },
        label('bar.l.t', BX[0] + BW / 2, BAR_BASE + 20, 'lumen', { anchor: 'middle', track: 0 }), label('bar.s.t', BX[1] + BW / 2, BAR_BASE + 20, 'stroma', { anchor: 'middle', track: 0 }),
        label('tr.t', TR.x, TR.y - TR.h - 16, 'LUMEN CROWD OVER TIME'),
        { op: 'create', id: 'tr.ax', kind: 'path', props: { d: `M${TR.x} ${TR.y - TR.h} V${TR.y} H${TR.x + TR.w}`, stroke: P.ink, sw: 1.6 }, dur: 0.2 },
        { op: 'create', id: 'tr.ticks', kind: 'g', props: { x: 0, y: 0, children: [0, 9, 18].map((v) => ({ kind: 'text', x: TR.x - 8, y: TR.y - v * 10 + 4, text: String(v), anchor: 'end', size: 12, fill: P.ink3 })) }, dur: 0.2 },
        { op: 'create', id: 'tr.line', kind: 'path', props: { d: 'M0 0', stroke: P.madder, sw: 2.6, join: 'round', cap: 'round' }, dur: 0.2 },
        { op: 'create', id: 'tr.dot', kind: 'circle', props: { x: TR.x, y: TR.y, r: 5, fill: P.madder }, dur: 0.2 },
        ...[0, 1, 2, 3, 4, 5].map((k) => up(k, 0.2 + k * 0.1, 0.3)),
      ] },
    { title: 'The crowd builds', body: 'Fourteen pumped. The lumen is crowded and the stroma nearly empty: a gradient.',
      ops: [6, 7, 8, 9, 10, 11, 12, 13].map((k, i) => up(k, i * 0.09, 0.3)) },
    { title: 'A second machine', body: 'ATP synthase: a ring that can turn, a stalk through its middle, and a head held still by an arm.',
      ops: [
        { op: 'move', id: 'mem', to: { children: membrane(MEM_W, [GAP_PUMP, GAP_SYN]), key: 'm2' }, dur: 0.4 },
        { op: 'create', id: 'syn.rotor', kind: 'g', fromPos: { x: SX, y: MEM_Y + 60 }, props: { x: SX, y: MEM_Y, children: ring(0, C_RING), key: 'r0', z: 2 }, at: 0.2, dur: 0.6 },
        { op: 'create', id: 'syn.stator', kind: 'g', fromPos: { x: SX, y: MEM_Y + 60 }, props: { x: SX, y: MEM_Y, children: synthaseStator(), z: 3 }, at: 0.2, dur: 0.6 },
        label('lab.ring', SX + 46, MEM_Y - 40, 'ring of 14', { fill: P.indigo, weight: 600, track: 0 }),
        label('lab.head', SX + 52, MEM_Y + 128, 'head', { fill: '#8f6c1c', weight: 600, track: 0 }),
        label('lab.arm', SX - 62, MEM_Y + 84, 'arm', { anchor: 'end', fill: P.sap, weight: 600, track: 0 }),
      ] },
    { title: 'The crowd turns the ring', body: 'Protons can leave only through the ring. Fourteen pass, the ring turns once, the head makes three ATP.',
      ops: [
        ...Array.from({ length: 14 }, (_, k) => down(k, k * 0.058, 0.24)),
        { op: 'set', tracker: 'turn', to: 2 * Math.PI, dur: 1 },
        ...[0, 1, 2].map((i) => ({ op: 'create', id: `atp.${i}`, kind: 'g', fromPos: { x: SX, y: MEM_Y + 122 }, at: 0.3 + i * 0.3, dur: 0.1,
          props: { x: SX + 88, y: MEM_Y + 180 + i * 30, children: [...atp(), { kind: 'text', x: 38, y: 5, text: 'ATP', size: 13, weight: 700, fill: P.ink2 }], z: 5 } })),
      ] },
    { title: 'Spent and rebuilt', body: 'Light keeps pumping. One machine spends the gradient; the other rebuilds it.',
      ops: [0, 1, 2, 3, 4, 5, 6, 7].map((k, i) => up(k, i * 0.09, 0.3)) },
  ],
  derive(state, ctx) {
    const { objs, trackers } = state;
    const count = (s) => { let c = 0; for (const [id, o] of s.objs) if (id.startsWith('h.') && o.y < MEM_Y) c++; return c; };
    const set = (id, patch) => { const o = objs.get(id); if (o) objs.set(id, { ...o, ...patch }); };
    const lumen = count(state), stroma = TOTAL - lumen;
    set('bar.l', { y: BAR_BASE - lumen * PER, h: lumen * PER }); set('bar.s', { y: BAR_BASE - stroma * PER, h: stroma * PER });
    set('bar.l.n', { y: BAR_BASE - lumen * PER - 8, text: String(lumen) }); set('bar.s.n', { y: BAR_BASE - stroma * PER - 8, text: String(stroma) });
    set('syn.rotor', { children: ring(trackers.turn, C_RING), key: `r${trackers.turn.toFixed(3)}` });
    if (objs.has('tr.line')) {
      const FIRST = 2, SPAN = scene.beats.length - FIRST; let d = '', last = [TR.x, TR.y];
      const px = (j, tt, c) => [TR.x + ((j - FIRST + tt) / SPAN) * TR.w, TR.y - c * 10];
      for (let j = FIRST; j <= ctx.i; j++) {
        for (let q = 0; q <= 20; q++) {
          const tt = q / 20; if (j === ctx.i && tt > ctx.t) break;
          const key = `${j}:${q}`; if (!traceCache.has(key)) traceCache.set(key, count(ctx.at(j, tt)));
          last = px(j, tt, traceCache.get(key)); d += `${d ? 'L' : 'M'}${last[0].toFixed(1)} ${last[1].toFixed(1)}`;
        }
      }
      last = px(ctx.i, ctx.t, lumen); d += `${d ? 'L' : 'M'}${last[0].toFixed(1)} ${last[1].toFixed(1)}`;
      set('tr.line', { d }); set('tr.dot', { x: last[0], y: last[1] });
    }
  },
};
const traceCache = new Map();
