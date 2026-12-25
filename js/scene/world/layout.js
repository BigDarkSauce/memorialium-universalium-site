// PlaceRef words to positions (research note 18, B.1): the runtime's own small solver, used when
// js/core/scene does not supply resolvePlaces, and for the targets of `move` at run time.
// Pure: no DOM, no three.js. z is up; the reader stands at -y, so "front" is -y and "back" is +y.
//
//   resolveAll(actors, shapes) -> { id: { pos:[x,y,z], rot } }
//   resolveOne(ref, actorId, shapes, poses) -> { pos, rot } | null
//   shapes = { id: { footprint:{ w, d, r }, height, sockets:{ name:{ pos, rot } } } }

const NAMED = Object.freeze({ centre: [0, 0], center: [0, 0], left: [-1, 0], right: [1, 0], back: [0, 1], front: [0, -1] });
const FREE_ORDER = ['centre', 'left', 'right', 'back', 'front'];

function parse(ref) {
  if (typeof ref !== 'string') return null;
  const m = /^(on|in|ring|row|grid):(.+)$/.exec(ref.trim());
  if (!m) return Object.hasOwn(NAMED, ref.trim()) ? { kind: 'named', name: ref.trim() } : null;
  if (m[1] === 'on' || m[1] === 'in') return { kind: m[1], host: m[2] };
  const f = /^(\d+)\s*\/\s*(\d+)$/.exec(m[2]);
  return f ? { kind: m[1], i: Number(f[1]), n: Math.max(1, Number(f[2])) } : null;
}

/** The pitch between neighbours: the widest footprint with air round it. */
export function pitchOf(shapes) {
  let widest = 0;
  for (const s of Object.values(shapes)) widest = Math.max(widest, s.footprint.w, s.footprint.d);
  return (widest || 1) * 1.3;
}

function ground(p, pitch) {
  if (p.kind === 'named') return [NAMED[p.name][0] * pitch, NAMED[p.name][1] * pitch, 0];
  // i counts from 1 in authored refs ("ring:1/6"); 0 is accepted as the first as well
  const i = Math.max(0, p.i >= 1 ? p.i - 1 : 0) % p.n;
  if (p.kind === 'ring') {
    const r = Math.max(pitch, (pitch * p.n) / (2 * Math.PI));
    const a = -Math.PI / 2 - (2 * Math.PI * i) / p.n;
    return [Math.cos(a) * r, Math.sin(a) * r, 0];
  }
  if (p.kind === 'row') return [(i - (p.n - 1) / 2) * pitch, 0, 0];
  const cols = Math.ceil(Math.sqrt(p.n));
  const rows = Math.ceil(p.n / cols);
  return [((i % cols) - (cols - 1) / 2) * pitch, ((rows - 1) / 2 - Math.floor(i / cols)) * pitch, 0];
}

function hosted(p, shapes, poses) {
  const host = poses[p.host];
  const shape = shapes[p.host];
  if (!host || !shape) return null;
  const socket = p.kind === 'on' ? (shape.sockets.top ?? shape.sockets.on) : (shape.sockets.in ?? shape.sockets.inside ?? shape.sockets.centre);
  const local = socket?.pos ?? [0, 0, p.kind === 'on' ? shape.height : shape.height * 0.18];
  const c = Math.cos(host.rot ?? 0);
  const s = Math.sin(host.rot ?? 0);
  return { pos: [host.pos[0] + local[0] * c - local[1] * s, host.pos[1] + local[0] * s + local[1] * c, host.pos[2] + local[2]], rot: (host.rot ?? 0) + (socket?.rot ?? 0) };
}

/** @returns {{ pos: number[], rot: number } | null} */
export function resolveOne(ref, actorId, shapes, poses) {
  const p = parse(ref);
  if (!p) {
    // a bare actor id means "onto that actor"
    return typeof ref === 'string' && poses[ref] ? hosted({ kind: 'on', host: ref }, shapes, poses) : null;
  }
  if (p.kind === 'on' || p.kind === 'in') return hosted(p, shapes, poses);
  return { pos: ground(p, pitchOf(shapes)), rot: 0 };
}

/**
 * @param {{ id: string, at?: string }[]} actors
 * @param {Record<string, object>} shapes
 * @returns {Record<string, { pos: number[], rot: number }>}
 */
export function resolveAll(actors, shapes) {
  const pitch = pitchOf(shapes);
  const poses = {};
  const taken = new Set();
  const later = [];
  const free = [];
  for (const a of actors) {
    const p = parse(a.at);
    if (!p) { free.push(a); continue; }
    if (p.kind === 'on' || p.kind === 'in') { later.push(a); continue; }
    poses[a.id] = { pos: ground(p, pitch), rot: 0 };
    if (p.kind === 'named') taken.add(p.name === 'center' ? 'centre' : p.name);
  }
  // actors with no place take the free named places, then a row in front
  const open = FREE_ORDER.filter((n) => !taken.has(n));
  free.forEach((a, i) => {
    if (i < open.length) poses[a.id] = { pos: ground({ kind: 'named', name: open[i] }, pitch), rot: 0 };
    else poses[a.id] = { pos: [(i - open.length - (free.length - open.length - 1) / 2) * pitch, -2 * pitch, 0], rot: 0 };
  });
  // hosts may themselves be hosted: resolve until nothing changes
  let left = later;
  for (let pass = 0; pass < 4 && left.length > 0; pass += 1) {
    const next = [];
    for (const a of left) {
      const got = hosted(parse(a.at), shapes, poses);
      if (got) poses[a.id] = got; else next.push(a);
    }
    left = next;
  }
  for (const a of left) poses[a.id] = { pos: [0, 0, 0], rot: 0 };
  return poses;
}
