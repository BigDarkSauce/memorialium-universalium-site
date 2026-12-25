/**
 * Stand-in set for a plate kind whose own set is not built yet: the plate's label in chalk letters on the night ground.
 * Each kind replaces it with its own module (js/lesson3/kinds/<kind>.js, see docs/rebuild/lesson3/00-DESIGN.md).
 */
export default function make(kit) {
  const { fresh, digits, TONE, GATHER, span } = kit;
  const words = (plate) => String(plate.label?.en ?? plate.kind).slice(0, 18);
  return {
    form: (plate) => { const f = fresh(); digits(f, 0, words(plate), [0, 0.2, 0], { per: 120, h: 0.5, gap: 0.4, tone: TONE.chalk }); return f; },
    bodies: () => [],
    labels: (plate, step, local) => [{ id: 'kind', text: plate.kind, at: [0, -1, 0], tone: 'dim', size: 'sm', alpha: span(local, GATHER, GATHER + 0.8) }],
    camera: () => ({ pos: [0, 0.6, 9], look: [0, 0, 0], span: 8 }),
    focus: () => ({ pos: [0, 0.4, 8], look: [0, 0.1, 0], span: 7.5 }),
    cue: (plate, step) => `step ${step}`,
    placeholder: true,
  };
}
