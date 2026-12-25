// Calls, tokens, latency and cost per unit (package P6.5). A call answered from the cache costs nothing
// and is counted apart. A price that is not known stays null: it is never reported as free.

const empty = () => ({ calls: 0, cachedCalls: 0, failed: 0, in: 0, out: 0, ms: 0, cost: 0 });

function addTo(row, call) {
  if (call.cached) return { ...row, cachedCalls: row.cachedCalls + 1 };
  if (call.error) return { ...row, failed: row.failed + 1, ms: row.ms + (call.ms ?? 0) };
  const cost = row.cost === null || call.cost === null || call.cost === undefined ? null : row.cost + call.cost;
  return { calls: row.calls + 1, cachedCalls: row.cachedCalls, failed: row.failed, in: row.in + (call.usage?.in ?? 0), out: row.out + (call.usage?.out ?? 0), ms: row.ms + (call.ms ?? 0), cost };
}

/**
 * @returns {{ add(call: { unit: string, stage: string, model: string, usage?: { in: number, out: number }, ms?: number, cost: number|null, cached?: boolean }): void, calls(): object[], summary(): { units: Record<string, object>, total: object } }}
 */
export function createCostLedger() {
  const log = [];
  return {
    add(call) { log.push(Object.freeze({ ...call })); },
    calls: () => log.slice(),
    summary() {
      const units = {};
      let total = empty();
      let knownCost = 0;
      for (const call of log) {
        units[call.unit] = addTo(units[call.unit] ?? empty(), call);
        total = addTo(total, call);
        if (!call.cached && typeof call.cost === 'number') knownCost += call.cost;
      }
      return { units, total: { ...total, knownCost } };
    },
  };
}
