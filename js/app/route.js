/**
 * Hash routing. Every state of the app has an address:
 *
 *   #/                                               title
 *   #/hub                                            hub (table of volumes)
 *   #/settings                                       settings
 *   #/course/<id>                                    course map
 *   #/course/<id>/unit/<unitId>/step/<n>?pop=1&t=..  a step of a lesson room
 *
 * `step` is the zero-based index into `lesson.steps`. The query of a step carries the rest of the
 * view: `pop` (1 when the pop-out is open), `t` (timeline position in seconds), `panel` (which
 * margin panel is unfolded) and `sel` (the selected element id).
 *
 * `parseRoute` and `formatRoute` are pure and inverse: parseRoute(formatRoute(r)) deep-equals r for
 * every route this module produces. `createRouter` binds them to a window.
 */

/** @typedef {'sources'|'epistemic'|'ledger'} Panel */
/**
 * @typedef {{ name:'title' } | { name:'hub' } | { name:'settings' }
 *   | { name:'course', course:string }
 *   | { name:'step', course:string, unit:string, step:number, pop:0|1, t:number|null, panel:Panel|null, sel:string|null }
 *   | { name:'unknown', hash:string }} Route
 */

export const PANELS = Object.freeze(['sources', 'epistemic', 'ledger']);
export const ROUTE_NAMES = Object.freeze(['title', 'hub', 'settings', 'course', 'step', 'unknown']);

const T_DECIMALS = 3;
const MAX_STEP = 999999999;

/** @returns {Route} */
export function titleRoute() {
  return { name: 'title' };
}

/** @returns {Route} */
export function hubRoute() {
  return { name: 'hub' };
}

/** @returns {Route} */
export function settingsRoute() {
  return { name: 'settings' };
}

/**
 * @param {string} course
 * @returns {Route}
 */
export function courseRoute(course) {
  return { name: 'course', course: requireId(course, 'course') };
}

/**
 * @param {string} course
 * @param {string} unit
 * @param {number} [step] zero-based index into lesson.steps
 * @param {{ pop?: 0|1|boolean, t?: number|null, panel?: Panel|null, sel?: string|null }} [view]
 * @returns {Route}
 */
export function stepRoute(course, unit, step = 0, view = {}) {
  return {
    name: 'step',
    course: requireId(course, 'course'),
    unit: requireId(unit, 'unit'),
    step: requireStep(step),
    pop: view.pop ? 1 : 0,
    t: normalizeT(view.t),
    panel: normalizePanel(view.panel),
    sel: view.sel == null || view.sel === '' ? null : String(view.sel),
  };
}

/**
 * Reads a location hash. Never throws: anything that is not an address becomes
 * `{ name:'unknown', hash }` so the caller can decide where to send the reader.
 * @param {string} hash "#/hub", "/hub", "" ...
 * @returns {Route}
 */
export function parseRoute(hash) {
  const raw = typeof hash === 'string' ? hash : '';
  const body = raw.startsWith('#') ? raw.slice(1) : raw;
  const queryAt = body.indexOf('?');
  const pathPart = queryAt === -1 ? body : body.slice(0, queryAt);
  const queryPart = queryAt === -1 ? '' : body.slice(queryAt + 1);
  const unknown = { name: 'unknown', hash: raw };

  const segments = decodeSegments(pathPart);
  if (!segments) return unknown;
  if (segments.length === 0) return titleRoute();

  const [head, id, unitWord, unit, stepWord, stepText] = segments;
  if (segments.length === 1) {
    if (head === 'hub') return hubRoute();
    if (head === 'settings') return settingsRoute();
    return unknown;
  }
  if (head !== 'course') return unknown;
  if (segments.length === 2) return courseRoute(id);
  if (unitWord !== 'unit' || (segments.length !== 4 && segments.length !== 6)) return unknown;
  if (segments.length === 6 && (stepWord !== 'step' || !/^\d{1,9}$/.test(stepText))) return unknown;
  const step = segments.length === 6 ? Number(stepText) : 0;
  return stepRoute(id, unit, step, parseView(queryPart));
}

/**
 * What an address that is not a route was most likely meant to be. A step address whose number is
 * not one (step/-1, step/abc, step/1.5, a number too long, or none at all) still names a unit's
 * room: the nearest step is the answer (the room clamps the far end against the lesson), so the
 * reader is not thrown out to the title page without a word.
 * @param {string} hash
 * @returns {Route|null} null when nothing can be made of it
 */
export function nearestRoute(hash) {
  const raw = typeof hash === 'string' ? hash : '';
  const body = raw.startsWith('#') ? raw.slice(1) : raw;
  const queryAt = body.indexOf('?');
  const segments = decodeSegments(queryAt === -1 ? body : body.slice(0, queryAt));
  if (!segments || segments.length < 5 || segments.length > 6) return null;
  const [head, id, unitWord, unit, stepWord, stepText = ''] = segments;
  if (head !== 'course' || unitWord !== 'unit' || stepWord !== 'step' || !id || !unit) return null;
  return stepRoute(id, unit, nearestStep(stepText), parseView(queryAt === -1 ? '' : body.slice(queryAt + 1)));
}

/**
 * Writes the canonical hash of a route. Defaults are left out of the query.
 * @param {Route} route
 * @returns {string} always starts with "#/"
 */
export function formatRoute(route) {
  if (!route || typeof route !== 'object') throw new TypeError('formatRoute needs a route object');
  switch (route.name) {
    case 'title':
      return '#/';
    case 'hub':
      return '#/hub';
    case 'settings':
      return '#/settings';
    case 'course':
      return `#/course/${encodeURIComponent(requireId(route.course, 'course'))}`;
    case 'step': {
      const r = stepRoute(route.course, route.unit, route.step, route);
      const path = `#/course/${encodeURIComponent(r.course)}/unit/${encodeURIComponent(r.unit)}/step/${r.step}`;
      const query = formatView(r);
      return query ? `${path}?${query}` : path;
    }
    case 'unknown':
      return '#/';
    default:
      throw new RangeError(`Unknown route name: ${String(route.name)}`);
  }
}

/**
 * @param {Route} a
 * @param {Route} b
 * @returns {boolean} true when both routes have the same canonical address
 */
export function sameRoute(a, b) {
  return formatRoute(a) === formatRoute(b);
}

/**
 * @param {Route} a
 * @param {Route} b
 * @returns {boolean} true when both routes show the same place (course, unit and step), whatever the view
 */
export function samePlace(a, b) {
  if (a.name !== b.name) return false;
  if (a.name === 'course') return a.course === b.course;
  if (a.name === 'step') return a.course === b.course && a.unit === b.unit && a.step === b.step;
  return a.name !== 'unknown' || a.hash === b.hash;
}

/**
 * Binds the address bar to the app. Back and Forward arrive through `hashchange`.
 * @param {{ onChange?: (route: Route, previous: Route|null) => void, win?: any }} [options]
 *   `win` needs `location.hash`, `history` and `addEventListener`; it defaults to the global window.
 */
export function createRouter({ onChange = () => {}, win = globalThis.window } = {}) {
  if (!win || !win.location || !win.history) throw new Error('createRouter needs a window with location and history');
  let current = null;
  let started = false;

  const read = () => parseRoute(win.location.hash);
  const notify = () => {
    const next = read();
    // an address that was understood but is not written the canonical way (step/abc, step/-1, a
    // stray query) is rewritten in place, so what the bar shows is what a reload would open
    if (next.name !== 'unknown' && win.location.hash !== '' && win.location.hash !== formatRoute(next)) {
      win.history.replaceState(win.history.state ?? null, '', urlFor(formatRoute(next)));
    }
    if (current && formatRoute(current) === formatRoute(next) && current.name === next.name) return;
    const previous = current;
    current = next;
    onChange(next, previous);
  };
  const urlFor = (hash) => `${win.location.pathname ?? ''}${win.location.search ?? ''}${hash}`;

  return {
    /** Starts listening and reports the current address once. */
    start() {
      if (started) return;
      started = true;
      win.addEventListener('hashchange', notify);
      notify();
    },
    stop() {
      if (!started) return;
      started = false;
      win.removeEventListener('hashchange', notify);
    },
    /** @returns {Route} */
    current() {
      return current ?? read();
    },
    /**
     * Moves to a route. `replace` rewrites the current history entry instead of adding one:
     * use it for scrubbing and other changes Back should not replay one by one.
     * @param {Route} route
     * @param {{ replace?: boolean }} [options]
     */
    go(route, { replace = false } = {}) {
      const hash = formatRoute(route);
      if (hash === win.location.hash) {
        notify();
        return;
      }
      if (replace) win.history.replaceState(win.history.state ?? null, '', urlFor(hash));
      else win.history.pushState(null, '', urlFor(hash));
      notify();
    },
    back() {
      win.history.back();
    },
    forward() {
      win.history.forward();
    },
    /** @param {Route} route @returns {string} a value for an anchor's href */
    href(route) {
      return formatRoute(route);
    },
  };
}

function decodeSegments(pathPart) {
  const parts = pathPart.split('/');
  if (parts[0] !== '') return pathPart === '' ? [] : null;
  const out = [];
  for (const part of parts.slice(1)) {
    if (part === '') continue;
    try {
      out.push(decodeURIComponent(part));
    } catch {
      return null;
    }
  }
  return out;
}

function parseView(queryPart) {
  const params = new URLSearchParams(queryPart);
  const tText = params.get('t');
  const t = tText === null || tText.trim() === '' ? null : Number(tText);
  const panel = params.get('panel');
  return {
    pop: params.get('pop') === '1' ? 1 : 0,
    t: Number.isFinite(t) && t >= 0 ? t : null,
    panel: PANELS.includes(panel) ? panel : null,
    sel: params.get('sel') || null,
  };
}

function formatView(route) {
  const params = new URLSearchParams();
  if (route.pop) params.set('pop', '1');
  if (route.t !== null) params.set('t', String(route.t));
  if (route.panel) params.set('panel', route.panel);
  if (route.sel) params.set('sel', route.sel);
  return params.toString();
}

function requireId(value, what) {
  if (typeof value !== 'string' || value === '') throw new TypeError(`A route needs a non-empty ${what} id`);
  return value;
}

/** The step index a piece of an address means: itself when it is one, else the nearest end. */
function nearestStep(text) {
  if (!/^\d+$/.test(text)) return 0;
  return text.length > 9 ? MAX_STEP : Number(text);
}

function requireStep(value) {
  if (!Number.isInteger(value) || value < 0 || value > MAX_STEP) {
    throw new RangeError('A route step is a zero-based whole number');
  }
  return value;
}

function normalizeT(value) {
  if (value == null) return null;
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) return null;
  const scale = 10 ** T_DECIMALS;
  return Math.round(value * scale) / scale;
}

function normalizePanel(value) {
  return PANELS.includes(value) ? value : null;
}
