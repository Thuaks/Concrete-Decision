// Classic script + dynamic import, so index.html also works opened from disk.
(async () => {
  const stage = document.getElementById('stage');
  const views = document.getElementById('views');
  let T, make;
  try {
    T = await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js');
    make = () => new T.WebGLRenderer({ antialias: true, alpha: true });
    make().dispose();
  } catch { return; } // the SVG drawing stays as the fallback

  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function view(stage, interactive) {
    const renderer = make();
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(35, 1, 0.1, 100);
  const sun = new T.DirectionalLight(0xfff2d6, 2.6);
  sun.position.set(6, 10, 7);
  scene.add(new T.HemisphereLight(0xeef4f2, 0x0a2c40, 1.6), sun);

  const house = new T.Group();
  house.rotation.y = -0.65;
  scene.add(house);
  const grid = new T.GridHelper(12, 12, 0x7fa9b8, 0x7fa9b8);
  grid.material.transparent = true;
  grid.material.opacity = 0.25;
  grid.position.y = -0.35;
  house.add(grid);

  // Named stages, ready for the scroll sequence in Phase 3.
  const stages = {};
  for (const n of ['foundation', 'walls', 'trusses', 'sheets', 'finishes', 'scaffold']) house.add(stages[n] = new T.Group());

  const faces = [], edges = [];
  const shown = { foundation: 1, walls: 1, trusses: 1, sheets: 1, finishes: 1, scaffold: 0 };
  function part(group, geometry, color) {
    const face = new T.MeshLambertMaterial({ color, polygonOffset: true, polygonOffsetFactor: 1 });
    const edge = new T.LineBasicMaterial({ color: 0x7fa9b8, transparent: true });
    const mesh = new T.Mesh(geometry, face);
    mesh.add(new T.LineSegments(new T.EdgesGeometry(geometry), edge));
    stages[group].add(mesh);
    face.userData.stage = edge.userData.stage = group;
    faces.push(face); edges.push(edge);
    return mesh;
  }
  const path = (points, P = T.Shape) => new P(points.map(([x, y]) => new T.Vector2(x, y)));
  const box = (x, y, w, h) => path([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], T.Path);
  const wall = (outline, holes) => {
    const shape = path(outline);
    shape.holes = holes;
    return new T.ExtrudeGeometry(shape, { depth: 0.2, bevelEnabled: false });
  };

  part('foundation', new T.BoxGeometry(4.3, 0.35, 6.3), 0x7d7a72).position.y = -0.175;

  const gable = [[-2, 0], [2, 0], [2, 2.2], [0, 3.6], [-2, 2.2]];
  part('walls', wall(gable, [box(-0.5, 0.02, 1, 1.7)]), 0xd6cebc).position.z = 2.8;
  part('walls', wall(gable, [box(-0.6, 0.9, 1.2, 0.9)]), 0xd6cebc).position.z = -3;
  const side = [[-2.8, 0], [2.8, 0], [2.8, 2.2], [-2.8, 2.2]];
  for (const x of [1.8, -2]) {
    const m = part('walls', wall(side, [box(-1.9, 0.9, 1.2, 0.9), box(0.7, 0.9, 1.2, 0.9)]), 0xc4bca9);
    m.rotation.y = Math.PI / 2;
    m.position.x = x;
  }

  const timber = [];
  for (let z = -2.8; z <= 2.81; z += 1.4) {
    for (const [a, b] of [[[-2, 2.2], [2, 2.2]], [[-2, 2.2], [0, 3.6]], [[0, 3.6], [2, 2.2]], [[0, 2.2], [0, 3.6]]])
      timber.push(new T.Vector3(...a, z), new T.Vector3(...b, z));
  }
  const wood = new T.LineBasicMaterial({ color: 0xf2c230, transparent: true });
  stages.trusses.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(timber), wood));

  const pitch = Math.atan(0.7);
  for (const s of [-1, 1]) {
    const m = part('sheets', new T.BoxGeometry(2.83, 0.07, 6.6), 0x8b3f36);
    m.position.set(s * 1.15, 2.85, 0);
    m.rotation.z = -s * pitch;
  }

  // Joinery, veranda, gutters, tank and stone coursing.
  const add = (stage, w, h, d, color, x, y, z) => {
    const mesh = part(stage, new T.BoxGeometry(w, h, d), color);
    mesh.position.set(x, y, z);
    return mesh;
  };
  const TRIM = 0xf1f5f4, GLASS = 0x245a78, ROOF = 0x8b3f36;
  add('walls', 0.94, 1.68, 0.08, 0x6b4a32, 0, 0.86, 2.92);
  for (const x of [-0.52, 0.52]) add('walls', 0.08, 1.76, 0.1, TRIM, x, 0.88, 2.98);
  add('walls', 1.12, 0.09, 0.1, TRIM, 0, 1.76, 2.98);
  const pane = (x, z) => {
    add('walls', 0.04, 0.9, 1.2, GLASS, x * 1.91, 1.35, z);
    add('walls', 0.07, 0.9, 0.05, TRIM, x * 1.93, 1.35, z);
    add('walls', 0.16, 0.08, 1.36, TRIM, x * 2.03, 0.86, z);
  };
  for (const x of [-1, 1]) for (const z of [-1.3, 1.3]) pane(x, z);
  add('walls', 1.2, 0.9, 0.04, GLASS, 0, 1.35, -2.91);
  add('foundation', 2.3, 0.2, 1.1, 0x99948a, 0, -0.1, 3.6);
  for (const x of [-0.98, 0.98]) add('walls', 0.1, 1.95, 0.1, TRIM, x, 0.97, 3.98);
  add('sheets', 2.4, 0.07, 1.3, ROOF, 0, 2.08, 3.6).rotation.x = 0.18;
  add('sheets', 0.22, 0.1, 6.66, ROOF, 0, 3.7, 0);
  for (const x of [-2.3, 2.3]) add('sheets', 0.1, 0.1, 6.6, TRIM, x, 1.94, 0);
  const tank = part('sheets', new T.CylinderGeometry(0.5, 0.5, 1.25, 28), 0x33454d);
  tank.position.set(2.75, 0.3, -2.2);
  function rule(stage, pts) {
    const material = new T.LineBasicMaterial({ color: 0x0a2c40, transparent: true });
    material.userData.stage = stage;
    edges.push(material);
    stages[stage].add(new T.LineSegments(new T.BufferGeometry().setFromPoints(pts.map(p => new T.Vector3(...p))), material));
  }
  const courses = [], ribs = [];
  for (let y = 0.25; y < 2.2; y += 0.25) {
    const low = y > 0.9 && y < 1.8;
    for (const x of [-2.008, 2.008])
      for (const [a, b] of low ? [[-3, -1.9], [-0.7, 0.7], [1.9, 3]] : [[-3, 3]]) courses.push([x, y, a], [x, y, b]);
    for (const [a, b] of y < 1.75 ? [[-2, -0.56], [0.56, 2]] : [[-2, 2]]) courses.push([a, y, 3.008], [b, y, 3.008]);
  }
  for (let z = -3.15; z <= 3.16; z += 0.3) for (const s of [-1, 1]) ribs.push([0, 3.7, z], [s * 2.3, 2.09, z]);
  rule('walls', courses);
  rule('sheets', ribs);

  // Scaffolding along the visible side, used only while building.
  for (const z of [-1.1, 0.4, 1.9, 3.2]) add('scaffold', 0.08, 2.7, 0.08, 0xc99a4b, 2.5, 1.35, z);
  for (const y of [1.1, 2.15]) add('scaffold', 0.5, 0.07, 4.5, 0xc99a4b, 2.35, y, 1.05);
  // Garden: path, hedges and trees.
  for (const z of [4.45, 5.05, 5.65]) add('finishes', 0.9, 0.08, 0.45, 0xcfc6b4, 0, -0.3, z);
  for (const x of [-1.75, 1.75]) add('finishes', 1.1, 0.35, 0.4, 0x4f8a5b, x, -0.17, 3.7);
  for (const [x, z, size] of [[-3.6, 2.6, 0.8], [3.9, 1.2, 0.65], [-3.3, -3, 0.95]]) {
    part('finishes', new T.CylinderGeometry(0.09, 0.13, 1.3, 8), 0x6b4a32).position.set(x, 0.3, z);
    part('finishes', new T.IcosahedronGeometry(size, 1), 0x5f9e68).position.set(x, 0.85 + size, z);
  }
  stages.scaffold.visible = false;
  const glass = faces.filter(f => f.color.getHex() === GLASS);

  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7 });
  house.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  const shade = new T.ShadowMaterial({ color: 0x031622 });
  const floor = new T.Mesh(new T.PlaneGeometry(14, 14), shade);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.34;
  floor.receiveShadow = true;
  house.add(floor);

  // k: 0 = drawing, 1 = built. All materials fade together.
  let k = 1, target = 1, queued = false;
  function paint() {
    for (const m of faces) {
      const v = shown[m.userData.stage];
      const see = k * v < 1;
      if (m.transparent !== see) { m.transparent = see; m.needsUpdate = true; }
      m.opacity = (0.05 + 0.95 * k) * v;
      m.depthWrite = k * v > 0.5;
    }
    for (const m of edges) m.opacity = (1 - 0.7 * k) * shown[m.userData.stage];
    wood.opacity = shown.trusses;
    shade.opacity = 0.45 * k * shown.foundation;
  }
  let last = 0;
  function frame(now) {
    queued = false;
    const step = Math.min(now - last, 50) / 450;
    last = now;
    if (k !== target) {
      k = calm ? target : target > k ? Math.min(target, k + step) : Math.max(target, k - step);
      paint();
      draw();
    }
    renderer.render(scene, camera);
  }
  function draw() {
    if (!queued) { queued = true; requestAnimationFrame(frame); }
  }

  const canvas = renderer.domElement;
  canvas.tabIndex = 0;
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', '3D model of a stone house. Use left and right arrow keys to turn it.');
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  stage.replaceChildren(canvas);

  new ResizeObserver(() => {
    const w = stage.clientWidth, h = stage.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const d = 15.8 * Math.max(1, 1.05 / camera.aspect);
    camera.position.set(0, 1.4 + d * 0.33, d);
    camera.lookAt(0, 1.4, 0);
    camera.updateProjectionMatrix();
    draw();
  }).observe(stage);

  // p runs from 0 to 5: one unit for each building stage.
  const clamp = v => Math.min(1, Math.max(0, v));
  function build(p) {
    ['foundation', 'walls', 'trusses', 'sheets', 'finishes'].forEach((name, i) => {
      const v = clamp(p - i), group = stages[name];
      shown[name] = v;
      group.visible = v > 0;
      // Walls and garden grow from the ground; the roof drops into place.
      if (name === 'walls' || name === 'finishes') group.scale.y = 0.02 + 0.98 * v;
      else if (name !== 'trusses') group.position.y = (1 - v) ** 2 * 1.5;
    });
    const frame = stages.trusses.children[0].geometry;
    frame.setDrawRange(0, Math.ceil(shown.trusses * frame.attributes.position.count / 2) * 2);
    shown.scaffold = Math.min(clamp(p - 1), clamp((4.3 - p) * 2.5));
    stages.scaffold.visible = shown.scaffold > 0;
    for (const f of glass) {
      f.emissive.setHex(0xffc45c);
      f.emissiveIntensity = shown.finishes * 0.8;
    }
    house.rotation.y = -1.05 + p * 0.09;
    k = target = 1;
    paint();
    draw();
  }
  if (!interactive) { canvas.removeAttribute('tabindex'); paint(); return build; }
  views.hidden = false;

  const turn = a => { house.rotation.y += a; draw(); };
  let x = null;
  canvas.addEventListener('pointerdown', e => { x = e.clientX; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => { if (x !== null) { turn((e.clientX - x) * 0.01); x = e.clientX; } });
  for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, () => { x = null; });
  canvas.addEventListener('keydown', e => {
    const a = { ArrowLeft: -0.2, ArrowRight: 0.2 }[e.key];
    if (a) { e.preventDefault(); turn(a); }
  });
  views.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    target = +b.dataset.view;
    for (const o of views.querySelectorAll('button')) o.setAttribute('aria-pressed', o === b);
    last = performance.now();
    draw();
  });
  paint();
  }

  view(stage, true);
  if (calm) return;

  const section = document.getElementById('build');
  const items = section.querySelectorAll('.parts li');
  section.classList.add('live');
  document.body.classList.add('moving');
  const build = view(document.getElementById('build-stage'), false);
  let waiting = false;
  function scrolled() {
    waiting = false;
    document.body.style.setProperty('--y', Math.min(scrollY, innerHeight));
    const box = section.getBoundingClientRect();
    const progress = Math.min(1, Math.max(0, -box.top / (box.height - innerHeight)));
    const p = Math.min(5, 0.6 + progress * 4.9);
    build(p);
    section.style.setProperty('--done', p / 5);
    const now = Math.min(4, Math.max(0, Math.ceil(p) - 1));
    items.forEach((li, i) => li.classList.toggle('on', i === now));
  }
  const queue = () => { if (!waiting) { waiting = true; requestAnimationFrame(scrolled); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  queue();
})();
