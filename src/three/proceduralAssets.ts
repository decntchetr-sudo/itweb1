import * as THREE from 'three';

export interface SceneZones {
  root: THREE.Group;
  chaosGroup: THREE.Group;
  chaosNodes: THREE.Group[];
  chaosShards: THREE.InstancedMesh;
  chaosShardSeeds: Float32Array;
  chaosAlertStrips: THREE.MeshStandardMaterial[];
  chaosParticles: THREE.Points;

  towerGroup: THREE.Group;
  costRings: THREE.Mesh[];
  costRingSatellites: THREE.Group[];

  portalGroup: THREE.Group;
  portalInnerRing: THREE.Mesh;
  portalChevronRing: THREE.Group;

  virtualCoreGroup: THREE.Group;
  coreCrystal: THREE.Mesh;
  coreGimbals: THREE.Mesh[];
  clientNodes: THREE.Group[];
  pulsePackets: THREE.Mesh[];
  packetCurves: THREE.CatmullRomCurve3[];

  shieldsGroup: THREE.Group;
  shieldPlates: THREE.Group[];
  shieldRings: THREE.Mesh[];
  harmonyOrbs: THREE.InstancedMesh;

  commandGroup: THREE.Group;
  domeWireframe: THREE.LineSegments;
  domeShell: THREE.Mesh;
  hubRings: THREE.Mesh[];
  defenseSatellites: THREE.Group[];

  ambientStars: THREE.Points;
  disposables: {
    geometries: THREE.BufferGeometry[];
    materials: THREE.Material[];
    textures: THREE.Texture[];
  };
}

function createGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.22, 'rgba(255,255,255,0.75)');
  grad.addColorStop(0.55, 'rgba(255,255,255,0.18)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCyberGridTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#040814';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle sub-grid
  ctx.strokeStyle = 'rgba(0, 240, 255, 0.12)';
  ctx.lineWidth = 1;
  const subStep = 64;
  for (let i = 0; i <= 512; i += subStep) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  // Major grid border
  ctx.strokeStyle = 'rgba(0, 240, 255, 0.42)';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(0, 0, 512, 512);

  // Intersection dot
  ctx.fillStyle = 'rgba(16, 185, 129, 0.7)';
  ctx.fillRect(0, 0, 5, 5);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 124);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.85)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.35)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createHexShape(radius: number): THREE.Shape {
  const shape = new THREE.Shape();
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2 - Math.PI / 6;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

export function buildScrollyScene(
  isSoftwareGl: boolean,
  maxAnisotropy: number
): SceneZones {
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    textures.push(t);
    return t;
  };

  const glowTex = trackTex(createGlowTexture());
  const gridTex = trackTex(createCyberGridTexture(maxAnisotropy));
  const shadowTex = trackTex(createContactShadowTexture());

  const root = new THREE.Group();

  // Shared materials with calibrated roughness/metalness contrast
  const darkChassisMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.42,
      metalness: 0.82,
    })
  );
  const brushedSteelMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x334155,
      roughness: 0.2,
      metalness: 0.94,
      anisotropy: 0.75,
    })
  );
  const matteSlateMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x161f33,
      roughness: 0.78,
      metalness: 0.18,
    })
  );
  const contactShadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.55,
    })
  );

  // ============================================================================
  // CHAPTER 1: THE CHAOS WITHOUT IT (Center around 0, 0, 0)
  // ============================================================================
  const chaosGroup = new THREE.Group();
  chaosGroup.position.set(0.6, 0, 0);
  root.add(chaosGroup);

  const chaosNodes: THREE.Group[] = [];
  const chaosAlertStrips: THREE.MeshStandardMaterial[] = [];

  const rackBodyGeo = trackGeo(new THREE.BoxGeometry(1.1, 1.9, 0.95));
  const rackBezelGeo = trackGeo(new THREE.BoxGeometry(1.16, 0.16, 1.0));
  const rackTrayGeo = trackGeo(new THREE.BoxGeometry(0.92, 0.22, 0.85));
  const alertStripGeo = trackGeo(new THREE.BoxGeometry(0.76, 0.045, 0.05));
  const cageGeo = trackGeo(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.45, 2.25, 1.3)));

  const nodeConfigs = [
    { pos: new THREE.Vector3(-1.3, 0.2, 0.6), rot: new THREE.Euler(0.18, 0.42, -0.22) },
    { pos: new THREE.Vector3(1.15, 0.85, -0.9), rot: new THREE.Euler(-0.24, -0.5, 0.18) },
    { pos: new THREE.Vector3(0.25, -0.85, 1.2), rot: new THREE.Euler(0.32, 0.15, 0.28) },
  ];

  nodeConfigs.forEach((cfg, idx) => {
    const node = new THREE.Group();
    node.position.copy(cfg.pos);
    node.rotation.copy(cfg.rot);

    // 1. Primary chassis
    const body = new THREE.Mesh(rackBodyGeo, darkChassisMat);
    node.add(body);

    // 2. Top/bottom steel bezels
    const topCap = new THREE.Mesh(rackBezelGeo, brushedSteelMat);
    topCap.position.y = 0.95;
    const botCap = new THREE.Mesh(rackBezelGeo, brushedSteelMat);
    botCap.position.y = -0.95;
    node.add(topCap, botCap);

    // 3. Skewed jammed server trays
    for (let t = 0; t < 4; t++) {
      const tray = new THREE.Mesh(rackTrayGeo, matteSlateMat);
      tray.position.set(t % 2 === 0 ? 0.05 : -0.06, -0.55 + t * 0.37, 0.08 + t * 0.02);
      tray.rotation.y = (t - 1.5) * 0.07;
      node.add(tray);

      const alertMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xef4444,
          emissive: 0xef4444,
          emissiveIntensity: 2.0 + idx * 0.3,
          roughness: 0.3,
          metalness: 0.2,
        })
      );
      chaosAlertStrips.push(alertMat);
      const strip = new THREE.Mesh(alertStripGeo, alertMat);
      strip.position.set(0, -0.55 + t * 0.37, 0.52);
      node.add(strip);
    }

    // 4. Red wireframe glitch cage
    const cageMat = trackMat(
      new THREE.LineBasicMaterial({
        color: 0xef4444,
        transparent: true,
        opacity: 0.52,
      })
    );
    const cage = new THREE.LineSegments(cageGeo, cageMat);
    node.add(cage);

    chaosGroup.add(node);
    chaosNodes.push(node);
  });

  // Scattered warning cubes (InstancedMesh)
  const shardCount = 48;
  const shardGeo = trackGeo(new THREE.BoxGeometry(0.28, 0.28, 0.28));
  const shardMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0x991b1b,
      emissiveIntensity: 0.9,
      roughness: 0.35,
      metalness: 0.6,
    })
  );
  const chaosShards = new THREE.InstancedMesh(shardGeo, shardMat, shardCount);
  chaosShards.frustumCulled = false;

  const chaosShardSeeds = new Float32Array(shardCount * 4);
  const dummy = new THREE.Object3D();
  const cColor = new THREE.Color();
  for (let i = 0; i < shardCount; i++) {
    const angle = (i / shardCount) * Math.PI * 2 + (i % 3) * 0.4;
    const radius = 2.1 + (i % 7) * 0.45;
    const y = ((i % 9) - 4) * 0.55;
    chaosShardSeeds[i * 4] = angle;
    chaosShardSeeds[i * 4 + 1] = radius;
    chaosShardSeeds[i * 4 + 2] = y;
    chaosShardSeeds[i * 4 + 3] = 0.65 + (i % 5) * 0.22;

    dummy.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
    dummy.rotation.set(i * 0.5, i * 0.3, 0);
    dummy.scale.setScalar(chaosShardSeeds[i * 4 + 3]);
    dummy.updateMatrix();
    chaosShards.setMatrixAt(i, dummy.matrix);

    cColor.setHex(i % 4 === 0 ? 0xf97316 : 0xef4444);
    chaosShards.setColorAt(i, cColor);
  }
  chaosShards.instanceMatrix.needsUpdate = true;
  if (chaosShards.instanceColor) chaosShards.instanceColor.needsUpdate = true;
  chaosShards.computeBoundingSphere();
  chaosGroup.add(chaosShards);

  // Chaotic red particle cloud
  const chaosParticleCount = 260;
  const cpGeo = trackGeo(new THREE.BufferGeometry());
  const cpPos = new Float32Array(chaosParticleCount * 3);
  for (let i = 0; i < chaosParticleCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const r = 1.2 + Math.random() * 4.8;
    cpPos[i * 3] = Math.cos(theta) * r;
    cpPos[i * 3 + 1] = (Math.random() - 0.5) * 5.2;
    cpPos[i * 3 + 2] = Math.sin(theta) * r;
  }
  cpGeo.setAttribute('position', new THREE.BufferAttribute(cpPos, 3));
  const cpMat = trackMat(
    new THREE.PointsMaterial({
      size: 0.24,
      map: glowTex,
      color: 0xef4444,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const chaosParticles = new THREE.Points(cpGeo, cpMat);
  chaosGroup.add(chaosParticles);

  // ============================================================================
  // CHAPTER 2: THE AGENCY OVERHEAD TRAP (Centered around 14, -1.5, -18)
  // ============================================================================
  const towerGroup = new THREE.Group();
  towerGroup.position.set(14, -1.8, -18);
  root.add(towerGroup);

  // Ground contact shadow
  const towerShadow = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(11, 11)), contactShadowMat);
  towerShadow.rotation.x = -Math.PI / 2;
  towerShadow.position.y = 0.02;
  towerGroup.add(towerShadow);

  // 1. Heavy octagonal plinth
  const plinth = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(3.2, 3.6, 0.9, 8)),
    matteSlateMat
  );
  plinth.position.y = 0.45;
  towerGroup.add(plinth);

  // 2. Three stacked monolithic corporate tiers
  const tierWidths = [
    { w: 3.3, h: 2.2, y: 2.0 },
    { w: 2.75, h: 2.4, y: 4.3 },
    { w: 2.2, h: 2.2, y: 6.6 },
  ];
  const redBandMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xdc2626,
      emissiveIntensity: 1.55,
      roughness: 0.25,
      metalness: 0.4,
    })
  );

  tierWidths.forEach((t) => {
    const core = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(t.w, t.h, t.w)),
      darkChassisMat
    );
    core.position.y = t.y;
    towerGroup.add(core);

    // Overhead window/cost bands
    for (let b = -1; b <= 1; b++) {
      const band = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(t.w + 0.08, 0.1, t.w + 0.08)),
        redBandMat
      );
      band.position.y = t.y + b * 0.58;
      towerGroup.add(band);
    }
  });

  // 3. Four structural steel buttresses
  const ribGeo = trackGeo(new THREE.BoxGeometry(0.28, 7.3, 0.28));
  const ribOffsets = [
    [1.65, 1.65],
    [-1.65, 1.65],
    [1.65, -1.65],
    [-1.65, -1.65],
  ];
  ribOffsets.forEach(([rx, rz]) => {
    const rib = new THREE.Mesh(ribGeo, brushedSteelMat);
    rib.position.set(rx, 4.1, rz);
    towerGroup.add(rib);
  });

  // 4. Crown cap & heavy spire
  const crown = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.9, 1.6, 1.1, 4)),
    brushedSteelMat
  );
  crown.rotation.y = Math.PI / 4;
  crown.position.y = 8.25;
  towerGroup.add(crown);

  const spire = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.06, 0.18, 2.2, 8)),
    redBandMat
  );
  spire.position.y = 9.8;
  towerGroup.add(spire);

  // Orbiting Red Cost Rings
  const costRings: THREE.Mesh[] = [];
  const costRingSatellites: THREE.Group[] = [];
  const ringConfigs = [
    { r: 3.4, tube: 0.075, y: 2.3, tiltX: 0.22, tiltZ: -0.14 },
    { r: 4.1, tube: 0.09, y: 4.4, tiltX: -0.18, tiltZ: 0.26 },
    { r: 3.7, tube: 0.07, y: 6.4, tiltX: 0.28, tiltZ: 0.12 },
  ];
  const ringMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xef4444,
      emissiveIntensity: 1.7,
      roughness: 0.25,
      metalness: 0.7,
    })
  );
  const satGeo = trackGeo(new THREE.OctahedronGeometry(0.22, 0));

  ringConfigs.forEach((rc) => {
    const pivot = new THREE.Group();
    pivot.position.y = rc.y;
    pivot.rotation.set(rc.tiltX, 0, rc.tiltZ);

    const ring = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(rc.r, rc.tube, 14, 72)), ringMat);
    ring.rotation.x = Math.PI / 2;
    pivot.add(ring);

    for (let s = 0; s < 3; s++) {
      const a = (s / 3) * Math.PI * 2;
      const sat = new THREE.Mesh(satGeo, ringMat);
      sat.position.set(Math.cos(a) * rc.r, 0, Math.sin(a) * rc.r);
      pivot.add(sat);
    }

    towerGroup.add(pivot);
    costRings.push(ring);
    costRingSatellites.push(pivot);
  });

  // ============================================================================
  // CHAPTER 3: VIRTUAL IT WORLD — PORTAL + DIRECT CYBER-GRID (Portal z=-34, Core z=-46)
  // ============================================================================
  const portalGroup = new THREE.Group();
  portalGroup.position.set(0, 1.8, -34);
  root.add(portalGroup);

  const cyanGlowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x00f0ff,
      emissive: 0x00f0ff,
      emissiveIntensity: 2.1,
      roughness: 0.18,
      metalness: 0.4,
    })
  );

  // Outer portal frame
  const portalOuter = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(3.8, 0.22, 16, 8)),
    brushedSteelMat
  );
  portalGroup.add(portalOuter);

  const portalInnerRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(3.35, 0.08, 16, 72)),
    cyanGlowMat
  );
  portalGroup.add(portalInnerRing);

  const portalChevronRing = new THREE.Group();
  const chevronGeo = trackGeo(new THREE.BoxGeometry(0.26, 0.55, 0.18));
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    const chev = new THREE.Mesh(chevronGeo, cyanGlowMat);
    chev.position.set(Math.cos(angle) * 3.56, Math.sin(angle) * 3.56, 0);
    chev.rotation.z = angle;
    portalChevronRing.add(chev);
  }
  portalGroup.add(portalChevronRing);

  // Virtual Core & Direct Client Grid (Centered at 0, 0, -48)
  const virtualCoreGroup = new THREE.Group();
  virtualCoreGroup.position.set(0.8, -0.4, -48);
  root.add(virtualCoreGroup);

  // Clean cyber-grid floor (with polygonOffset to prevent z-fighting)
  const gridFloorMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: gridTex,
      roughness: 0.65,
      metalness: 0.25,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const gridFloor = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(24, 24)), gridFloorMat);
  gridFloor.rotation.x = -Math.PI / 2;
  gridFloor.position.y = -0.02;
  virtualCoreGroup.add(gridFloor);

  // Central Senior Architect Core (6-part composite)
  const corePedestal = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(1.1, 1.45, 0.45, 6)),
    darkChassisMat
  );
  corePedestal.position.y = 0.22;
  virtualCoreGroup.add(corePedestal);

  const corePedestalTrim = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(1.22, 0.04, 12, 48)),
    cyanGlowMat
  );
  corePedestalTrim.rotation.x = Math.PI / 2;
  corePedestalTrim.position.y = 0.46;
  virtualCoreGroup.add(corePedestalTrim);

  const coreCrystal = new THREE.Mesh(
    trackGeo(new THREE.OctahedronGeometry(0.82, 0)),
    trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x00f0ff,
        emissive: 0x0891b2,
        emissiveIntensity: 1.4,
        roughness: 0.1,
        metalness: 0.2,
        clearcoat: 1.0,
      })
    )
  );
  coreCrystal.position.y = 1.9;
  virtualCoreGroup.add(coreCrystal);

  const coreGimbals: THREE.Mesh[] = [];
  const gimbalRadii = [1.25, 1.55];
  gimbalRadii.forEach((gr, idx) => {
    const gimbal = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(gr, 0.045, 12, 64)),
      idx === 0 ? cyanGlowMat : brushedSteelMat
    );
    gimbal.position.y = 1.9;
    gimbal.rotation.set(idx * 0.8, idx * 0.6, 0);
    virtualCoreGroup.add(gimbal);
    coreGimbals.push(gimbal);
  });

  // 6 Direct Client Nodes connected directly to Core (zero middlemen)
  const clientNodes: THREE.Group[] = [];
  const pulsePackets: THREE.Mesh[] = [];
  const packetCurves: THREE.CatmullRomCurve3[] = [];
  const packetGeo = trackGeo(new THREE.SphereGeometry(0.1, 12, 12));
  const emeraldGlowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x10b981,
      emissiveIntensity: 1.85,
      roughness: 0.2,
      metalness: 0.35,
    })
  );

  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const dist = 4.6;
    const nx = Math.cos(angle) * dist;
    const nz = Math.sin(angle) * dist;

    const client = new THREE.Group();
    client.position.set(nx, 0, nz);

    const cBase = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.45, 0.58, 0.25, 6)),
      matteSlateMat
    );
    cBase.position.y = 0.125;
    client.add(cBase);

    const cTower = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.44, 0.68, 0.44)),
      darkChassisMat
    );
    cTower.position.y = 0.6;
    client.add(cTower);

    const cCap = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.48, 0.08, 0.48)),
      cyanGlowMat
    );
    cCap.position.y = 0.96;
    client.add(cCap);

    virtualCoreGroup.add(client);
    clientNodes.push(client);

    // Direct Fiber Tube Link from Core to Client
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.65, 0),
      new THREE.Vector3(nx * 0.48, 0.42, nz * 0.48),
      new THREE.Vector3(nx, 0.62, nz),
    ]);
    packetCurves.push(curve);

    const tube = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(curve, 24, 0.032, 8, false)),
      cyanGlowMat
    );
    virtualCoreGroup.add(tube);

    const packet = new THREE.Mesh(packetGeo, emeraldGlowMat);
    virtualCoreGroup.add(packet);
    pulsePackets.push(packet);
  }

  // ============================================================================
  // CHAPTER 4: THE 90% COST REVOLUTION — HARMONIC SHIELDS (-12, 1.2, -68)
  // ============================================================================
  const shieldsGroup = new THREE.Group();
  shieldsGroup.position.set(-11.2, 1.2, -68);
  root.add(shieldsGroup);

  const hexOuterShape = createHexShape(1.35);
  const shieldExtrudeGeo = trackGeo(
    new THREE.ExtrudeGeometry(hexOuterShape, {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.05,
      bevelSegments: 2,
    })
  );
  shieldExtrudeGeo.center();

  const shieldRimGeo = trackGeo(new THREE.EdgesGeometry(shieldExtrudeGeo, 15));
  const shieldGlassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x10b981,
      emissive: 0x047857,
      emissiveIntensity: 0.75,
      roughness: 0.15,
      metalness: 0.2,
      transparent: true,
      opacity: isSoftwareGl ? 0.55 : 0.78,
      clearcoat: 1.0,
      depthWrite: false,
    })
  );
  const shieldEdgeMat = trackMat(
    new THREE.LineBasicMaterial({
      color: 0x34d399,
      transparent: true,
      opacity: 0.9,
    })
  );

  // Central Harmonic Core Crystal
  const shieldCore = new THREE.Mesh(
    trackGeo(new THREE.IcosahedronGeometry(0.95, 0)),
    emeraldGlowMat
  );
  shieldsGroup.add(shieldCore);

  const shieldPlates: THREE.Group[] = [];
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const plate = new THREE.Group();
    plate.position.set(Math.cos(a) * 2.55, Math.sin(a * 2) * 0.35, Math.sin(a) * 2.55);
    plate.lookAt(0, 0, 0);

    const hexBody = new THREE.Mesh(shieldExtrudeGeo, shieldGlassMat);
    const hexWire = new THREE.LineSegments(shieldRimGeo, shieldEdgeMat);
    const hexTrim = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.45, 0.04, 10, 6)),
      cyanGlowMat
    );
    hexTrim.position.z = 0.14;
    plate.add(hexBody, hexWire, hexTrim);

    shieldsGroup.add(plate);
    shieldPlates.push(plate);
  }

  const shieldRings: THREE.Mesh[] = [];
  const sRingRadii = [2.1, 3.15];
  sRingRadii.forEach((sr, idx) => {
    const ring = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(sr, 0.045, 12, 72)),
      idx === 0 ? emeraldGlowMat : cyanGlowMat
    );
    ring.rotation.set(idx === 0 ? 0.65 : -0.55, 0.3, 0);
    shieldsGroup.add(ring);
    shieldRings.push(ring);
  });

  // 24 Instanced Harmony Orbs orbiting peacefully
  const orbCount = 24;
  const harmonyOrbs = new THREE.InstancedMesh(
    trackGeo(new THREE.SphereGeometry(0.12, 12, 12)),
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0x10b981,
        emissiveIntensity: 1.5,
        roughness: 0.2,
      })
    ),
    orbCount
  );
  harmonyOrbs.frustumCulled = false;
  for (let i = 0; i < orbCount; i++) {
    cColor.setHex(i % 2 === 0 ? 0x10b981 : 0x00f0ff);
    harmonyOrbs.setColorAt(i, cColor);
  }
  if (harmonyOrbs.instanceColor) harmonyOrbs.instanceColor.needsUpdate = true;
  shieldsGroup.add(harmonyOrbs);

  // ============================================================================
  // CHAPTER 5: VIRTUAL IT COMMAND CENTER DOME (0, -1.5, -90)
  // ============================================================================
  const commandGroup = new THREE.Group();
  commandGroup.position.set(1.0, -1.8, -90);
  root.add(commandGroup);

  const hubShadow = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(14, 14)), contactShadowMat);
  hubShadow.rotation.x = -Math.PI / 2;
  hubShadow.position.y = 0.02;
  commandGroup.add(hubShadow);

  // Command Floor Deck
  const deck = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(5.6, 6.1, 0.35, 32)),
    matteSlateMat
  );
  deck.position.y = 0.175;
  commandGroup.add(deck);

  const deckGlowRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(5.55, 0.06, 12, 80)),
    cyanGlowMat
  );
  deckGlowRing.rotation.x = Math.PI / 2;
  deckGlowRing.position.y = 0.38;
  commandGroup.add(deckGlowRing);

  // Central Sleek Command Hub (composite)
  const hubBase = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(1.5, 2.0, 0.7, 12)),
    darkChassisMat
  );
  hubBase.position.y = 0.7;
  commandGroup.add(hubBase);

  const hubPillar = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.62, 0.85, 2.6, 12)),
    brushedSteelMat
  );
  hubPillar.position.y = 2.1;
  commandGroup.add(hubPillar);

  const hubCore = new THREE.Mesh(
    trackGeo(new THREE.OctahedronGeometry(0.75, 1)),
    cyanGlowMat
  );
  hubCore.position.y = 3.9;
  commandGroup.add(hubCore);

  const hubRings: THREE.Mesh[] = [];
  for (let r = 0; r < 3; r++) {
    const hRing = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.35 + r * 0.45, 0.04, 12, 64)),
      r === 1 ? emeraldGlowMat : cyanGlowMat
    );
    hRing.rotation.x = Math.PI / 2;
    hRing.position.y = 1.45 + r * 0.75;
    commandGroup.add(hRing);
    hubRings.push(hRing);
  }

  // 4 Radial Command Pylons
  for (let p = 0; p < 4; p++) {
    const a = (p / 4) * Math.PI * 2 + Math.PI / 4;
    const pylon = new THREE.Group();
    pylon.position.set(Math.cos(a) * 3.4, 0.35, Math.sin(a) * 3.4);
    pylon.lookAt(0, 0.35, 0);

    const pBody = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.55, 1.35, 0.42)),
      darkChassisMat
    );
    pBody.position.y = 0.675;
    const pScreen = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.42, 0.55, 0.05)),
      p % 2 === 0 ? cyanGlowMat : emeraldGlowMat
    );
    pScreen.position.set(0, 0.95, 0.22);
    pylon.add(pBody, pScreen);
    commandGroup.add(pylon);
  }

  // Panoramic Protective Digital Dome
  const domeGeo = trackGeo(new THREE.IcosahedronGeometry(5.55, 2));
  const domeWireGeo = trackGeo(new THREE.WireframeGeometry(domeGeo));
  const domeWireframe = new THREE.LineSegments(
    domeWireGeo,
    trackMat(
      new THREE.LineBasicMaterial({
        color: 0x00f0ff,
        transparent: true,
        opacity: 0.32,
      })
    )
  );
  domeWireframe.position.y = 0.35;
  commandGroup.add(domeWireframe);

  const domeShell = new THREE.Mesh(
    domeGeo,
    trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x0891b2,
        emissive: 0x042f2e,
        emissiveIntensity: 0.35,
        roughness: 0.1,
        metalness: 0.1,
        transparent: true,
        opacity: isSoftwareGl ? 0.14 : 0.18,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    )
  );
  domeShell.renderOrder = 5;
  domeShell.position.y = 0.35;
  commandGroup.add(domeShell);

  // Defense Satellites orbiting dome
  const defenseSatellites: THREE.Group[] = [];
  for (let s = 0; s < 3; s++) {
    const satPivot = new THREE.Group();
    satPivot.position.y = 2.6;
    satPivot.rotation.set(s * 0.45, (s * Math.PI * 2) / 3, 0.25);

    const satPod = new THREE.Mesh(
      trackGeo(new THREE.OctahedronGeometry(0.24, 0)),
      emeraldGlowMat
    );
    satPod.position.set(6.2, 0, 0);
    satPivot.add(satPod);
    commandGroup.add(satPivot);
    defenseSatellites.push(satPivot);
  }

  // ============================================================================
  // AMBIENT CORRIDOR DATA STARS
  // ============================================================================
  const starCount = 480;
  const starGeo = trackGeo(new THREE.BufferGeometry());
  const starPos = new Float32Array(starCount * 3);
  const starColors = new Float32Array(starCount * 3);
  const c1 = new THREE.Color(0x00f0ff);
  const c2 = new THREE.Color(0x10b981);
  const c3 = new THREE.Color(0x64748b);

  for (let i = 0; i < starCount; i++) {
    starPos[i * 3] = (Math.random() - 0.5) * 48;
    starPos[i * 3 + 1] = (Math.random() - 0.5) * 26;
    starPos[i * 3 + 2] = 14 - Math.random() * 124;

    const pick = i % 5 === 0 ? c1 : i % 7 === 0 ? c2 : c3;
    starColors[i * 3] = pick.r;
    starColors[i * 3 + 1] = pick.g;
    starColors[i * 3 + 2] = pick.b;
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
  const starMat = trackMat(
    new THREE.PointsMaterial({
      size: 0.18,
      map: glowTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const ambientStars = new THREE.Points(starGeo, starMat);
  root.add(ambientStars);

  return {
    root,
    chaosGroup,
    chaosNodes,
    chaosShards,
    chaosShardSeeds,
    chaosAlertStrips,
    chaosParticles,
    towerGroup,
    costRings,
    costRingSatellites,
    portalGroup,
    portalInnerRing,
    portalChevronRing,
    virtualCoreGroup,
    coreCrystal,
    coreGimbals,
    clientNodes,
    pulsePackets,
    packetCurves,
    shieldsGroup,
    shieldPlates,
    shieldRings,
    harmonyOrbs,
    commandGroup,
    domeWireframe,
    domeShell,
    hubRings,
    defenseSatellites,
    ambientStars,
    disposables: {
      geometries,
      materials,
      textures,
    },
  };
}
