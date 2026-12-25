/**
 * The reasoning graph of an A7 lesson compiled from a spec (S6). Pure. Two questions, as in the
 * hand-authored sampling lesson: why one mean can miss (the population, one sample, the pile of means, a
 * branch between two ways of seeing the narrowing, the rule), then what a bigger sample buys (four times
 * the sample halves the error, and a sample size the learner drags). Every node sets its whole setting,
 * so each card's numbers are read from the kernel at exactly that setting, on every path.
 */
import { compileSample, envOf } from '../../core/sample/index.js';

const r1 = (v) => Math.round(v * 10) / 10;
const DRAWS_KEY = 'count';

/** A number the kernel computes at the node's setting (or at `at`), rounded as the card writes it. */
const comp = (env, name, digits, at) => ({ value: digits ? r1(env[name]) : env[name], computed: name, ...(digits ? { digits } : {}), ...(at ? { at } : {}) });

function q1Nodes(s, sizes, draws, claimOfSize) {
  const small = sizes[0];
  const all = { count: draws, sample: 1 };
  const branch = small >= 4;
  const nodes = [
    { id: 'n1', kind: 'whole', type: 'concept', claim: 'c.generated', introduces: ['population'], focus: ['population'], setting: { n: small, count: 0, sample: 1 } },
    { id: 'n2', kind: 'part', type: 'concept', claim: claimOfSize, needs: ['n1'], introduces: ['sample', 'mean'], focus: ['mean'], setting: { n: small, count: 1, sample: 1 } },
    // Before the pile is drawn the learner commits: will the means spread as widely as single values?
    { id: 'n2b', kind: 'contrast', type: 'evidence', claim: claimOfSize, needs: ['n2'], focus: ['mean'], setting: { n: small, count: 2, sample: 2 }, expect: [{ expr: 'abs(sample_mean - base.sample_mean) > 0', base: { sample: 1 } }] },
    ...(branch ? [{ id: 'n2p', kind: 'predict', type: 'outcome', claim: 'c.pile', needs: ['n2b'], focus: ['mean'], setting: { n: small, count: 1, sample: 1 }, act: { type: 'predict', prediction: 'p.pile', choices: ['narrower', 'same'] } }] : []),
    { id: 'n3', kind: 'run', type: 'evidence', claim: 'c.pile', needs: [branch ? 'n2p' : 'n2b'], introduces: ['pile'], focus: ['pile'], setting: { n: small, ...all }, readouts: ['count', 'mean_of_means'], expect: [{ expr: 'abs(mean_of_means - mu) < 3 * se_rule / sqrt(count)' }, ...(branch ? [{ expr: 'se_measured < 0.7 * sigma' }] : [])] },
    { id: 'n4', kind: 'name', type: 'concept', claim: s.precision ? 'c.precision' : 'c.pile', needs: ['n3'], introduces: ['spread'], focus: ['spread'], setting: { n: small, ...all }, readouts: ['se_measured'], ...(branch ? { offers: { id: 'br.look', options: [{ id: 'o.range' }, { id: 'o.inside' }] } } : {}) },
  ];
  if (branch) {
    nodes.push(
      { id: 'n4r', kind: 'contrast', type: 'evidence', claim: 'c.pile', needs: ['n4'], option: 'o.range', focus: ['population', 'pile'], setting: { n: small, ...all }, expect: [{ expr: 'means_lo > pop_lo && means_hi < pop_hi' }] },
      { id: 'n4i', kind: 'contrast', type: 'evidence', claim: 'c.pile', needs: ['n4'], option: 'o.inside', focus: ['sample'], setting: { n: small, ...all }, expect: [{ expr: 'sample_sd > se_measured' }] },
    );
  }
  nodes.push({ id: 'n5', kind: 'formula', type: 'principle', claim: 'c.rule', needs: ['n4'], ...(branch ? { needsAny: ['n4r', 'n4i'] } : {}), introduces: ['rule'], focus: ['rule'], setting: { n: small, ...all }, readouts: ['sigma', 'n', 'se_rule'], expect: [{ expr: 'abs(se_rule - sigma / sqrt(n)) < 0.000001' }] });
  return nodes.map((n) => ({ question: 'q1', needs: [], ...n }));
}

function q2Nodes(sizes, draws) {
  const small = sizes[0];
  const four = 4 * small;
  const top = sizes.at(-1);
  const at = (n) => ({ n, count: draws, sample: 1 });
  const nodes = [
    { id: 'm1', kind: 'whole', type: 'concept', claim: 'c.pile', after: ['n3'], introduces: ['population', 'sample', 'mean', 'pile'], focus: ['pile'], setting: at(small) },
    { id: 'm2', kind: 'vary', type: 'evidence', claim: 'c.rule', needs: ['m1'], after: ['n4'], introduces: ['spread'], focus: ['pile'], setting: at(four), readouts: ['n', 'se_measured'], expect: [{ expr: 'se_measured < base.se_measured', base: { n: small } }] },
    { id: 'm3', kind: 'formula', type: 'principle', claim: 'c.rule', needs: ['m2'], after: ['n5'], introduces: ['rule'], focus: ['rule'], setting: at(four), readouts: ['n', 'se_rule'], expect: [{ expr: 'abs(se_rule / base.se_rule - 0.5) < 0.000001', base: { n: small } }] },
    { id: 'm4', kind: 'vary', type: 'condition', claim: 'c.rule', needs: ['m3'], introduces: ['slider'], focus: ['slider'], setting: at(top), free: ['n'], readouts: ['n', 'se_rule', 'se_measured'] },
  ];
  return nodes.map((n) => ({ question: 'q2', needs: [], ...n }));
}

/** Numbers for each node, from the kernel at its setting. */
function numbersOf(model, nodes, s) {
  const c = compileSample(model);
  const env = (setting) => envOf(c, setting, null);
  const small = model.sizes[0];
  const values = { draws: model.draws };
  const table = {};
  for (const node of nodes) {
    const e = env(node.setting);
    values[node.id] = e;
    const base = env({ ...node.setting, n: small });
    values[`${node.id}.base`] = base;
    values[`${node.id}.base1`] = env({ ...node.setting, sample: 1 }).sample_mean;
    table[node.id] = {
      n1: [comp(e, 'pop_size'), { value: s.mean.value, stated: 'c.mean' }, { value: s.sd.value, stated: 'c.sd' }],
      n2: [comp(e, 'n'), comp(e, 'sample_mean', 1)],
      n2b: [comp(e, 'n'), comp(e, 'sample_mean', 1), comp(env({ ...node.setting, sample: 1 }), 'sample_mean', 1, { sample: 1 })],
      n2p: [comp(env({ ...node.setting, count: model.draws }), DRAWS_KEY, 0, { count: model.draws }), comp(e, 'n')],
      n3: [comp(e, DRAWS_KEY), comp(e, 'n'), comp(e, 'mean_of_means', 1)],
      n4: [comp(e, 'se_measured', 1)],
      n4r: [comp(e, 'pop_lo', 1), comp(e, 'pop_hi', 1), comp(e, DRAWS_KEY), comp(e, 'means_lo', 1), comp(e, 'means_hi', 1)],
      n4i: [comp(e, 'sample_sd', 1), comp(e, 'sigma', 1)],
      n5: [comp(e, 'sigma', 1), comp(e, 'n'), comp(e, 'se_rule', 1)],
      m1: [comp(e, DRAWS_KEY), comp(e, 'n')],
      m2: [comp(e, 'n'), comp(base, 'se_measured', 1, { n: small }), comp(e, 'se_measured', 1)],
      m3: [comp(base, 'se_rule', 1, { n: small }), comp(e, 'se_rule', 1)],
      m4: [comp(e, 'n'), comp(e, 'se_rule', 1)],
    }[node.id];
  }
  return { table, values };
}

/**
 * @param {object} s what the spec states (see from-spec.js) @param {object} model the lesson's mu-sample/1
 * @param {string} claimOfSize the claim that states a sample size
 * @returns {{ reason: object, values: Record<string, Record<string, number>> }}
 */
export function reasonOf(s, model, claimOfSize) {
  const nodes = [...q1Nodes(s, model.sizes, model.draws, claimOfSize), ...q2Nodes(model.sizes, model.draws)];
  const { table, values } = numbersOf(model, nodes, s);
  for (const node of nodes) node.numbers = table[node.id];
  const has = new Set(nodes.map((n) => n.id));
  const edges = [
    ['n1', 'n2', 'prerequisite'], ['n2', 'n2b', 'contrast'], ...(has.has('n2p') ? [['n2b', 'n2p', 'prerequisite'], ['n2p', 'n3', 'prerequisite']] : [['n2b', 'n3', 'prerequisite']]), ['n3', 'n4', 'prerequisite'],
    ...(has.has('n4r') ? [['n4r', 'n5', 'supports'], ['n4i', 'n5', 'supports']] : [['n4', 'n5', 'math-depends']]),
    ['m1', 'm2', 'prerequisite'], ['m2', 'm3', 'math-depends'], ['m3', 'm4', 'applies-to'],
  ].map(([from, to, type]) => ({ from, to, type }));
  const questions = [
    { id: 'q1', answerNode: 'n5', answerTerms: { en: ['root'] } },
    { id: 'q2', after: ['q1'], answerNode: 'm3', answerTerms: { en: ['halv'] } },
  ];
  const predictions = has.has('n2p') ? [{ id: 'p.pile', at: { n: model.sizes[0], count: model.draws }, choices: [{ id: 'narrower', when: 'se_measured < 0.7 * sigma' }, { id: 'same', when: 'se_measured >= 0.7 * sigma' }] }] : [];
  return { reason: { format: 'mu-reason/1', questions, nodes, edges }, values, predictions };
}
