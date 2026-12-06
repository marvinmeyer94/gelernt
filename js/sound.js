/* Klang – komplett im Browser synthetisiert (Web Audio), keine Audiodateien nötig.
 * Standardmäßig stumm; wird erst nach Nutzer-Klick aktiviert. */
window.GIG = window.GIG || {};

GIG.Sound = (function () {
  let ctx = null, master = null, amb = null, enabled = false, noiseBuf = null;
  let ambNodes = [], currentAmb = null;

  function init() {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
    amb = ctx.createGain(); amb.gain.value = 0.5; amb.connect(master);
    const len = ctx.sampleRate * 2;
    noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  }

  function setEnabled(on) {
    init(); if (!ctx) return;
    enabled = on;
    if (ctx.state === 'suspended') ctx.resume();
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setTargetAtTime(on ? 0.7 : 0, ctx.currentTime, 0.25);
    if (on && currentAmb) startAmbience(currentAmb, true);
  }

  const now = () => ctx.currentTime;

  function env(g, t, a, d, peak) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  }

  function tone({ type = 'sine', f = 440, f2 = null, a = 0.005, d = 0.3, peak = 0.2, at = 0, out = master, detune = 0 }) {
    if (!ctx || !enabled) return;
    const t = now() + at;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); o.detune.value = detune;
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + a + d);
    env(g, t, a, d, peak);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + a + d + 0.05);
  }

  function noise({ f = 1000, q = 1, type = 'bandpass', a = 0.01, d = 0.4, peak = 0.2, at = 0, f2 = null, out = master }) {
    if (!ctx || !enabled) return;
    const t = now() + at;
    const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
    const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t); fl.Q.value = q;
    if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + a + d);
    const g = ctx.createGain(); env(g, t, a, d, peak);
    s.connect(fl); fl.connect(g); g.connect(out); s.start(t, Math.random()); s.stop(t + a + d + 0.05);
  }

  const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66];

  const fx = {
    pop() { tone({ type: 'sine', f: 520, f2: 880, d: 0.12, peak: 0.12 }); },
    whoosh() { noise({ f: 600, f2: 1800, q: 0.8, a: 0.05, d: 0.35, peak: 0.08 }); },
    thought() { tone({ type: 'sine', f: PENTA[(Math.random() * PENTA.length) | 0] * 2, d: 0.25, peak: 0.025 }); },
    levelUp() { [0, 0.09, 0.18, 0.3].forEach((at, i) => tone({ type: 'triangle', f: PENTA[i * 2 % PENTA.length], at, d: 0.4, peak: 0.08 })); },
    squeak() { tone({ type: 'square', f: 900, f2: 1500, a: 0.01, d: 0.12, peak: 0.04 }); tone({ type: 'square', f: 1400, f2: 800, at: 0.13, d: 0.12, peak: 0.035 }); },
    rubber() { noise({ f: 1400, q: 8, f2: 2400, d: 0.18, peak: 0.12 }); tone({ type: 'sawtooth', f: 260, f2: 340, d: 0.18, peak: 0.02 }); },
    musicBox() { const s = [0, 2, 4, 1, 3, 5, 4]; s.forEach((n, i) => tone({ type: 'sine', f: PENTA[n] * 2, at: i * 0.18, d: 0.9, peak: 0.05 })); },
    click() { tone({ type: 'square', f: 1800, d: 0.03, peak: 0.04 }); },
    beep() { tone({ type: 'sine', f: 1046, d: 0.12, peak: 0.06 }); },
    alarm() { [0, 0.22, 0.44].forEach(at => tone({ type: 'square', f: 880, at, d: 0.12, peak: 0.04 })); },
    tick() { tone({ type: 'triangle', f: 2200, d: 0.02, peak: 0.03 }); },
    cuckoo() { tone({ type: 'sine', f: 784, f2: 760, d: 0.18, peak: 0.08 }); tone({ type: 'sine', f: 622, f2: 600, at: 0.25, d: 0.3, peak: 0.08 }); },
    flush() { noise({ f: 400, f2: 1200, q: 0.6, a: 0.15, d: 1.4, peak: 0.18, type: 'lowpass' }); noise({ f: 2000, f2: 300, q: 2, at: 0.3, d: 1.2, peak: 0.05 }); },
    splash() { noise({ f: 1500, f2: 400, q: 0.8, d: 0.4, peak: 0.12 }); for (let i = 0; i < 4; i++) tone({ type: 'sine', f: 900 + Math.random() * 900, f2: 300, at: 0.05 + i * 0.07, d: 0.1, peak: 0.03 }); },
    drip() { tone({ type: 'sine', f: 1400, f2: 500, d: 0.12, peak: 0.05 }); },
    boing() { tone({ type: 'sine', f: 140, f2: 420, a: 0.01, d: 0.35, peak: 0.12 }); },
    creak() { noise({ f: 700, f2: 500, q: 18, d: 0.5, peak: 0.08 }); },
    babble() { for (let i = 0; i < 5; i++) tone({ type: 'triangle', f: 300 + Math.random() * 200, f2: 280 + Math.random() * 260, at: i * 0.11, d: 0.09, peak: 0.05 }); },
    paper() { noise({ f: 3000, q: 0.7, d: 0.25, peak: 0.06, type: 'highpass' }); },
    drawer() { noise({ f: 300, q: 1.5, d: 0.3, peak: 0.09 }); tone({ type: 'triangle', f: 120, d: 0.08, at: 0.28, peak: 0.08 }); },
    lamp() { tone({ type: 'square', f: 2400, d: 0.02, peak: 0.05 }); },
    snip() { noise({ f: 4200, q: 3, d: 0.05, peak: 0.12, type: 'highpass' }); noise({ f: 3000, q: 3, at: 0.09, d: 0.05, peak: 0.1, type: 'highpass' }); },
    chalk() { for (let i = 0; i < 5; i++) noise({ f: 2500 + Math.random() * 1500, q: 6, at: i * 0.07, d: 0.05, peak: 0.04 }); },
    shush() { noise({ f: 3500, q: 1.2, a: 0.08, d: 0.6, peak: 0.06 }); },
    guitar() { [82.4, 123.5, 164.8].forEach(f => { tone({ type: 'sawtooth', f, d: 1.1, peak: 0.05 }); tone({ type: 'square', f: f * 1.005, d: 1.1, peak: 0.02 }); }); },
    static() { noise({ f: 3000, q: 0.3, d: 0.35, peak: 0.08, type: 'highpass' }); },
    game() { [523, 659, 784, 1047].forEach((f, i) => tone({ type: 'square', f, at: i * 0.07, d: 0.06, peak: 0.035 })); },
    honk() { tone({ type: 'sawtooth', f: 330, d: 0.25, peak: 0.06 }); tone({ type: 'sawtooth', f: 415, d: 0.25, peak: 0.05 }); },
    leaves() { noise({ f: 2500, q: 0.6, a: 0.1, d: 0.6, peak: 0.05 }); },
    kiss() { tone({ type: 'sine', f: 1200, f2: 2400, d: 0.06, peak: 0.08 }); },
    swat() { noise({ f: 900, q: 0.8, d: 0.08, peak: 0.2 }); },
    clink() { tone({ type: 'sine', f: 2600, d: 0.25, peak: 0.05 }); tone({ type: 'sine', f: 3400, at: 0.05, d: 0.2, peak: 0.04 }); },
    ticket() { for (let i = 0; i < 6; i++) tone({ type: 'square', f: 300, at: i * 0.05, d: 0.03, peak: 0.03 }); tone({ type: 'sine', f: 880, at: 0.35, d: 0.2, peak: 0.05 }); },
    sigh() { noise({ f: 700, f2: 350, q: 2, a: 0.15, d: 0.6, peak: 0.05 }); },
    cork() { tone({ type: 'sine', f: 600, f2: 180, d: 0.08, peak: 0.15 }); },
    shutter() { noise({ f: 2000, q: 1, d: 0.04, peak: 0.15 }); noise({ f: 1500, q: 1, at: 0.08, d: 0.05, peak: 0.12 }); },
    knock() { tone({ type: 'sine', f: 140, d: 0.06, peak: 0.2 }); tone({ type: 'sine', f: 140, at: 0.18, d: 0.06, peak: 0.2 }); },
    bark() { tone({ type: 'sawtooth', f: 420, f2: 260, d: 0.12, peak: 0.08 }); noise({ f: 900, q: 1, d: 0.1, peak: 0.06 }); },
    fire() { for (let i = 0; i < 8; i++) noise({ f: 1500 + Math.random() * 2000, q: 4, at: Math.random() * 0.8, d: 0.03, peak: 0.06 }); },
    motor() { tone({ type: 'sawtooth', f: 90, d: 2.5, peak: 0.03 }); tone({ type: 'sawtooth', f: 92, d: 2.5, peak: 0.02 }); },
    song() { const m = [392, 440, 494, 392, 494, 523, 587, 523, 494, 440, 392]; m.forEach((f, i) => tone({ type: 'triangle', f, at: i * 0.28, d: 0.5, peak: 0.05 })); },
    breath() { noise({ f: 900, f2: 300, q: 0.7, a: 0.6, d: 2.2, peak: 0.05 }); [784, 659, 523, 392].forEach((f, i) => tone({ type: 'sine', f, at: 0.3 + i * 0.55, d: 1.4, peak: 0.035 })); },
    sparkle() { [1568, 1976, 2349, 3136].forEach((f, i) => tone({ type: 'sine', f, at: i * 0.06, d: 0.35, peak: 0.03 })); },
    heart() { tone({ type: 'sine', f: 70, f2: 50, d: 0.12, peak: 0.35 }); tone({ type: 'sine', f: 64, f2: 46, at: 0.18, d: 0.14, peak: 0.28 }); },
    snore() { noise({ f: 280, f2: 180, q: 3, a: 0.4, d: 0.7, peak: 0.05 }); },
    laugh() { [0, 0.12, 0.24].forEach((at, i) => tone({ type: 'triangle', f: 660 - i * 40, f2: 560 - i * 40, at, d: 0.09, peak: 0.05 })); }
  };

  function play(name) { if (enabled && fx[name]) try { fx[name](); } catch (e) { } }

  /* Ambiente pro Szene: leise Schleifen aus kleinen Ereignissen */
  const AMB = {
    geburt: { every: 1.6, fn: () => fx.beep() },
    kinderzimmer: { every: 2.2, fn: () => tone({ type: 'sine', f: PENTA[(Math.random() * 5) | 0] * 2, d: 1.2, peak: 0.025, out: amb }) },
    bad: { every: 1.9, fn: () => tone({ type: 'sine', f: 1300 + Math.random() * 300, f2: 500, d: 0.12, peak: 0.025, out: amb }) },
    spielplatz: { every: 1.1, fn: () => { const f = 2600 + Math.random() * 1400; tone({ type: 'sine', f, f2: f * 1.3, d: 0.07, peak: 0.018, out: amb }); tone({ type: 'sine', f: f * 1.1, f2: f * 0.9, at: 0.1, d: 0.06, peak: 0.015, out: amb }); } }
    ,draussen: { every: 1.1, fn: () => AMB.spielplatz.fn() },
    tick: { every: 1.0, fn: () => fx.tick() },
    stadt: { every: 2.4, fn: () => { noise({ f: 300, f2: 500, q: 0.5, a: 0.4, d: 1.4, peak: 0.02, out: amb }); } },
    pflege: { every: 2.0, fn: () => tone({ type: 'sine', f: 880, d: 0.15, peak: 0.02, out: amb }) }
  };
  let ambTimer = null;

  const AMB_MAP = { kindergarten: 'kinderzimmer', schule: 'tick', jugendzimmer: 'kinderzimmer', wandertag: 'draussen', ersteliebe: 'kinderzimmer', buergeramt: 'stadt', familie: 'draussen', stadt: 'stadt', wohnzimmer: 'tick', strasse: 'stadt', treppe: 'tick', badalt: 'bad', heim: 'draussen', pflege: 'pflege', grab: 'draussen', ende: 'draussen' };
  function startAmbience(id, force) {
    id = AMB_MAP[id] || id;
    if (currentAmb === id && !force) return;
    currentAmb = id;
    clearInterval(ambTimer);
    const a = AMB[id];
    if (!a) return;
    ambTimer = setInterval(() => { if (enabled && document.visibilityState === 'visible' && Math.random() < 0.75) a.fn(); }, a.every * 1000);
  }

  return { setEnabled, play, startAmbience, get enabled() { return enabled; } };
})();
