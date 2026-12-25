/**
 * The figure engine's DOM half (plan 3.7): draws frames of a mu-fig/1 description into one SVG, one node
 * per mark id, and plays a beat. All state is the triple (beat, time, trackers); a frame is frameAt of it.
 *
 *   const figure = mountStageFigure(host, { label })
 *   figure.load(fig, compiledFormulas)   validates; throws with every fault named; shows beat 0 at its start
 *   figure.show(beatIndex, t, trackers)  t in seconds (omitted: the end of the beat)
 *   await figure.play(beatIndex)         from the beat's start to its end; true when it ran to the end
 *   figure.settled()  figure.busy()      a promise for "nothing is playing"; whether something is
 *   figure.onPick(cb)                    cb({ id, stands }) when a mark is pressed
 *   figure.onDrag(cb)                    cb({ id, tracker, value }) when the learner moves a free input
 *   figure.highlight(ids)                marks that stand for none of these step back ([] clears)
 *   figure.highlightMarks(markIds)       every mark but these steps back ([] clears)
 *   figure.measure()                     { marks, box, fill, outside }
 *   figure.thumbnail(beatIndex)          the end of a beat as an SVG string
 *   figure.release()                     forget what the learner dragged
 *   figure.state()                       { beat, t, trackers }
 *   figure.dispose()
 *
 * A mark declared `free: { tracker, axis, min, max, step, from, to, label }` can be dragged, or moved with
 * the arrow keys, Home and End: that sets the tracker and the frame is evaluated again; nothing else moves.
 * No style attribute is written (CSP); colour comes from css/figure.css. A figure that is not playing
 * schedules no frame.
 */
import { frameAt, beatDuration, validateFig, elementOf, toSVG } from '../core/fig/index.js';
import { FIG_INKS } from './_core/inks.js';
import { spokenTex, continues, capSaid } from './_core/said.js';
import { textRolesOf, restingSizesOf, roleMinsOf } from '../core/fig/roles.js';
import { fontUnits, writeText } from './_core/text.js';

export { spokenTex };

const SVG_NS = 'http://www.w3.org/2000/svg';
const KEYS = Object.freeze({ ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 });
const REACH = 28;   // CSS pixels around a free input that still take hold of it
const MAX_SAID = 16;                 // labels in the text alternative: more than a listener keeps
const WORD = /\p{L}/u;               // a label has a letter in it; "10" on an axis does not
const MAX_BARE = 2;                  // more bare numbers than this on one sheet are ticks
const SAID_MAX = 560;                // characters: under the room's 600 (X9), with room for the count of dots
let serial = 0;

/** An element's box in sheet units, or null when it has none (not drawn, hidden, or no layout). */
function boxOf(el) {
  try { const b = el?.getBBox?.(); return b && (b.width > 0 || b.height > 0) ? b : null; } catch { return null; }
}
/** A pill: a rounded rectangle whose ends are half its height. */
function pillPath(x, y, w, h) {
  const r = Math.min(h / 2.5, w / 2); const f = (n) => Math.round(n * 100) / 100;
  return `M ${f(x + r)} ${f(y)} L ${f(x + w - r)} ${f(y)} Q ${f(x + w)} ${f(y)} ${f(x + w)} ${f(y + r)} L ${f(x + w)} ${f(y + h - r)} Q ${f(x + w)} ${f(y + h)} ${f(x + w - r)} ${f(y + h)} L ${f(x + r)} ${f(y + h)} Q ${f(x)} ${f(y + h)} ${f(x)} ${f(y + h - r)} L ${f(x)} ${f(y + r)} Q ${f(x)} ${f(y)} ${f(x + r)} ${f(y)} Z`;
}
const reduced = (win) => Boolean(win?.matchMedia?.('(prefers-reduced-motion: reduce)').matches) || win?.document?.documentElement?.dataset?.motion === 'reduced';

/** The value a position along a free input's axis stands for, clamped and on its step. */
export function valueAt(free, position) {
  const raw = free.min + ((position - free.from) / (free.to - free.from)) * (free.max - free.min);
  const stepped = free.min + Math.round((raw - free.min) / free.step) * free.step;
  return Math.min(free.max, Math.max(free.min, Math.round(stepped * 1e6) / 1e6));
}

/**
 * The text alternative of a frame, for a listener: the labels written on the sheet (the ticks of an axis are
 * not labels), each once, a formula's spoken form where its file gives one (else its source), and how many
 * dots stand on it. A mark's id is not a word and is never said.
 * @param {{ marks: object }} frame @param {object} formulas @param {((dots: number) => string)|null} count
 * @returns {string}
 */
export function describeFrame(frame, formulas, count) {
  const seen = new Set(); const parts = []; let dots = 0; let lastText = null;
  const say = (s) => { if (s && !seen.has(s) && parts.length < MAX_SAID) { seen.add(s); parts.push(s); } };
  // A label wrapped over lines ("Cap and" / "trade") is one phrase to a listener, not two.
  const sayText = (id, m) => {
    const s = m.text.trim();
    if (lastText && continues(lastText.id, id) && parts[lastText.i] === lastText.said) {
      const joined = `${lastText.said} ${s}`;
      seen.delete(lastText.said); seen.add(joined); parts[lastText.i] = joined; lastText = { id, i: lastText.i, said: joined };
      return;
    }
    const before = parts.length; say(s);
    lastText = parts.length > before ? { id, i: before, said: s } : null;
  };
  const marks = Object.entries(frame.marks).filter(([, m]) => (m.opacity ?? 1) * (m.drawn ?? 1) > 0.5);
  // A run of bare numbers is an axis's ticks and says nothing aloud; a lone number is a reading and is said.
  const bare = marks.filter(([, m]) => m.kind === 'text' && typeof m.text === 'string' && m.text.trim() && !WORD.test(m.text)).length;
  for (const [id, m] of marks) {
    if (m.kind === 'dot') dots += 1;
    if (m.kind === 'text' && typeof m.text === 'string' && (WORD.test(m.text) || bare <= MAX_BARE)) sayText(id, m);
    const key = id.includes('.') ? id.slice(0, id.indexOf('.')) : null;
    const formula = key !== null && Object.hasOwn(formulas, key) ? formulas[key] : null;
    if (formula) say(typeof formula.alt === 'string' && formula.alt ? formula.alt : spokenTex(formula.tex));
  }
  if (dots && count) parts.push(String(count(dots)));
  // A passage drawn line by line is summed up, not read out whole: its first lines and how many follow.
  return capSaid(parts, SAID_MAX, (n) => `… (+${n})`);
}

/** Where the drawn marks stand on the page: their common box, its share of the host, and the marks outside the view. */
function measureNodes(svg, host, nodes) {
  const view = svg.getBoundingClientRect(); const hostBox = host.getBoundingClientRect();
  let x0 = Infinity; let y0 = Infinity; let x1 = -Infinity; let y1 = -Infinity; const outside = [];
  for (const [id, node] of nodes) {
    const r = node.el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) continue;
    x0 = Math.min(x0, r.left); y0 = Math.min(y0, r.top); x1 = Math.max(x1, r.right); y1 = Math.max(y1, r.bottom);
    if (r.left < view.left - 1 || r.top < view.top - 1 || r.right > view.right + 1 || r.bottom > view.bottom + 1) outside.push(id);
  }
  const box = x0 === Infinity ? null : { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  const area = hostBox.width * hostBox.height;
  return { marks: nodes.size, box, fill: box && area > 0 ? Math.round(((box.w * box.h) / area) * 1000) / 1000 : 0, outside };
}

/**
 * @param {HTMLElement} host
 * @param {{ label?: string, count?: (dots: number) => string }} [opts] `count`: how to say how many dots are drawn
 */
export function mountStageFigure(host, { label = 'Figure', count = null } = {}) {
  const doc = host.ownerDocument; const win = doc.defaultView;
  const svg = doc.createElementNS(SVG_NS, 'svg');
  const alt = doc.createElement('p');
  alt.className = 'mu-fig__alt'; alt.id = `mu-fig-alt-${serial += 1}`;
  svg.setAttribute('class', 'mu-fig'); svg.setAttribute('role', 'group'); svg.setAttribute('aria-label', label);
  svg.setAttribute('aria-describedby', alt.id); svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  host.append(svg, alt);

  const nodes = new Map();            // id -> { el, names: attribute names last written }
  let fig = null; let formulas = {}; let roles = {}; let bases = {}; let mins = {}; let scale = 0;
  // A change of the stage's size changes the sheet's scale: labels are sized again for the screen.
  const sized = win?.ResizeObserver ? new win.ResizeObserver(() => { if (fig && !disposed && !playing) render(); }) : null;
  sized?.observe(svg);
  let beat = 0; let time = 0; let held = {};
  let frame = null; let lit = new Set(); let litMarks = new Set();
  let raf = 0; let playing = null;    // { resolve }
  let waiters = []; let pick = null; let drag = null; let dragging = null; let disposed = false;

  function paint(id, mark) {
    const el = elementOf(id, mark);
    let node = nodes.get(id);
    if (!node || node.el.localName !== el.tag) { node?.el.remove(); node = { el: doc.createElementNS(SVG_NS, el.tag), names: new Set() }; nodes.set(id, node); }
    const attrs = { ...el.attrs };
    if (mark.free) Object.assign(attrs, { 'data-free': mark.free.tracker, 'data-boundary': '', tabindex: 0, role: 'slider', 'aria-label': mark.free.label ?? mark.free.tracker, 'aria-valuemin': mark.free.min, 'aria-valuemax': mark.free.max, 'aria-valuenow': frame.trackers[mark.free.tracker] });
    if (lit.size && mark.stands && !mark.stands.some((s) => lit.has(s))) attrs['data-dim'] = '';
    if (litMarks.size && !litMarks.has(id)) attrs['data-dim'] = '';
    // A label's size on screen comes from its role, whatever the sheet is scaled by (js/core/fig/roles.js).
    if (mark.kind === 'text') {
      const role = roles[id] ?? mark.role ?? 'label';
      Object.assign(attrs, { 'font-size': fontUnits(mark, role, bases[id] ?? mark.size, scale, mins[role]), 'data-role': role });
    }
    if (mark.placeholder) attrs['data-placeholder'] = '';
    for (const name of node.names) if (!Object.hasOwn(attrs, name)) node.el.removeAttribute(name);
    for (const [name, value] of Object.entries(attrs)) if (node.el.getAttribute(name) !== String(value)) node.el.setAttribute(name, String(value));
    node.names = new Set(Object.keys(attrs));
    if (el.text !== undefined) writeText(node.el, el.text, doc);
    return node.el;
  }

  function describe() {
    const text = describeFrame(frame, formulas, count);
    if (alt.textContent !== text) alt.textContent = text;
  }

  function render() {
    if (!fig || disposed) return;
    frame = frameAt(fig, beat, time, held);
    const v = frame.view; const box = `${v.x} ${v.y} ${v.w} ${v.h}`;
    if (svg.getAttribute('viewBox') !== box) svg.setAttribute('viewBox', box);
    scale = svg.getScreenCTM?.()?.a ?? 0;
    let before = null; const ids = Object.keys(frame.marks);
    for (let i = ids.length - 1; i >= 0; i -= 1) {   // backwards, so each node goes before the one after it
      const el = paint(ids[i], frame.marks[ids[i]]);
      if (el.parentNode !== svg || el.nextSibling !== before) svg.insertBefore(el, before);
      before = el;
    }
    for (const [id, node] of nodes) if (!Object.hasOwn(frame.marks, id)) { node.el.remove(); nodes.delete(id); }
    fitWraps();
    describe();
  }

  /**
   * A backing shape that names the texts it holds (`wraps`, e.g. a connector's pill) grows to hold them as drawn:
   * the stage raises small text to its screen floor while shapes keep the sheet's scale, so a pill laid out for the
   * sheet's text would let raised words spill over its edge. It only ever grows, around what it already covers.
   */
  function fitWraps() {
    for (const [id, mark] of Object.entries(frame.marks)) {
      if (mark.kind !== 'path' || !Array.isArray(mark.wraps)) continue;
      const el = nodes.get(id)?.el;
      const own = boxOf(el);
      const held = mark.wraps.map((w) => boxOf(nodes.get(w)?.el)).filter(Boolean);
      if (!own || !held.length) continue;
      const pad = Number.isFinite(mark.pad) ? mark.pad : 4;
      const x0 = Math.min(own.x, ...held.map((b) => b.x - pad)); const x1 = Math.max(own.x + own.width, ...held.map((b) => b.x + b.width + pad));
      const y0 = Math.min(own.y, ...held.map((b) => b.y - pad / 2)); const y1 = Math.max(own.y + own.height, ...held.map((b) => b.y + b.height + pad / 2));
      if (x0 >= own.x - 0.5 && x1 <= own.x + own.width + 0.5 && y0 >= own.y - 0.5 && y1 <= own.y + own.height + 0.5) continue;
      el.setAttribute('d', pillPath(x0, y0, x1 - x0, y1 - y0));
    }
  }

  function rest(finished) {
    if (raf) { win.cancelAnimationFrame(raf); raf = 0; }
    const p = playing; playing = null;
    p?.resolve(finished);
    const waiting = waiters; waiters = [];
    for (const w of waiting) w();
  }

  function toSheet(event) {
    const m = svg.getScreenCTM();
    if (!m) return null;
    const p = new win.DOMPoint(event.clientX, event.clientY).matrixTransform(m.inverse());
    return { x: p.x, y: p.y };
  }
  const freeOf = (target) => { const id = target?.closest?.('[data-free]')?.dataset.figId; const m = id ? frame?.marks[id] : null; return m?.free ? { id, free: m.free } : null; };
  function setTracker(id, free, value) {
    if (held[free.tracker] === value) return;
    const before = held;
    held = { ...held, [free.tracker]: value };
    // A value whose frame cannot be drawn is not kept: the last frame that could be drawn stays, and the fault is thrown.
    try { render(); } catch (fault) { held = before; render(); throw fault; }
    drag?.({ id, tracker: free.tracker, value });
  }

  /** The free input within reach of a press that missed it: a mark may be drawn smaller than a finger. */
  function nearFree(event) {
    let best = null; let least = REACH;
    for (const [id, node] of nodes) {
      const m = frame?.marks[id];
      if (!m?.free) continue;
      const r = node.el.getBoundingClientRect?.();
      if (!r) continue;
      const d = Math.hypot(event.clientX - (r.left + r.width / 2), event.clientY - (r.top + r.height / 2));
      if (d <= least) { least = d; best = { id, free: m.free }; }
    }
    return best;
  }

  function down(event) {
    const hit = freeOf(event.target) ?? nearFree(event);
    if (!hit) return;
    dragging = hit; svg.setAttribute('data-dragging', '');
    svg.setPointerCapture?.(event.pointerId);
    event.preventDefault();
  }
  function moved(event) {
    if (!dragging) return;
    const p = toSheet(event);
    if (p) setTracker(dragging.id, dragging.free, valueAt(dragging.free, p[dragging.free.axis]));
  }
  function up() { if (dragging) { dragging = null; svg.removeAttribute('data-dragging'); } }
  function key(event) {
    const hit = freeOf(event.target);
    if (!hit) return;
    const { free } = hit; const now = frame.trackers[free.tracker];
    let next = null;
    if (Object.hasOwn(KEYS, event.key)) next = now + KEYS[event.key] * free.step;
    else if (event.key === 'Home') next = free.min;
    else if (event.key === 'End') next = free.max;
    if (next === null) return;
    event.preventDefault(); event.stopPropagation();
    setTracker(hit.id, free, Math.min(free.max, Math.max(free.min, Math.round(next * 1e6) / 1e6)));
    nodes.get(hit.id)?.el.focus?.();
  }
  function clicked(event) {
    const id = event.target?.closest?.('[data-fig-id]')?.dataset.figId;
    const m = id ? frame?.marks[id] : null;
    if (m && pick) pick({ id, stands: [...(m.stands ?? [])] });
  }
  svg.addEventListener('pointerdown', down); svg.addEventListener('pointermove', moved);
  svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  svg.addEventListener('keydown', key); svg.addEventListener('click', clicked);

  function check(i) { if (!fig) throw new Error('figure: nothing is loaded'); if (!Number.isInteger(i) || !fig.beats[i]) throw new RangeError(`this figure has no beat ${i}`); }

  return {
    svg,
    load(description, compiledFormulas = {}) {
      const errors = validateFig(description, { inks: FIG_INKS });
      if (errors.length) throw new Error(`figure "${description?.id}" cannot be drawn:\n${errors.map((e) => `  ${e.path}: ${e.message}`).join('\n')}`);
      if (!description.beats.length) throw new Error(`figure "${description.id}" has no beat`);
      rest(false);
      fig = description; formulas = compiledFormulas ?? {}; beat = 0; time = 0; held = {};
      roles = textRolesOf(fig); bases = restingSizesOf(fig); mins = roleMinsOf(fig);
      svg.setAttribute('data-placeholders', fig.placeholders ?? 'keep');
      render();
    },
    show(i, t, trackers) {
      check(i); rest(false);
      beat = i; time = t === undefined ? beatDuration(fig, i) : t;
      if (trackers) held = { ...held, ...trackers };
      render();
    },
    play(i) {
      check(i); rest(false);
      beat = i; const length = beatDuration(fig, i);
      if (reduced(win) || length === 0) { time = length; render(); return Promise.resolve(true); }
      time = 0; render();
      return new Promise((resolve) => {
        playing = { resolve }; let started = null;
        const step = (now) => {
          if (started === null) started = now;
          time = Math.min(length, Math.max(0, (now - started) / 1000));   // never before the start, whatever the clock says
          // A frame that cannot be drawn ends the play: nobody is left waiting on it, and the fault is thrown.
          try { render(); } catch (fault) { raf = 0; rest(false); throw fault; }
          if (time >= length) { raf = 0; rest(true); } else raf = win.requestAnimationFrame(step);
        };
        raf = win.requestAnimationFrame(step);
      });
    },
    /** Forget what the learner dragged: the trackers are the description's again. */
    release() { held = {}; render(); },
    busy: () => playing !== null,
    settled: () => (playing ? new Promise((resolve) => { waiters.push(resolve); }) : Promise.resolve()),
    onPick(cb) { pick = typeof cb === 'function' ? cb : null; },
    onDrag(cb) { drag = typeof cb === 'function' ? cb : null; },
    highlight(ids = []) { lit = new Set(ids); render(); },
    /** The marks with these ids stay; every other mark steps back ([] clears). */
    highlightMarks(ids = []) { litMarks = new Set(ids); render(); },
    measure: () => measureNodes(svg, host, nodes),
    thumbnail(i) { check(i); return toSVG(frameAt(fig, i, beatDuration(fig, i), held), { label }); },
    state: () => ({ beat, t: time, trackers: frame ? { ...frame.trackers } : {} }),
    dispose() {
      if (disposed) return;
      rest(false); disposed = true;
      svg.removeEventListener('pointerdown', down); svg.removeEventListener('pointermove', moved);
      svg.removeEventListener('pointerup', up); svg.removeEventListener('pointercancel', up);
      svg.removeEventListener('keydown', key); svg.removeEventListener('click', clicked);
      sized?.disconnect();
      svg.remove(); alt.remove(); nodes.clear(); fig = null;
    },
  };
}
