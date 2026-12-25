// The host's side of a point of view (scene round 5). The camera may view ANY actor in ANY action: it rides one
// member of a crowd, and an actor whose step has not raised it yet is stood up for the view (`raise`), then let down
// again when the view ends or the step changes (`letDown`). The world tells where each drawn crowd member is now
// (`world.members`), which the camera reads as one box per member, keyed by its instance slot so a ride follows the
// same molecule. A view the camera gives up after waiting (nothing of a crowd ever drawn) says why in the chip.
// Round 6: the camera waits for a crowd's first member only while the step runs (`playing`); at rest it refuses at once,
// and either way its answer carries the words, so the chip never says "seeing as" over another picture.

/**
 * A crowd's drawn members as the camera reads them, [{ key, box }], from the world's { n, alive, at(i), size }.
 * Null when the world says nothing (the camera then falls back on `partsOf`).
 * @param {{ n: number, alive: boolean[], at: (i: number) => number[] | null, size: number } | null} m
 * @returns {Array<{ key: number, box: { min: number[], max: number[] } }> | null}
 */
export function membersAsBoxes(m) {
  if (!m || !Array.isArray(m.alive)) return null;
  const h = Math.max(1e-6, Number(m.size) || 0) / 2;
  const out = [];
  for (let i = 0; i < m.n; i += 1) {
    if (!m.alive[i]) continue;
    const c = m.at(i);
    if (!c) continue;
    out.push({ key: i, box: { min: [c[0] - h, c[1] - h, c[2] - h], max: [c[0] + h, c[1] + h, c[2] + h] } });
  }
  return out;
}

/**
 * @param {{ world: () => any, st: { lifts: Record<string, number>, note: any, playing?: boolean }, words: any, kick: () => void, once: () => void }} h
 */
export function createPovHost(h) {
  const raised = new Set();
  return {
    /** Lets down every actor stood up for a view. */
    letDown() { for (const id of raised) delete h.st.lifts[id]; raised.clear(); },
    /** Director options: raise an actor for a view, refuse in words, and where crowd members are. */
    opts: {
      raise: (id) => {
        if ((h.world()?.actors.get(id)?.state?.lift ?? 1) >= 1) return;
        raised.add(id); h.st.lifts[id] = 1; h.kick();
      },
      onRefuse: (id, why) => {
        h.st.note = h.words.povRefused(h.world()?.actors.get(id)?.name ?? id, h.words.povReason?.(why) ?? why); h.once(); h.kick();
      },
      members: (id) => membersAsBoxes(h.world()?.members?.(id) ?? null),
      // a crowd with nothing drawn waits for its first member only while a run is under way; at rest it is refused at once
      playing: () => Boolean(h.st.playing),
    },
  };
}
