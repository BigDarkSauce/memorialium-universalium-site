/**
 * The model's epistemic contract (MASTER_PROMPT 7.2), generated from the lesson itself. Pure.
 * Nothing here is written by hand except three short texts the lesson keeps as strings: what the model
 * represents, how it behaves, and what it has been validated against.
 */

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const list = (v) => (Array.isArray(v) ? v : []);

function reader(lesson, lang) {
  const en = isObj(lesson.strings?.en) ? lesson.strings.en : {};
  const own = isObj(lesson.strings?.[lang]) ? lesson.strings[lang] : {};
  return (key, fallback = '') => (Object.hasOwn(own, key) ? own[key] : Object.hasOwn(en, key) ? en[key] : fallback);
}

// Every text below is read through the lesson's strings first ("claim.<id>", "claim.<id>.note",
// "param.<id>.note", "proc.<id>", "name.<id>", "obs.<id>", "ent.<id>.hides"), so the contract can be
// shown in each of the lesson's languages; what the lesson has no string for falls back to its own wording.
const claimsLabelled = (lesson, label, t) => list(lesson.know?.nodes)
  .filter((n) => n.type === 'claim' && n.provenance === label)
  .map((n) => ({ id: n.id, text: t(`claim.${n.id}`, n.name), ...(n.note ? { note: t(`claim.${n.id}.note`, n.note) } : {}) }));

/**
 * @param {object} lesson a mu-lesson/2 lesson
 * @param {string} [lang]
 * @returns {{ represents: string, questions: string[], entities: object[], relations: object[], parameters: object[],
 *   observables: object[], assumptions: object[], simplifications: object[], illustrations: object[], hypothetical: object[],
 *   uncertain: object[], omitted: string[], deterministic: boolean, behaviour: string, validation: string, limits: string[] }}
 */
export function contractOf(lesson, lang = 'en') {
  const t = reader(lesson, lang);
  const mech = isObj(lesson.mech) ? lesson.mech : {};
  const notes = isObj(lesson.contract) ? lesson.contract : {};
  return {
    represents: t(notes.represents),
    questions: list(lesson.reason?.questions).map((q) => t(`${q.id}.hook`)),
    entities: list(mech.entities).map((e) => ({ id: e.id, name: t(`name.${e.id}`, e.name), type: e.type, ...(e.hides ? { hides: t(`ent.${e.id}.hides`, e.hides) } : {}) })),
    relations: list(mech.processes).map((p) => ({ id: p.id, name: t(`proc.${p.id}`, p.name), at: p.at, rate: p.rate?.expr, claim: p.claim })),
    parameters: Object.entries(isObj(mech.params) ? mech.params : {}).map(([id, p]) => ({
      id, name: t(`param.${id}`, id), value: p.value, unit: p.unit, provenance: p.provenance, ...(p.range ? { range: p.range } : {}), ...(p.note ? { note: t(`param.${id}.note`, p.note) } : {}),
    })),
    observables: list(mech.observables).map((o) => ({ id: o.id, label: t(`obs.${o.id}`, o.label), unit: o.unit })),
    // Assumed: claims labelled so, and every parameter whose value is an assumption.
    assumptions: [
      ...claimsLabelled(lesson, 'ASSUMPTION', t),
      ...Object.entries(isObj(mech.params) ? mech.params : {}).filter(([, p]) => p.provenance === 'ASSUMPTION')
        .map(([id, p]) => ({ id, text: `${t(`param.${id}`, id)} = ${p.value}`, ...(p.note ? { note: t(`param.${id}.note`, p.note) } : {}) })),
    ],
    // Disputed: statements that carry rival figures, each with its basis; the model says which one it uses.
    disputed: list(lesson.know?.nodes).filter((n) => isObj(n.disputed)).map((n) => ({
      id: n.id, text: t(`claim.${n.id}`, n.name), note: t(`claim.${n.id}.disputed`, n.disputed.note ?? ''),
      figures: list(n.disputed.figures).map((f, i) => ({
        value: f.value, basis: t(`claim.${n.id}.basis.${i}`, f.basis), fetched: f.fetched !== false,
        ...(f.record ? { record: f.record } : {}), ...(f.note ? { note: t(`claim.${n.id}.basis.${i}.note`, f.note) } : {}),
      })),
    })),
    // Where a question starts from a state that was prepared unseen, the contract says how.
    initial: list(notes.initial).map((key) => t(key)),
    simplifications: claimsLabelled(lesson, 'SIMPLIFICATION', t),
    illustrations: claimsLabelled(lesson, 'ILLUSTRATION', t),
    hypothetical: claimsLabelled(lesson, 'HYPOTHETICAL', t),
    uncertain: claimsLabelled(lesson, 'UNCERTAIN', t),
    omitted: list(mech.entities).filter((e) => e.type === 'box' && e.hides).map((e) => t(`ent.${e.id}.hides`, e.hides)),
    deterministic: notes.deterministic === true,
    behaviour: t(notes.behaviour),
    validation: t(notes.validation),
    limits: list(notes.limits).map((key) => t(key)),
  };
}
