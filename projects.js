// Renders the three "Typical builds" once, as still 3D views at one shared scale.
(() => {
  const list = document.querySelector('.projects');
  const watcher = new IntersectionObserver(async ([entry]) => {
    if (!entry.isIntersecting) return;
    watcher.disconnect();
    let T, renderer;
    try {
      T = await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js');
      renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    } catch { return; } // line drawings stay as the fallback
    renderer.setSize(1200, 750, false);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;

    const STONE = 0xc9c2b2, ROOF = 0x8b3f36, TRIM = 0xe4ebe9, GLASS = 0x1c4a66, DOOR = 0x5a4634, PLINTH = 0x807c72;
    const ink = new T.LineBasicMaterial({ color: 0x0a2c40, transparent: true, opacity: 0.45 });
    const joint = new T.LineBasicMaterial({ color: 0x0a2c40, transparent: true, opacity: 0.16 });
    let scene;

    function solid(geometry, color, x = 0, y = 0, z = 0) {
      const mesh = new T.Mesh(geometry, new T.MeshLambertMaterial({ color, polygonOffset: true, polygonOffsetFactor: 1 }));
      mesh.position.set(x, y, z);
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.add(new T.LineSegments(new T.EdgesGeometry(geometry, 25), ink));
      scene.add(mesh);
      return mesh;
    }
    const box = (w, h, d, color, x, y, z) => solid(new T.BoxGeometry(w, h, d), color, x, y, z);
    const lines = (points, material, parent = scene) =>
      parent.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(points.map(p => new T.Vector3(...p))), material));

    // Stone body with coursing, gable ends and a ribbed iron-sheet roof.
    function shell(w, d, h, rise, base = 0.2) {
      box(w + 0.3, base, d + 0.3, PLINTH, 0, base / 2, 0);
      box(w, h, d, STONE, 0, base + h / 2, 0);
      for (let y = base + 0.22; y < base + h; y += 0.22)
        lines([[-w / 2, y, d / 2 + 0.005], [w / 2, y, d / 2 + 0.005], [w / 2 + 0.005, y, d / 2], [w / 2 + 0.005, y, -d / 2]], joint);
      const tri = new T.Shape([[-d / 2, 0], [d / 2, 0], [0, rise]].map(p => new T.Vector2(...p)));
      solid(new T.ExtrudeGeometry(tri, { depth: w, bevelEnabled: false }), STONE, -w / 2, base + h, 0).rotation.y = Math.PI / 2;
      const angle = Math.atan(rise / (d / 2)), length = Math.hypot(d / 2, rise) + 0.3;
      for (const s of [-1, 1]) {
        const sheet = box(w + 0.4, 0.07, length, ROOF, 0,
          base + h + rise - Math.sin(angle) * length / 2 + 0.06, s * Math.cos(angle) * length / 2);
        sheet.rotation.x = s * angle;
        const ribs = [];
        for (let x = -w / 2; x <= w / 2; x += 0.25) ribs.push([x, 0.04, -length / 2], [x, 0.04, length / 2]);
        lines(ribs, ink, sheet);
      }
      box(w + 0.44, 0.09, 0.16, ROOF, 0, base + h + rise + 0.1, 0);
    }
    // Openings sit on the front (+z) face; side() puts them on the +x face.
    function window_(x, y, z, w = 0.7, h = 0.65) {
      box(w + 0.12, h + 0.12, 0.05, TRIM, x, y, z);
      box(w, h, 0.07, GLASS, x, y, z);
      box(0.04, h, 0.09, TRIM, x, y, z);
      box(w + 0.2, 0.06, 0.14, PLINTH, x, y - h / 2 - 0.08, z);
    }
    function door(x, base, z, w = 0.6, h = 1.25) {
      box(w + 0.12, h + 0.06, 0.05, TRIM, x, base + (h + 0.06) / 2, z);
      box(w, h, 0.08, DOOR, x, base + h / 2, z);
    }
    function side(x, y, z) {
      box(0.05, 0.77, 0.82, TRIM, x, y, z);
      box(0.07, 0.65, 0.7, GLASS, x, y, z);
      box(0.09, 0.65, 0.04, TRIM, x, y, z);
    }
    function tank(x, z, stand) {
      if (stand) for (const dx of [-0.3, 0.3]) for (const dz of [-0.3, 0.3]) box(0.08, stand, 0.08, PLINTH, x + dx, stand / 2, z + dz);
      solid(new T.CylinderGeometry(0.48, 0.48, 1.1, 32), 0x2f3b40, x, stand + 0.55, z);
      solid(new T.CylinderGeometry(0.16, 0.16, 0.1, 24), 0x2f3b40, x, stand + 1.15, z);
    }

    const builds = [
      () => { // bungalow with veranda
        shell(4.6, 2.8, 1.7, 1.05);
        door(0, 0.2, 1.41);
        for (const x of [-1.5, 1.35]) window_(x, 1.15, 1.41, 0.85);
        for (const z of [-0.65, 0.65]) side(2.31, 1.15, z);
        box(1.7, 0.14, 0.9, PLINTH, 0, 0.09, 1.95);
        for (const x of [-0.75, 0.75]) box(0.09, 1.55, 0.09, TRIM, x, 0.93, 2.3);
        box(1.9, 0.07, 1.1, ROOF, 0, 1.76, 1.92).rotation.x = 0.18;
        tank(3.15, -0.7, 0.2);
      },
      () => { // two floors, three units each, with walkway
        shell(5.4, 2.3, 3, 0.65);
        for (const y of [0.2, 1.75]) for (const x of [-1.8, 0, 1.8]) {
          door(x - 0.4, y, 1.16, 0.5, 1.15);
          window_(x + 0.4, y + 0.75, 1.16, 0.6, 0.55);
        }
        box(5.5, 0.12, 0.75, PLINTH, 0, 1.68, 1.5);
        for (let x = -2.7; x <= 2.71; x += 0.45) box(0.035, 0.55, 0.035, TRIM, x, 2.01, 1.85);
        box(5.5, 0.06, 0.06, TRIM, 0, 2.3, 1.85);
        for (let i = 0; i < 8; i++) box(0.24, 0.2 * (i + 1), 0.7, PLINTH, 4.55 - i * 0.24, 0.1 * (i + 1), 1.5);
        tank(-3.6, 0.9, 1.1);
      },
      () => { // farm store with office
        shell(5.2, 3.2, 2, 0.8, 0.35);
        box(2.3, 1.7, 0.07, 0x9aaeb5, -1, 1.2, 1.62);
        for (let y = 0.5; y < 2; y += 0.17) lines([[-2.15, y, 1.665], [0.15, y, 1.665]], ink);
        door(0.95, 0.35, 1.61);
        window_(1.95, 1.3, 1.61);
        for (const z of [-0.7, 0.7]) side(2.61, 1.3, z);
        box(2.5, 0.12, 0.9, PLINTH, -1, 0.1, 2.1).rotation.x = 0.2;
      }
    ];

    const camera = new T.OrthographicCamera(-5.3, 5.3, 3.31, -3.31, 0.1, 60);
    camera.position.set(9, 8.4, 13);
    camera.lookAt(0.2, 1.25, 0);
    const items = list.querySelectorAll('li');
    builds.forEach((make, i) => {
      scene = new T.Scene();
      const sun = new T.DirectionalLight(0xfff2d6, 2.9);
      sun.position.set(3, 9, 7);
      sun.castShadow = true;
      sun.shadow.mapSize.set(2048, 2048);
      Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7 });
      scene.add(new T.HemisphereLight(0xeef4f2, 0x31566b, 2.2), sun);
      const ground = new T.Mesh(new T.PlaneGeometry(30, 30), new T.ShadowMaterial({ color: 0x031622, opacity: 0.4 }));
      ground.rotation.x = -Math.PI / 2;
      ground.receiveShadow = true;
      scene.add(ground);
      make();
      renderer.render(scene, camera);
      const img = new Image(1200, 750);
      img.alt = `3D view of a ${items[i].querySelector('h3').textContent.toLowerCase()}`;
      img.src = renderer.domElement.toDataURL();
      items[i].querySelector('svg').replaceWith(img);
    });
    renderer.dispose();
    renderer.forceContextLoss();
  }, { rootMargin: '600px' });
  watcher.observe(list);
})();
