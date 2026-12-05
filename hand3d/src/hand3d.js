// 3D thaalam hands: left hand lies palm up, right hand keeps the thaalam on it.
import * as THREE from 'three';

const FINGERS = [ // little, ring, middle, index (data index 0..3); z: thumb side is +Z
  { z: -0.27, len: [0.34, 0.21, 0.16], r: 0.075, spread: -0.06, xo: 0.09 },
  { z: -0.09, len: [0.45, 0.27, 0.19], r: 0.083, spread: -0.02, xo: 0.02 },
  { z: 0.09, len: [0.49, 0.30, 0.20], r: 0.086, spread: 0.01, xo: 0 },
  { z: 0.27, len: [0.43, 0.26, 0.19], r: 0.083, spread: 0.05, xo: 0.04 },
];

function capsule(len, r0, r1, mat) {
  // tapered capsule pointing along -X, starting at the origin
  const g = new THREE.CapsuleGeometry(1, 1, 6, 14);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const t = THREE.MathUtils.clamp((y + 1.5) / 3, 0, 1); // 0 base .. 1 tip
    const r = r0 + (r1 - r0) * t;
    const along = y > 0.5 ? len + (y - 0.5) * r1 : y < -0.5 ? (y + 0.5) * r0 : (y + 0.5) * len;
    pos.setXYZ(i, -along, x * r * 0.92, z * r);
  }
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

function makeHand(mat, armLen = 3.0) {
  const root = new THREE.Group();          // wrist pivot
  const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.22, armLen, 32), mat);
  forearm.rotation.z = Math.PI / 2; forearm.position.x = armLen / 2; forearm.scale.set(1, 1, 0.75);
  forearm.castShadow = forearm.receiveShadow = true;
  root.add(forearm);
  if (armLen < 2) { const cap = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 16), mat); cap.position.x = armLen; cap.scale.set(0.7, 1, 0.75); cap.castShadow = true; root.add(cap); }
  const wrist = new THREE.Mesh(new THREE.SphereGeometry(0.19, 28, 18), mat);
  wrist.scale.set(0.9, 0.7, 1.0); wrist.castShadow = true; root.add(wrist);

  const palm = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), mat);
  palm.scale.set(0.56, 0.14, 0.4); palm.position.set(-0.56, 0, 0.01);
  palm.castShadow = palm.receiveShadow = true; root.add(palm);
  // knuckle ridge so the finger bases blend into the palm
  const ridge = capsule(0.56, 0.095, 0.085, mat);
  ridge.rotation.y = Math.PI / 2; ridge.position.set(-0.93, 0.0, -0.28); ridge.scale.set(1, 0.8, 1);
  root.add(ridge);
  // thenar pad at the thumb base
  const pad = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 18), mat);
  pad.scale.set(0.28, 0.1, 0.15); pad.position.set(-0.36, -0.04, 0.28); pad.castShadow = true; root.add(pad);

  const fingers = FINGERS.map((f) => {
    const joints = [];
    let parent = new THREE.Group();
    parent.position.set(-1.0 + f.xo, 0.02, f.z);
    parent.rotation.y = f.spread;
    root.add(parent);
    let r = f.r;
    f.len.forEach((L, i) => {
      const j = i === 0 ? parent : new THREE.Group();
      if (i > 0) { j.position.x = -f.len[i - 1]; joints[i - 1].add(j); }
      const r1 = r * 0.9;
      j.add(capsule(L, r, r1, mat));
      r = r1; joints.push(j);
    });
    return joints;
  });

  // thumb
  const tj = [];
  const t0 = new THREE.Group();
  t0.position.set(-0.3, -0.03, 0.3);
  root.add(t0);
  [0.36, 0.27, 0.22].forEach((L, i) => {
    const j = i === 0 ? t0 : new THREE.Group();
    if (i > 0) { j.position.x = -[0.36, 0.27][i - 1]; tj[i - 1].add(j); }
    j.add(capsule(L, 0.1 - i * 0.01, 0.092 - i * 0.01, mat));
    tj.push(j);
  });
  return { root, fingers, thumb: tj };
}

const lerp = THREE.MathUtils.lerp;
const smooth = (a, b, x) => { const t = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

function init(canvas) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'low-power' }); }
  catch (e) { return null; }
  renderer.setPixelRatio(Math.min(1.75, window.devicePixelRatio || 1));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#f6ead9');
  // front-on side view, slightly above, like a person watching across the lap
  const camera = new THREE.PerspectiveCamera(31, 1, 0.1, 50);
  camera.position.set(0.25, 3.1, 8.0);
  camera.lookAt(0.25, 1.15, 0);

  scene.add(new THREE.HemisphereLight('#fff6ec', '#c9a184', 1.6));
  const key = new THREE.DirectionalLight('#ffffff', 2.2);
  key.position.set(-1.5, 5, 4); key.castShadow = true;
  key.shadow.mapSize.set(512, 512);
  Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 0.5, far: 14 });
  key.shadow.radius = 5; key.shadow.bias = -0.001;
  scene.add(key);
  const fill = new THREE.DirectionalLight('#ffe2d4', 0.7); fill.position.set(3, 1.5, 3); scene.add(fill);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.12 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; ground.receiveShadow = true; scene.add(ground);

  const skinR = new THREE.MeshStandardMaterial({ color: '#d4463b', roughness: 0.62, metalness: 0 });
  const skinL = new THREE.MeshStandardMaterial({ color: '#d4463b', roughness: 0.62, metalness: 0 });

  // bottom (left) hand: lying flat on its side-view, palm up, fingers pointing left
  const L = makeHand(skinL);
  L.root.scale.z = -1;
  L.root.rotation.x = Math.PI;
  L.root.position.set(0.55, 0.12, 0);
  L.fingers.forEach((f) => { f[0].rotation.z = 0.03; f[1].rotation.z = 0.05; f[2].rotation.z = 0.03; });
  L.thumb[0].rotation.set(0, 0.35, 0.05); L.thumb[1].rotation.z = 0.08;
  scene.add(L.root);

  // top (right) hand: hinges at the wrist above the bottom hand
  const R = makeHand(skinR, 1.15);
  const ELBOW = 1.05;
  const elbow = new THREE.Group();
  elbow.position.set(0.62 + ELBOW, 0.36, 0.05);
  R.root.position.set(-ELBOW, 0, 0);
  elbow.add(R.root);
  scene.add(elbow);

  const UP = -1.3;
  const FACE = -1.35;                       // roll that turns the palm toward the viewer                          // wrist hinge angle when fully raised
  const cur = { pitch: UP, roll: FACE, y: 0.36, folds: [0, 0, 0, 0, 0] };
  let base = { pitch: UP, roll: FACE, y: 0.36, lift: 0 };
  let folds = [0, 0, 0, 0, 0];
  let beatStart = performance.now(), beatDur = 1;

  function show(k, beatSec) {
    beatStart = performance.now(); beatDur = Math.max(0.15, beatSec || 1);
    if (!k) { folds = [0, 0, 0, 0, 0]; base = { pitch: UP, roll: FACE, y: 0.36, lift: 0 }; return; }
    if (k.hold) return;
    const a = k.act;
    folds = [0, 0, 0, 0, 0];
    if (a.type === 'clap') base = { pitch: 0, roll: 0, y: 0.36, lift: 1.3 };
    else if (a.type === 'wave') base = { pitch: 0, roll: -Math.PI, y: 0.4, lift: 1.3 };
    else if (a.type === 'finger') {
      base = { pitch: UP, roll: FACE, y: 0.36, lift: 0 };
      for (let i = 0; i <= a.finger; i++) folds[i] = 1;
    } else base = { pitch: UP, roll: FACE, y: 0.36, lift: 0 };
  }

  let last = performance.now(), size = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    if (canvas.offsetParent === null || document.hidden) { last = now; return; }
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (w && (w * 1000 + h) !== size) { size = w * 1000 + h; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
    // strike down right on the beat, rest a moment, then swing up ready for the next beat
    const f = (now - beatStart) / 1000 / beatDur;
    const rise = smooth(0.18, 0.62, f);
    const up = base.lift * rise;
    const tp = base.pitch - up;
    const troll = base.lift ? lerp(base.roll, FACE, rise) : base.roll;
    const ty = base.y;
    const k = 1 - Math.exp(-dt * 38);
    cur.pitch = lerp(cur.pitch, tp, k); cur.y = lerp(cur.y, ty, k);
    cur.roll = lerp(cur.roll, troll, 1 - Math.exp(-dt * 26));
    elbow.position.y = cur.y;
    elbow.rotation.set(0, 0, cur.pitch);
    R.root.rotation.set(cur.roll, 0, 0);
    const kf = 1 - Math.exp(-dt * 26);
    R.fingers.forEach((j, i) => {
      cur.folds[i] = lerp(cur.folds[i], folds[i], kf);
      const c = cur.folds[i];
      j[0].rotation.z = 0.04 + c * 1.35; j[1].rotation.z = 0.06 + c * 1.55; j[2].rotation.z = 0.04 + c * 1.0;
    });
    cur.folds[4] = lerp(cur.folds[4], folds[4], kf);
    const t = cur.folds[4];
    R.thumb[0].rotation.set(0, 0.45 - t * 1.05, 0.1 + t * 0.12);
    R.thumb[1].rotation.y = -t * 0.5; R.thumb[1].rotation.z = 0.08 + t * 0.25; R.thumb[2].rotation.z = 0.06 + t * 0.3;
    renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);
  return { show };
}

window.Hand3DInit = init;
