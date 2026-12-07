// @ts-nocheck
// Sounds are made here, not loaded: the clunk of the switch, the hiss of the snow. They only ever follow a click.
export const sfx = (() => {
  let ctx = null;
  const get = () => { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; if (!ctx) ctx = new AC(); if (ctx.state === 'suspended') ctx.resume(); return ctx; };
  const noise = (c, s) => { const b = c.createBuffer(1, Math.ceil(c.sampleRate * s), c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; };
  const clack = (c, t, f, v) => {
    const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.45, t + 0.09); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0005, t + 0.11); o.connect(g).connect(c.destination); o.start(t); o.stop(t + 0.12);
    const n = c.createBufferSource(), h = c.createBiquadFilter(), ng = c.createGain(); n.buffer = noise(c, 0.03); h.type = 'highpass'; h.frequency.value = 1400; ng.gain.setValueAtTime(v * 0.7, t); ng.gain.exponentialRampToValueAtTime(0.0005, t + 0.025); n.connect(h).connect(ng).connect(c.destination); n.start(t);
  };
  return {
    thunk() { const c = get(); if (c) clack(c, c.currentTime, 130, 0.22); },
    click() { const c = get(); if (c) { clack(c, c.currentTime, 520, 0.1); clack(c, c.currentTime + 0.045, 380, 0.08); } },
    hiss(seconds, level = 0.035) { const c = get(); if (!c) return; const n = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime; n.buffer = noise(c, 1.5); n.loop = true; f.type = 'bandpass'; f.frequency.value = 3200; f.Q.value = 0.5; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(level, t + seconds * 0.35); g.gain.setValueAtTime(level, t + seconds * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t + seconds); n.connect(f).connect(g).connect(c.destination); n.start(t); n.stop(t + seconds + 0.05); },
  };
})();
