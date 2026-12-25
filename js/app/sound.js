/**
 * Sound: a few procedural effects (a rustle of paper, a thud of wood, a soft tick), made with the
 * Web Audio API from noise and one oscillator. No file is loaded. Off until the reader turns it
 * on, and the audio context is made only then (a browser allows it after a gesture).
 */
export function createSound(initial = { on: false, volume: 0.5 }) {
  let on = Boolean(initial.on);
  let volume = Number.isFinite(initial.volume) ? initial.volume : 0.5;
  let ctx = null;
  let master = null;
  let noise = null;

  function ready() {
    if (!on) return false;
    const AC = globalThis.AudioContext ?? globalThis.webkitAudioContext;
    if (!AC) return false;
    if (!ctx) {
      try { ctx = new AC(); } catch { return false; }
      master = ctx.createGain();
      master.connect(ctx.destination);
      const length = Math.floor(ctx.sampleRate * 0.6);
      noise = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = noise.getChannelData(0);
      // a fixed pseudo-random sequence: the same rustle every time, and nothing is drawn from Math.random
      let seed = 22695477;
      for (let i = 0; i < length; i += 1) { seed = (seed * 1664525 + 1013904223) >>> 0; data[i] = seed / 2147483648 - 1; }
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => undefined);
    master.gain.value = volume;
    return true;
  }

  function burst({ freq, q, ms, gain, type = 'bandpass' }) {
    if (!ready()) return;
    const src = ctx.createBufferSource();
    src.buffer = noise;
    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = freq;
    filter.Q.value = q;
    const env = ctx.createGain();
    const now = ctx.currentTime;
    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(gain, now + 0.02);
    env.gain.exponentialRampToValueAtTime(0.0001, now + ms / 1000);
    src.connect(filter).connect(env).connect(master);
    src.start(now);
    src.stop(now + ms / 1000 + 0.05);
  }

  return {
    get on() { return on; },
    get volume() { return volume; },
    set(next) { if (typeof next.on === 'boolean') on = next.on; if (Number.isFinite(next.volume)) volume = Math.min(1, Math.max(0, next.volume)); if (on) ready(); else if (ctx) ctx.suspend().catch(() => undefined); },
    /** Paper moving: a scroll noticed, taken out or unrolled. */
    rustle() { burst({ freq: 3200, q: 0.7, ms: 260, gain: 0.25 }); },
    /** Wood: a scroll set down, a door. */
    thud() { burst({ freq: 140, q: 1.2, ms: 320, gain: 0.7, type: 'lowpass' }); },
    /** A small tick: a step through the scrolls, a toggle. */
    tick() { burst({ freq: 1800, q: 6, ms: 70, gain: 0.3 }); },
    destroy() { if (ctx) ctx.close().catch(() => undefined); ctx = null; },
  };
}
