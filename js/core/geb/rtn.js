/**
 * Recursive transition networks: a set of graphs whose arcs read a word (a token) or call a whole network, the
 * caller's own included, so phrases nest inside phrases. A parse keeps a stack of the networks still open; its
 * trace lists every call, read and return with the stack depth at that move. Pure: no DOM, no clock, no randomness.
 *
 *   grammar: { main: 'B', networks: { B: { start: 0, accept: [3], arcs: [{ from: 0, to: 1, label: '(' }, ...] } } }
 *   An arc whose label names a network calls it; any other label is a token to read.
 *
 *   check(grammar) -> messages          tokens(text) -> tokens (one per character, spaces dropped)
 *   parse(grammar, tokens) -> { ok, trace, depth, calls, reads, parses }   accepts(grammar, tokens) -> boolean
 *   stacks(trace) -> the open networks after each move
 */

const list = (v) => (Array.isArray(v) ? v : []);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const MAX_PARSES = 64;

export function check(grammar) {
  const out = [];
  if (!isObj(grammar) || !isObj(grammar.networks) || !Object.keys(grammar.networks).length) return ['a grammar has one network or more'];
  if (!Object.hasOwn(grammar.networks, grammar.main)) out.push(`the main network "${String(grammar.main)}" is not one of the grammar's networks`);
  for (const [name, net] of Object.entries(grammar.networks)) {
    const arcs = list(net?.arcs);
    const states = new Set([net?.start, ...arcs.flatMap((a) => [a?.from, a?.to])]);
    if (!Number.isInteger(net?.start)) out.push(`network ${name} has a whole-number start state`);
    if (!list(net?.accept).length || !list(net.accept).every((s) => states.has(s))) out.push(`network ${name} has accepting states among its own`);
    if (!arcs.length) out.push(`network ${name} has arcs`);
    arcs.forEach((a, i) => {
      if (!Number.isInteger(a?.from) || !Number.isInteger(a?.to)) out.push(`arc ${i + 1} of ${name} runs between whole-number states`);
      if (typeof a?.label !== 'string' || !a.label.trim()) out.push(`arc ${i + 1} of ${name} has a label`);
    });
  }
  return out;
}

/** One token per character, spaces dropped. */
export const tokens = (text) => [...String(text)].filter((c) => !/\s/u.test(c));

/** Every way the network `name`, called at token `pos` with the stack `depth` deep, can end: [{ pos, trace }]. */
function runNet(g, toks, name, pos, depth, limit) {
  const net = g.networks[name]; const out = [];
  if (depth > limit) return out;
  const walk = (state, at, trace) => {
    if (out.length >= MAX_PARSES) return;
    if (net.accept.includes(state)) out.push({ pos: at, trace: [...trace, { type: 'return', net: name, depth }] });
    for (const arc of net.arcs) {
      if (arc.from !== state) continue;
      if (Object.hasOwn(g.networks, arc.label)) {
        for (const r of runNet(g, toks, arc.label, at, depth + 1, limit)) walk(arc.to, r.pos, [...trace, { type: 'call', net: arc.label, depth: depth + 1 }, ...r.trace]);
      } else if (toks[at] === arc.label) walk(arc.to, at + 1, [...trace, { type: 'read', net: name, sym: arc.label, depth }]);
    }
  };
  walk(net.start, pos, []);
  return out;
}

export function parse(grammar, toks) {
  const empty = { ok: false, trace: [], depth: 0, calls: 0, reads: 0, parses: 0 };
  if (check(grammar).length) return empty;
  const t = list(toks);
  const whole = runNet(grammar, t, grammar.main, 0, 1, t.length + 2 * Object.keys(grammar.networks).length + 2).filter((r) => r.pos === t.length);
  if (!whole.length) return empty;
  const trace = [{ type: 'call', net: grammar.main, depth: 1 }, ...whole[0].trace];
  return {
    ok: true, trace, parses: whole.length,
    depth: Math.max(...trace.map((e) => e.depth)),
    calls: trace.filter((e) => e.type === 'call').length,
    reads: trace.filter((e) => e.type === 'read').length,
  };
}

export const accepts = (grammar, toks) => parse(grammar, toks).ok;

/** The networks still open after each move of a trace. */
export function stacks(trace) {
  const out = []; let stack = [];
  for (const e of list(trace)) {
    if (e.type === 'call') stack = [...stack, e.net];
    else if (e.type === 'return') stack = stack.slice(0, -1);
    out.push(stack);
  }
  return out;
}
