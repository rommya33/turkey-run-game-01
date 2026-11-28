// Tom's Great Escape — all sound, synthesized with WebAudio.
// One job: every gobble, boing, ding and thud. No audio files anywhere.
window.TGE = window.TGE || {};

TGE.Audio = (function () {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) ctx = new AC();
      } catch (e) { ctx = null; }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, when, slideTo) {
    const c = ensure();
    if (!c || muted) return;
    const t0 = c.currentTime + (when || 0);
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.15, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g);
    g.connect(c.destination);
    o.start(t0);
    o.stop(t0 + dur + 0.05);
  }

  function noise(dur, vol, freq) {
    const c = ensure();
    if (!c || muted) return;
    const t0 = c.currentTime;
    const len = Math.max(1, Math.floor(c.sampleRate * dur));
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource();
    src.buffer = buf;
    const f = c.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = freq || 800;
    const g = c.createGain();
    g.gain.value = vol || 0.12;
    src.connect(f);
    f.connect(g);
    g.connect(c.destination);
    src.start(t0);
  }

  return {
    unlock: ensure,
    isMuted: function () { return muted; },
    toggleMute: function () { muted = !muted; return muted; },
    setMuted: function (m) { muted = !!m; },
    jump: function () { tone(280, 0.16, 'square', 0.08, 0, 620); },
    land: function () { noise(0.06, 0.05, 500); },
    corn: function () { tone(880, 0.09, 'sine', 0.12); tone(1318, 0.12, 'sine', 0.1, 0.07); },
    feather: function () { tone(660, 0.1, 'triangle', 0.12); tone(880, 0.1, 'triangle', 0.12, 0.08); tone(1320, 0.18, 'triangle', 0.12, 0.16); },
    shield: function () { tone(523, 0.12, 'sine', 0.12); tone(784, 0.2, 'sine', 0.12, 0.1); },
    hit: function () { tone(160, 0.25, 'sawtooth', 0.18, 0, 60); noise(0.18, 0.14, 300); },
    hide: function () { noise(0.25, 0.08, 2400); },
    gobble: function () {
      // Three descending warbles: the turkey's signature.
      const base = 340;
      for (let i = 0; i < 3; i++) {
        tone(base - i * 40, 0.11, 'square', 0.09, i * 0.11, base - i * 40 - 90);
        tone(base - i * 40 + 60, 0.07, 'square', 0.05, i * 0.11 + 0.05, base - i * 40);
      }
    },
    zone: function () { tone(392, 0.12, 'triangle', 0.12); tone(523, 0.12, 'triangle', 0.12, 0.1); tone(659, 0.2, 'triangle', 0.12, 0.2); },
    win: function () {
      const notes = [523, 659, 784, 1046, 784, 1046];
      notes.forEach(function (f, i) { tone(f, 0.22, 'triangle', 0.13, i * 0.13); });
    },
    caught: function () {
      const notes = [392, 370, 349, 311];
      notes.forEach(function (f, i) { tone(f, 0.35, 'sawtooth', 0.1, i * 0.28); });
    },
    click: function () { tone(700, 0.05, 'square', 0.06); },
  };
})();
