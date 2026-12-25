// The DOM label layer of a scene (research note 18, C.3). Exactly four components carry text, each
// with a paper ground and an ink border (css/scene.css), and nothing else may:
//
//   .mu-callout   one per step; a leader and a ring tie it to an anchor; it glides on a spring
//   .mu-pin       an actor's name; a button that selects it, and a second that takes its point of view.
//                 Shown only for the actor under the pointer and for the selected one.
//   .mu-readout   a value bound to a quantity: label, number, unit. At most two, of the step's subjects. One that stands off
//                 its thing (layout.js keeps it off every prop's face) is tied to it by a hairline (.mu-readout__tie).
//   .mu-caption   the bottom capsule: the step sentence, the event just reached, progress dots, transport
//
// The layer never measures the world: the scene hands it projected anchors each frame it draws,
// and labels/layout.js keeps every box inside the stage rectangle and off what the step is about.
// Which pins and readouts a frame may show is decided by the runtime (runtime/labelplan.js).

import { placeLabels, formatValue, PIN_MAX } from './layout.js';
import { sceneWords, captionGrade, CAPTION_LINES } from './words.js';

const SVG = 'http://www.w3.org/2000/svg';
const SPRING = 14; // 1/s: how fast the callout closes on its target

/** A readout further than this from its anchor (px) is tied to it by a hairline. */
export const TIE_FROM = 36;

/**
 * The hairline that ties a readout's box to what it reads: from the nearest point of the thing's own rectangle (a fifth in from
 * its edges), else from its anchor, to the nearest point of the box; null when the box is near enough to need none.
 * @param {{ x: number, y: number, rect?: { x: number, y: number, w: number, h: number } | null }} anchor
 * @param {{ x: number, y: number, w: number, h: number }} box
 * @returns {{ x1: number, y1: number, x2: number, y2: number } | null}
 */
export function tieLine(anchor, box) {
  if (!(box?.w > 0)) return null;
  const r = anchor?.rect && anchor.rect.w > 0 ? { x: anchor.rect.x + anchor.rect.w * 0.2, y: anchor.rect.y + anchor.rect.h * 0.2, w: anchor.rect.w * 0.6, h: anchor.rect.h * 0.6 } : null;
  const cx = box.x + box.w / 2; const cy = box.y + box.h / 2;
  const from = r ? { x: Math.min(Math.max(cx, r.x), r.x + r.w), y: Math.min(Math.max(cy, r.y), r.y + r.h) } : anchor;
  if (!Number.isFinite(from?.x) || !Number.isFinite(from?.y)) return null;
  const x = Math.min(Math.max(from.x, box.x), box.x + box.w);
  const y = Math.min(Math.max(from.y, box.y), box.y + box.h);
  return Math.hypot(x - from.x, y - from.y) > TIE_FROM ? { x1: from.x, y1: from.y, x2: x, y2: y } : null;
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/**
 * @param {HTMLElement} host the .mu-scene element
 * @param {object} on callbacks: select(id), pov(id), goTo(i), toggle(), step(dir), tick(dir), hover(id | null)
 * @param {{ controls?: boolean, words?: object }} [opts] words: the controls in the reader's language (./words.js)
 */
export function createLabels(host, on, opts = {}) {
  const words = sceneWords(opts.words);
  const layer = el('div', 'mu-scene__labels');
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('class', 'mu-scene__leaders');
  svg.setAttribute('aria-hidden', 'true');
  const leader = document.createElementNS(SVG, 'line');
  leader.setAttribute('class', 'mu-callout__leader');
  const ring = document.createElementNS(SVG, 'circle');
  ring.setAttribute('class', 'mu-callout__ring');
  ring.setAttribute('r', '6');
  svg.append(leader, ring);
  // readouts that stand away from what they read are tied to it by a hairline (always shown, unlike the callout's leader)
  const ties = document.createElementNS(SVG, 'svg');
  ties.setAttribute('class', 'mu-scene__ties');
  ties.setAttribute('aria-hidden', 'true');
  const callout = el('div', 'mu-callout');
  callout.hidden = true;
  callout.setAttribute('role', 'note');

  const caption = el('div', 'mu-caption');
  const say = el('p', 'mu-caption__say');
  say.setAttribute('aria-live', 'polite');
  const event = el('span', 'mu-caption__event');
  event.hidden = true;
  const chip = el('span', 'mu-caption__chip');
  chip.hidden = true;
  const dots = el('div', 'mu-caption__dots');
  dots.setAttribute('role', 'group');
  dots.setAttribute('aria-label', words.steps);
  const keys = el('div', 'mu-caption__keys');
  const mk = (label, title, fn) => { const b = el('button', 'mu-caption__key', label); b.type = 'button'; b.title = title; b.addEventListener('click', fn); return b; };
  const back = mk(words.back, words.backTitle, () => on.step(-1));
  const run = mk(words.run, words.runTitle, () => on.toggle());
  const step = mk(words.step, words.stepTitle, () => on.step(1));
  const tick = mk(words.tick, words.tickTitle, () => on.tick(1));
  for (const [b, act] of [[back, 'back'], [run, 'run'], [step, 'step'], [tick, 'tick']]) b.dataset.act = `scene-${act}`;
  keys.append(back, run, step, tick);
  keys.hidden = opts.controls === false;
  caption.append(say, event, chip, dots, keys);
  layer.append(ties, svg, callout, caption);
  host.append(layer);

  const pins = new Map();
  const readouts = new Map();
  const size = new WeakMap();
  let selected = null;
  let calloutText = '';
  let pos = null; // the callout as drawn: { x, y, rx, ry, lx, ly }
  let lastDropped = [];
  let lastCover = 0;
  let choice = null; // where the callout stood last frame (labels/layout.js `prefer`)

  // the sentence and the note never take more than two lines: a long one is set smaller, and only
  // one that is still too long is cut (its whole text stays in its title)
  let unfit = true;
  const fit = (node) => {
    node.dataset.grade = '0';
    node.removeAttribute('title');
    if (node.hidden || node.offsetHeight === 0) return;
    const line = parseFloat(getComputedStyle(node).lineHeight) || 1;
    const grade = captionGrade(Math.round(node.offsetHeight / line));
    if (grade === 0) return;
    node.dataset.grade = String(grade);
    if (Math.round(node.offsetHeight / (parseFloat(getComputedStyle(node).lineHeight) || 1)) > CAPTION_LINES) { node.dataset.grade = '2'; node.dataset.cut = '1'; node.title = node.textContent; } else delete node.dataset.cut;
  };

  const measure = (node) => {
    let s = size.get(node);
    if (!s) { s = { w: node.offsetWidth, h: node.offsetHeight }; if (s.w > 0) size.set(node, s); }
    return s;
  };
  const move = (node, x, y) => { node.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`; };

  const labels = {
    layer,
    get dropped() { return lastDropped; },
    /** px² of the step's subjects (avoid rectangles of weight 1) under the callout and the readouts, as laid out last. */
    get cover() { return lastCover; },
    setActors(list) {
      for (const p of pins.values()) p.node.remove();
      pins.clear();
      for (const a of list) {
        const node = el('div', 'mu-pin');
        const name = el('button', 'mu-pin__name', a.name);
        name.type = 'button';
        name.addEventListener('click', () => on.select(a.id));
        const eye = el('button', 'mu-pin__eye', words.see);
        eye.type = 'button';
        eye.title = words.seeFrom(a.name);
        eye.setAttribute('aria-label', words.seeFrom(a.name));
        eye.addEventListener('click', () => on.pov(a.id));
        node.append(name, eye);
        // the pointer may rest on the pin itself: it is still that actor's
        node.addEventListener('pointerenter', () => on.hover?.(a.id));
        node.addEventListener('pointerleave', () => on.hover?.(null));
        node.hidden = true;
        layer.append(node);
        pins.set(a.id, { node, id: a.id });
      }
    },
    setQuantities(list) {
      for (const r of readouts.values()) { r.node.remove(); r.tie.remove(); }
      readouts.clear();
      for (const q of list) {
        const node = el('div', 'mu-readout');
        const label = el('span', 'mu-readout__label', q.label ?? q.id);
        const value = el('b', 'mu-readout__value', '–');
        const unit = el('span', 'mu-readout__unit', q.unit ?? '');
        node.append(label, value, unit);
        node.hidden = true;
        layer.append(node);
        const tie = document.createElementNS(SVG, 'line');
        tie.setAttribute('class', 'mu-readout__tie');
        tie.style.display = 'none';
        ties.append(tie);
        readouts.set(q.id, { node, value, tie, id: q.id, on: q.on, text: '' });
      }
    },
    /** Show values; `before` (optional) is state A of a `compare` step. */
    setValues(values, before = null) {
      for (const r of readouts.values()) {
        const v = values[r.id];
        const text = before && Number.isFinite(before[r.id]) && formatValue(before[r.id]) !== formatValue(v) ? `${formatValue(before[r.id])} → ${formatValue(v)}` : formatValue(v);
        if (text === r.text) continue;
        r.text = text;
        r.value.textContent = text;
        size.delete(r.node);
      }
    },
    setCallout(text) {
      calloutText = text ?? '';
      callout.textContent = calloutText;
      size.delete(callout);
      choice = null;
      if (!calloutText) { callout.hidden = true; svg.classList.remove('is-on'); pos = null; }
    },
    setCaption({ text, eventName, index, count, playing, hasRule, note }) {
      if (say.textContent !== (text ?? '')) { say.textContent = text ?? ''; unfit = true; }
      event.hidden = !eventName;
      if (eventName) event.textContent = eventName;
      if (chip.hidden !== !note || (note && chip.textContent !== note)) unfit = true;
      chip.hidden = !note;
      if (note) chip.textContent = note;
      if (dots.childElementCount !== count) {
        dots.replaceChildren();
        for (let i = 0; i < count; i += 1) {
          const d = el('button', 'mu-caption__dot', String(i + 1));
          d.type = 'button';
          d.title = words.stepN(i + 1);
          d.addEventListener('click', () => on.goTo(i));
          dots.append(d);
        }
      }
      [...dots.children].forEach((d, i) => { d.classList.toggle('is-current', i === index); d.classList.toggle('is-done', i < index); if (i === index) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current'); });
      run.textContent = playing ? words.pause : words.run;
      run.setAttribute('aria-pressed', playing ? 'true' : 'false');
      tick.hidden = !hasRule;
    },
    select(id) {
      selected = id;
      for (const p of pins.values()) { p.node.classList.toggle('is-selected', p.id === id); size.delete(p.node); }
      for (const r of readouts.values()) r.node.classList.toggle('is-selected', r.on === id);
    },
    /**
     * Lay everything out for this frame.
     * @param {{ stage: { width: number, height: number }, callout: { x: number, y: number, rect?: object } | null,
     *           pins: { id: string, x: number, y: number }[], readouts: { id: string, x: number, y: number, rect?: object }[],
     *           avoid?: { x: number, y: number, w: number, h: number }[], dt: number, snap?: boolean }} f
     *   avoid: the stage rectangles of what the step is about; labels keep off them where they can
     * @returns {boolean} true while the callout is still gliding
     */
    update(f) {
      svg.setAttribute('viewBox', `0 0 ${f.stage.width} ${f.stage.height}`);
      ties.setAttribute('viewBox', `0 0 ${f.stage.width} ${f.stage.height}`);
      if ((unfit || f.snap) && caption.offsetHeight > 0) { unfit = false; fit(say); fit(chip); }
      // the capsule is centred by a translate of half its width, which offsetLeft does not see
      const cap = caption.offsetHeight > 0 ? { x: caption.offsetLeft - caption.offsetWidth / 2, y: caption.offsetTop, w: caption.offsetWidth, h: caption.offsetHeight } : null;
      if (calloutText) callout.hidden = false;
      // the selected actor's pin is placed first, so it is never the one dropped
      const pinList = f.pins.filter((p) => pins.has(p.id)).sort((a, b) => (b.id === selected) - (a.id === selected)).slice(0, PIN_MAX);
      for (const p of pins.values()) if (!pinList.some((x) => x.id === p.id)) p.node.hidden = true;
      for (const p of pinList) pins.get(p.id).node.hidden = false;
      for (const r of readouts.values()) r.node.hidden = !f.readouts.some((x) => x.id === r.id);
      const plan = placeLabels({
        stage: f.stage, keep: [...(cap ? [cap] : []), ...(f.keep ?? [])], avoid: f.avoid ?? [],
        callout: calloutText && f.callout ? { anchor: f.callout, rect: f.callout.rect ?? null, prefer: f.snap ? null : choice, ...measure(callout) } : null,
        pins: pinList.map((p) => ({ id: p.id, anchor: p, rect: p.rect ?? null, must: true, ...measure(pins.get(p.id).node) })),
        readouts: f.readouts.filter((r) => readouts.has(r.id)).map((r) => ({ id: r.id, anchor: r, rect: r.rect ?? null, ...measure(readouts.get(r.id).node) })),
      });
      lastDropped = plan.dropped;
      const about = (f.avoid ?? []).filter((r) => (r.k ?? 1) >= 1);
      const boxes = [plan.callout ? { x: plan.callout.x, y: plan.callout.y, ...measure(callout) } : null, ...f.readouts.map((r) => (plan.readouts[r.id] ? { ...plan.readouts[r.id], ...measure(readouts.get(r.id).node) } : null))].filter(Boolean);
      lastCover = 0;
      for (const b of boxes) for (const r of about) lastCover += Math.max(0, Math.min(b.x + b.w, r.x + r.w) - Math.max(b.x, r.x)) * Math.max(0, Math.min(b.y + b.h, r.y + r.h) - Math.max(b.y, r.y));
      choice = plan.callout?.choice ?? null;
      for (const p of pinList) {
        const at = plan.pins[p.id];
        const node = pins.get(p.id).node;
        node.hidden = !at;
        if (at) move(node, at.x, at.y);
      }
      for (const r of readouts.values()) if (!f.readouts.some((x) => x.id === r.id)) r.tie.style.display = 'none';
      for (const r of f.readouts) {
        if (!readouts.has(r.id)) continue;
        const at = plan.readouts[r.id];
        const { node, tie } = readouts.get(r.id);
        node.hidden = !at;
        if (at) move(node, at.x, at.y);
        const line = at ? tieLine(r, { x: at.x, y: at.y, ...measure(node) }) : null;
        tie.style.display = line ? '' : 'none';
        if (line) for (const k of ['x1', 'y1', 'x2', 'y2']) tie.setAttribute(k, line[k].toFixed(1));
      }
      let gliding = false;
      if (plan.callout) {
        // no ring: the actor is out of the frame, and the callout stands by itself
        const tied = plan.callout.ring !== null;
        const t = tied ? { x: plan.callout.x, y: plan.callout.y, rx: plan.callout.ring.x, ry: plan.callout.ring.y, lx: plan.callout.leader.x2, ly: plan.callout.leader.y2 }
          : { x: plan.callout.x, y: plan.callout.y, rx: plan.callout.x + 12, ry: plan.callout.y + 12, lx: plan.callout.x + 12, ly: plan.callout.y + 12 };
        if (!pos || f.snap) pos = t;
        else {
          const k = 1 - Math.exp(-SPRING * Math.min(f.dt, 0.1));
          for (const key of Object.keys(t)) {
            pos[key] += (t[key] - pos[key]) * k;
            if (Math.abs(t[key] - pos[key]) > 0.5) gliding = true; else pos[key] = t[key];
          }
        }
        move(callout, pos.x, pos.y);
        leader.setAttribute('x1', pos.rx.toFixed(1)); leader.setAttribute('y1', pos.ry.toFixed(1));
        leader.setAttribute('x2', pos.lx.toFixed(1)); leader.setAttribute('y2', pos.ly.toFixed(1));
        ring.setAttribute('cx', pos.rx.toFixed(1)); ring.setAttribute('cy', pos.ry.toFixed(1));
        svg.classList.toggle('is-on', tied);
        callout.classList.add('is-on');
      } else {
        svg.classList.remove('is-on');
        callout.classList.remove('is-on');
        if (!calloutText) callout.hidden = true;
      }
      return gliding;
    },
    destroy() { layer.remove(); },
  };
  return labels;
}
