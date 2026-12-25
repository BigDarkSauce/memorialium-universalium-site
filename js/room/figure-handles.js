// A handle the learner drags stays a finger's target however small the figure's sheet is drawn: its radius
// is raised (never lowered) through the CSS `r` property, which wins over the drawn attribute and is not
// touched when the figure engine moves the handle.
import { handleRadius } from './figure-logic.js';

/** @param {HTMLElement} host the figure's host @param {Window|undefined} win */
export function growHandles(host, win) {
  const touch = Boolean(win?.matchMedia?.('(pointer: coarse)').matches);
  for (const dot of host.querySelectorAll('svg.mu-fig circle[data-free]')) {
    const scale = dot.getScreenCTM?.()?.a;
    const drawn = Number.parseFloat(dot.getAttribute('r'));
    if (!(scale > 0) || !Number.isFinite(drawn)) continue;
    dot.style.r = `${handleRadius(drawn, scale, touch)}px`;
  }
}
