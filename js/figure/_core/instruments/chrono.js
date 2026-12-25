/**
 * Small pictures of what a chronology states about an event (docs/research/43 "Pictures"). Pure. No faces, no scenes:
 *
 *   lifeBar({ id, name, born, died, at })            the person's stated life as a bar, the event's year as a tick on it
 *   sourceAge({ id, at, made, lo, hi })              the event and the document about it on one scale of the lesson's
 *                                                    years: a dot at the event, a folded page at the year it was made
 *
 * Both are bound to the model (`life:<actor>`, `source:<source>`), whose years the lesson's claims state.
 */
const r2 = (v) => Math.round(v * 100) / 100 + 0;
const P = (en, ru) => Object.freeze({ en, ru });
const W = 40; const H = 22;
const num = (v) => typeof v === 'number' && Number.isFinite(v);

export function lifeBar({ id, name, born, died, at }) {
  if (!id || !num(born) || !num(died) || !(died > born) || !num(at)) throw new RangeError('lifeBar: a stated birth and death, and the event\'s year');
  const x = (y) => r2(2 + ((Math.min(Math.max(y, born), died) - born) / (died - born)) * (W - 4));
  const inLife = at >= born && at <= died;
  const objects = [
    { id: 'life', kind: 'path', d: `M 2 11 L ${W - 2} 11 L ${W - 2} 17 L 2 17 Z`, ink: 'ink-3', fill: 'paper-2', width: 1 },
    { id: 'born', kind: 'path', d: 'M 2 8 L 2 20', ink: 'ink-3', width: 1 },
    { id: 'died', kind: 'path', d: `M ${W - 2} 8 L ${W - 2} 20`, ink: 'ink-3', width: 1 },
    { id: 'lived', kind: 'path', d: `M 2 11 L ${x(at)} 11 L ${x(at)} 17 L 2 17 Z`, ink: 'ink-2', fill: 'ink-4', width: 0.6 },
    { id: 'at', kind: 'path', d: `M ${x(at)} 2 L ${x(at)} 21`, ink: 'ink', width: 2, ...(inLife ? {} : { dash: '2 2' }) },
  ];
  const age = Math.floor(at) - born;
  const nm = (l) => (name && typeof name === 'object' ? name[l] ?? name.en : String(name ?? ''));
  return {
    source: 'model', instrument: 'lifeBar', w: W, h: H, objects, provenance: 'years of life stated by the source',
    says: P(`${nm('en')}, ${born}–${died}: this falls ${age} years after the birth (stated years)`, `${nm('ru')}, ${born}–${died}: это через ${age} лет после рождения (годы по источнику)`),
    binds: [{ name: `life:${id}`, from: 'model' }],
  };
}

/** A folded page (the document glyph of the grammar) standing on the base line at x. */
const page = (x) => `M ${r2(x - 4)} 18 L ${r2(x - 4)} 4 L ${r2(x + 2)} 4 L ${r2(x + 5)} 7 L ${r2(x + 5)} 18 Z`;

export function sourceAge({ id, at, made, lo, hi }) {
  if (!id || ![at, made, lo, hi].every(num) || !(hi > lo)) throw new RangeError('sourceAge: the event\'s year, the year the source was made, and the scale');
  const x = (y) => r2(7 + ((Math.min(Math.max(y, lo), hi) - lo) / (hi - lo)) * (W - 14));
  const gap = Math.round(made - at);
  const objects = [
    { id: 'axis', kind: 'path', d: `M 2 19 L ${W - 2} 19`, ink: 'ink-3', width: 1 },
    { id: 'span', kind: 'path', d: `M ${x(at)} 19 L ${x(made)} 19`, ink: 'ink-2', width: 2.4 },
    { id: 'event', kind: 'dot', x: x(at), y: 19, r: 3, ink: 'a' },
    { id: 'page', kind: 'path', d: page(x(made)), ink: 'ink-2', fill: 'paper-lit', width: 1.2 },
  ];
  const en = gap <= 0 ? 'made in the event\'s own year' : `made ${gap} years after the event`;
  const ru = gap <= 0 ? 'создан в год события' : `создан через ${gap} лет после события`;
  return {
    source: 'model', instrument: 'sourceAge', w: W, h: H, objects, provenance: 'dates of the event and the source as the lesson states them',
    says: P(`the source about it: ${en} (${made})`, `источник о нём: ${ru} (${made})`),
    binds: [{ name: `source:${id}`, from: 'model' }],
  };
}
