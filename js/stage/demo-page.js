// Wiring for assets/stage-demo.html: the assembly bench on its own, driven by the same module the
// lesson room uses. (The 2D to 3D lift is the scene system: assets/scene-demo.html.)

import { mountBench } from './bench.js';
import { LED_BENCH } from './demo-specs.js';
import { check } from '../core/check/index.js';

const $ = (id) => document.getElementById(id);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------------------------------------------------------------- bench

function showAsk(title, ask) {
  const box = $('bench-ask');
  box.hidden = false;
  const head = document.createElement('p');
  head.className = 'mu-caps';
  head.textContent = title;
  const prompt = document.createElement('p');
  prompt.textContent = ask.prompt;
  const options = document.createElement('div');
  options.className = 'mu-options';
  ask.options.forEach((o, i) => {
    const row = document.createElement('label');
    row.className = 'mu-option';
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = 'bench-ask';
    const text = document.createElement('span');
    text.className = 'mu-option__text';
    text.textContent = o.text;
    const why = document.createElement('span');
    why.className = 'mu-option__why';
    why.hidden = true;
    why.textContent = o.why;
    input.addEventListener('change', () => {
      for (const r of options.children) { r.dataset.result = r === row ? (i === ask.answer ? 'correct' : 'wrong') : ''; r.querySelector('.mu-option__why').hidden = r !== row; }
    });
    row.append(input, text, why);
    options.append(row);
  });
  box.replaceChildren(head, prompt, options);
}

function initBench() {
  const log = $('bench-log');
  const bench = mountBench($('bench-host'), LED_BENCH, {
    report: check(LED_BENCH), reducedMotion, seed: 'demo',
    onSelect: () => {},
    onEvent: (e) => {
      if (e.type === 'exercise' || e.type === 'check') showAsk(e.type === 'exercise' ? 'Exercise' : 'Check question', e.value);
      const line = document.createElement('li');
      line.textContent = `${e.type}${e.id ? ` · ${e.id}` : ''}`;
      log.prepend(line);
      while (log.children.length > 6) log.lastChild.remove();
    },
  });
  // the view names the action; pressing again replays it on the view's own timeline
  $('bench-run').addEventListener('click', () => { bench.setView({ play: 'run' }, { animate: true }); bench.timeline.seek(0); bench.timeline.play(); });
  globalThis.muDemo.bench = bench;
}

globalThis.muDemo = {};
initBench();
document.documentElement.dataset.ready = '1';
