/**
 * Pattern B7 on the room's 3D stage (docs/rebuild/PATTERN-CONTRACT.md section 5). Pure.
 *
 * Each circuit of the lesson's model is built on a board of its own from real parts (`js/parts`: battery,
 * resistor, meter, fuse, wire), seated at the board's corner ports in loop order and wired port to port by
 * the join solver; the boards stand side by side and the camera frames the one a node shows. Until every
 * wire of the loop is joined the circuit is the flat schematic (the diagram pose); once joined it rises into
 * the object (plan 3.5). Current runs as beads only round a closed loop. A misassembly is drawn on the object:
 * an open fuse shows its melted link, a short is a jumper wire across the part it bypasses.
 *
 *   stageSpecOf(lesson)     -> { parts, joins, tokens, features, lifts, root }   for startStage
 *   stageFrame(lesson, st)  -> { ids, sets, tokens, tags, notes, pose, lift, lifts, focus }   st = stateFor(...)
 *   stageFacts(lesson)      -> { membrane, seated, flows, notes, outlines }   what the room's stage view reads
 *   boardOf(circuitId), bodyOf(circuitId, partId)   the stage ids
 */
import { SIZE } from '../../parts/board/ports.js';
import { caseOf, circuitOf, simulate, toNumber } from './model.js';

const list = (v) => (Array.isArray(v) ? v : []);
const safe = (s) => String(s).replace(/[^A-Za-z0-9_-]/g, '_');

/** Corner ports of a board, in the order a loop runs round it (as the S0 circuit is laid out). */
const SLOTS = Object.freeze(['nw', 'sw', 'se', 'ne']);
const PART_OF = Object.freeze({ source: 'battery', resistor: 'resistor', meter: 'meter', fuse: 'fuse' });
/** Where current enters and leaves a part. */
const IN = (kind) => (kind === 'source' ? 'minus' : 'a');
const OUT = (kind) => (kind === 'source' ? 'plus' : 'b');
/** Boards stand this far apart, centre to centre (the east and west ports of a board). */
const SPACING = SIZE.w + 6;
/** Full scale of the meter's dial, in amperes: a reading is drawn as a share of it. */
const FULL_SCALE_A = 4;

export const boardOf = (circuit) => `bd-${safe(circuit)}`;
export const bodyOf = (circuit, part) => `${safe(circuit)}-${safe(part)}`;
const wireOf = (circuit, i) => `w-${safe(circuit)}-${i}`;
const shortOf = (circuit) => `w-${safe(circuit)}-short`;
const currentOf = (circuit) => `cur-${safe(circuit)}`;

/** The part a case shorts, where the lesson has one and a jumper can be drawn across it (a two-post resistor). */
function shortedPart(model, circuit) {
  const k = list(model.cases).find((c) => c.circuit === circuit.id && c.fault?.kind === 'short');
  const part = k && list(circuit.parts).find((p) => p.id === k.fault.part);
  return part?.kind === 'resistor' ? part.id : null;
}

/**
 * @param {object} lesson a B7 lesson (mu-assembly/1 model)
 * @returns {{ parts: object[], joins: object[], tokens: object[], features: object[], lifts: object[], root: string }}
 */
export function stageSpecOf(lesson) {
  const circuits = list(lesson.model?.circuits);
  const parts = [];
  const joins = [];
  const tokens = [];
  circuits.forEach((c, i) => {
    const board = boardOf(c.id);
    parts.push({ id: board, part: 'board' });
    if (i > 0) joins.push({ a: `${board}.west`, b: `${boardOf(circuits[i - 1].id)}.east` });
    const loop = list(c.parts);
    if (loop.length > SLOTS.length) throw new RangeError(`circuit "${c.id}": a board seats at most ${SLOTS.length} parts`);
    loop.forEach((p, j) => {
      const part = PART_OF[p.kind];
      if (!part) throw new RangeError(`circuit "${c.id}": no stage part for a "${p.kind}"`);
      // The source's own voltage is printed on the cell where the document states one; else the cell is unmarked.
      const mark = p.kind === 'source' ? { mark: c.volts && Number.isFinite(c.volts.value) ? `${c.volts.value} V` : '' } : undefined;
      parts.push({ id: bodyOf(c.id, p.id), part, ...(mark ? { params: mark } : {}) });
      joins.push({ a: `${bodyOf(c.id, p.id)}.base`, b: `${board}.${SLOTS[j]}` });
    });
    const centre = [SPACING * i, 0];
    const wires = loop.map((p, j) => {
      const next = loop[(j + 1) % loop.length];
      const id = wireOf(c.id, j);
      parts.push({ id, part: 'wire', params: { tone: j % 2 ? 'black' : 'red', centre } });
      joins.push({ a: `${id}.a`, b: `${bodyOf(c.id, p.id)}.${OUT(p.kind)}` }, { a: `${id}.b`, b: `${bodyOf(c.id, next.id)}.${IN(next.kind)}` });
      return id;
    });
    tokens.push({ id: currentOf(c.id), kind: 'bead', along: wires });
    const shorted = shortedPart(lesson.model, c);
    if (shorted) {
      const id = shortOf(c.id);
      parts.push({ id, part: 'wire', params: { tone: 'yellow', centre, bulge: [0, 1.2, -1.6] } });
      joins.push({ a: `${id}.a`, b: `${bodyOf(c.id, shorted)}.a2` }, { a: `${id}.b`, b: `${bodyOf(c.id, shorted)}.b2` });
    }
  });
  return { parts, joins, tokens, features: [], lifts: [], root: circuits.length ? boardOf(circuits[0].id) : undefined };
}

/** Which body a reading stands beside: a part's own reading at that part, the current at the meter (or the
 *  fuse, or the source), the whole loop's figures at the source. */
function bodyOfReading(c, id) {
  const [, part] = id.split('.');
  if (part && list(c.parts).some((p) => p.id === part)) return bodyOf(c.id, part);
  const at = (kind) => list(c.parts).find((p) => p.kind === kind)?.id;
  if (id === 'current') return bodyOf(c.id, at('meter') ?? at('fuse') ?? at('source'));
  return bodyOf(c.id, at('source'));
}

const say = (lesson, lang, key) => lesson.strings?.[lang]?.[key] ?? lesson.strings?.en?.[key] ?? key;

/**
 * What the stage shows for the state figure.js would draw (state.js stateFor): one circuit, as far as it is
 * joined; the readings the state shows, beside their parts; the fault where the state marks it.
 * @param {object} lesson
 * @param {object} st stateFor(...)
 */
export function stageFrame(lesson, st) {
  const k = caseOf(lesson.model, st.case);
  const c = circuitOf(lesson.model, k.circuit);
  const loop = list(c.parts);
  const board = boardOf(c.id);
  const partIds = loop.map((p) => bodyOf(c.id, p.id));
  const joined = list(st.wires).map((w, i) => (w.joined ? wireOf(c.id, i) : null)).filter(Boolean);
  const assembled = joined.length === loop.length;
  const marked = new Map(list(st.parts).filter((p) => p.fault).map((p) => [p.id, p.fault]));
  const shorted = [...marked].find(([, kind]) => kind === 'short')?.[0];
  const sim = simulate(lesson.model, k.id);
  const flowing = assembled && sim.current !== null && toNumber(sim.current) > 0;
  const current = currentOf(c.id);
  const ids = [board, ...partIds, ...joined, ...(shorted && shortedPart(lesson.model, c) === shorted ? [shortOf(c.id)] : []), ...(assembled ? [current] : [])];
  const sets = {};
  for (const p of loop) {
    if (p.kind === 'fuse') sets[bodyOf(c.id, p.id)] = { open: marked.get(p.id) === 'open' };
    if (p.kind === 'meter') {
      const shown = list(st.readouts).some((r) => r.id === 'current' && !r.hidden);
      sets[bodyOf(c.id, p.id)] = { needle: shown && assembled, reading: shown && sim.current !== null ? Math.min(1, toNumber(sim.current) / FULL_SCALE_A) : 0 };
    }
  }
  const tags = [
    ...list(st.readouts).filter((r) => !r.hidden && assembled).map((r) => ({ id: bodyOfReading(c, r.id), text: `${r.label}: ${r.value}` })),
    ...[...marked].filter(([id]) => list(st.parts).some((p) => p.id === id)).map(([id, kind]) => ({ id: bodyOf(c.id, id), text: say(lesson, st.lang, kind === 'short' ? 'read.short' : 'read.open') })),
  ];
  // Two readings at one body would fight for one place: they share a tag.
  const merged = [];
  for (const t of tags) {
    const same = merged.find((m) => m.id === t.id);
    if (same) same.text = `${same.text}; ${t.text}`; else merged.push({ ...t });
  }
  const notes = st.ledger ? [{ id: bodyOf(c.id, shorted ?? loop[0].id), text: `${st.ledger.title}. ${st.ledger.lines.join('; ')}` }] : [];
  return {
    ids, sets, tokens: { [current]: { running: flowing } }, tags: merged, notes,
    // The camera frames the parts and their wires; the board's wide margin runs out past the frame.
    pose: assembled ? 'object' : 'diagram', lift: null, lifts: [], focus: [...partIds, ...joined],
  };
}

/** Compiled facts the room's stage view reads: no membrane; every part, named by its own id in the model. */
export function stageFacts(lesson) {
  const circuits = list(lesson.model?.circuits);
  return {
    membrane: null,
    seated: circuits.flatMap((c) => list(c.parts).map((p) => ({ id: bodyOf(c.id, p.id), entity: p.id, outline: false }))),
    flows: circuits.map((c) => ({ id: currentOf(c.id) })),
    notes: [], outlines: [],
  };
}
