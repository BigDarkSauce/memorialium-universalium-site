/**
 * Builders for the station palettes of Grossberg's works (pure), the same shape as cmrb's (js/cinema/books/cmrb/palettes/kit.js) and checked by
 * js/core/cinema/metaphor.js: A(noun, shares) an anchor, G(domain, ...anchors) a domain group,
 * C(stands, anchor, material, scene, [idea, thing, proof, breaks, glyph?]) a cast part with its rigor, P(...) the palette.
 */
export const A = (noun, shares) => Object.freeze({ noun, shares });
export const G = (domain, ...anchors) => Object.freeze({ domain, anchors: Object.freeze(anchors) });
const R = ([idea, thing, proof, breaks, glyph]) => ({ maps: Object.freeze([Object.freeze({ idea, thing })]), proof, breaks, ...(glyph ? { glyph: true } : {}) });
export const C = (stands, anchor, material, scene, rigor) => Object.freeze({ stands, anchor, material, ...(scene ? { scene } : {}), ...(rigor ? R(rigor) : {}) });
export const P = (station, idea, behaviour, groups, cast) => Object.freeze({ station, idea, behaviour, groups: Object.freeze(groups), cast: Object.freeze(cast) });
