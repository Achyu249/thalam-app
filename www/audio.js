// Shared audio engine: one AudioContext, click synthesis, reverb
const Audio = (() => {
  let ctx = null, master = null, verb = null, verbGain = null, dry = null;

  function ensure() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
      master = ctx.createDynamicsCompressor();
      master.threshold.value = -6; master.ratio.value = 4;
      master.connect(ctx.destination);
      dry = ctx.createGain(); dry.connect(master);
      verb = ctx.createConvolver(); verb.buffer = makeImpulse(2.6);
      verbGain = ctx.createGain(); verbGain.gain.value = 0.3;
      verb.connect(verbGain); verbGain.connect(master);
      // iOS: resume on any touch
      const unlock = () => ctx.state !== 'running' && ctx.resume();
      document.addEventListener('touchstart', unlock, { passive: true });
      document.addEventListener('click', unlock);
    }
    if (ctx.state !== 'running') ctx.resume();
    return ctx;
  }

  function makeImpulse(sec) {
    const len = Math.floor(ctx.sampleRate * sec);
    const b = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    }
    return b;
  }

  // Click types. kind: 'sam' | 'clap' | 'wave' | 'finger' | 'sub' | 'count'
  function click(time, kind, opts) {
    const c = ensure();
    const sound = opts.sound;
    if (sound === 'off') return;
    const semis = opts.pitch || 0;
    const mult = Math.pow(2, semis / 12);
    const vol = opts.volume;
    const levels = { sam: 1, clap: 0.8, wave: 0.6, finger: 0.5, sub: 0.28, count: 0.75, rest: 0.4 };
    const ratio = { sam: 1.5, clap: 1, wave: 0.8, finger: 0.9, sub: 1.25, count: 2, rest: 0.8 };
    const lvl = vol * (levels[kind] ?? 0.5);
    const f = ratio[kind] ?? 1;
    const g = c.createGain(); g.connect(dry);

    if (sound === 'beep') {
      const o = c.createOscillator(); o.type = 'sine';
      o.frequency.value = 880 * f * mult;
      g.gain.setValueAtTime(0, time);
      g.gain.linearRampToValueAtTime(lvl, time + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0008, time + 0.09);
      o.connect(g); o.start(time); o.stop(time + 0.1);
    } else if (sound === 'clave') {
      const o = c.createOscillator(); o.type = 'triangle';
      o.frequency.value = 2400 * f * mult;
      g.gain.setValueAtTime(lvl, time);
      g.gain.exponentialRampToValueAtTime(0.0008, time + 0.05);
      o.connect(g); o.start(time); o.stop(time + 0.06);
    } else if (sound === 'mridangam') {
      // soft pitched drum: sine with pitch drop + a little noise
      const o = c.createOscillator(); o.type = 'sine';
      const base = (kind === 'sam' ? 170 : kind === 'clap' ? 210 : 260) * mult;
      o.frequency.setValueAtTime(base * 1.6, time);
      o.frequency.exponentialRampToValueAtTime(base, time + 0.04);
      g.gain.setValueAtTime(lvl, time);
      g.gain.exponentialRampToValueAtTime(0.0008, time + 0.35);
      o.connect(g); o.start(time); o.stop(time + 0.36);
      noiseBurst(time, lvl * 0.25, 3000 * mult, 0.02);
    } else {
      // woodblock: two resonant bandpassed partials
      const fr = 1100 * f * mult;
      [[1, 1], [2.7, 0.35]].forEach(([p, a]) => {
        const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = fr * p;
        const og = c.createGain();
        og.gain.setValueAtTime(lvl * a, time);
        og.gain.exponentialRampToValueAtTime(0.0008, time + 0.07);
        o.connect(og); og.connect(dry); o.start(time); o.stop(time + 0.08);
      });
      noiseBurst(time, lvl * 0.3, fr * 2, 0.008);
    }
  }

  function noiseBurst(time, lvl, freq, dur) {
    const c = ctx;
    const len = Math.max(1, Math.floor(c.sampleRate * dur));
    const b = c.createBuffer(1, len, c.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const s = c.createBufferSource(); s.buffer = b;
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = freq; bp.Q.value = 2;
    const g = c.createGain(); g.gain.value = lvl;
    s.connect(bp); bp.connect(g); g.connect(dry); s.start(time);
  }

  return {
    ensure,
    get ctx() { return ctx; },
    get dry() { ensure(); return dry; },
    get verb() { ensure(); return verb; },
    setReverb(v) { ensure(); verbGain.gain.value = v; },
    click,
  };
})();

// Keep the screen awake while something is playing
const Wake = (() => {
  let lock = null, users = 0;
  async function acquire() {
    users++;
    if (!App.settings.keepAwake || lock || !('wakeLock' in navigator)) return;
    try { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => lock = null); } catch (e) {}
  }
  function release() {
    users = Math.max(0, users - 1);
    if (users === 0 && lock) { lock.release(); lock = null; }
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && users > 0 && !lock) { users--; acquire(); }
  });
  return { acquire, release };
})();
