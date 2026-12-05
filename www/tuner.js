// Tuner: microphone pitch detection (YIN), note wheel and cents gauge
const Tuner = (() => {
  const $ = (id) => document.getElementById(id);
  let running = false, stream = null, src = null, an = null, buf = null, raf = null;
  let history = [], lastHeard = 0;
  let display = null; // {semis, cents, freq}

  const S = () => App.settings;

  function yin(data, sr) {
    const minF = 55, maxF = 1400;
    const maxT = Math.floor(sr / minF), minT = Math.floor(sr / maxF);
    const W = Math.min(data.length - maxT, 2048);
    // RMS gate
    let rms = 0;
    for (let i = 0; i < W; i++) rms += data[i] * data[i];
    rms = Math.sqrt(rms / W);
    if (rms < 0.01) return null;
    const d = new Float32Array(maxT + 1);
    for (let t = minT; t <= maxT; t++) {
      let s = 0;
      for (let i = 0; i < W; i++) { const x = data[i] - data[i + t]; s += x * x; }
      d[t] = s;
    }
    // cumulative mean normalised difference
    let run = 0;
    for (let t = 1; t <= maxT; t++) {
      if (t < minT) { d[t] = 1; continue; }
      run += d[t];
      d[t] = d[t] * (t - minT + 1) / (run || 1);
    }
    let tau = -1;
    for (let t = minT + 1; t < maxT; t++) {
      if (d[t] < 0.15) {
        while (t + 1 < maxT && d[t + 1] < d[t]) t++;
        tau = t; break;
      }
    }
    if (tau < 0) return null;
    // parabolic interpolation
    const a = d[tau - 1], b = d[tau], c = d[tau + 1];
    const shift = (a - c) / (2 * (a - 2 * b + c) || 1);
    return sr / (tau + (isFinite(shift) ? shift : 0));
  }

  function analyse() {
    an.getFloatTimeDomainData(buf);
    const f = yin(buf, Audio.ctx.sampleRate);
    const now = performance.now();
    if (f) {
      history.push(f); if (history.length > 5) history.shift();
      const sorted = [...history].sort((a, b) => a - b);
      const med = sorted[Math.floor(sorted.length / 2)];
      const sa = Tanpura.saFreq();
      const semisF = 12 * Math.log2(med / sa);
      const semis = nearestTarget(semisF);
      display = { semis, cents: (semisF - semis) * 100, freq: med, semisF };
      lastHeard = now;
    } else if (now - lastHeard > 900) {
      display = null; history = [];
    }
    update();
    raf = requestAnimationFrame(analyse);
  }

  function scale() { return (RAGAS.find(r => r.id === S().tunerScale) || RAGAS[0]).s; }
  // nearest allowed swara (or the chosen target swara) to a pitch measured in semitones from Sa
  function nearestTarget(x) {
    const tgt = S().tunerTarget;
    const pcs = tgt === 'auto' ? scale() : [+tgt];
    let best = Math.round(x), bd = 99;
    for (const pc of pcs) {
      const oct = Math.round((x - pc) / 12);
      const cand = pc + 12 * oct;
      if (Math.abs(cand - x) < bd) { bd = Math.abs(cand - x); best = cand; }
    }
    return best;
  }

  function hint() {
    const h = $('tHint');
    if (!display) { h.className = 'tHint'; h.innerHTML = running ? 'Listening… play or sing a note' : 'Press start and play or sing a note'; return; }
    const c = Math.round(display.cents), a = Math.abs(c);
    const name = swaraName(display.semis);
    if (a <= 5) { h.className = 'tHint inTune'; h.innerHTML = `✓ In tune on ${name}`; return; }
    const amount = a > 100 ? 'much ' : a > 30 ? '' : a > 12 ? 'a little ' : 'just slightly ';
    const up = c < 0;
    h.className = 'tHint ' + (up ? 'goUp' : 'goDown');
    h.innerHTML = `${up ? '↑ Go ' + amount + 'higher' : '↓ Go ' + amount + 'lower'}<small>${a} cents ${up ? 'below' : 'above'} ${name}${up ? ' · tighten the string or sing up' : ' · loosen the string or sing down'}</small>`;
  }

  function swaraName(semis) {
    const lang = S().lang;
    const pc = ((semis % 12) + 12) % 12;
    if (lang === 'west') return WESTERN[(pc + S().shruti) % 12];
    return SWARA[lang][pc];
  }

  function update() {
    drawWheel();
    hint();
    if (!display) {
      $('tNote').textContent = '–'; $('tWestern').textContent = running ? 'Listening…' : '–';
      $('tFreq').textContent = '–'; $('tOct').textContent = '–';
      $('tCents').textContent = '0 cents'; $('tCents').className = 'tCents';
      $('gNeedle').style.left = '50%';
      return;
    }
    const { semis, cents, freq } = display;
    const pc = ((semis % 12) + 12) % 12;
    const sthayi = Math.floor(semis / 12);
    $('tNote').textContent = swaraName(semis);
    // western name and octave from absolute pitch
    const midi = Math.round(69 + 12 * Math.log2(freq / (S().a4 || 440)));
    const alt = S().lang !== 'west' && SWARA_ALT[pc] ? ` (${SWARA_ALT[pc]})` : '';
    $('tWestern').textContent = WESTERN[((midi % 12) + 12) % 12] + (Math.floor(midi / 12) - 1) + alt;
    $('tFreq').textContent = freq.toFixed(1);
    $('tOct').textContent = STHAYI[String(Math.max(-2, Math.min(2, sthayi)))];
    const c = Math.round(cents);
    const cls = Math.abs(c) <= 5 ? 'inTune' : c > 0 ? 'isSharp' : 'isFlat';
    $('tCents').textContent = (c > 0 ? '+' : '') + c + ' cents';
    $('tCents').className = 'tCents ' + cls;
    $('tNote').className = 'tNote ' + cls;
    $('gNeedle').style.left = (50 + Math.max(-50, Math.min(50, cents))) + '%';
  }

  function drawWheel() {
    const cv = $('wheel');
    const dpr = window.devicePixelRatio || 1;
    const size = cv.clientWidth || 300;
    if (cv.width !== Math.round(size * dpr)) { cv.width = cv.height = Math.round(size * dpr); }
    const g = cv.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, size, size);
    const cx = size / 2, cy = size / 2, R = size / 2 - 6;
    g.fillStyle = '#1e1a17'; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill();
    g.strokeStyle = '#3a312b'; g.lineWidth = 2; g.stroke();
    const active = display ? ((display.semis % 12) + 12) % 12 : -1;
    for (let i = 0; i < 12; i++) {
      const ang = -Math.PI / 2 + i * Math.PI / 6;
      const x = cx + Math.cos(ang) * R * 0.78, y = cy + Math.sin(ang) * R * 0.78;
      if (i === active) {
        const cents = display.cents;
        g.fillStyle = Math.abs(cents) <= 5 ? '#5cc28a' : cents > 0 ? '#ef6b4a' : '#4a9bef';
        g.beginPath(); g.arc(x, y, size * 0.075, 0, 7); g.fill();
      }
      const inScale = scale().includes(i);
      g.fillStyle = i === active ? '#14110f' : !inScale ? '#5a4d43' : (i === 0 || i === 7 ? '#e8a33d' : '#f3ebe2');
      g.font = `${i === 0 || i === 7 ? 600 : 400} ${Math.round(size * 0.055)}px system-ui`;
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(swaraName(i), x, y);
    }
    // pointer
    if (display) {
      const ang = -Math.PI / 2 + display.semisF * Math.PI / 6;
      g.strokeStyle = '#e8a33d'; g.lineWidth = 3; g.lineCap = 'round';
      g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(ang) * R * 0.6, cy + Math.sin(ang) * R * 0.6); g.stroke();
    }
    g.fillStyle = '#e8a33d'; g.beginPath(); g.arc(cx, cy, 6, 0, 7); g.fill();
  }

  async function start() {
    $('tunerErr').classList.add('hidden');
    try {
      const ctx = Audio.ensure();
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      src = ctx.createMediaStreamSource(stream);
      an = ctx.createAnalyser(); an.fftSize = 4096;
      buf = new Float32Array(an.fftSize);
      src.connect(an);
      running = true; history = [];
      $('tunerPlay').textContent = '■ Stop tuner'; $('tunerPlay').classList.add('on');
      if ($('tunerDrone').checked) Tanpura.setDrone(true);
      raf = requestAnimationFrame(analyse);
      Wake.acquire();
    } catch (e) {
      const err = $('tunerErr');
      err.textContent = 'Microphone not available: ' + (e.message || e.name) + '. Allow microphone access and try again.';
      err.classList.remove('hidden');
    }
  }

  function stop() {
    if (!running) return;
    running = false; cancelAnimationFrame(raf);
    stream.getTracks().forEach(t => t.stop());
    src.disconnect();
    display = null; update();
    Tanpura.setDrone(false);
    $('tunerPlay').textContent = '🎤 Start tuner'; $('tunerPlay').classList.remove('on');
    Wake.release();
  }

  return { start, stop, toggle: () => running ? stop() : start(), redraw: update, get running() { return running; } };
})();
