// Orthogonal routing of leads on the board (a circuit's wires, any net drawn between props).
// Every lead runs in straight stretches with rounded corners, keeps off the footprints of the
// props, and avoids running along or over another lead; where it must cross one it does so at a
// right angle. Pure: no three.js, no DOM. z is up; a route lies in a plane of constant z.
//
//   routeNets(nets, obstacles, opts?) -> [{ node, junction?, leads: [{ ends: [i, j | 'tree'], points: [[x, y], ...], forced? }] }]
//     nets       [{ node, pins: [{ at: [x, y], out: [dx, dy] }] }]   pins of one electrical node
//     obstacles  [{ x0, y0, x1, y1 }]                                 footprints to keep off
//     opts       { clear = 0.07, lane = 0.13, radius = 0.12 }
//   Two pins give one lead from the first to the second. Three or more give a star: the first two
//   are joined, the third is led to the nearest point of that lead, and where it meets it is the
//   junction; every pin then has its own lead to the junction, so each lead carries one part's current.
//   fillet(points, radius, steps?) -> the same polyline with every corner rounded
//
// The grid is not uniform: its lines are the pins' own coordinates and lanes beside every
// footprint. A lead therefore leaves a pin dead straight, and two leads that pass the same prop
// have separate lanes to do it in.

const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const TURN = 0.5; // what a corner costs, in board units: leads prefer few corners to short cuts
const CROSS = 3; // what crossing another lead costs
const HUG = 0.35; // what running in the lane next to another lead costs, per step

/** Round the corners of an axis-aligned polyline. */
export function fillet(points, radius, steps = 5) {
  if (points.length < 3 || radius <= 0) return points.map((p) => p.slice());
  const out = [points[0].slice()];
  for (let i = 1; i < points.length - 1; i += 1) {
    const [a, b, c] = [points[i - 1], points[i], points[i + 1]];
    const la = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const lc = Math.hypot(c[0] - b[0], c[1] - b[1]);
    const r = Math.min(radius, la / 2, lc / 2);
    if (r < 1e-6) { out.push(b.slice()); continue; }
    const p0 = [b[0] + ((a[0] - b[0]) / la) * r, b[1] + ((a[1] - b[1]) / la) * r];
    const p1 = [b[0] + ((c[0] - b[0]) / lc) * r, b[1] + ((c[1] - b[1]) / lc) * r];
    for (let k = 0; k <= steps; k += 1) {
      const u = k / steps;
      // a quadratic through the corner: close to a quarter circle, and exactly tangent at both ends
      out.push([(1 - u) ** 2 * p0[0] + 2 * u * (1 - u) * b[0] + u * u * p1[0], (1 - u) ** 2 * p0[1] + 2 * u * (1 - u) * b[1] + u * u * p1[1]]);
    }
  }
  out.push(points[points.length - 1].slice());
  return out;
}

/** Drop the points of a path that lie on a straight stretch. */
function corners(path) {
  const out = [path[0]];
  for (let i = 1; i < path.length - 1; i += 1) {
    const [a, b, c] = [path[i - 1], path[i], path[i + 1]];
    if (Math.abs((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0])) > 1e-12) out.push(b);
  }
  if (path.length > 1) out.push(path[path.length - 1]);
  return out;
}

function lines(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const out = [];
  for (const v of sorted) if (out.length === 0 || v - out[out.length - 1] > 1e-4) out.push(v);
  return out;
}

/**
 * @param {{ node: string, pins: { at: number[], out?: number[] }[] }[]} nets
 * @param {{ x0: number, y0: number, x1: number, y1: number }[]} obstacles
 * @param {{ clear?: number, lane?: number, radius?: number }} [opts]
 */
export function routeNets(nets, obstacles, opts = {}) {
  const clear = opts.clear ?? 0.07;
  const lane = opts.lane ?? 0.13;
  const radius = opts.radius ?? 0.12;
  const xsRaw = [];
  const ysRaw = [];
  for (const n of nets) for (const p of n.pins) { xsRaw.push(p.at[0]); ysRaw.push(p.at[1]); }
  if (xsRaw.length === 0) return [];
  for (const o of obstacles) {
    for (let k = 0; k < 3; k += 1) { xsRaw.push(o.x0 - clear - k * lane, o.x1 + clear + k * lane); ysRaw.push(o.y0 - clear - k * lane, o.y1 + clear + k * lane); }
  }
  const xs = lines(xsRaw);
  const ys = lines(ysRaw);
  // lanes between far-apart lines, so a lead has somewhere to turn in open board
  const fill = (arr) => { const out = []; arr.forEach((v, i) => { out.push(v); const gap = (arr[i + 1] ?? v) - v; if (gap > lane * 4) { const n = Math.min(6, Math.floor(gap / (lane * 2))); for (let k = 1; k < n; k += 1) out.push(v + (gap * k) / n); } }); return out; };
  const X = fill(xs);
  const Y = fill(ys);
  const [W, H] = [X.length, Y.length];
  const idx = (i, j) => i + j * W;
  const near = (arr, v) => { let best = 0; for (let k = 1; k < arr.length; k += 1) if (Math.abs(arr[k] - v) < Math.abs(arr[best] - v)) best = k; return best; };
  const inside = (x, y) => obstacles.some((o) => x > o.x0 - clear + 1e-6 && x < o.x1 + clear - 1e-6 && y > o.y0 - clear + 1e-6 && y < o.y1 + clear - 1e-6);
  const blocked = new Uint8Array(W * H);
  for (let j = 0; j < H; j += 1) for (let i = 0; i < W; i += 1) if (inside(X[i], Y[j])) blocked[idx(i, j)] = 1;
  const used = new Int16Array(W * H).fill(-1); // which net runs through a point
  const heading = new Int8Array(W * H).fill(-1); // 0 along x, 1 along y, 2 a corner, a mouth or a junction

  /** From a pin, straight out of its own prop to the first free grid point. */
  const escape = (pin) => {
    let d = pin.out ?? [0, 0];
    if (Math.abs(d[0]) < 1e-9 && Math.abs(d[1]) < 1e-9) d = [1, 0];
    const dir = Math.abs(d[0]) >= Math.abs(d[1]) ? [Math.sign(d[0]), 0] : [0, Math.sign(d[1])];
    let c = [near(X, pin.at[0]), near(Y, pin.at[1])];
    for (let k = 0; k < W + H && blocked[idx(c[0], c[1])]; k += 1) {
      const next = [c[0] + dir[0], c[1] + dir[1]];
      if (next[0] < 0 || next[1] < 0 || next[0] >= W || next[1] >= H) break;
      c = next;
    }
    return { cell: c, dir };
  };

  /** Cheapest orthogonal path from a start point to any point of `goal`. */
  const search = (start, startDir, goal, net) => {
    const N = W * H * 4;
    const cost = new Float64Array(N).fill(Infinity);
    const prev = new Int32Array(N).fill(-1);
    const open = []; // a binary heap of [cost, state]
    const pushHeap = (c, s) => { open.push([c, s]); let k = open.length - 1; while (k > 0) { const q = (k - 1) >> 1; if (open[q][0] <= open[k][0]) break; [open[q], open[k]] = [open[k], open[q]]; k = q; } };
    const popHeap = () => {
      const top = open[0];
      const lastItem = open.pop();
      if (open.length > 0) {
        open[0] = lastItem;
        let k = 0;
        for (;;) { const l = 2 * k + 1; const r = l + 1; let m = k; if (l < open.length && open[l][0] < open[m][0]) m = l; if (r < open.length && open[r][0] < open[m][0]) m = r; if (m === k) break; [open[m], open[k]] = [open[k], open[m]]; k = m; }
      }
      return top;
    };
    const d0 = Math.max(0, DIRS.findIndex((d) => d[0] === startDir[0] && d[1] === startDir[1]));
    const s0 = idx(start[0], start[1]) * 4 + d0;
    cost[s0] = 0;
    pushHeap(0, s0);
    let found = -1;
    while (open.length > 0) {
      const [c, s] = popHeap();
      if (c > cost[s]) continue;
      const at = s >> 2;
      if (goal.has(at)) { found = s; break; }
      const [i, j] = [at % W, Math.floor(at / W)];
      for (let d = 0; d < 4; d += 1) {
        if (((s & 3) + 2) % 4 === d) continue; // no turning back on itself
        const [ni, nj] = [i + DIRS[d][0], j + DIRS[d][1]];
        if (ni < 0 || nj < 0 || ni >= W || nj >= H) continue;
        const to = idx(ni, nj);
        const isGoal = goal.has(to);
        if (blocked[to] && !isGoal) continue;
        // two free points on either side of a prop are not neighbours
        if (inside((X[i] + X[ni]) / 2, (Y[j] + Y[nj]) / 2) && !isGoal) continue;
        const length = Math.abs(X[ni] - X[i]) + Math.abs(Y[nj] - Y[j]);
        let step = length + (d === (s & 3) ? 0 : TURN);
        if (used[to] >= 0 && used[to] !== net && !isGoal) {
          // another lead lies here: it may only be crossed at a right angle, and at a price
          if (heading[to] === 2 || heading[to] === d % 2) continue;
          step += CROSS;
        } else if (!isGoal) {
          // do not run in the lane right beside another lead: a free lane between rails is what makes them read as rails
          for (const [ei, ej] of DIRS) {
            const [qi, qj] = [ni + ei, nj + ej];
            if (qi < 0 || qj < 0 || qi >= W || qj >= H) continue;
            const e = idx(qi, qj);
            if (used[e] >= 0 && used[e] !== net && Math.abs(X[qi] - X[ni]) + Math.abs(Y[qj] - Y[nj]) < lane * 0.9) { step += HUG; break; }
          }
        }
        const ns = to * 4 + d;
        if (c + step < cost[ns]) { cost[ns] = c + step; prev[ns] = s; pushHeap(c + step, ns); }
      }
    }
    if (found < 0) return null;
    const path = [];
    for (let s = found; s >= 0; s = prev[s]) { const at = s >> 2; path.push([at % W, Math.floor(at / W)]); }
    return path.reverse();
  };

  const lay = (path, net) => {
    for (let k = 0; k < path.length; k += 1) {
      const at = idx(path[k][0], path[k][1]);
      const a = path[k - 1] ?? path[k];
      const b = path[k + 1] ?? path[k];
      const straight = a[0] === b[0] ? 1 : a[1] === b[1] ? 0 : 2;
      heading[at] = used[at] === net && heading[at] !== straight ? 2 : straight;
      used[at] = net;
    }
  };
  const toWorld = (c) => [X[c[0]], Y[c[1]]];
  /** A lead's centre line: the pin, the route, and (for a lead between two pins) the other pin. */
  const finish = (net, pinIndex, path, endPin = -1) => {
    const line = [net.pins[pinIndex].at.slice(0, 2), ...corners(path).map(toWorld)];
    if (endPin >= 0) line.push(net.pins[endPin].at.slice(0, 2));
    // a pin that is off its lane by a hair still gets a square corner, never a slant
    const square = [line[0]];
    for (let i = 1; i < line.length; i += 1) {
      const p0 = square[square.length - 1];
      const p1 = line[i];
      if (Math.abs(p0[0] - p1[0]) > 1e-6 && Math.abs(p0[1] - p1[1]) > 1e-6) square.push(i === line.length - 1 ? [p0[0], p1[1]] : [p1[0], p0[1]]);
      if (Math.abs(p0[0] - p1[0]) > 1e-6 || Math.abs(p0[1] - p1[1]) > 1e-6) square.push(p1);
    }
    return { points: fillet(corners(square), radius) };
  };

  // short nets first: they have the least choice
  const span = (n) => { let s = 0; for (let k = 1; k < n.pins.length; k += 1) s += Math.abs(n.pins[k].at[0] - n.pins[0].at[0]) + Math.abs(n.pins[k].at[1] - n.pins[0].at[1]); return s; };
  const order = nets.map((n, k) => k).sort((a, b) => span(nets[a]) - span(nets[b]) || a - b);
  const result = nets.map((n) => ({ node: n.node, leads: [] }));
  // the mouth of every pin is kept for its own lead
  const mouths = nets.map((n) => n.pins.map(escape));
  nets.forEach((n, k) => mouths[k].forEach((m) => { const at = idx(m.cell[0], m.cell[1]); if (used[at] < 0) { used[at] = k; heading[at] = 2; } }));

  for (const k of order) {
    const net = nets[k];
    if (net.pins.length < 2) continue;
    const [a, b] = [mouths[k][0], mouths[k][1]];
    const first = search(a.cell, a.dir, new Set([idx(b.cell[0], b.cell[1])]), k);
    if (!first) {
      // boxed in: a straight lead is better than none, and the caller is told
      result[k].leads.push({ ends: [0, 1], points: [net.pins[0].at.slice(0, 2), net.pins[1].at.slice(0, 2)], forced: true });
      continue;
    }
    lay(first, k);
    if (net.pins.length === 2) { result[k].leads.push({ ends: [0, 1], ...finish(net, 0, first, 1) }); continue; }
    // the third pin finds the lead of the first two; where it meets it is the junction
    const c = mouths[k][2];
    const third = search(c.cell, c.dir, new Set(first.map((p) => idx(p[0], p[1]))), k);
    const meet = third ? third[third.length - 1] : first[Math.floor(first.length / 2)];
    const at = first.findIndex((p) => p[0] === meet[0] && p[1] === meet[1]);
    result[k].junction = toWorld(meet);
    heading[idx(meet[0], meet[1])] = 2;
    result[k].leads.push({ ends: [0, 'tree'], ...finish(net, 0, first.slice(0, at + 1)) });
    result[k].leads.push({ ends: [1, 'tree'], ...finish(net, 1, first.slice(at).reverse()) });
    for (let p = 2; p < net.pins.length; p += 1) {
      const m = mouths[k][p];
      const path = p === 2 && third ? third : search(m.cell, m.dir, new Set([idx(meet[0], meet[1])]), k);
      if (!path) { result[k].leads.push({ ends: [p, 'tree'], points: [net.pins[p].at.slice(0, 2), toWorld(meet)], forced: true }); continue; }
      lay(path, k);
      result[k].leads.push({ ends: [p, 'tree'], ...finish(net, p, path) });
    }
  }
  return result;
}
