/**
 * Set for plates of kind `dialogue`: two lanterns, Figure (gold) and Ground (glass), a flame in each.
 */
export default function make(kit) {
  const { fresh, put, TONE, GATHER, grain, markBody, solidity, span } = kit;
  function form() {
    const f = fresh(); let at = 0;
    for (const [x, tone, mat] of [[-2.6, TONE.gold, 'gold'], [2.6, TONE.light, 'glass']]) {
      for (let j = 0; j < 500; j += 1) { const z = grain(at + j, 41) * 2 - 1; const a = grain(at + j, 42) * Math.PI * 2; const r = 0.75 * Math.cbrt(grain(at + j, 43)); const q = Math.sqrt(1 - z * z);
        put(f, at + j, [x + r * q * Math.cos(a), 0.2 + r * z, r * q * Math.sin(a)], tone, 0.9, mat); }
      markBody(f, at, 500, 2); at += 500;
      for (let j = 0; j < 260; j += 1) put(f, at + j, [x + (grain(at + j, 44) - 0.5) * 0.25, 0.2 + (grain(at + j, 45) - 0.5) * 0.4, (grain(at + j, 46) - 0.5) * 0.25], TONE.fire, 1.3, 'fire');
      at += 260;
    }
    return f;
  }
  return {
    form,
    bodies: (plate, step, local) => [
      { id: 'figure', kind: 'spheres', material: 'gold', channel: 2, solid: solidity(local, GATHER + 0.2) * 0.85, radius: 0.72, points: [[-2.6, 0.2 + 0.04 * Math.sin(local * 1.1), 0]] },
      { id: 'ground', kind: 'spheres', material: 'glass', channel: 2, solid: solidity(local, GATHER + 0.2), radius: 0.72, points: [[2.6, 0.2 + 0.04 * Math.sin(local * 1.1 + 1.5), 0]] },
    ],
    labels: (plate, step, local) => [
      { id: 'fig', text: 'Figure', at: [-2.6, -0.95, 0], tone: 'gold', size: 'md', alpha: span(local, GATHER, GATHER + 0.8) },
      { id: 'gnd', text: 'Ground', at: [2.6, -0.95, 0], tone: 'light', size: 'md', alpha: span(local, GATHER, GATHER + 0.8) },
    ],
    camera: () => ({ pos: [0, 0.8, 9], look: [0, 0, 0], span: 8 }),
    focus: () => ({ pos: [0, 0.4, 8], look: [0, 0.1, 0], span: 7.5 }),
    cue: (plate) => `${(plate.lines ?? []).length} lines`,
  };
}
