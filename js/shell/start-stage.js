// Starts the stage for a page: the real one (js/stage2), or the stand-in when the real one is missing
// or cannot start. Shared by the S0 page and the lesson room.

/** A canvas that has handed out one kind of context cannot hand out another: start from a fresh one. */
function freshCanvas(canvas) {
  const copy = canvas.cloneNode(false);
  canvas.replaceWith(copy);
  return copy;
}

/**
 * @param {HTMLCanvasElement} canvas
 * @param {object} spec the lesson's stage spec
 * @param {boolean} forceStub
 * @returns {Promise<object>} the stage; its `fellBack` is true when the real stage was tried and failed
 */
export async function startStage(canvas, spec, forceStub) {
  let fellBack = false;
  if (!forceStub) {
    let stage = null;
    try {
      const real = await import('../stage2/index.js');
      stage = await real.createStage(canvas, {});
      await stage.load(spec);
      return stage;
    } catch (e) {
      stage?.dispose();   // it was made and then failed to load: let go of its context and listeners
      // The real stage is absent or failed; the reason is kept on the page for whoever looks.
      document.documentElement.dataset.stageFallback = String(e?.message ?? e).slice(0, 200);
      canvas = freshCanvas(canvas);
      fellBack = true;
    }
  }
  const stub = await import('./stage-stub.js');
  const stage = await stub.createStage(canvas, {});
  await stage.load(spec);
  stage.fellBack = fellBack;
  return stage;
}
