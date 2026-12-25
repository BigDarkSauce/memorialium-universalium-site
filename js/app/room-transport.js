/**
 * The transport under the stage: reset, step back, play or pause, step forward, a scrub with the
 * timeline's cues marked on it, the time, compare A/B, and the 2D to 3D slider (present only when
 * the instrument can be raised). It owns no clock: it reads and commands the timeline it is bound
 * to, and that timeline asks for frames only while it plays.
 */
import { h, icon, fill } from './dom.js';
import { stringsFor } from './model/strings.js';

const fmt = (t) => (Number.isFinite(t) ? t.toFixed(2) : '0.00');

function tbtn(label, name, act, main = false) {
  return h('button', { type: 'button', class: ['mu-transport__btn', main ? 'mu-transport__btn--main' : ''], 'aria-label': label, title: label, dataset: { act } }, icon(name));
}

/**
 * @param {HTMLElement} host the .mu-room__transport element
 * @param {{ onReset: () => void, onCompare: () => void, onPop: (p: number, done: boolean) => void, onSeek: (t: number) => void }} on
 * @param {Function} [t] the room's words (model/strings.js); English when left out
 * @returns {{ dock: HTMLElement, bind: (tl: object|null) => void, refresh: () => void, setPop: (s: { available: boolean, value: number }) => void,
 *   setCompare: (s: { available: boolean, pressed: boolean, label: string }) => void, destroy: () => void }}
 */
export function createTransport(host, on, t = stringsFor('en')) {
  const reset = tbtn(t('transport.reset'), 'reset', 'reset');
  const back = tbtn(t('transport.back'), 'step-back', 'step-back');
  const play = tbtn(t('transport.play'), 'play', 'play', true);
  const forward = tbtn(t('transport.forward'), 'step-forward', 'step-forward');
  const range = h('input.mu-scrub', { type: 'range', min: 0, max: 1, step: 0.001, value: 0, 'aria-label': t('transport.scrub'), dataset: { act: 'scrub' } });
  const cueLayer = h('span.mu-transport__cues', { 'aria-hidden': 'true' });
  const scrub = h('div.mu-transport__scrub', null, range, cueLayer);
  const time = h('span.mu-transport__time', { 'aria-live': 'off' }, '0.00 / 0.00 s');
  const compare = tbtn(t('transport.compare'), 'compare', 'compare');
  const popRange = h('input.mu-scrub.mu-transport__popscrub', { type: 'range', min: 0, max: 1, step: 0.01, value: 0, 'aria-label': t('transport.pop'), dataset: { act: 'pop' } });
  const pop = h('label.mu-transport__pop', { hidden: true }, h('span.mu-label', null, '2D'), popRange, h('span.mu-label', null, '3D'));
  // where the scene's own controls stand while it is up (the learner's sliders, the point of view): beside the 2D to 3D
  // slider, in the room the plate's transport leaves, so that nothing covers the picture (js/stage/popout.js fills it)
  const dock = h('div.mu-transport__dock', { dataset: { role: 'scene-dock' } });
  // the plate's own controls are one group, so that with a scene offered they and the scene's dock share one cell of the row
  // (css/stage.css): the row keeps its height and the 2D to 3D slider its place while the scene comes and goes
  const plate = h('span.mu-transport__plate', null, reset, back, play, forward, scrub, time, h('span.mu-transport__sep'), compare);
  const bar = h('div.mu-transport', { role: 'group', 'aria-label': t('transport.label') }, plate, pop, dock);
  host.append(bar);

  let tl = null;
  let offs = [];
  let scrubbing = false;

  const paint = () => {
    const d = tl?.duration ?? 0;
    const at = tl?.t ?? 0;
    const share = d > 0 ? at / d : 0;
    scrub.style.setProperty('--mu-progress', String(share));
    if (!scrubbing) range.value = String(share);
    time.textContent = `${fmt(at)} / ${fmt(d)} s`;
    const playing = Boolean(tl?.playing);
    const face = playing ? 'pause' : at >= d - 1e-6 && d > 0 ? 'replay' : 'play';
    if (play.dataset.face !== face) {   // this runs on every frame of a motion: the icon is replaced only when it changes
      play.dataset.face = face;
      play.dataset.state = playing ? 'playing' : 'paused';
      play.setAttribute('aria-label', t(`transport.${face}`));
      play.title = play.getAttribute('aria-label');
      fill(play, icon(face));
    }
    const still = d <= 0;
    const motion = still ? 'none' : playing ? 'playing' : 'paused';
    if (bar.dataset.motion !== motion) {
      bar.dataset.motion = motion;
      for (const b of [back, play, forward]) b.disabled = still;
      range.disabled = still;
    }
  };

  const refresh = () => {
    const d = tl?.duration ?? 0;
    fill(cueLayer, d > 0 ? (tl.cues ?? []).filter((c) => c.t > 0 && c.t < d).map((c) => h('i.mu-transport__cue', { style: { '--at': c.t / d }, title: c.name })) : null);
    paint();
  };

  reset.addEventListener('click', () => { tl?.pause(); tl?.seek(0); on.onReset(); paint(); });
  back.addEventListener('click', () => { tl?.step(-1); on.onSeek(tl?.t ?? 0); });
  forward.addEventListener('click', () => { tl?.step(1); });
  play.addEventListener('click', () => { if (!tl) return; if (tl.playing) { tl.pause(); on.onSeek(tl.t); } else tl.play(); });
  range.addEventListener('input', () => { if (!tl) return; scrubbing = true; tl.pause(); tl.seek(Number(range.value) * tl.duration); });
  range.addEventListener('change', () => { scrubbing = false; if (tl) on.onSeek(tl.t); paint(); });
  compare.addEventListener('click', () => on.onCompare());
  popRange.addEventListener('input', () => on.onPop(Number(popRange.value), false));
  popRange.addEventListener('change', () => on.onPop(Number(popRange.value), true));

  return {
    dock,
    bind(next) {
      for (const off of offs) off();
      offs = [];
      tl = next && typeof next.on === 'function' ? next : null;
      if (tl) offs = ['update', 'play', 'pause', 'end'].map((evt) => tl.on(evt, paint));
      refresh();
    },
    refresh,
    setPop({ available, value }) {
      pop.hidden = !available;
      // with the scene over it (at any lift), the plate is out of sight: its transport steps aside (the scene carries its own Run,
      // Step and Tick) and the scene's dock takes its cell, so nothing in the row moves on as the slider goes on up
      const up = available && value > 0;
      bar.dataset.scene = up ? '1' : '0';
      for (const part of [reset, back, play, forward, scrub, time, compare]) part.hidden = up;
      popRange.value = String(value);
      pop.style.setProperty('--mu-progress', String(value));
    },
    setCompare({ available, pressed, label }) {
      compare.disabled = !available;
      compare.setAttribute('aria-pressed', String(Boolean(pressed)));
      compare.setAttribute('aria-label', label);
      compare.title = label;
    },
    destroy() { for (const off of offs) off(); bar.remove(); },
  };
}
