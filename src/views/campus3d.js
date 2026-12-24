// View 1: Real VPPCOE&VA 3D Campus Model + Exact Blueprint Floor Cutaway (Three.js)
// Exterior modeled directly from the official VPPCOE&VA aerial reference photo (pvppcoe.ac.in):
//   - Warm cream/sandstone concrete (G + 6 floors), horizontal chajja ledges & dark ribbon windows
//   - Iconic Right Wing crimson 4-line signage & teal ground-floor sloped awning
//   - Left Wing stairwell tower & rooftop dark-blue solar PV array
//   - Central recessed entrance courtyard, rear bright-blue metal shed roof, Right Wing white water tanks
//   - Green lawn with multicolored curb, diagonal walkway, and reddish-brown sports ground
// Interior cutaway (G–6) reveals the exact blueprint rooms from blueprintLayout.js (CE/2828/BPES/AL)!

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { FLOORS, DESTINATIONS, QR_POLES } from '../data/campusData.js';
import { FLOOR_HEIGHT, CAT_COLORS, WING_FRAMES, FLOOR_ROOMS } from '../data/blueprintLayout.js';

const CREAM_HEX = 0xe1dacd;
const CREAM_DARK_HEX = 0xcfc6b6;
const GLASS_HEX = 0x26323f;
const AWNING_TEAL = 0x3b7d85;
const SIGN_RED = '#7c2023';
const SOLAR_BLUE = 0x1e3a5f;
const SHED_BLUE = 0x4b8ec2;

// Generates crisp facade texture with horizontal concrete spandrels, dark ribbon windows & vertical mullions
function createFacadeTexture({ floors = 7, bays = 5, signageLines = null, hasGroundCanopy = false }) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 768;
  const ctx = c.getContext('2d');

  // Warm cream sandstone concrete base
  ctx.fillStyle = '#E1DACD';
  ctx.fillRect(0, 0, c.width, c.height);

  // Subtle horizontal concrete texture variation
  const floorH = c.height / floors;
  const bayW = c.width / bays;

  for (let f = 0; f < floors; f++) {
    const yTop = f * floorH;
    const isGround = f === floors - 1;

    // Slight shadow band under each projecting concrete spandrel/chajja
    ctx.fillStyle = '#CFC6B6';
    ctx.fillRect(0, yTop + floorH * 0.34, c.width, 10);

    // Dark-tinted horizontal ribbon windows per bay
    for (let b = 0; b < bays; b++) {
      const bx = b * bayW + 14;
      const bw = bayW - 28;
      const wy = yTop + floorH * (isGround ? 0.25 : 0.42);
      const wh = floorH * (isGround ? 0.65 : 0.46);

      if (hasGroundCanopy && isGround) {
        ctx.fillStyle = '#2A3A44';
        ctx.fillRect(bx, wy, bw, wh);
      } else {
        ctx.fillStyle = '#273340';
        ctx.fillRect(bx, wy, bw, wh);
        // Subtle sky reflection sheen
        const g = ctx.createLinearGradient(0, wy, 0, wy + wh);
        g.addColorStop(0, 'rgba(180,210,235,0.22)');
        g.addColorStop(1, 'rgba(15,23,42,0.12)');
        ctx.fillStyle = g;
        ctx.fillRect(bx, wy, bw, wh);
      }

      // Vertical window mullions
      ctx.fillStyle = '#9E9689';
      const mullions = 3;
      for (let m = 1; m <= mullions; m++) {
        ctx.fillRect(bx + (bw * m) / (mullions + 1) - 1.5, wy, 3, wh);
      }
    }

    // Crisp horizontal spandrel ledge highlight
    ctx.fillStyle = '#EFE9DC';
    ctx.fillRect(0, yTop + floorH * 0.30, c.width, 7);
  }

  // Vertical concrete structural pilasters
  ctx.fillStyle = '#E5DEC9';
  for (let b = 0; b <= bays; b++) {
    ctx.fillRect(b * bayW - 10, 0, 20, c.height);
    ctx.fillStyle = '#C6BCAE';
    ctx.fillRect(b * bayW + 9, 0, 3, c.height);
    ctx.fillStyle = '#E5DEC9';
  }

  // Top parapet cap
  ctx.fillStyle = '#EAE4D8';
  ctx.fillRect(0, 0, c.width, 18);

  // Iconic Crimson / Brick-Red Signage across top 4 spandrel bands (Right Wing front!)
  if (signageLines && signageLines.length) {
    signageLines.forEach((line, idx) => {
      const y = idx * floorH + floorH * 0.19;
      // Clean cream fascia band behind lettering so text pops clearly
      ctx.fillStyle = '#ECE6DA';
      ctx.fillRect(48, y - 16, c.width - 96, 32);
      ctx.fillStyle = SIGN_RED;
      ctx.font = `900 ${idx === 0 ? 28 : idx === 1 ? 26 : 23}px "Plus Jakarta Sans", system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(line, c.width / 2, y + 1);
    });
  }

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Stairwell tower texture (cream concrete with narrow vertical slit windows)
function createStairTowerTexture() {
  const c = document.createElement('canvas');
  c.width = 160;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#DDD5C7';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = '#C8BFAF';
  ctx.fillRect(0, 0, 14, c.height);
  ctx.fillRect(c.width - 14, 0, 14, c.height);
  for (let i = 0; i < 6; i++) {
    const y = 42 + i * 74;
    ctx.fillStyle = '#2B3644';
    ctx.fillRect(c.width / 2 - 12, y, 24, 38);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Solar PV panel array texture
function createSolarTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#1E3A5F';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = 3;
  for (let x = 0; x <= c.width; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, c.height); ctx.stroke(); }
  for (let y = 0; y <= c.height; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(c.width, y); ctx.stroke(); }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Blueprint room label texture (used strictly when peeling open a floor G–6!)
function createRoomLabelTexture(roomNo, roomLabel, cat) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 128;
  const ctx = c.getContext('2d');
  const bgMap = { eng: '#EFF6FF', arts: '#FFF7ED', admin: '#F0FDFA', access: '#ECFDF5', util: '#F1F5F9' };
  const strokeMap = { eng: '#2563EB', arts: '#EA580C', admin: '#0D9488', access: '#059669', util: '#64748B' };
  ctx.fillStyle = bgMap[cat] || '#F8FAFC';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = strokeMap[cat] || '#475569';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, c.width - 8, c.height - 8);
  ctx.fillStyle = strokeMap[cat] || '#0F172A';
  ctx.font = '800 34px "JetBrains Mono", ui-monospace, monospace';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(roomNo, c.width / 2, 46);
  ctx.fillStyle = '#0F172A';
  ctx.font = '700 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(roomLabel.length > 16 ? roomLabel.slice(0, 15) + '…' : roomLabel, c.width / 2, 88);
  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  return tex;
}

export function initCampus3D({ onOpenHandshake }) {
  const wrap = document.getElementById('campus3d-canvas-wrap');
  const destSearch = document.getElementById('destSearch');
  const destSelect = document.getElementById('destSelect');
  const btnStd = document.getElementById('btnRouteStandard');
  const btnAcc = document.getElementById('btnRouteAccess');
  const routeBadge = document.getElementById('routeBadge');
  const routeMetrics = document.getElementById('routeMetrics');
  const btnWalk = document.getElementById('btnWalkRoute');
  const btnScanQR = document.getElementById('btnScanQR');
  const btnFloorTour = document.getElementById('btnFloorTour');
  const floorPillsEl = document.getElementById('floorPills');
  const activeFloorTag = document.getElementById('activeFloorTag');
  const explodeSlider = document.getElementById('explodeSlider');
  const deptLegend = document.getElementById('deptLegend');
  const buildingCard = document.getElementById('buildingCard');
  const buildingCardContent = document.getElementById('buildingCardContent');
  const closeBuildingCard = document.getElementById('closeBuildingCard');
  const simToast = document.getElementById('simToast');
  const minimapCanvas = document.getElementById('minimapCanvas');
  const mmCtx = minimapCanvas.getContext('2d');
  const avatarCoordsEl = document.getElementById('avatarCoords');
  const camChips = Array.from(document.querySelectorAll('.cam-chip[data-cam]'));
  const zoomInBtn = document.getElementById('zoomInBtn');
  const zoomOutBtn = document.getElementById('zoomOutBtn');
  const rotLeftBtn = document.getElementById('rotLeftBtn');
  const rotRightBtn = document.getElementById('rotRightBtn');
  const exportGlbBtn = document.getElementById('exportGlbBtn');

  let activeDest = DESTINATIONS[0];
  let routeMode = 'standard';
  let activeFloor = 'ALL';
  let explodeAmount = 0;
  let isWalkingRoute = false;
  let walkProgress = 0;
  let clickWalkTarget = null;
  let qrCycleIdx = 0;
  let active = true;
  let isFloorTourRunning = false;
  let floorTourTimer = null;
  let floorTourStep = 0;

  // Bright natural hazy Mumbai daylight sky matching the aerial reference photo!
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xdce6f0);
  scene.fog = new THREE.FogExp2(0xdce6f0, 0.0046);

  const camera = new THREE.PerspectiveCamera(36, wrap.clientWidth / Math.max(1, wrap.clientHeight), 0.5, 320);
  // Hero elevated front-facing aerial view matching the pvppcoe.ac.in photo!
  camera.position.set(2, 22, 54);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(wrap.clientWidth, wrap.clientHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.domElement.style.cursor = 'grab';
  wrap.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.enablePan = true;
  controls.enableZoom = true;
  controls.enableRotate = true;
  controls.maxPolarAngle = Math.PI * 0.485;
  controls.minDistance = 8;
  controls.maxDistance = 135;
  controls.target.set(0, 6.5, 1.5);
  controls.update();

  let camGoalPos = null;
  let camGoalTarget = null;
  controls.addEventListener('start', () => {
    camGoalPos = null; camGoalTarget = null;
    renderer.domElement.style.cursor = 'grabbing';
  });
  controls.addEventListener('end', () => { renderer.domElement.style.cursor = 'grab'; });

  // Soft realistic daylight sun + sky fill
  const hemiLight = new THREE.HemisphereLight(0xf6f9fc, 0x9aa68f, 1.25);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff6e5, 1.45);
  sunLight.position.set(28, 50, 36);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.width = 2048;
  sunLight.shadow.mapSize.height = 2048;
  sunLight.shadow.camera.near = 10;
  sunLight.shadow.camera.far = 140;
  const sd = 42;
  sunLight.shadow.camera.left = -sd; sunLight.shadow.camera.right = sd;
  sunLight.shadow.camera.top = sd; sunLight.shadow.camera.bottom = -sd;
  sunLight.shadow.bias = -0.0004;
  scene.add(sunLight);

  const fillLight = new THREE.DirectionalLight(0xcfe0f5, 0.48);
  fillLight.position.set(-34, 24, -20);
  scene.add(fillLight);

  const walkableGround = [];
  const clickableObjects = [];

  // ==================== REAL VPPCOE&VA SITE & SURROUNDINGS (FROM PHOTO) ====================
  const siteGround = new THREE.Mesh(
    new THREE.PlaneGeometry(180, 160),
    new THREE.MeshStandardMaterial({ color: 0xbfd0b0, roughness: 0.96 })
  );
  siteGround.rotation.x = -Math.PI / 2;
  siteGround.position.y = -0.04;
  siteGround.receiveShadow = true;
  scene.add(siteGround);
  walkableGround.push(siteGround);

  // Paved building perimeter apron & central courtyard forecourt
  const apronMat = new THREE.MeshStandardMaterial({ color: 0xcbc7be, roughness: 0.88 });
  const apron = new THREE.Mesh(new THREE.BoxGeometry(58, 0.1, 24), apronMat);
  apron.position.set(0, 0.02, 0.5);
  apron.receiveShadow = true;
  scene.add(apron);
  walkableGround.push(apron);

  // Green front grass lawn (left / center foreground)
  const lawn = new THREE.Mesh(
    new THREE.BoxGeometry(30, 0.12, 22),
    new THREE.MeshStandardMaterial({ color: 0x739c4c, roughness: 0.92 })
  );
  lawn.position.set(-13.5, 0.05, 22.8);
  lawn.receiveShadow = true;
  scene.add(lawn);
  walkableGround.push(lawn);

  // Iconic multicolored painted curb along the green lawn perimeter!
  const curbColors = [0x2563eb, 0xfacc15, 0x16a34a, 0xdc2626, 0xf97316];
  for (let i = 0; i < 24; i++) {
    const seg = new THREE.Mesh(
      new THREE.BoxGeometry(1.22, 0.24, 0.34),
      new THREE.MeshStandardMaterial({ color: curbColors[i % curbColors.length], roughness: 0.65 })
    );
    seg.position.set(-27.8 + i * 1.24, 0.14, 11.75);
    scene.add(seg);
  }

  // Reddish-brown / ochre dirt sports ground (right foreground)
  const dirtGround = new THREE.Mesh(
    new THREE.BoxGeometry(28, 0.09, 22),
    new THREE.MeshStandardMaterial({ color: 0xb67b4d, roughness: 0.95 })
  );
  dirtGround.position.set(18.5, 0.03, 23.0);
  dirtGround.receiveShadow = true;
  scene.add(dirtGround);
  walkableGround.push(dirtGround);

  // Diagonal tan paved walkway dividing lawn & sports ground, leading into central courtyard
  const diagWalk = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.13, 24.5),
    new THREE.MeshStandardMaterial({ color: 0xc9b89c, roughness: 0.85 })
  );
  diagWalk.position.set(3.2, 0.06, 22.0);
  diagWalk.rotation.y = -0.26;
  diagWalk.receiveShadow = true;
  scene.add(diagWalk);
  walkableGround.push(diagWalk);

  // Small terracotta paved entrance square inside the central recessed courtyard
  const courtTile = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 0.13, 7.2),
    new THREE.MeshStandardMaterial({ color: 0xb08b72, roughness: 0.82 })
  );
  courtTile.position.set(-0.6, 0.06, 4.4);
  courtTile.receiveShadow = true;
  scene.add(courtTile);

  // Low campus bushes & palm accents along the building edge & walkway
  function addShrub(x, z, s = 1, col = 0x4b7f3e) {
    const m = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.65 * s, 1),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.85 })
    );
    m.position.set(x, 0.42 * s, z);
    m.castShadow = true;
    scene.add(m);
  }
  for (let i = 0; i < 9; i++) {
    addShrub(0.2 + i * 0.68, 12.2 + i * 1.9, 0.72, i % 2 === 0 ? 0x4f8440 : 0x62964e);
  }
  // Background perimeter trees
  [
    [-32, -8, 2.2], [-34, 4, 2.0], [-29, -16, 2.5], [32, -10, 2.3],
    [34, 2, 2.1], [30, -18, 2.4], [12, -22, 2.2], [-10, -24, 2.4],
  ].forEach(([tx, tz, ts]) => {
    const g = new THREE.Group();
    const tr = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2 * ts, 0.28 * ts, 1.8 * ts, 7),
      new THREE.MeshStandardMaterial({ color: 0x6b5344, roughness: 0.9 })
    );
    tr.position.y = 0.9 * ts;
    const ca = new THREE.Mesh(
      new THREE.DodecahedronGeometry(1.4 * ts, 1),
      new THREE.MeshStandardMaterial({ color: 0x5c8052, roughness: 0.88 })
    );
    ca.position.y = 2.6 * ts;
    ca.castShadow = true;
    g.add(tr, ca);
    g.position.set(tx, 0, tz);
    scene.add(g);
  });

  // ==================== REAL VPPCOE&VA EXTERIOR BUILDING (G + 6 = 14.7m VISUAL HEIGHT) ====================
  const BLD_H = 14.7; // 7 stories x 2.1m
  const exteriorGroup = new THREE.Group();
  scene.add(exteriorGroup);

  const creamMat = new THREE.MeshStandardMaterial({ color: CREAM_HEX, roughness: 0.72, metalness: 0.04 });
  const creamDarkMat = new THREE.MeshStandardMaterial({ color: CREAM_DARK_HEX, roughness: 0.78 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0xb9b4ab, roughness: 0.85 });
  const leftFacadeTex = createFacadeTexture({ floors: 7, bays: 5 });
  const sideFacadeTex = createFacadeTexture({ floors: 7, bays: 3 });
  const rightSignFacadeTex = createFacadeTexture({
    floors: 7,
    bays: 5,
    hasGroundCanopy: true,
    signageLines: [
      "VASANTDADA PATIL PRATISHTHAN'S",
      'COLLEGE OF ENGINEERING & VISUAL ARTS',
      'MANOHAR PHALKE COLLEGE OF ARCHITECTURE',
      'LAW COLLEGE',
    ],
  });
  const stairTex = createStairTowerTexture();

  function addBuildingBlock({ x, z, w, d, h = BLD_H, rotY = 0, frontTex = leftFacadeTex, sideTex = sideFacadeTex, name, info }) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;

    const frontMat = new THREE.MeshStandardMaterial({ map: frontTex, roughness: 0.65, metalness: 0.06 });
    const sideMat = new THREE.MeshStandardMaterial({ map: sideTex, roughness: 0.68, metalness: 0.05 });

    // Order: +X, -X, +Y, -Y, +Z (front), -Z (back)
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      [sideMat, sideMat, roofMat, creamDarkMat, frontMat, sideMat]
    );
    mesh.position.y = h / 2;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData = { type: 'wing', title: name, desc: info };
    g.add(mesh);
    clickableObjects.push(mesh);

    // Solid perimeter parapet walls on roof
    const pH = 0.55;
    const pT = 0.28;
    [
      [w + pT, pH, pT, 0, h + pH / 2, d / 2],
      [w + pT, pH, pT, 0, h + pH / 2, -d / 2],
      [pT, pH, d + pT, -w / 2, h + pH / 2, 0],
      [pT, pH, d + pT, w / 2, h + pH / 2, 0],
    ].forEach(([pw, ph, pd, px, py, pz]) => {
      const par = new THREE.Mesh(new THREE.BoxGeometry(pw, ph, pd), creamMat);
      par.position.set(px, py, pz);
      par.castShadow = true;
      g.add(par);
    });

    exteriorGroup.add(g);
    return g;
  }

  // 1) LEFT WING (B-Wing: far-left narrow bays + prominent stair tower + wide main front bays)
  const leftMain = addBuildingBlock({
    x: -14.2, z: 3.2, w: 20.4, d: 8.4, rotY: 0.12,
    frontTex: leftFacadeTex, sideTex: sideFacadeTex,
    name: 'B-Wing (Engineering & Applied Art)',
    info: 'Ground + 6 floors. Houses Workshop (001), Engineering Labs (101–408), Canteen (006-B), Drawing Hall (402–403), and Solar PV Roof Array.',
  });

  // Prominent cream vertical Stairwell Tower on Left Wing front
  const stairTowerMat = new THREE.MeshStandardMaterial({ map: stairTex, roughness: 0.72 });
  const leftStair = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, BLD_H + 1.8, 3.0),
    [creamMat, creamMat, roofMat, creamMat, stairTowerMat, creamMat]
  );
  leftStair.position.set(-2.6, (BLD_H + 1.8) / 2, 4.1);
  leftStair.castShadow = true;
  leftMain.add(leftStair);

  // Dark-blue pitched Solar PV Array on the right half of the Left Wing roof!
  const solarMat = new THREE.MeshStandardMaterial({ map: createSolarTexture(), roughness: 0.25, metalness: 0.55 });
  const solarRack = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.22, 6.2), solarMat);
  solarRack.position.set(4.8, BLD_H + 1.4, -0.2);
  solarRack.rotation.x = 0.24;
  solarRack.castShadow = true;
  leftMain.add(solarRack);

  // Rooftop stair headroom box on Left Wing
  const lHead = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.8, 3.2), creamDarkMat);
  lHead.position.set(-6.8, BLD_H + 0.9, -1.6);
  leftMain.add(lHead);

  // Rear Left Annex Block (extending back behind Left Wing)
  addBuildingBlock({
    x: -18.5, z: -9.8, w: 12.2, d: 11.4, rotY: 0.12,
    frontTex: sideFacadeTex, sideTex: sideFacadeTex,
    name: 'B-Wing Rear Block',
    info: 'Extension laboratories, tutorial rooms & rear stair core.',
  });

  // 2) CENTRAL RECESSED CONNECTOR (between Left & Right Wings)
  const centerBlock = addBuildingBlock({
    x: -1.0, z: -4.2, w: 10.6, d: 7.4, rotY: -0.05,
    frontTex: createFacadeTexture({ floors: 7, bays: 3 }), sideTex: sideFacadeTex,
    name: 'Central Connector & Lift Lobby',
    info: 'Main Entrance Forecourt, Dual Lifts (1–2), Security (020), and Toilets serving every floor G–6.',
  });

  // Bright-blue sloped metal rooftop shed on central rear roof!
  const shedRoof = new THREE.Mesh(
    new THREE.BoxGeometry(7.6, 0.25, 5.2),
    new THREE.MeshStandardMaterial({ color: SHED_BLUE, roughness: 0.42, metalness: 0.3 })
  );
  shedRoof.position.set(-0.2, BLD_H + 1.15, -0.6);
  shedRoof.rotation.x = 0.16;
  shedRoof.castShadow = true;
  centerBlock.add(shedRoof);

  // 3) RIGHT WING (A-Wing: bold crimson 4-line signage + teal ground canopy + water tanks!)
  const rightMain = addBuildingBlock({
    x: 13.8, z: 3.8, w: 20.8, d: 8.6, rotY: -0.1,
    frontTex: rightSignFacadeTex, sideTex: sideFacadeTex,
    name: 'A-Wing (Main Entrance & Visual Arts)',
    info: 'Ground + 6 floors. Principal (010), Admin Offices, Computer Centre (019), Central Library (113), Seminar Hall (216), Applied/Fine Art Studios (411–516), Digital Library (616).',
  });

  // Sloped Teal / Blue-Green Ground-Floor Canopy Awning spanning 4 main bays!
  const awning = new THREE.Mesh(
    new THREE.BoxGeometry(15.2, 0.22, 2.3),
    new THREE.MeshStandardMaterial({ color: AWNING_TEAL, roughness: 0.45, metalness: 0.25 })
  );
  awning.position.set(-1.6, 2.85, 5.1);
  awning.rotation.x = 0.28;
  awning.castShadow = true;
  rightMain.add(awning);

  // Right corner vertical stairwell bay on Right Wing
  const rStair = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, BLD_H + 1.6, 3.0),
    [creamMat, creamMat, roofMat, creamMat, stairTowerMat, creamMat]
  );
  rStair.position.set(8.6, (BLD_H + 1.6) / 2, 3.6);
  rStair.castShadow = true;
  rightMain.add(rStair);

  // Right Wing Rear Annex + White Cylindrical Rooftop Water Tanks!
  const rightRear = addBuildingBlock({
    x: 18.0, z: -8.6, w: 12.6, d: 10.6, rotY: -0.1,
    frontTex: sideFacadeTex, sideTex: sideFacadeTex,
    name: 'A-Wing Rear Block',
    info: 'Rear utility core, overhead water tanks & faculty rooms.',
  });
  const tankMat = new THREE.MeshStandardMaterial({ color: 0xf4f6f8, roughness: 0.42 });
  const tankStand = new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.0, 4.4), creamDarkMat);
  tankStand.position.set(0.6, BLD_H + 0.5, 0.2);
  rightRear.add(tankStand);
  [[-1.6, -0.8], [0.4, -0.8], [2.4, -0.8], [-0.6, 1.0], [1.4, 1.0]].forEach(([tx, tz]) => {
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 1.65, 16), tankMat);
    tank.position.set(tx, BLD_H + 1.82, tz);
    tank.castShadow = true;
    rightRear.add(tank);
  });

  // ==================== EXACT BLUEPRINT CUTAWAY LAYER (HIDDEN IN FULL PHOTO VIEW, SHOWN ON G–6) ====================
  const blueprintGroup = new THREE.Group();
  blueprintGroup.visible = false;
  scene.add(blueprintGroup);

  const floorLayers = [];
  const clickableRooms = [];
  const corridorMat = new THREE.MeshStandardMaterial({ color: CAT_COLORS.corridor, roughness: 0.78 });
  const slabMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.7 });
  const wallEdgeMat = new THREE.LineBasicMaterial({ color: 0x334155, transparent: true, opacity: 0.45 });

  function buildWingOnFloor(wingKey, rooms, floorObj, floorId) {
    const f = WING_FRAMES[wingKey];
    const wg = new THREE.Group();
    wg.position.set(f.x, 0, f.z);
    wg.rotation.y = f.rotY;
    if (f.corridor) {
      const cSlab = new THREE.Mesh(new THREE.BoxGeometry(f.corridor.w, 0.24, f.corridor.d), corridorMat);
      cSlab.position.set(f.corridor.x, 0.12, f.corridor.z);
      wg.add(cSlab);
    }
    rooms.forEach((r) => {
      const roomH = FLOOR_HEIGHT - 0.32;
      const wallMat = new THREE.MeshStandardMaterial({ color: CAT_COLORS[r.cat] || CAT_COLORS.eng, roughness: 0.56 });
      const topMat = new THREE.MeshStandardMaterial({ map: createRoomLabelTexture(r.no, r.label, r.cat), roughness: 0.75 });
      const box = new THREE.Mesh(new THREE.BoxGeometry(r.w, roomH, r.d), [wallMat, wallMat, topMat, slabMat, wallMat, wallMat]);
      box.position.set(r.u, roomH / 2 + 0.14, r.v);
      box.castShadow = true; box.receiveShadow = true;
      box.userData = {
        type: 'room', roomNo: r.no, roomLabel: r.label, cat: r.cat,
        floorId, floorName: floorObj.name,
        wing: wingKey === 'A' ? 'A-Wing' : wingKey === 'K' ? 'Central Lift Core' : 'B-Wing',
      };
      wg.add(box);
      clickableRooms.push(box);
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(box.geometry), wallEdgeMat);
      edges.position.copy(box.position);
      wg.add(edges);
    });
    return wg;
  }

  FLOORS.forEach((fl) => {
    const bp = FLOOR_ROOMS[fl.id];
    const fg = new THREE.Group();
    fg.position.y = fl.index * FLOOR_HEIGHT;
    fg.add(buildWingOnFloor('W', bp.wingW || [], fl, fl.id));
    fg.add(buildWingOnFloor('S', bp.wingS || [], fl, fl.id));
    fg.add(buildWingOnFloor('M', bp.wingM || [], fl, fl.id));
    fg.add(buildWingOnFloor('K', bp.wingK || [], fl, fl.id));
    fg.add(buildWingOnFloor('A', bp.wingA || [], fl, fl.id));
    blueprintGroup.add(fg);
    floorLayers.push({ index: fl.index, id: fl.id, group: fg, targetY: fl.index * FLOOR_HEIGHT });
  });

  // Brief click-to-walk ground marker & mini visitor person at entrance plaza
  const avatarGroup = new THREE.Group();
  const avBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.56, 8, 12), new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.4 }));
  avBody.position.y = 0.6;
  const avHead = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 12), new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.5 }));
  avHead.position.y = 1.18;
  avatarGroup.add(avBody, avHead);
  avatarGroup.position.set(1.2, 0.1, 13.5);
  scene.add(avatarGroup);

  const walkTargetRingMat = new THREE.MeshBasicMaterial({ color: 0x2563eb, transparent: true, opacity: 0, side: THREE.DoubleSide });
  const walkTargetRing = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.72, 28), walkTargetRingMat);
  walkTargetRing.rotation.x = -Math.PI / 2; walkTargetRing.position.y = 0.15;
  scene.add(walkTargetRing);
  let walkTargetRingTimer = 0;

  // ==================== EXPORT .GLB (BUTTON + E KEY) ====================
  const keys = {};
  window.addEventListener('keydown', (e) => {
    if (document.activeElement && ['INPUT', 'SELECT'].includes(document.activeElement.tagName)) return;
    const k = e.key.toLowerCase();
    keys[k] = true;
    if (k === 'e' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) exportSceneToGLB();
  });
  window.addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });

  let isExporting = false;
  function exportSceneToGLB() {
    if (isExporting) return;
    isExporting = true;
    const exporter = new GLTFExporter();
    showToast('Exporting vppcoe_campus.glb…');
    exporter.parse(
      scene,
      (result) => {
        try {
          const blob = new Blob([result], { type: 'model/gltf-binary' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url; a.download = 'vppcoe_campus.glb';
          document.body.appendChild(a); a.click(); document.body.removeChild(a);
          setTimeout(() => URL.revokeObjectURL(url), 1000);
          showToast('✓ Downloaded vppcoe_campus.glb!');
        } catch (err) { console.error(err); showToast('Export failed.'); }
        finally { isExporting = false; }
      },
      (err) => { console.error(err); showToast('Export failed.'); isExporting = false; },
      { binary: true, onlyVisible: true }
    );
  }
  if (exportGlbBtn) exportGlbBtn.addEventListener('click', exportSceneToGLB);

  // ==================== SWITCH BETWEEN REAL EXTERIOR & FLOOR BLUEPRINT CUTAWAYS ====================
  function updateFloorVisuals() {
    const isFull = activeFloor === 'ALL' && explodeAmount < 0.05;
    exteriorGroup.visible = isFull;
    blueprintGroup.visible = !isFull;

    const activeFlObj = activeFloor === 'ALL' ? null : FLOORS.find((f) => f.id === activeFloor);
    const gap = FLOOR_HEIGHT + explodeAmount * 1.55;
    floorLayers.forEach((fl) => {
      fl.targetY = fl.index * gap;
      fl.group.visible = !activeFlObj || fl.index <= activeFlObj.index;
    });

    const flColor = (FLOORS.find((f) => f.id === activeDest.floor) || FLOORS[0]).color;
    routeBadge.className = `route-pill ${routeMode}`;
    routeBadge.textContent = routeMode === 'accessible' ? 'RAMP & LIFT' : 'NORMAL';
    routeMetrics.innerHTML = `
      <div class="rm-top">
        <span>${activeDest.name}</span>
        <span class="badge-mono" style="background:${flColor};color:#fff;">${activeDest.floor === 'G' ? 'G' : 'F' + activeDest.floor}</span>
      </div>
      <div class="rm-meta"><span>${routeMode === 'accessible' ? activeDest.accessTime : activeDest.standardTime}</span><span>·</span><span>${activeDest.room}</span></div>
      <div class="rm-note">${isFull ? 'Pick a floor G–6 to open its blueprint plan.' : 'Showing exact blueprint floor plan.'}</div>
    `;
  }

  function setFloor(floorId, focusCamera = true) {
    activeFloor = floorId;
    activeFloorTag.textContent = activeFloor === 'ALL' ? 'ALL' : activeFloor === 'G' ? 'G' : `FLOOR ${activeFloor}`;
    floorPillsEl.querySelectorAll('.fl-pill').forEach((b) => {
      const isOn = b.dataset.fl === activeFloor;
      b.classList.toggle('active', isOn);
      const def = pillDefs.find((d) => d.id === b.dataset.fl);
      b.style.background = isOn ? def.color : '';
    });
    updateFloorVisuals();

    if (floorId !== 'ALL') {
      const fo = FLOORS.find((f) => f.id === floorId);
      if (fo && focusCamera) {
        const y = fo.index * (FLOOR_HEIGHT + explodeAmount * 1.55) + 0.5;
        moveCamera(new THREE.Vector3(-2.5, y + 48, 12.0), new THREE.Vector3(-2.5, y, 1.5));
      }
    } else if (focusCamera) {
      moveCamera(new THREE.Vector3(2, 22, 54), new THREE.Vector3(0, 6.5, 1.5));
    }
  }

  function stopFloorTour() {
    isFloorTourRunning = false;
    if (floorTourTimer) { clearInterval(floorTourTimer); floorTourTimer = null; }
    btnFloorTour.innerHTML = '<span>▶ Animate All Floors</span>';
  }
  btnFloorTour.addEventListener('click', () => {
    if (isFloorTourRunning) { stopFloorTour(); setFloor('ALL', true); return; }
    isFloorTourRunning = true; floorTourStep = 0;
    btnFloorTour.innerHTML = '<span>⏹ Stop Tour</span>';
    const order = ['G', '1', '2', '3', '4', '5', '6', 'ALL'];
    setFloor(order[0], true);
    showToast(`Floor Plan: ${FLOORS[0].name}`);
    floorTourTimer = setInterval(() => {
      floorTourStep++;
      if (floorTourStep >= order.length) { stopFloorTour(); setFloor('ALL', true); showToast('Back to exterior view!'); return; }
      const id = order[floorTourStep];
      setFloor(id, true);
      const fo = FLOORS.find((f) => f.id === id);
      if (fo) showToast(`Floor Plan: ${fo.name}`);
    }, 3000);
  });

  // ==================== HUD CONTROLS ====================
  function populateDestinations(filter = '') {
    const q = filter.trim().toLowerCase();
    const list = DESTINATIONS.filter((d) => !q || d.name.toLowerCase().includes(q) || d.room.toLowerCase().includes(q));
    destSelect.innerHTML = list.map((d) => `<option value="${d.id}" ${d.id === activeDest.id ? 'selected' : ''}>${d.name} (${d.floor === 'G' ? 'G' : 'F' + d.floor})</option>`).join('');
  }
  populateDestinations();

  destSearch.addEventListener('input', (e) => populateDestinations(e.target.value));
  destSelect.addEventListener('change', (e) => {
    const found = DESTINATIONS.find((d) => d.id === e.target.value);
    if (found) { activeDest = found; setFloor(found.floor, true); showToast(`Showing ${found.name} (${found.room})`); }
  });
  btnStd.addEventListener('click', () => { routeMode = 'standard'; btnStd.classList.add('active'); btnAcc.classList.remove('active'); updateFloorVisuals(); });
  btnAcc.addEventListener('click', () => { routeMode = 'accessible'; btnAcc.classList.add('active'); btnStd.classList.remove('active'); updateFloorVisuals(); });
  btnWalk.addEventListener('click', () => {
    stopFloorTour();
    setFloor('ALL', true);
    clickWalkTarget = new THREE.Vector3(-0.6, 0.1, 4.4);
    walkTargetRing.position.set(-0.6, 0.15, 4.4);
    walkTargetRingTimer = 1.2;
    showToast('Walking to main entrance courtyard…');
  });
  btnScanQR.addEventListener('click', () => {
    const qp = QR_POLES[qrCycleIdx % QR_POLES.length]; qrCycleIdx++;
    showToast(`QR Sign: ${qp.title}`, () => onOpenHandshake && onOpenHandshake(qp.template), 'See on Phone →');
  });

  const pillDefs = [{ id: 'ALL', label: 'All', color: '#475569' }, ...FLOORS.map((f) => ({ id: f.id, label: f.id === 'G' ? 'G' : `${f.id}`, color: f.color }))];
  floorPillsEl.innerHTML = pillDefs.map((p) => `
    <button class="fl-pill ${p.id === 'ALL' ? 'active' : ''}" data-fl="${p.id}" style="${p.id === 'ALL' ? `background:${p.color};` : ''}">
      <span class="fl-swatch" style="background:${p.color};"></span>${p.label}
    </button>
  `).join('');
  floorPillsEl.querySelectorAll('.fl-pill').forEach((btn) => {
    btn.addEventListener('click', () => { stopFloorTour(); setFloor(btn.dataset.fl, true); });
  });
  explodeSlider.addEventListener('input', (e) => { explodeAmount = Number(e.target.value) / 100; updateFloorVisuals(); });

  deptLegend.innerHTML = [
    { name: 'Engineering / Labs', sub: 'Classrooms & Workshop', color: '#3B82F6' },
    { name: 'Visual Arts', sub: 'Applied & Fine Art Studios', color: '#F97316' },
    { name: 'Admin & Amenities', sub: 'Offices, Library & Canteen', color: '#0D9488' },
    { name: 'Lift & Ramp', sub: 'Lifts 1–2, Ramp (004)', color: '#10B981' },
    { name: 'Stairs & Utilities', sub: 'Stairs, Toilets, Gen, Pump', color: '#94A3B8' },
  ].map((d) => `<div class="legend-item"><span class="legend-dot" style="background:${d.color};"></span><div class="legend-text"><strong>${d.name}</strong><span>${d.sub}</span></div></div>`).join('');

  // Camera Views
  const CAM_PRESETS = {
    iso: { pos: [2, 22, 54], target: [0, 6.5, 1.5], floor: 'ALL' },
    wingB: { pos: [-28, 18, 28], target: [-12, 6.5, 1.5], floor: 'ALL' },
    wingA: { pos: [26, 17, 30], target: [12, 6.5, 2.0], floor: 'ALL' },
    courtyard: { pos: [1, 14, 24], target: [-0.6, 5.5, -1.0], floor: 'ALL' },
    top: { pos: [0, 74, 14], target: [0, 0, 2.0], floor: 'ALL' },
  };
  camChips.forEach((btn) => {
    btn.addEventListener('click', () => {
      camChips.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const p = CAM_PRESETS[btn.dataset.cam];
      if (p) {
        if (activeFloor !== 'ALL') setFloor('ALL', false);
        moveCamera(new THREE.Vector3(...p.pos), new THREE.Vector3(...p.target));
      }
    });
  });

  function rotateCameraBy(rad) {
    const offset = new THREE.Vector3().subVectors(camera.position, controls.target);
    offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), rad);
    moveCamera(controls.target.clone().add(offset), controls.target.clone());
  }
  rotLeftBtn.addEventListener('click', () => rotateCameraBy(Math.PI / 5));
  rotRightBtn.addEventListener('click', () => rotateCameraBy(-Math.PI / 5));
  zoomInBtn.addEventListener('click', () => {
    const dir = new THREE.Vector3().subVectors(camera.position, controls.target).multiplyScalar(0.75);
    if (dir.length() > controls.minDistance) moveCamera(controls.target.clone().add(dir), controls.target.clone());
  });
  zoomOutBtn.addEventListener('click', () => {
    const dir = new THREE.Vector3().subVectors(camera.position, controls.target).multiplyScalar(1.3);
    if (dir.length() < controls.maxDistance) moveCamera(controls.target.clone().add(dir), controls.target.clone());
  });
  function moveCamera(pos, target) { camGoalPos = pos; camGoalTarget = target; }

  // Info Card
  function openInfoCard(ud) {
    buildingCard.classList.remove('hidden');
    if (ud.type === 'room') {
      const catColors = { eng: '#2563EB', arts: '#F97316', admin: '#0D9488', access: '#10B981', util: '#64748B' };
      const col = catColors[ud.cat] || '#2563EB';
      buildingCardContent.innerHTML = `
        <div class="bc-head">
          <div class="bc-icon" style="background:${col}18;border:1.5px solid ${col};color:${col};font-family:var(--font-mono);font-weight:800;font-size:13px;padding:0 6px;">${ud.roomNo}</div>
          <div><div class="bc-title">${ud.roomLabel}</div><div class="bc-sub">${ud.floorName} · ${ud.wing}</div></div>
        </div>
        <div class="bc-desc">Directly from the approved VPPCOE&amp;VA blueprint (CE/2828/BPES/AL).</div>`;
    } else {
      buildingCardContent.innerHTML = `
        <div class="bc-head">
          <div class="bc-icon" style="background:rgba(124,32,35,0.12);border:1.5px solid #7C2023;color:#7C2023;font-family:var(--font-mono);font-weight:800;font-size:13px;">G+6</div>
          <div><div class="bc-title">${ud.title}</div><div class="bc-sub">VPPCOE&amp;VA · Sion, Mumbai</div></div>
        </div>
        <div class="bc-desc">${ud.desc}</div>
        <button id="cardOpenBpBtn" class="primary-btn sm" style="width:100%;">Open Floor Plan (G–6) →</button>`;
      document.getElementById('cardOpenBpBtn').addEventListener('click', () => setFloor('G', true));
    }
  }
  closeBuildingCard.addEventListener('click', () => buildingCard.classList.add('hidden'));

  // Raycast click
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let downPos = { x: 0, y: 0 };
  renderer.domElement.addEventListener('pointerdown', (e) => { downPos = { x: e.clientX, y: e.clientY }; });
  renderer.domElement.addEventListener('pointerup', (e) => {
    if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 6 || e.button !== 0) return;
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);

    const targets = exteriorGroup.visible ? clickableObjects : clickableRooms.filter((m) => {
      let c = m; while (c) { if (!c.visible) return false; c = c.parent; } return true;
    });
    const hits = raycaster.intersectObjects(targets, false);
    if (hits.length) { openInfoCard(hits[0].object.userData); return; }

    const gHits = raycaster.intersectObjects(walkableGround, false);
    if (gHits.length) {
      const pt = gHits[0].point;
      clickWalkTarget = new THREE.Vector3(THREE.MathUtils.clamp(pt.x, -30, 30), 0.1, THREE.MathUtils.clamp(pt.z, -20, 34));
      walkTargetRing.position.set(clickWalkTarget.x, 0.15, clickWalkTarget.z);
      walkTargetRingTimer = 1.1;
    }
  });

  let toastTimeout = null;
  function showToast(msg, actionCb = null, actionLabel = '') {
    simToast.innerHTML = `<span>${msg}</span>${actionCb ? `<button id="toastActBtn" class="primary-btn sm">${actionLabel}</button>` : ''}`;
    simToast.classList.remove('hidden');
    if (actionCb) document.getElementById('toastActBtn').addEventListener('click', actionCb);
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => simToast.classList.add('hidden'), actionCb ? 6000 : 2600);
  }

  // Mini Map
  function drawMinimap() {
    const w = minimapCanvas.width; const h = minimapCanvas.height;
    mmCtx.clearRect(0, 0, w, h);
    mmCtx.fillStyle = '#D5E1C8'; mmCtx.fillRect(0, 0, w, h);
    const mx = (wx) => w * 0.5 + wx * 2.5;
    const mz = (wz) => h * 0.48 + wz * 2.4;
    mmCtx.fillStyle = '#739C4C'; mmCtx.fillRect(mx(-28), mz(12), 72, 48);
    mmCtx.fillStyle = '#B67B4D'; mmCtx.fillRect(mx(4.5), mz(12), 68, 48);
    mmCtx.fillStyle = '#E1DACD';
    mmCtx.fillRect(mx(-24), mz(-1), 50, 21);
    mmCtx.fillRect(mx(-6), mz(-8), 26, 17);
    mmCtx.fillRect(mx(4), mz(-1), 50, 21);
    mmCtx.fillStyle = '#1D4ED8';
    mmCtx.beginPath(); mmCtx.arc(mx(avatarGroup.position.x), mz(avatarGroup.position.z), 4.2, 0, Math.PI * 2); mmCtx.fill();
    mmCtx.strokeStyle = '#FFFFFF'; mmCtx.lineWidth = 1.6; mmCtx.stroke();
    avatarCoordsEl.textContent = activeFloor === 'ALL' ? 'G+6' : activeFloor === 'G' ? 'G' : `F${activeFloor}`;
  }

  // Render loop (safe positive dt!)
  let prevTime = performance.now();
  let tAccum = 0;
  function animate(now) {
    requestAnimationFrame(animate);
    if (!active) { prevTime = now; return; }
    const dt = Math.max(0, Math.min(0.05, (now - prevTime) / 1000));
    prevTime = now;
    tAccum += dt;

    if (camGoalPos && camGoalTarget) {
      camera.position.lerp(camGoalPos, 0.09);
      controls.target.lerp(camGoalTarget, 0.09);
      if (camera.position.distanceTo(camGoalPos) < 0.15) { camGoalPos = null; camGoalTarget = null; }
    }
    controls.update();

    floorLayers.forEach((fl) => { fl.group.position.y = THREE.MathUtils.lerp(fl.group.position.y, fl.targetY, 0.14); });

    if (walkTargetRingTimer > 0) {
      walkTargetRingTimer -= dt;
      walkTargetRing.scale.set(1 + (1.1 - walkTargetRingTimer) * 0.6, 1 + (1.1 - walkTargetRingTimer) * 0.6, 1);
      walkTargetRingMat.opacity = Math.max(0, walkTargetRingTimer * 0.6);
    } else { walkTargetRingMat.opacity = 0; }

    let vx = 0; let vz = 0;
    if (keys['w'] || keys['arrowup']) vz -= 1;
    if (keys['s'] || keys['arrowdown']) vz += 1;
    if (keys['a'] || keys['arrowleft']) vx -= 1;
    if (keys['d'] || keys['arrowright']) vx += 1;
    if (vx !== 0 || vz !== 0) {
      clickWalkTarget = null;
      const len = Math.hypot(vx, vz);
      avatarGroup.position.x = THREE.MathUtils.clamp(avatarGroup.position.x + (vx / len) * 12 * dt, -30, 30);
      avatarGroup.position.z = THREE.MathUtils.clamp(avatarGroup.position.z + (vz / len) * 12 * dt, -20, 34);
    } else if (clickWalkTarget) {
      const dx = clickWalkTarget.x - avatarGroup.position.x;
      const dz = clickWalkTarget.z - avatarGroup.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.25) clickWalkTarget = null;
      else {
        const step = Math.min(dist, 12 * dt);
        avatarGroup.position.x += (dx / dist) * step;
        avatarGroup.position.z += (dz / dist) * step;
      }
    }

    drawMinimap();
    renderer.render(scene, camera);
  }

  function handleResize() {
    const w = wrap.clientWidth; const h = Math.max(1, wrap.clientHeight);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  window.addEventListener('resize', handleResize);

  updateFloorVisuals();
  requestAnimationFrame(animate);

  return {
    setActive(v) { active = v; if (v) handleResize(); },
    jumpToDestination(destId) {
      const found = DESTINATIONS.find((d) => d.id === destId);
      if (found) { activeDest = found; setFloor(found.floor, true); }
    },
  };
}
