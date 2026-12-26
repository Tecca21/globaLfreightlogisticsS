/**
 * Interactive 3D Freight Showcase powered by Three.js (r128)
 * Models: Cargo Aircraft · Shipping Vessel · Delivery Truck
 * Includes automatic CSS/SVG 3D fallback if WebGL or CDN script is unavailable.
 */

function renderFallbackSvg(mode) {
  if (mode === 'vessel') {
    return `<div class="css-3d-fallback">
      <svg class="fallback-aircraft" viewBox="0 0 280 150" fill="none">
        <path d="M22 92 L246 92 L262 72 L40 72 Z" fill="#0B2240" stroke="#94A3B8" stroke-width="2"/>
        <path d="M22 92 L38 112 L238 112 L262 72 L246 92 Z" fill="#F97316"/>
        <rect x="64" y="54" width="38" height="18" rx="2" fill="#E2E8F0"/>
        <rect x="106" y="54" width="38" height="18" rx="2" fill="#F97316"/>
        <rect x="148" y="54" width="38" height="18" rx="2" fill="#3B82F6"/>
        <rect x="106" y="34" width="38" height="18" rx="2" fill="#1E3A8A"/>
        <rect x="196" y="32" width="32" height="40" rx="3" fill="#F8FAFC"/>
        <rect x="200" y="38" width="24" height="8" rx="1" fill="#0B2240"/>
      </svg>
      <p style="font-size:0.82rem;color:#CBD5E1;margin-top:0.5rem;">Interactive 3D Vessel Preview</p>
    </div>`;
  }
  if (mode === 'truck') {
    return `<div class="css-3d-fallback">
      <svg class="fallback-aircraft" viewBox="0 0 280 150" fill="none">
        <rect x="26" y="42" width="150" height="62" rx="6" fill="#E2E8F0" stroke="#94A3B8" stroke-width="2"/>
        <rect x="26" y="76" width="150" height="10" fill="#F97316"/>
        <path d="M180 56 H224 L246 78 V104 H180 Z" fill="#0B2240" stroke="#CBD5E1" stroke-width="1.5"/>
        <path d="M192 62 H218 L234 78 H192 Z" fill="#93C5FD" opacity="0.8"/>
        <circle cx="66" cy="108" r="15" fill="#0F172A" stroke="#CBD5E1" stroke-width="4"/>
        <circle cx="148" cy="108" r="15" fill="#0F172A" stroke="#CBD5E1" stroke-width="4"/>
        <circle cx="216" cy="108" r="15" fill="#0F172A" stroke="#CBD5E1" stroke-width="4"/>
      </svg>
      <p style="font-size:0.82rem;color:#CBD5E1;margin-top:0.5rem;">Interactive 3D Fleet Preview</p>
    </div>`;
  }
  return `<div class="css-3d-fallback">
    <svg class="fallback-aircraft" viewBox="0 0 300 160" fill="none">
      <path d="M22 92 L248 64 C266 62 276 68 272 76 C268 83 248 90 220 94 L32 110 Z" fill="#E2E8F0"/>
      <path d="M108 82 L176 34 L198 38 L156 80 Z" fill="#CBD5E1"/>
      <path d="M126 98 L178 134 L196 130 L164 94 Z" fill="#94A3B8"/>
      <path d="M26 94 L44 58 L62 60 L54 92 Z" fill="#F97316"/>
      <ellipse cx="164" cy="106" rx="14" ry="8" fill="#0B2240" stroke="#F97316" stroke-width="2"/>
      <path d="M54 92 L248 68" stroke="#F97316" stroke-width="3.5" stroke-linecap="round"/>
    </svg>
    <p style="font-size:0.82rem;color:#CBD5E1;margin-top:0.5rem;">Interactive 3D Cargo Freighter Preview</p>
  </div>`;
}

function buildCargoAircraft(THREE) {
  const group = new THREE.Group();

  const silverMat = new THREE.MeshStandardMaterial({ color: 0xe6edf5, metalness: 0.65, roughness: 0.25 });
  const navyMat = new THREE.MeshStandardMaterial({ color: 0x0b2240, metalness: 0.45, roughness: 0.35 });
  const orangeMat = new THREE.MeshStandardMaterial({ color: 0xf97316, metalness: 0.3, roughness: 0.35 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.9, roughness: 0.1 });

  // Fuselage
  const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.38, 4.6, 28), silverMat);
  fuselage.rotation.z = Math.PI / 2;
  group.add(fuselage);

  // Nose cone
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 24), silverMat);
  nose.scale.set(1.55, 0.92, 0.92);
  nose.position.set(2.3, -0.02, 0);
  group.add(nose);

  // Cockpit visor
  const cockpit = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.14, 0.56), glassMat);
  cockpit.position.set(2.35, 0.18, 0);
  cockpit.rotation.z = -0.3;
  group.add(cockpit);

  // Tail cone
  const tailCone = new THREE.Mesh(new THREE.ConeGeometry(0.38, 1.35, 24), silverMat);
  tailCone.rotation.z = Math.PI / 2;
  tailCone.position.set(-2.95, 0.08, 0);
  group.add(tailCone);

  // Brand stripe
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(4.3, 0.09, 0.86), orangeMat);
  stripe.position.set(0.05, 0.05, 0);
  group.add(stripe);

  // Swept wings
  const wingShape = new THREE.BoxGeometry(1.15, 0.08, 5.8);
  const wings = new THREE.Mesh(wingShape, silverMat);
  wings.position.set(0.1, -0.1, 0);
  group.add(wings);

  // Winglets (orange)
  const wingletL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.65, 0.07), orangeMat);
  wingletL.position.set(-0.2, 0.22, 2.9);
  wingletL.rotation.x = 0.22;
  group.add(wingletL);
  const wingletR = wingletL.clone();
  wingletR.position.z = -2.9;
  wingletR.rotation.x = -0.22;
  group.add(wingletR);

  // Horizontal stabilizer
  const hStab = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.06, 2.1), silverMat);
  hStab.position.set(-2.75, 0.12, 0);
  group.add(hStab);

  // Vertical tail fin (navy + orange cap)
  const fin = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.25, 0.09), navyMat);
  fin.position.set(-2.75, 0.72, 0);
  fin.rotation.z = 0.28;
  group.add(fin);

  const finAccent = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.28, 0.11), orangeMat);
  finAccent.position.set(-2.92, 1.18, 0);
  finAccent.rotation.z = 0.28;
  group.add(finAccent);

  // Twin turbofan engines
  [-1.35, 1.35].forEach((z) => {
    const eng = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.92, 20), navyMat);
    eng.rotation.z = Math.PI / 2;
    eng.position.set(0.42, -0.34, z);
    group.add(eng);

    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.035, 10, 24), orangeMat);
    ring.rotation.y = Math.PI / 2;
    ring.position.set(0.88, -0.34, z);
    group.add(ring);
  });

  // Navigation beacon lights
  const beaconMat = new THREE.MeshBasicMaterial({ color: 0xf97316 });
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), beaconMat);
  beacon.position.set(0.2, 0.45, 0);
  group.add(beacon);

  group.rotation.y = -0.55;
  group.rotation.z = 0.09;
  return group;
}

function buildShippingVessel(THREE) {
  const group = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color: 0x0b2240, metalness: 0.4, roughness: 0.4 });
  const keelMat = new THREE.MeshStandardMaterial({ color: 0xf97316, metalness: 0.25, roughness: 0.45 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, metalness: 0.3, roughness: 0.35 });
  const cColors = [0xf97316, 0x1e40af, 0xe2e8f0, 0x334155, 0x0ea5e9];

  // Hull
  const hull = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.65, 1.45), hullMat);
  hull.position.set(0, -0.25, 0);
  group.add(hull);

  // Orange waterline
  const keel = new THREE.Mesh(new THREE.BoxGeometry(4.85, 0.2, 1.47), keelMat);
  keel.position.set(0, -0.62, 0);
  group.add(keel);

  // Bow wedge
  const bow = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.15, 4), hullMat);
  bow.rotation.z = -Math.PI / 2;
  bow.rotation.x = Math.PI / 4;
  bow.position.set(2.9, -0.25, 0);
  group.add(bow);

  // Bridge superstructure
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.35, 1.2), whiteMat);
  bridge.position.set(-1.55, 0.72, 0);
  group.add(bridge);

  const visor = new THREE.Mesh(
    new THREE.BoxGeometry(0.84, 0.18, 1.12),
    new THREE.MeshStandardMaterial({ color: 0x0b2240, metalness: 0.85, roughness: 0.15 })
  );
  visor.position.set(-1.53, 1.15, 0);
  group.add(visor);

  // Funnel
  const funnel = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.55, 0.38), keelMat);
  funnel.position.set(-1.82, 1.52, 0);
  group.add(funnel);

  // Stacked shipping containers
  let idx = 0;
  for (let x = -0.7; x <= 1.85; x += 0.62) {
    for (let z = -0.4; z <= 0.4; z += 0.4) {
      const levels = x > 1.3 ? 2 : 3;
      for (let y = 0; y < levels; y++) {
        const mat = new THREE.MeshStandardMaterial({
          color: cColors[(idx++) % cColors.length],
          metalness: 0.35,
          roughness: 0.45
        });
        const box = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.27, 0.35), mat);
        box.position.set(x, 0.22 + y * 0.29, z);
        group.add(box);
      }
    }
  }

  // Stylized ocean ring
  const water = new THREE.Mesh(
    new THREE.CylinderGeometry(3.5, 3.5, 0.05, 48),
    new THREE.MeshStandardMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.18, roughness: 0.2 })
  );
  water.position.y = -0.72;
  group.add(water);

  group.rotation.y = -0.5;
  return group;
}

function buildDeliveryTruck(THREE) {
  const group = new THREE.Group();
  const navyMat = new THREE.MeshStandardMaterial({ color: 0x0b2240, metalness: 0.55, roughness: 0.3 });
  const silverMat = new THREE.MeshStandardMaterial({ color: 0xe6edf5, metalness: 0.5, roughness: 0.28 });
  const orangeMat = new THREE.MeshStandardMaterial({ color: 0xf97316, metalness: 0.35, roughness: 0.35 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.85, roughness: 0.2 });

  // Trailer body
  const trailer = new THREE.Mesh(new THREE.BoxGeometry(3.45, 1.5, 1.25), silverMat);
  trailer.position.set(-0.75, 0.35, 0);
  group.add(trailer);

  // Orange brand stripe along trailer
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(3.48, 0.22, 1.28), orangeMat);
  stripe.position.set(-0.75, 0.12, 0);
  group.add(stripe);

  // Cab
  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.25, 1.2), navyMat);
  cab.position.set(1.68, 0.22, 0);
  group.add(cab);

  // Windscreen
  const glass = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.5, 1.05),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.9, roughness: 0.1 })
  );
  glass.position.set(2.2, 0.42, 0);
  group.add(glass);

  // Headlights
  [-0.4, 0.4].forEach((z) => {
    const light = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.14, 0.2),
      new THREE.MeshBasicMaterial({ color: 0xfef08a })
    );
    light.position.set(2.26, -0.15, z);
    group.add(light);
  });

  // Wheels
  const wheelX = [-1.9, -1.2, 1.6];
  wheelX.forEach((x) => {
    [-0.65, 0.65].forEach((z) => {
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.2, 20), tireMat);
      tire.rotation.x = Math.PI / 2;
      tire.position.set(x, -0.5, z);
      group.add(tire);

      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.22, 14), rimMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.set(x, -0.5, z);
      group.add(rim);
    });
  });

  // Chassis bar
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.14, 0.9), navyMat);
  chassis.position.set(-0.2, -0.45, 0);
  group.add(chassis);

  // Highway strip beneath truck
  const road = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 0.06, 2.2),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9 })
  );
  road.position.set(0, -0.85, 0);
  group.add(road);

  group.rotation.y = -0.55;
  return group;
}

export function mountThreeShowcase(container, initialMode = 'aircraft') {
  if (!container) return { setMode() {}, destroy() {} };
  let currentMode = initialMode;
  let rafId = null;
  let destroyed = false;

  const THREE = window.THREE;
  if (!THREE) {
    container.innerHTML = renderFallbackSvg(currentMode);
    return {
      setMode(mode) {
        currentMode = mode;
        container.innerHTML = renderFallbackSvg(mode);
      },
      destroy() {
        destroyed = true;
      }
    };
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch {
    container.innerHTML = renderFallbackSvg(currentMode);
    return {
      setMode(mode) {
        currentMode = mode;
        container.innerHTML = renderFallbackSvg(mode);
      },
      destroy() {
        destroyed = true;
      }
    };
  }

  const width = Math.max(container.clientWidth || 460, 260);
  const height = Math.max(container.clientHeight || 340, 260);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
  camera.position.set(0, 1.8, 7.2);

  // Studio Lighting
  const ambient = new THREE.AmbientLight(0xdbeafe, 0.9);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.5);
  keyLight.position.set(6, 9, 7);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xf97316, 0.95);
  rimLight.position.set(-7, 3, -5);
  scene.add(rimLight);

  const fillLight = new THREE.PointLight(0x38bdf8, 0.85, 18);
  fillLight.position.set(0, -3, 5);
  scene.add(fillLight);

  // Background Orbital Globe Grid Ring
  const orbitRing = new THREE.Mesh(
    new THREE.TorusGeometry(3.4, 0.015, 8, 80),
    new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.45 })
  );
  orbitRing.rotation.x = Math.PI / 2.2;
  orbitRing.position.y = -0.35;
  scene.add(orbitRing);

  const orbitRing2 = new THREE.Mesh(
    new THREE.TorusGeometry(2.85, 0.01, 8, 72),
    new THREE.MeshBasicMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.25 })
  );
  orbitRing2.rotation.x = Math.PI / 1.9;
  orbitRing2.rotation.y = 0.4;
  scene.add(orbitRing2);

  // Floating subtle particles
  const pCount = 90;
  const pPositions = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    pPositions[i * 3] = (Math.random() - 0.5) * 12;
    pPositions[i * 3 + 1] = (Math.random() - 0.5) * 6;
    pPositions[i * 3 + 2] = (Math.random() - 0.5) * 8;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
  const particles = new THREE.Points(
    pGeo,
    new THREE.PointsMaterial({ color: 0xe2e8f0, size: 0.045, transparent: true, opacity: 0.55 })
  );
  scene.add(particles);

  let activeModel = null;
  function loadModel(mode) {
    if (activeModel) scene.remove(activeModel);
    if (mode === 'vessel') activeModel = buildShippingVessel(THREE);
    else if (mode === 'truck') activeModel = buildDeliveryTruck(THREE);
    else activeModel = buildCargoAircraft(THREE);
    scene.add(activeModel);
  }
  loadModel(currentMode);

  // Pointer drag interaction
  let dragging = false;
  let lastX = 0;
  let targetRotY = -0.55;
  let currentRotY = -0.55;
  const onDown = (e) => {
    dragging = true;
    lastX = e.clientX || e.touches?.[0]?.clientX || 0;
  };
  const onMove = (e) => {
    if (!dragging) return;
    const x = e.clientX || e.touches?.[0]?.clientX || 0;
    targetRotY += (x - lastX) * 0.012;
    lastX = x;
  };
  const onUp = () => { dragging = false; };

  container.addEventListener('pointerdown', onDown);
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);

  const onResize = () => {
    if (destroyed) return;
    const w = Math.max(container.clientWidth || 460, 260);
    const h = Math.max(container.clientHeight || 340, 260);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  window.addEventListener('resize', onResize);

  const clock = new THREE.Clock();
  const animate = () => {
    if (destroyed) return;
    rafId = requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    if (!dragging) {
      targetRotY += 0.0028;
    }
    currentRotY += (targetRotY - currentRotY) * 0.08;

    if (activeModel) {
      activeModel.rotation.y = currentRotY;
      activeModel.position.y = Math.sin(t * 1.4) * 0.14;
      if (currentMode === 'aircraft') {
        activeModel.rotation.z = 0.07 + Math.sin(t * 1.1) * 0.04;
      } else if (currentMode === 'vessel') {
        activeModel.rotation.z = Math.sin(t * 1.2) * 0.03;
      }
    }
    orbitRing.rotation.z = t * 0.12;
    orbitRing2.rotation.z = -t * 0.09;
    particles.rotation.y = t * 0.02;

    renderer.render(scene, camera);
  };
  animate();

  return {
    setMode(mode) {
      currentMode = mode;
      loadModel(mode);
    },
    destroy() {
      destroyed = true;
      if (rafId) cancelAnimationFrame(rafId);
      container.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
    }
  };
}
