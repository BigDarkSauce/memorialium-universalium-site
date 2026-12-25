/**
 * Pattern B8 on the room's 3D stage (docs/rebuild/PATTERN-CONTRACT.md, "A pattern on the stage"). Pure.
 *
 * The ladder's drawn levels are poses of one scene built from ground truth: the membrane strip (`bilayer`)
 * with photosystem II seated in it (the compiled part `psii`, from PDB 3WU2, per-subunit surfaces and
 * outlines as in S1). The membrane is the landmark at every level; the complex is shown whole from the complex
 * level on; the reaction-centre level cuts the complex open (the `slice` lift) and lights the part's own site
 * markers. Nothing is drawn that the structure file does not hold.
 *
 *   stageSpecOf(lesson)                         -> { parts, joins, features, lifts }   for startStage
 *   stageFrame(lesson, figureState)             -> { ids, sets, tokens, pose, lift, lifts, focus }
 */
const list = (v) => (Array.isArray(v) ? v : []);

export const MEMBRANE = 'membrane';
export const COMPLEX = 'psii';
export const SLICE = 'slice';
const SEAT_PORT = 'mid';
const HALF_WIDTH = 10;            // nm of membrane either side of the complex's centre: a sheet just past it
// One sheet under the whole complex (front edge just before it, the rest behind), never a strip beside it.
const DEPTH = Object.freeze({ z0: -7.5, z1: 2.4 });
/** A scale bar seated in front of the complex, below the stroma face: a drawing convention, exact. */
export const SCALE = 'scale';
export const SCALE_NM = 5;
const SCALE_SLOT = Object.freeze([0, 1.6]);
const SLICE_NORMAL = Object.freeze([0, 0, -1]);
// The compiled part stands with its extrinsic cap (the water-splitting side) up, and that cap faces the lumen
// (the lesson's own model says the cluster is on the lumen side; S1 seats it the same way): lumen above.
export const SIDES = Object.freeze({ above: 'lumen', below: 'stroma' });

/** The part's own site markers this lesson names (only these may be lit). */
export const featureId = (site) => `site-${site}`;

/**
 * @param {object} lesson a B8 lesson (mu-atlas3/1 model)
 * @returns {{ parts: object[], joins: object[], features: object[], lifts: object[] }}
 */
export function stageSpecOf(lesson) {
  const sites = list(lesson.model?.sites).map((s) => s.id);
  return {
    parts: [
      { id: MEMBRANE, part: 'bilayer', params: { x0: -HALF_WIDTH, x1: HALF_WIDTH, ...DEPTH, slots: { [COMPLEX]: [0, 0], [SCALE]: [...SCALE_SLOT] }, sides: { above: SIDES.above, below: SIDES.below } } },
      { id: COMPLEX, part: lesson.model?.geometry?.part ?? 'psii' },
      { id: SCALE, part: 'scale-bar', params: { length: SCALE_NM } },
    ],
    joins: [{ a: `${MEMBRANE}.${COMPLEX}`, b: `${COMPLEX}.${SEAT_PORT}` }, { a: `${MEMBRANE}.${SCALE}`, b: `${SCALE}.${SEAT_PORT}` }],
    features: sites.map((site) => ({ id: featureId(site), of: COMPLEX, site })),
    lifts: [{ id: SLICE, kind: 'slice', body: COMPLEX, normal: [...SLICE_NORMAL], children: sites.map(featureId) }],
  };
}

/**
 * What the stage shows for the state figure.js would draw (state.js stateFor): the same level, the same lit
 * sites. A site the open act asks the learner to name is shown (its marker) but named nowhere on the stage.
 * @param {object} st stateFor(...)
 */
export function stageFrame(st) {
  const complex = st.view === 'complex' || st.view === 'centre';
  const cut = st.view === 'centre';
  const sites = cut ? list(st.sites).map((s) => featureId(s.id)) : [];
  // Each lit site is named beside its marker, unless the open act asks for its name ('?' in the state).
  // A site's name is a callout: it stands outside the complex with a leader to its marker, however far.
  const siteTags = cut ? list(st.sites).filter((s) => s.label && s.label !== '?').map((s) => ({ id: featureId(s.id), text: s.label, callout: true })) : [];
  // Where the complex stands, so does the scale it is measured against (the lesson asks sizes in nm); its
  // length is written right beside the bar, as a scale bar's is.
  const tags = complex ? [...siteTags, { id: SCALE, text: `${SCALE_NM} nm`, beside: true }] : siteTags;
  const ids = [MEMBRANE, ...(complex ? [COMPLEX, SCALE] : []), ...sites];
  const lifts = [{ id: SLICE, u: cut ? 1 : 0 }];
  return {
    ids, tags, sets: {}, tokens: {}, pose: 'object',
    lift: cut ? { id: SLICE, u: 1 } : null, lifts,
    // The whole subject is framed (the strip is cut to just past the complex): focusing the complex alone frames
    // it with a margin the strip no longer fills, which leaves half the stage empty.
    focus: [],
  };
}

/** Compiled facts the room's stage view reads (js/room/stage-view.js): the membrane and what sits in it. */
export function stageFacts() {
  return { membrane: MEMBRANE, seated: [{ id: COMPLEX, entity: COMPLEX, outline: false }], flows: [], notes: [], outlines: [] };
}
