// App shell: settings persistence, tabs, wiring controls
const App = (() => {
  const $ = (id) => document.getElementById(id);
  const DEFAULTS = {
    thMode: 'common', commonId: 'adi', suladiId: 'triputa', jaathi: 4, nadai: 4, kalai: 1,
    student: false, bpm: 60, countIn: '0', stopAfter: '0',
    shruti: 0, fine: 0, firstString: 7, tanOctave: 0, tanSpeed: 4.8, jivari: 0.55, tanVol: 0.7, tanVerb: 0.3, tanCount: 1,
    clickSound: 'wood', clickPitch: 0, clickVol: 0.8, accentSam: true, fingerClicks: true, vibrate: false, flashSam: false,
    lang: 'en', handSize: 1, tunerScale: 'all', tunerTarget: 'auto', a4: 440, keepAwake: true, tab: 'thaalam',
  };
  let settings = { ...DEFAULTS };
  try { Object.assign(settings, JSON.parse(localStorage.getItem('thalam.settings') || '{}')); } catch (e) {}
  const save = () => localStorage.setItem('thalam.settings', JSON.stringify(settings));

  function set(k, v) { settings[k] = v; save(); }

  function setBpm(v) {
    v = Math.max(20, Math.min(300, Math.round(v)));
    set('bpm', v);
    $('bpmVal').textContent = v; $('bpmRange').value = v;
  }

  function fillSelect(sel, items, val) {
    sel.innerHTML = '';
    items.forEach(([v, t]) => { const o = document.createElement('option'); o.value = v; o.textContent = t; sel.appendChild(o); });
    sel.value = String(val);
  }

  function segment(id, attr, key, cast, after) {
    const el = $(id);
    const sync = () => el.querySelectorAll('button').forEach(b => b.classList.toggle('active', b.dataset[attr] === String(settings[key])));
    el.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      set(key, cast(b.dataset[attr])); sync(); after && after();
    });
    sync();
  }

  function bind(id, key, { cast = (x) => x, prop = 'value', event = 'change', after } = {}) {
    const el = $(id);
    el[prop] = settings[key];
    el.addEventListener(event, () => { set(key, cast(el[prop])); after && after(); });
  }

  function updateShruti() {
    const s = settings;
    $('shrutiName').textContent = WESTERN[s.shruti];
    $('shrutiSub').textContent = `${KATTAI[s.shruti]} kattai · ${Tanpura.saFreq().toFixed(1)} Hz`;
    $('fineVal').textContent = `${s.fine > 0 ? '+' : ''}${s.fine} cents`;
    $('tunerShruti').textContent = WESTERN[s.shruti];
    if ($('tunerSa').options.length) $('tunerSa').value = String(s.shruti);
    $('speedVal').textContent = `${s.tanSpeed.toFixed(1)} s`;
  }

  function showTab(t) {
    set('tab', t);
    document.querySelectorAll('#tabs button[data-tab]').forEach(b => b.classList.toggle('active', b.dataset.tab === t));
    document.querySelectorAll('.panel').forEach(p => p.classList.toggle('active', p.id === t));
    if (t === 'tuner') Tuner.redraw();
  }

  function init() {
    // tabs
    document.querySelectorAll('#tabs button[data-tab]').forEach(b => b.addEventListener('click', () => showTab(b.dataset.tab)));
    showTab(settings.tab);

    // ---- thaalam ----
    fillSelect($('commonSelect'), COMMON.map(c => [c.id, c.name]), settings.commonId);
    fillSelect($('suladiSelect'), SULADI.map(c => [c.id, c.name]), settings.suladiId);
    fillSelect($('jaathiSelect'), JAATHIS.map(j => [j.n, `${j.name} (${j.n})`]), settings.jaathi);
    fillSelect($('nadaiSelect'), NADAIS.map(n => [n.n, n.name]), settings.nadai);
    const re = () => Thaalam.restartIfPlaying();
    const modeSync = () => {
      $('commonPick').classList.toggle('hidden', settings.thMode !== 'common');
      $('suladiPick').classList.toggle('hidden', settings.thMode !== 'suladi');
    };
    segment('thaalamMode', 'mode', 'thMode', String, () => { modeSync(); re(); });
    modeSync();
    bind('commonSelect', 'commonId', { after: re });
    bind('suladiSelect', 'suladiId', { after: re });
    bind('jaathiSelect', 'jaathi', { cast: Number, after: re });
    bind('nadaiSelect', 'nadai', { cast: Number, after: re });
    segment('kalaiSeg', 'kalai', 'kalai', Number, re);
    bind('studentMode', 'student', { prop: 'checked' });
    bind('countInSelect', 'countIn');
    bind('stopAfter', 'stopAfter');
    setBpm(settings.bpm);
    $('bpmRange').addEventListener('input', e => setBpm(+e.target.value));
    $('tempoDown').addEventListener('click', () => setBpm(settings.bpm - 1));
    $('tempoUp').addEventListener('click', () => setBpm(settings.bpm + 1));
    $('tapBtn').addEventListener('pointerdown', () => Thaalam.tap());
    $('thaalamPlay').addEventListener('click', () => Thaalam.toggle());
    Thaalam.rebuild();

    // ---- tanpura ----
    const shrutiStep = (d) => { set('shruti', (settings.shruti + d + 12) % 12); updateShruti(); Tanpura.refresh(); };
    $('shrutiDown').addEventListener('click', () => shrutiStep(-1));
    $('shrutiUp').addEventListener('click', () => shrutiStep(1));
    bind('fineRange', 'fine', { cast: Number, event: 'input', after: updateShruti });
    $('fineRange').addEventListener('change', () => Tanpura.refresh());
    bind('firstString', 'firstString', { cast: Number, after: () => Tanpura.refresh() });
    bind('tanOctave', 'tanOctave', { cast: Number, after: () => { updateShruti(); Tanpura.refresh(); } });
    bind('tanSpeed', 'tanSpeed', { cast: Number, event: 'input', after: updateShruti });
    $('tanSpeed').addEventListener('change', () => Tanpura.refresh());
    bind('jivari', 'jivari', { cast: Number, after: () => Tanpura.refresh() });
    bind('tanVol', 'tanVol', { cast: Number, event: 'input', after: () => Tanpura.refreshLevels() });
    bind('tanVerb', 'tanVerb', { cast: Number, event: 'input', after: () => Tanpura.refreshLevels() });
    segment('tanCount', 'n', 'tanCount', Number, () => { if (Tanpura.playing) { Tanpura.stop(); Tanpura.start(); } });
    $('tanPlay').addEventListener('click', () => Tanpura.toggle());
    Tanpura.init();

    // ---- tuner ----
    fillSelect($('tunerSa'), WESTERN.map((n, i) => [i, `${n} · ${KATTAI[i]} kattai`]), settings.shruti);
    $('tunerSa').addEventListener('change', e => { set('shruti', +e.target.value); updateShruti(); Tanpura.refresh(); Tuner.redraw(); });
    fillSelect($('tunerScale'), RAGAS.map(r => [r.id, r.name]), settings.tunerScale);
    const fillTargets = () => {
      const r = RAGAS.find(x => x.id === settings.tunerScale) || RAGAS[0];
      const names = SWARA[settings.lang] || SWARA.en;
      const opts = [['auto', 'Nearest swara']].concat(r.s.map(pc => [String(pc), settings.lang === 'west' ? WESTERN[(pc + settings.shruti) % 12] : names[pc]]));
      if (settings.tunerTarget !== 'auto' && !r.s.includes(+settings.tunerTarget)) set('tunerTarget', 'auto');
      fillSelect($('tunerTarget'), opts, settings.tunerTarget);
    };
    fillTargets();
    $('tunerScale').addEventListener('change', e => { set('tunerScale', e.target.value); fillTargets(); Tuner.redraw(); });
    $('tunerTarget').addEventListener('change', e => { set('tunerTarget', e.target.value); Tuner.redraw(); });
    $('lang').addEventListener('change', fillTargets);
    $('tunerPlay').addEventListener('click', () => Tuner.toggle());
    $('tunerDrone').addEventListener('change', e => { if (Tuner.running) Tanpura.setDrone(e.target.checked); });

    // ---- settings ----
    bind('clickSound', 'clickSound');
    const pitchLabel = () => $('pitchVal').textContent = `${settings.clickPitch > 0 ? '+' : ''}${settings.clickPitch} semitones`;
    bind('clickPitch', 'clickPitch', { cast: Number, event: 'input', after: pitchLabel }); pitchLabel();
    bind('clickVol', 'clickVol', { cast: Number, event: 'input' });
    bind('accentSam', 'accentSam', { prop: 'checked' });
    bind('fingerClicks', 'fingerClicks', { prop: 'checked' });
    bind('vibrate', 'vibrate', { prop: 'checked' });
    bind('flashSam', 'flashSam', { prop: 'checked' });
    bind('lang', 'lang', { after: () => Tuner.redraw() });
    const handApply = () => document.documentElement.style.setProperty('--hand', settings.handSize);
    bind('handSize', 'handSize', { cast: Number, event: 'input', after: handApply }); handApply();
    const a4Label = () => $('a4Val').textContent = settings.a4 + ' Hz';
    bind('a4', 'a4', { cast: Number, event: 'input', after: () => { a4Label(); updateShruti(); } }); a4Label();
    $('a4').addEventListener('change', () => Tanpura.refresh());
    bind('keepAwake', 'keepAwake', { prop: 'checked' });

    updateShruti();
    Tuner.redraw();

    // keyboard: space = start/stop current tab
    document.addEventListener('keydown', e => {
      if (e.code !== 'Space' || /INPUT|SELECT|BUTTON/.test(e.target.tagName)) return;
      e.preventDefault();
      ({ thaalam: Thaalam, tanpura: Tanpura, tuner: Tuner })[settings.tab]?.toggle();
    });

    // PWA install + offline
    let deferred = null;
    window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; $('installBtn').hidden = false; });
    $('installBtn').addEventListener('click', async () => { if (deferred) { deferred.prompt(); deferred = null; $('installBtn').hidden = true; } });
    if ('serviceWorker' in navigator && location.protocol.startsWith('http') && !navigator.userAgent.includes('ThalamApp')) navigator.serviceWorker.register('sw.js').catch(() => {});
  }

  return { get settings() { return settings; }, setBpm, init };
})();

App.init();
