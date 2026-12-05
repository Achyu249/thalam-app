// Tanpura: additive synthesis with a sweeping "jivari" formant, pluck scheduler, string animation
const Tanpura = (() => {
  const $ = (id) => document.getElementById(id);
  let playing = false, timer = null, raf = null;
  let buffers = [];          // per string AudioBuffer
  let bufKey = '';
  let next = [];             // per tanpura: {time, idx}
  let lastPluck = [];        // per visual string: ctx time of last pluck
  let voices = [];           // per visual string: {src, g}
  let outGain = null;

  const S = () => App.settings;

  function saFreq() {
    // Sa strings sit in octave 3 (C3 = 130.8 Hz) for 'Medium'
    const s = S();
    const a4 = s.a4 || 440;
    const midi = 48 + s.shruti + 12 * s.tanOctave;
    return a4 * Math.pow(2, (midi - 69) / 12) * Math.pow(2, s.fine / 1200);
  }

  function stringFreqs() {
    const sa = saFreq();
    const first = S().firstString;
    return [sa * Math.pow(2, first / 12) / 2, sa, sa, sa / 2];
  }

  function synth(freq, jiv, sr, dur) {
    const len = Math.floor(sr * dur);
    const out = new Float32Array(len);
    const maxH = Math.min(40, Math.floor((sr / 2.2) / freq));
    const twoPi = 2 * Math.PI;
    const BLK = 64;
    for (let k = 1; k <= maxH; k++) {
      const base = 1 / Math.pow(k, 0.85);
      const decay = 3.8 / (1 + k * 0.035);
      const w = twoPi * freq * k * (1 + 0.00025 * k) / sr;
      const w2 = w * 1.0007;               // slightly detuned twin for shimmer
      // recursive sine oscillators: s[n+1] = 2cos(w)s[n] - s[n-1]
      const c1 = 2 * Math.cos(w), c2 = 2 * Math.cos(w2);
      const p0 = Math.random() * twoPi, q0 = p0 + 1.3;
      let a1 = Math.sin(p0 - w), a0 = Math.sin(p0);
      let b1 = Math.sin(q0 - w2), b0 = Math.sin(q0);
      for (let i0 = 0; i0 < len; i0 += BLK) {
        const t = i0 / sr;
        // jivari formant sweeps from low to high harmonics over the note
        const c = 4 + 26 * Math.min(1, t / (dur * 0.75));
        const d = (k - c) / 4.5;
        const amp = base * (1 + jiv * 4 * Math.exp(-d * d)) * Math.exp(-t / decay);
        const iEnd = Math.min(len, i0 + BLK);
        for (let i = i0; i < iEnd; i++) {
          const atk = i < 180 ? i / 180 : 1;
          out[i] += amp * atk * (a0 + 0.35 * b0);
          const an = c1 * a0 - a1; a1 = a0; a0 = an;
          const bn = c2 * b0 - b1; b1 = b0; b0 = bn;
        }
      }
    }
    // normalise and gentle fade-out
    let peak = 0;
    for (let i = 0; i < len; i++) peak = Math.max(peak, Math.abs(out[i]));
    const fade = Math.floor(sr * 0.3);
    for (let i = 0; i < len; i++) {
      out[i] /= peak || 1;
      if (i > len - fade) out[i] *= (len - i) / fade;
    }
    return out;
  }

  function ensureBuffers() {
    const ctx = Audio.ensure();
    const freqs = stringFreqs();
    const s = S();
    const key = freqs.map(f => f.toFixed(2)).join() + '|' + s.jivari + '|' + s.tanSpeed;
    if (key === bufKey) return;
    bufKey = key;
    const sr = ctx.sampleRate;
    const dur = Math.max(4.5, s.tanSpeed * 1.25);
    const cache = {};
    buffers = freqs.map(f => {
      const k = f.toFixed(2);
      if (!cache[k]) {
        const b = ctx.createBuffer(1, Math.floor(sr * dur), sr);
        b.copyToChannel(synth(f, s.jivari, sr, dur), 0);
        cache[k] = b;
      }
      return cache[k];
    });
  }

  function ensureOut() {
    const ctx = Audio.ensure();
    if (!outGain) {
      outGain = ctx.createGain();
      outGain.connect(Audio.dry); outGain.connect(Audio.verb);
    }
    outGain.gain.value = S().tanVol * 0.55;
    Audio.setReverb(S().tanVerb);
  }

  // visual index = tanpura * 4 + string
  function pluck(vi, time) {
    const ctx = Audio.ctx;
    const tp = Math.floor(vi / 4), si = vi % 4;
    const prev = voices[vi];
    if (prev) {
      prev.g.gain.setTargetAtTime(0, time, 0.05);
      prev.src.stop(time + 0.4);
    }
    const src = ctx.createBufferSource();
    src.buffer = buffers[si];
    if (tp === 1) src.detune.value = 3;
    const g = ctx.createGain();
    g.gain.value = si === 0 ? 0.8 : si === 3 ? 0.9 : 0.7;
    const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    if (pan) { pan.pan.value = S().tanCount === 2 ? (tp === 0 ? -0.45 : 0.45) : (si - 1.5) * 0.12; src.connect(g); g.connect(pan); pan.connect(outGain); }
    else { src.connect(g); g.connect(outGain); }
    src.start(time);
    voices[vi] = { src, g };
    lastPluck[vi] = time;
  }

  function schedule() {
    const ctx = Audio.ctx;
    const T = S().tanSpeed;
    const offsets = [0, 0.24, 0.48, 0.72];
    const n = S().tanCount;
    for (let tp = 0; tp < n; tp++) {
      const st = next[tp];
      while (st.time < ctx.currentTime + 0.2) {
        pluck(tp * 4 + st.idx, st.time);
        const curOff = offsets[st.idx];
        st.idx = (st.idx + 1) % 4;
        const nextOff = st.idx === 0 ? 1 : offsets[st.idx];
        st.time += (nextOff - curOff) * T;
      }
    }
  }

  function start() {
    const ctx = Audio.ensure();
    ensureBuffers(); ensureOut();
    playing = true;
    const T = S().tanSpeed;
    next = [{ time: ctx.currentTime + 0.1, idx: 0 }, { time: ctx.currentTime + 0.1 + T / 2, idx: 0 }];
    schedule();
    timer = setInterval(schedule, 50);
    $('tanPlay').textContent = '■ Stop tanpura'; $('tanPlay').classList.add('on');
    Wake.acquire();
  }

  function stop() {
    if (!playing) return;
    playing = false; clearInterval(timer);
    const ctx = Audio.ctx;
    voices.forEach(v => { if (v) { v.g.gain.setTargetAtTime(0, ctx.currentTime, 0.15); v.src.stop(ctx.currentTime + 1); } });
    voices = [];
    $('tanPlay').textContent = '▶ Start tanpura'; $('tanPlay').classList.remove('on');
    Wake.release();
  }

  // Settings that change pitch or tone need fresh buffers
  function refresh() {
    if (playing) { ensureBuffers(); ensureOut(); }
  }
  function refreshLevels() { if (outGain) ensureOut(); }

  // ---------- drawing ----------
  function stringX(i) {
    if (S().tanCount === 1) return 0.06 + (i + 0.5) / 4 * 0.88;
    const tp = Math.floor(i / 4), si = i % 4;
    return tp * 0.5 + 0.05 + (si + 0.5) / 4 * 0.4;
  }
  const names = { 7: 'Pa', 5: 'Ma', 11: 'Ni', 0: 'Sa' };
  function draw() {
    const cv = $('strings');
    const dpr = window.devicePixelRatio || 1;
    const w = cv.clientWidth, h = cv.clientHeight;
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    const g = cv.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    const n = S().tanCount * 4;
    const now = Audio.ctx ? Audio.ctx.currentTime : 0;
    const labels = [names[S().firstString] + ' ↓', 'Sa', 'Sa', 'Sa ↓'];
    for (let i = 0; i < n; i++) {
      const frac = stringX(i);
      const x = frac * w;
      const age = lastPluck[i] != null ? now - lastPluck[i] : 99;
      const amp = age >= 0 && age < 6 ? 7 * Math.exp(-age * 0.9) : 0;
      g.strokeStyle = amp > 0.3 ? '#f2c66d' : '#c9a46a';
      g.lineWidth = i % 4 === 3 || i % 4 === 0 ? 2.6 : 1.8;
      g.beginPath();
      const top = 18, bot = h - 34;
      for (let y = top; y <= bot; y += 4) {
        const p = (y - top) / (bot - top);
        const dx = amp * Math.sin(Math.PI * p) * Math.sin(now * 90 + y * 0.05 + i);
        y === top ? g.moveTo(x + dx, y) : g.lineTo(x + dx, y);
      }
      g.stroke();
      g.fillStyle = '#a8998b'; g.font = '13px system-ui'; g.textAlign = 'center';
      g.fillText(labels[i % 4], x, h - 12);
    }
    // bridge
    g.fillStyle = '#5a3d27'; g.fillRect(w * 0.03, h - 40, w * 0.94, 5);
    raf = requestAnimationFrame(draw);
  }

  function hit(ev) {
    const cv = $('strings');
    const r = cv.getBoundingClientRect();
    const x = (ev.clientX - r.left) / r.width;
    const n = S().tanCount * 4;
    let best = 0, bd = 9;
    for (let i = 0; i < n; i++) {
      const frac = stringX(i);
      if (Math.abs(frac - x) < bd) { bd = Math.abs(frac - x); best = i; }
    }
    Audio.ensure(); ensureBuffers(); ensureOut();
    pluck(best, Audio.ctx.currentTime + 0.01);
  }

  function init() {
    $('strings').addEventListener('pointerdown', hit);
    raf = requestAnimationFrame(draw);
  }

  // Sa drone for the tuner
  let drone = null;
  function setDrone(on) {
    if (on && !drone) {
      const ctx = Audio.ensure();
      const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sawtooth'; o2.type = 'sine';
      o.frequency.value = saFreq(); o2.frequency.value = saFreq() * 2;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900;
      g.gain.value = 0.12;
      o.connect(lp); o2.connect(lp); lp.connect(g); g.connect(Audio.dry);
      o.start(); o2.start();
      drone = { o, o2, g };
    } else if (!on && drone) {
      const t = Audio.ctx.currentTime;
      drone.g.gain.setTargetAtTime(0, t, 0.1);
      drone.o.stop(t + 0.5); drone.o2.stop(t + 0.5);
      drone = null;
    }
  }

  return { init, start, stop, toggle: () => playing ? stop() : start(), refresh, refreshLevels, saFreq, setDrone, get playing() { return playing; } };
})();
