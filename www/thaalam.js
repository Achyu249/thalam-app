// Thaalam keeper: structure, scheduler, hand animation, progress
const Thaalam = (() => {
  const $ = (id) => document.getElementById(id);
  let playing = false, timer = null, raf = null;
  let seq = [];            // flat list of kriyas: {angam, idx, act, label, hold}
  let angams = [];
  let nextTime = 0, kriya = 0, sub = 0, cycles = 0, countLeft = 0, countTotal = 0;
  let visQueue = [];
  const LOOKAHEAD = 0.12;

  const S = () => App.settings;

  function currentDef() {
    const s = S();
    if (s.thMode === 'common') {
      const c = COMMON.find(x => x.id === s.commonId) || COMMON[0];
      if (c.chapu) return { angams: buildChapu(c.chapu, c.firstWave), chapu: true, title: c.name };
      const su = SULADI.find(x => x.id === c.suladi);
      return { angams: buildSuladi(su.angas, c.jaathi), chapu: false, kalai: c.kalai, title: c.name };
    }
    const su = SULADI.find(x => x.id === s.suladiId) || SULADI[0];
    const j = JAATHIS.find(x => x.n === s.jaathi) || JAATHIS[1];
    return { angams: buildSuladi(su.angas, j.n), chapu: false, title: `${j.name} jaathi ${su.name}` };
  }

  function rebuild() {
    const def = currentDef();
    angams = def.angams;
    const kalai = def.chapu ? 1 : (def.kalai || S().kalai);
    seq = [];
    angams.forEach((a, ai) => a.acts.forEach((act, idx) => {
      seq.push({ angam: ai, idx, act, hold: false });
      for (let k = 1; k < kalai; k++) seq.push({ angam: ai, idx, act, hold: true });
    }));
    $('kalaiWrap').classList.toggle('hidden', def.chapu || !!def.kalai);
    $('beatTotal').textContent = seq.length;
    $('structLabel').textContent = def.chapu ? def.title : angams.map(a => a.sym).join(' ') + ` · ${seq.length} beats`;
    drawProgress();
    if (!playing) showAction(null);
  }

  function drawProgress() {
    const p = $('progress'); p.innerHTML = '';
    let n = 0;
    const groups = {};
    seq.forEach((k, i) => {
      if (!groups[k.angam]) {
        const g = document.createElement('div'); g.className = 'angam'; p.appendChild(g); groups[k.angam] = g;
      }
      const d = document.createElement('div');
      d.className = 'ak' + (k.hold ? '' : (k.act.type === 'clap' ? ' clap' : k.act.type === 'wave' ? ' wave' : ''));
      d.textContent = ++n;
      groups[k.angam].appendChild(d);
    });
    const nd = $('nadaiDots'); nd.innerHTML = '';
    for (let i = 0; i < S().nadai; i++) nd.appendChild(document.createElement('i'));
  }

  function labelFor(k) {
    if (!k) return 'Ready';
    if (k.hold) return '·';
    switch (k.act.type) {
      case 'clap': return 'Clap';
      case 'wave': return 'Wave';
      case 'finger': return FINGERS[k.act.finger];
      default: return '';
    }
  }

  function showAction(k) {
    const hand = $('hand');
    hand.classList.remove('clap', 'wave', 'rest');
    const fingers = hand.querySelectorAll('.finger');
    fingers.forEach(f => f.classList.remove('folded'));
    $('actionLabel').textContent = labelFor(k);
    if (!k) return;
    const a = k.act;
    if (a.type === 'clap') hand.classList.add('clap');
    else if (a.type === 'wave') hand.classList.add('wave');
    else if (a.type === 'rest') hand.classList.add('rest');
    else if (a.type === 'finger') {
      // fold the counting fingers so far within this laghu (cycle after thumb)
      const upto = a.finger;
      for (let i = 0; i <= upto; i++) fingers[i].classList.add('folded');
    }
    if (a.type !== 'clap' && a.type !== 'wave' && k.hold) hand.classList.add('rest');
  }

  function soundKind(k, isSam) {
    if (k.hold) return 'sub';
    if (isSam && S().accentSam) return 'sam';
    if (k.act.type === 'finger') return S().fingerClicks ? 'finger' : null;
    if (k.act.type === 'rest') return 'rest';
    return k.act.type;
  }

  function clickOpts() {
    const s = S();
    return { sound: s.clickSound, pitch: s.clickPitch, volume: s.clickVol };
  }

  function schedule() {
    const ctx = Audio.ctx;
    const beatDur = 60 / S().bpm;
    const nadai = S().nadai;
    while (nextTime < ctx.currentTime + LOOKAHEAD) {
      if (countLeft > 0) {
        Audio.click(nextTime, 'count', clickOpts());
        visQueue.push({ t: nextTime, count: countLeft });
        countLeft--;
        nextTime += beatDur;
        continue;
      }
      const k = seq[kriya];
      const subDur = beatDur / nadai;
      if (sub === 0) {
        const kind = soundKind(k, kriya === 0);
        if (kind) Audio.click(nextTime, kind, clickOpts());
        visQueue.push({ t: nextTime, kriya, k, sub: 0, sam: kriya === 0 });
      } else {
        if (S().student) Audio.click(nextTime, 'sub', clickOpts());
        visQueue.push({ t: nextTime, kriya, sub });
      }
      nextTime += subDur;
      sub++;
      if (sub >= nadai) {
        sub = 0; kriya++;
        if (kriya >= seq.length) {
          kriya = 0;
          visQueue.push({ t: nextTime, cycleDone: true });
        }
      }
    }
  }

  function render() {
    const now = Audio.ctx.currentTime;
    while (visQueue.length && visQueue[0].t <= now) {
      const e = visQueue.shift();
      if (e.count) {
        $('countIn').classList.remove('hidden');
        $('countIn').textContent = e.count;
        continue;
      }
      if (e.cycleDone) {
        cycles++;
        $('cycleNum').textContent = cycles;
        const lim = +S().stopAfter;
        if (lim && cycles >= lim) { stop(); return; }
        continue;
      }
      $('countIn').classList.add('hidden');
      const dots = $('nadaiDots').children;
      for (let i = 0; i < dots.length; i++) dots[i].classList.toggle('on', i <= e.sub);
      if (e.sub === 0) {
        showAction(e.k);
        $('beatNum').textContent = e.kriya + 1;
        const aks = $('progress').querySelectorAll('.ak');
        aks.forEach((d, i) => { d.classList.toggle('now', i === e.kriya); d.classList.toggle('done', i < e.kriya); });
        if (S().vibrate && navigator.vibrate) navigator.vibrate(e.sam ? 60 : 25);
        if (e.sam && S().flashSam) { const f = $('flash'); f.classList.add('on'); setTimeout(() => f.classList.remove('on'), 60); }
      }
    }
    raf = requestAnimationFrame(render);
  }

  function start() {
    Audio.ensure();
    rebuild();
    playing = true; kriya = 0; sub = 0; cycles = 0; visQueue = [];
    $('cycleNum').textContent = 0;
    const ci = S().countIn;
    countTotal = ci === 'cycle' ? seq.length : +ci;
    countLeft = countTotal;
    nextTime = Audio.ctx.currentTime + 0.08;
    schedule();
    timer = setInterval(schedule, 25);
    raf = requestAnimationFrame(render);
    $('thaalamPlay').textContent = '■ Stop'; $('thaalamPlay').classList.add('on');
    Wake.acquire();
  }

  function stop() {
    if (!playing) return;
    playing = false; clearInterval(timer); cancelAnimationFrame(raf);
    visQueue = [];
    $('thaalamPlay').textContent = '▶ Start'; $('thaalamPlay').classList.remove('on');
    $('countIn').classList.add('hidden');
    $('beatNum').textContent = '–';
    $('progress').querySelectorAll('.ak').forEach(d => d.classList.remove('now', 'done'));
    [...$('nadaiDots').children].forEach(d => d.classList.remove('on'));
    showAction(null);
    Wake.release();
  }

  // Changing structure while playing: restart cleanly from sam
  function restartIfPlaying() { if (playing) { stop(); start(); } else rebuild(); }

  // Tap tempo
  let taps = [];
  function tap() {
    const t = performance.now();
    taps = taps.filter(x => t - x < 2500);
    taps.push(t);
    if (taps.length >= 2) {
      const iv = [];
      for (let i = 1; i < taps.length; i++) iv.push(taps[i] - taps[i - 1]);
      const avg = iv.reduce((a, b) => a + b, 0) / iv.length;
      App.setBpm(Math.round(60000 / avg));
    }
  }

  return { start, stop, toggle: () => playing ? stop() : start(), rebuild, restartIfPlaying, tap, get playing() { return playing; } };
})();
