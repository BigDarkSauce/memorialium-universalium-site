// Values onto the picture (research note 18, B.4): each frame, every Quantity drives the visual
// channel of the actor it is shown on; speeds become flow markers along a path; the harness of a
// circuit carries the current of each branch; a gas takes its particles from the kernel.
//
//   createChannels({ world, flow, quantities }) -> { draw(values, rule) }

/** The polyline flow markers run along: the flow path of the prop, else its first path, else its long axis. */
function flowPath(world, a) {
  const paths = a.model.paths ?? {};
  const local = paths.flow ?? Object.values(paths)[0] ?? (() => {
    const { min, max } = a.box;
    const z = (min[2] + max[2]) / 2;
    return max[0] - min[0] >= max[1] - min[1] ? [[min[0], a.centre[1], z], [max[0], a.centre[1], z]] : [[a.centre[0], min[1], z], [a.centre[0], max[1], z]];
  })();
  return world.toWorld(a.id, local);
}

export function createChannels({ world, flow, quantities }) {
  let speedRef = 0; // speeds of one scene share a scale, so branches compare
  return {
    /** @param {Record<string, number>} values @param {{ run: object | null, gas: object | null }} rule */
    draw(values, rule) {
      for (const q of quantities) {
        const a = world.actors.get(q.show?.on);
        const v = values[q.id];
        if (!a || !Number.isFinite(v)) continue;
        if (q.show.as === 'speed' && a.model.flows) continue; // a harness draws its own branches
        if (q.show.as === 'speed') {
          speedRef = Math.max(speedRef, Math.abs(v));
          const live = a.state.lift >= 1 && Math.abs(v) > speedRef * 0.02;
          const speed = live ? Math.sign(v) * world.unit * (5 + 34 * (Math.abs(v) / speedRef) ** 0.6) : 0;
          flow.set(q.id, { points: flowPath(world, a), speed, tone: a.spec.p?.tone ?? 'accent', size: world.unit * 1.15 });
          world.channel(a.id, 'speed', v);
        } else if (q.show.as !== 'tag') world.channel(a.id, q.show.as, v, q.show.span ?? null);
      }
      // the harness of a circuit: every lead carries the current of its own branch
      for (const a of world.actors.values()) {
        if (!a.model.flows) continue;
        const live = a.state.lift >= 1;
        a.flowPaths ??= a.model.flows.map((f) => world.toWorld(a.id, f.path));
        for (const f of a.model.flows) speedRef = Math.max(speedRef, Math.abs(Number(values[f.value]) || 0));
        a.model.flows.forEach((f, i) => {
          const v = (Number(values[f.value]) || 0) * f.sign;
          const on = live && speedRef > 0 && Math.abs(v) > speedRef * 0.02;
          flow.set(`${a.id}/${i}`, { points: a.flowPaths[i], speed: on ? Math.sign(v) * world.unit * (4 + 30 * (Math.abs(v) / speedRef) ** 0.75) : 0, tone: 'accent', size: world.unit * 0.95 });
        });
      }
      // a gas in a vessel: the particles kernel says where each one is
      const gas = rule.gas;
      if (gas && rule.run) {
        const raw = rule.run.values();
        if (raw.x && raw.y) {
          const n = raw.x.length;
          if (!gas.along || gas.along.length !== n) { gas.along = new Float32Array(n); gas.across = new Float32Array(n); }
          for (let i = 0; i < n; i += 1) { gas.along[i] = raw.x[i] / gas.length; gas.across[i] = raw.y[i] / gas.height; }
          for (const id of gas.ids) world.fill(id, gas.along, gas.across);
        }
      }
    },
  };
}
