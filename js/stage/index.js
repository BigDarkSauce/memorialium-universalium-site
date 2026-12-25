// The 3D stage, as the app loads it (js/app/context.js: optional('stage'), with css/stage.css and css/scene.css).
//
//   popout(plateEl, instrument, ctx) -> { ok, reason, set(p), setStep(id), select(id), resize(), destroy(), handle, state }
//     the lesson's scene (js/scene, mu-scene/1) laid over its plate; see popout.js
//   canPop(instrument, scene) -> boolean          popRefusal(instrument, words, scene) -> string | null
//   sceneStepFor(scene, lessonStepIds, stepId) -> index
//   mountBench(host, instrument, ctx) -> { setView, timeline, select, getState, setState, resize, destroy }
//   mount: the same as mountBench, under the name every instrument view has (SPEC section 7)
//
// Everything is drawn by one shared renderer in the house look (look.js): toon ramp, ink hulls,
// a fixed light rig, frames on demand only.

export { popout, canPop, popRefusal, sceneStepFor } from './popout.js';
export { mountBench, mountBench as mount } from './bench.js';
export { stageAvailable } from './look.js';
