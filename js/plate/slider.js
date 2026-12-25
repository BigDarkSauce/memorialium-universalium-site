// A slider drawn as a ruled scale with an index mark, in SVG, so it scales with the plate and looks
// like part of the engraving. Keyboard: arrows step, Page Up/Down step by ten, Home/End jump to the
// ends. It exposes role="slider" with its range, so assistive technology reads it as one.

import * as rough from './rough.js';
import { svg } from './svg.js';
import { measure, wrap, TYPE, LINE } from './labels.js';

const fmt = (v, step) => (Number.isInteger(step) ? String(Math.round(v)) : String(Number(v.toPrecision(3))));

/** The value a key press asks for, or null for a key the slider does not use. */
function keyTarget(key, value, o) {
  const big = (o.max - o.min) / 10;
  const delta = { ArrowRight: o.step, ArrowUp: o.step, ArrowLeft: -o.step, ArrowDown: -o.step, PageUp: big, PageDown: -big }[key];
  if (delta !== undefined) return value + delta;
  if (key === 'Home') return o.min;
  if (key === 'End') return o.max;
  return null;
}

/**
 * @param {object} o
 * @param {string} o.seed identity for the ruled line
 * @param {number} o.x left of the control, sheet units
 * @param {number} o.y baseline of the scale
 * @param {number} o.w width of the whole control
 * @param {string} o.name variable name shown at the left
 * @param {string} [o.unit]
 * @param {'after'|'below'|'none'} [o.unitAt] where the unit is written: after the number (default),
 *   on a line of its own under the slider, or nowhere on the plate (it stays in the accessible name)
 * @param {number} o.min
 * @param {number} o.max
 * @param {number} o.step
 * @param {number} o.value
 * @param {(value: number) => void} o.onInput called with a value inside the range, on the step grid
 * @returns {{ node: SVGGElement, set: (value: number) => void, destroy: () => void }}
 */
export function createSlider(o) {
  if (!(o.max > o.min) || !(o.step > 0)) throw new RangeError(`slider "${o.name}": need min < max and step > 0`);
  const unitAt = o.unit ? o.unitAt ?? 'after' : 'none';
  const said = (v) => `${fmt(v, o.step)}${unitAt === 'after' ? ` ${o.unit}` : ''}`;
  // the name and the widest value are given the room they take; the scale has the rest
  const nameW = Math.min(o.w * 0.34, Math.max(40, measure(o.name, TYPE + 0.5, 'serif') + 12));
  const valueW = Math.min(o.w * 0.4, Math.max(...[o.min, o.max, o.min + o.step].map((v) => measure(said(v), TYPE, 'mono'))) + 12);
  const [x0, x1] = [o.x + nameW, o.x + o.w - valueW];
  const ticks = Array.from({ length: 11 }, (_, i) => { const x = x0 + ((x1 - x0) * i) / 10; return `M${rough.r1(x)} ${o.y}v${i % 5 === 0 ? -5 : -3}`; }).join('');
  const knob = svg('path', { class: 'mu-pl-knob', d: 'M0 -9L4.5 -15.5H-4.5Z' });
  const readout = svg('text', { class: 'mu-pl-t value', x: o.x + o.w, y: o.y, 'font-size': TYPE, 'text-anchor': 'end' });
  const track = svg('rect', { class: 'mu-pl-track', x: x0 - 8, y: o.y - 18, width: x1 - x0 + 16, height: 24 });
  const node = svg('g', { class: 'mu-pl-slider', role: 'slider', tabindex: 0, 'aria-label': o.unit ? `${o.name}, ${o.unit}` : o.name, 'aria-valuemin': o.min, 'aria-valuemax': o.max, 'aria-orientation': 'horizontal' }, [
    svg('text', { class: 'mu-pl-t var', x: o.x, y: o.y, 'font-size': TYPE + 0.5 }, [o.name]),
    svg('path', { class: 'mu-pl-ink hair', d: rough.line(o.seed, [x0, o.y], [x1, o.y], { passes: 1, rough: 0.4, over: 0 })[0] + ticks }),
    knob, readout, track,
    unitAt === 'below' ? svg('text', { class: 'mu-pl-t value', x: o.x + o.w, y: rough.r1(o.y + TYPE * LINE), 'font-size': TYPE, 'text-anchor': 'end' }, [wrap(o.unit, o.w, TYPE, 'mono', 1)[0]]) : null,
  ]);
  let value = o.value;
  const snap = (v) => {
    const stepped = o.min + Math.round((v - o.min) / o.step) * o.step;
    return Math.min(o.max, Math.max(o.min, Number(stepped.toPrecision(10))));
  };
  const show = () => {
    knob.setAttribute('transform', `translate(${rough.r1(x0 + ((value - o.min) / (o.max - o.min)) * (x1 - x0))} ${o.y + 9})`);
    readout.textContent = said(value);
    node.setAttribute('aria-valuenow', String(value));
    node.setAttribute('aria-valuetext', `${fmt(value, o.step)}${o.unit ? ` ${o.unit}` : ''}`);
  };
  const commit = (v) => {
    const next = snap(v);
    if (next === value) return;
    value = next;
    show();
    o.onInput(value);
  };
  const fromPointer = (ev) => {
    const box = track.getBoundingClientRect();
    const pad = (8 / (x1 - x0 + 16)) * box.width;
    commit(o.min + ((ev.clientX - box.left - pad) / Math.max(1, box.width - 2 * pad)) * (o.max - o.min));
  };
  const onDown = (ev) => { node.focus(); track.setPointerCapture(ev.pointerId); fromPointer(ev); ev.preventDefault(); };
  const onMove = (ev) => { if (track.hasPointerCapture(ev.pointerId)) fromPointer(ev); };
  const onKey = (ev) => {
    const next = keyTarget(ev.key, value, o);
    if (next === null) return;
    commit(next);
    ev.preventDefault();
  };
  track.addEventListener('pointerdown', onDown);
  track.addEventListener('pointermove', onMove);
  node.addEventListener('keydown', onKey);
  show();
  return {
    node,
    // set() shows any value in range, off the step grid too, so a timeline can glide through it
    set(v) { value = Math.min(o.max, Math.max(o.min, v)); show(); },
    destroy() { track.removeEventListener('pointerdown', onDown); track.removeEventListener('pointermove', onMove); node.removeEventListener('keydown', onKey); },
  };
}
