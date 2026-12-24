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

const CREAM_HEX = 0xf2ece1;
const CREAM_DARK_HEX = 0xe3dacb;
const GLASS_HEX = 0x6f8ba6;
const AWNING_TEAL = 0x7cb8bc;
const SIGN_RED = '#b05a63';
const SOLAR_BLUE = 0x6e94b8;
const SHED_BLUE = 0x8fc1e3;

// Generates crisp pastel facade texture with horizontal concrete spandrels, airy slate-blue windows & mullions
function createFacadeTexture({ floors = 7, bays = 5, signageLines = null, hasGroundCanopy = false }) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 768;
  const ctx = c.getContext('2d');

  // Warm pastel cream/ivory base
  ctx.fillStyle = '#F2ECE1';
  ctx.fillRect(0, 0, c.width, c.height);

  const floorH = c.height / floors;
  const bayW = c.width / bays;

  for (let f = 0; f < floors; f++) {
    const yTop = f * floorH;
    const isGround = f === floors - 1;

    ctx.fillStyle = '#E0D7C7';
    ctx.fillRect(0, yTop + floorH * 0.34, c.width, 9);

    for (let b = 0; b < bays; b++) {
      const bx = b * bayW + 14;
      const bw = bayW - 28;
      const wy = yTop + floorH * (isGround ? 0.25 : 0.42);
      const wh = floorH * (isGround ? 0.65 : 0.46);

      ctx.fillStyle = hasGroundCanopy && isGround ? '#6D8C96' : '#738FA8';
      ctx.fillRect(bx, wy, bw, wh);
      const g = ctx.createLinearGradient(0, wy, 0, wy + wh);
      g.addColorStop(0, 'rgba(230,242,255,0.4)');
      g.addColorStop(1, 'rgba(71,96,120,0.12)');
      ctx.fillStyle = g;
      ctx.fillRect(bx, wy, bw, wh);

      ctx.fillStyle = '#D4CCB9';
      const mullions = 3;
      for (let m = 1; m <= mullions; m++) {
        ctx.fillRect(bx + (bw * m) / (mullions + 1) - 1.5, wy, 3, wh);
      }
    }

    ctx.fillStyle = '#FAF6EE';
    ctx.fillRect(0, yTop + floorH * 0.30, c.width, 7);
  }

  ctx.fillStyle = '#F5F0E6';
  for (let b = 0; b <= bays; b++) {
    ctx.fillRect(b * bayW - 10, 0, 20, c.height);
    ctx.fillStyle = '#DDD4C4';
    ctx.fillRect(b * bayW + 9, 0, 3, c.height);
    ctx.fillStyle = '#F5F0E6';
  }

  ctx.fillStyle = '#F7F2E9';
  ctx.fillRect(0, 0, c.width, 18);

  if (signageLines && signageLines.length) {
    signageLines.forEach((line, idx) => {
      const y = idx * floorH + floorH * 0.19;
      ctx.fillStyle = '#FBF7F0';
      ctx.fillRect(48, y - 16, c.width - 96, 32);
      ctx.fillStyle = SIGN_RED;
      ctx.font = `800 ${idx === 0 ? 28 : idx === 1 ? 26 : 23}px "Plus Jakarta Sans", system-ui, sans-serif`;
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

function createStairTowerTexture() {
  const c = document.createElement('canvas');
  c.width = 160; c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#EBE4D8';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = '#DAD0C0';
  ctx.fillRect(0, 0, 14, c.height);
  ctx.fillRect(c.width - 14, 0, 14, c.height);
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = '#738FA8';
    ctx.fillRect(c.width / 2 - 12, 42 + i * 74, 24, 38);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSolarTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#6E94B8';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = '#DCE9F5';
  ctx.lineWidth = 3;
  for (let x = 0; x <= c.width; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, c.height); ctx.stroke(); }
  for (let y = 0; y <= c.height; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(c.width, y); ctx.stroke(); }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRoomLabelTexture(roomNo, roomLabel, cat) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 128;
  const ctx = c.getContext('2d');
  const bgMap = { eng: '#EEF4FF', arts: '#FFF4ED', admin: '#EEFAF8', access: '#EFFBF3', util: '#F4F6FA' };
  const strokeMap = { eng: '#5B84D7', arts: '#E28A5B', admin: '#4EA599', access: '#58B080', util: '#8B98AB' };
  ctx.fillStyle = bgMap[cat] || '#FAF8F5';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = strokeMap[cat] || '#8B98AB';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, c.width - 8, c.height - 8);
  ctx.fillStyle = strokeMap[cat] || '#334155';
  ctx.font = '800 34px "JetBrains Mono", ui-monospace, monospace';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(roomNo, c.width / 2, 46);
  ctx.fillStyle = '#334155';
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
  let clickWalkTarget = null;
  let qrCycleIdx = 0;
  let active = true;
  let isFloorTourRunning = false;
  let floorTourTimer = null;
  let floorTourStep = 0;

  // Soft airy pastel sky-lavender mist background
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xe9eef6);
  scene.fog = new THREE.FogExp2(0xe9eef6, 0.0044);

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

  // ==================== PASTEL VPPCOE&VA SITE & SURROUNDINGS ====================
  const siteGround = new THREE.Mesh(
    new THREE.PlaneGeometry(180, 160),
    new THREE.MeshStandardMaterial({ color: 0xdbe7d3, roughness: 0.96 })
  );
  siteGround.rotation.x = -Math.PI / 2;
  siteGround.position.y = -0.04;
  siteGround.receiveShadow = true;
  scene.add(siteGround);
  walkableGround.push(siteGround);

  // Warm pastel stone apron around building
  const apronMat = new THREE.MeshStandardMaterial({ color: 0xe6dfd4, roughness: 0.88 });
  const apron = new THREE.Mesh(new THREE.BoxGeometry(58, 0.1, 24), apronMat);
  apron.position.set(0, 0.02, 0.5);
  apron.receiveShadow = true;
  scene.add(apron);
  walkableGround.push(apron);

  // Pastel sage green grass lawn
  const lawn = new THREE.Mesh(
    new THREE.BoxGeometry(30, 0.12, 22),
    new THREE.MeshStandardMaterial({ color: 0xa8d0a4, roughness: 0.92 })
  );
  lawn.position.set(-13.5, 0.05, 22.8);
  lawn.receiveShadow = true;
  scene.add(lawn);
  walkableGround.push(lawn);

  // Soft pastel rainbow curb along lawn perimeter
  const curbColors = [0x93c5fd, 0xfde68a, 0x86efac, 0xfda4af, 0xfdba74];
  for (let i = 0; i < 24; i++) {
    const seg = new THREE.Mesh(
      new THREE.BoxGeometry(1.22, 0.24, 0.34),
      new THREE.MeshStandardMaterial({ color: curbColors[i % curbColors.length], roughness: 0.65 })
    );
    seg.position.set(-27.8 + i * 1.24, 0.14, 11.75);
    scene.add(seg);
  }

  // Pastel peach-terracotta sports ground
  const dirtGround = new THREE.Mesh(
    new THREE.BoxGeometry(28, 0.09, 22),
    new THREE.MeshStandardMaterial({ color: 0xdfb193, roughness: 0.95 })
  );
  dirtGround.position.set(18.5, 0.03, 23.0);
  dirtGround.receiveShadow = true;
  scene.add(dirtGround);
  walkableGround.push(dirtGround);

  // Pastel sand diagonal walkway
  const diagWalk = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.13, 24.5),
    new THREE.MeshStandardMaterial({ color: 0xe6d6c1, roughness: 0.85 })
  );
  diagWalk.position.set(3.2, 0.06, 22.0);
  diagWalk.rotation.y = -0.26;
  diagWalk.receiveShadow = true;
  scene.add(diagWalk);
  walkableGround.push(diagWalk);

  // Pastel blush-terracotta courtyard plaza
  const courtTile = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 0.13, 7.2),
    new THREE.MeshStandardMaterial({ color: 0xdab8a6, roughness: 0.82 })
  );
  courtTile.position.set(-0.6, 0.06, 4.4);
  courtTile.receiveShadow = true;
  scene.add(courtTile);

  // Soft pastel shrubs & trees
  function addShrub(x, z, s = 1, col = 0x86b884) {
    const m = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.65 * s, 1),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.85 })
    );
    m.position.set(x, 0.42 * s, z);
    m.castShadow = true;
    scene.add(m);
  }
  for (let i = 0; i < 9; i++) {
    addShrub(0.2 + i * 0.68, 12.2 + i * 1.9, 0.72, i % 2 === 0 ? 0x88ba88 : 0x9ec99a);
  }
  [
    [-32, -8, 2.2], [-34, 4, 2.0], [-29, -16, 2.5], [32, -10, 2.3],
    [34, 2, 2.1], [30, -18, 2.4], [12, -22, 2.2], [-10, -24, 2.4],
  ].forEach(([tx, tz, ts]) => {
    const g = new THREE.Group();
    const tr = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2 * ts, 0.28 * ts, 1.8 * ts, 7),
      new THREE.MeshStandardMaterial({ color: 0xa48d7e, roughness: 0.9 })
    );
    tr.position.y = 0.9 * ts;
    const ca = new THREE.Mesh(
      new THREE.DodecahedronGeometry(1.4 * ts, 1),
      new THREE.MeshStandardMaterial({ color: 0x92bc8d, roughness: 0.88 })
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
  const roofMat = new THREE.MeshStandardMaterial({ color: 0xd9d3ca, roughness: 0.85 });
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
      const wallMat = new THREE.MeshStandardMaterial({ color: CAT_COLORS[r.cat] || CAT_COLORS.eng, roughness: 0.56, transparent: true, opacity: 1 });
      const topMat = new THREE.MeshStandardMaterial({ map: createRoomLabelTexture(r.no, r.label, r.cat), roughness: 0.75, transparent: true, opacity: 1 });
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

  // ==================== REAL DESTINATION ROUTE PATH & WALK ANIMATION ====================
  // Waypoints mapped cleanly onto the exact WING_FRAMES corridors for EVERY destination!
  const DEST_ROUTES = {
    'computer-lab': {
      standard: [[7.95, 22.0], [7.95, 19.6], [10.4, 21.0]],
      accessible: [[1.2, 13.5], [7.95, 16.5], [7.95, 21.0], [10.4, 21.0]],
    },
    'visual-arts-studio': {
      // Floor 4 A-Wing: Rooms 411–412 Studio / Display
      standard: [[8.2, 1.6], [7.95, 2.8], [7.95, 5.0], [10.4, 5.0]],
      accessible: [[6.2, -2.7], [7.95, -1.0], [7.95, 5.0], [10.4, 5.0]],
    },
    'painting-studio': {
      // Floor 5 A-Wing: Room 516 Painting Studio
      standard: [[8.2, 1.6], [7.95, 12.0], [7.95, 21.5], [10.4, 21.5]],
      accessible: [[6.2, -2.7], [7.95, 2.0], [7.95, 21.5], [10.4, 21.5]],
    },
    'auditorium': {
      // Floor 6 B-Wing: Room 602 Seminar Hall
      standard: [[8.2, 1.6], [4.5, -3.5], [-4.8, -8.5], [-15.05, -12.0], [-15.05, -6.6], [-17.2, -6.6]],
      accessible: [[6.2, -2.7], [2.5, -4.5], [-4.8, -8.5], [-15.05, -12.0], [-15.05, -6.6], [-17.2, -6.6]],
    },
    'cafeteria': {
      // Ground B-Wing: Room 006-B Canteen & Kitchen
      standard: [[7.95, 12.0], [7.95, 1.6], [6.2, -2.7], [2.6, -5.2]],
      accessible: [[1.2, 13.5], [-6.8, 5.4], [-3.2, -1.0], [2.6, -5.2]],
    },
    'library': {
      // Floor 1 A-Wing: Room 113 Library & Reading Room
      standard: [[8.2, 1.6], [7.95, 9.0], [7.95, 14.2], [10.4, 14.2]],
      accessible: [[6.2, -2.7], [7.95, 2.0], [7.95, 14.2], [10.4, 14.2]],
    },
    'workshop': {
      // Ground B-Wing: Room 001 Workshop
      standard: [[1.2, 13.5], [-6.8, 5.4], [-15.05, -2.0], [-15.05, -9.8], [-17.2, -9.8]],
      accessible: [[1.2, 13.5], [-6.8, 5.4], [-12.0, 0.5], [-15.05, -4.5], [-15.05, -9.8], [-17.2, -9.8]],
    },
    'accessible-restroom': {
      // Ground Knuckle: Accessible WC / First Aid / Lifts 1–2
      standard: [[7.95, 12.0], [7.95, 2.0], [9.8, -2.2]],
      accessible: [[1.2, 13.5], [-6.8, 5.4], [6.2, -2.7], [9.8, -2.2]],
    },
    'exam-section': {
      // Ground Inner Spur: Room 003 Exam Section via Ramp (004)
      standard: [[1.2, 13.5], [-6.8, 5.4], [-9.6, 2.8], [-12.8, 0.4]],
      accessible: [[1.2, 13.5], [-6.8, 5.4], [-9.6, 2.8], [-12.8, 0.4]],
    },
  };

  const routeGroup = new THREE.Group();
  scene.add(routeGroup);
  let routeCurve = null;
  let walkProgress = 0;
  let isWalkingRoute = false;
  let activeRouteY = 0.25;

  function buildRouteForDest() {
    while (routeGroup.children.length) {
      const ch = routeGroup.children[0];
      routeGroup.remove(ch);
      if (ch.geometry) ch.geometry.dispose();
    }
    routeCurve = null;

    const isBpOpen = blueprintGroup.visible;
    if (!isBpOpen) return;

    const flObj = FLOORS.find((f) => f.id === activeDest.floor) || FLOORS[0];
    const gap = FLOOR_HEIGHT + explodeAmount * 1.55;
    // Place route cleanly right ON TOP of the active floor so it's 100% readable!
    activeRouteY = flObj.index * gap + FLOOR_HEIGHT + 0.08;

    const raw = DEST_ROUTES[activeDest.id] || DEST_ROUTES['computer-lab'];
    const pts2d = routeMode === 'accessible' ? raw.accessible : raw.standard;
    const pts = pts2d.map(([x, z]) => new THREE.Vector3(x, activeRouteY, z));
    const col = routeMode === 'accessible' ? 0x3fa16d : 0x5b84d7;

    if (pts.length >= 2) {
      const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.08);
      const geo = new THREE.TubeGeometry(curve, 64, 0.34, 8, false);
      geo.scale(1, 0.2, 1);
      const ribbon = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: col }));
      ribbon.position.y = activeRouteY * 0.8;
      routeGroup.add(ribbon);
      routeCurve = curve;
    }

    // Destination pin right over target room
    const end = pts[pts.length - 1];
    const pinStick = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.5, 8), new THREE.MeshBasicMaterial({ color: col }));
    pinStick.position.set(end.x, activeRouteY + 0.75, end.z);
    const pinHead = new THREE.Mesh(new THREE.SphereGeometry(0.55, 16, 16), new THREE.MeshStandardMaterial({ color: col, roughness: 0.3 }));
    pinHead.position.set(end.x, activeRouteY + 1.65, end.z);
    routeGroup.add(pinStick, pinHead);
  }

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
      // Show ONLY the selected floor cleanly when one floor (G–6) is chosen!
      fl.group.visible = !activeFlObj || fl.index === activeFlObj.index;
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
      <div class="rm-note">${isFull ? 'Click Walk There to open the floor & walk.' : (routeMode === 'accessible' ? 'Via Ramp (004) & Lifts 1–2.' : 'Direct corridor path.')}</div>
    `;

    buildRouteForDest();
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
      isWalkingRoute = false;
      btnWalk.innerHTML = '<span>▶ Walk There</span>';
      avatarGroup.position.set(1.2, 0.1, 13.5);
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
    if (isWalkingRoute) {
      isWalkingRoute = false;
      btnWalk.innerHTML = '<span>▶ Walk There</span>';
      return;
    }
    // Always open the destination's exact floor so you watch the man walk right to that room!
    setFloor(activeDest.floor, true);
    buildRouteForDest();
    if (routeCurve) {
      clickWalkTarget = null;
      walkProgress = 0;
      isWalkingRoute = true;
      const startPt = routeCurve.getPointAt(0);
      avatarGroup.position.set(startPt.x, activeRouteY, startPt.z);
      btnWalk.innerHTML = '<span>⏸ Stop</span>';
      showToast(`Walking to ${activeDest.name} (${activeDest.room})…`);
    }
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

  let activeCatFilter = null;

  const legendDefs = [
    { id: 'eng', name: 'Engineering / Labs', sub: 'Classrooms & Workshop', color: '#93B7F5', border: '#5B84D7', defaultFloor: '1' },
    { id: 'arts', name: 'Visual Arts', sub: 'Applied & Fine Art Studios', color: '#F7B48D', border: '#E28A5B', defaultFloor: '4' },
    { id: 'admin', name: 'Admin & Amenities', sub: 'Offices, Library & Canteen', color: '#8AD0C6', border: '#4EA599', defaultFloor: 'G' },
    { id: 'access', name: 'Lift & Ramp', sub: 'Lifts 1–2, Ramp (004)', color: '#98D8B2', border: '#58B080', defaultFloor: 'G' },
    { id: 'util', name: 'Stairs & Utilities', sub: 'Stairs, Toilets, Gen, Pump', color: '#CBD5E1', border: '#64748B', defaultFloor: 'G' },
  ];

  function applyCatFilter() {
    clickableRooms.forEach((box) => {
      const match = !activeCatFilter || box.userData.cat === activeCatFilter;
      const mats = Array.isArray(box.material) ? box.material : [box.material];
      mats.forEach((m, idx) => {
        if (idx === 3) return; // keep underside slab solid
        m.opacity = match ? 1 : 0.18;
      });
    });
    deptLegend.querySelectorAll('.legend-item').forEach((el) => {
      const on = el.dataset.cat === activeCatFilter;
      const def = legendDefs.find((d) => d.id === el.dataset.cat);
      el.classList.toggle('active', on);
      el.style.borderColor = on ? def.border : '';
      el.style.background = on ? `${def.color}38` : '';
    });
  }

  deptLegend.innerHTML = legendDefs.map((d) => `
    <div class="legend-item" data-cat="${d.id}" role="button" tabindex="0" title="Click to highlight ${d.name} rooms">
      <span class="legend-dot" style="background:${d.color};"></span>
      <div class="legend-text"><strong>${d.name}</strong><span>${d.sub}</span></div>
    </div>
  `).join('');

  deptLegend.querySelectorAll('.legend-item').forEach((el) => {
    const activate = () => {
      stopFloorTour();
      const cat = el.dataset.cat;
      const def = legendDefs.find((d) => d.id === cat);
      if (activeCatFilter === cat) {
        activeCatFilter = null;
        applyCatFilter();
        showToast('Showing all room colors');
        return;
      }
      activeCatFilter = cat;
      if (cat === 'access') {
        routeMode = 'accessible';
        btnAcc.classList.add('active');
        btnStd.classList.remove('active');
      }
      // Always open the best showcase floor if currently on exterior Full View
      const targetFloor = activeFloor === 'ALL' ? def.defaultFloor : activeFloor;
      setFloor(targetFloor, true);
      applyCatFilter();
      showToast(`Highlighted: ${def.name} (click again to clear)`);
    };
    el.addEventListener('click', activate);
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(); }
    });
  });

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

  // Info Card — shows ONLY the exact clicked floor & wing (never dumps other floors!)
  function openInfoCard(ud, hitY = null) {
    buildingCard.classList.remove('hidden');
    if (ud.type === 'room') {
      const catColors = { eng: '#5B84D7', arts: '#E28A5B', admin: '#4EA599', access: '#58B080', util: '#8B98AB' };
      const col = catColors[ud.cat] || '#5B84D7';
      buildingCardContent.innerHTML = `
        <div class="bc-head">
          <div class="bc-icon" style="background:${col}20;border:1.5px solid ${col};color:${col};font-family:var(--font-mono);font-weight:800;font-size:13px;padding:0 6px;">${ud.roomNo}</div>
          <div><div class="bc-title">${ud.roomLabel}</div><div class="bc-sub">${ud.floorName} · ${ud.wing}</div></div>
        </div>
        <div class="bc-desc">From approved VPPCOE&amp;VA blueprint (CE/2828/BPES/AL).</div>
        <button id="cardBackExtBtn" class="secondary-btn sm" style="width:100%;">← Back to Full Exterior</button>`;
      document.getElementById('cardBackExtBtn').addEventListener('click', () => {
        buildingCard.classList.add('hidden');
        setFloor('ALL', true);
      });
    } else {
      // Detect EXACT floor clicked from 3D height on the building!
      const floorOrder = ['G', '1', '2', '3', '4', '5', '6'];
      const floorIdx = hitY === null ? 0 : Math.min(6, Math.max(0, Math.floor(hitY / (BLD_H / 7))));
      const floorId = floorOrder[floorIdx];
      const flObj = FLOORS[floorIdx];
      const bp = FLOOR_ROOMS[floorId] || {};

      // Pick ONLY rooms from the clicked wing on THAT ONE floor!
      const t = (ud.title || '').toLowerCase();
      let wingName = 'A-Wing';
      let wingRooms = [];
      if (t.includes('b-wing')) {
        wingName = 'B-Wing';
        wingRooms = [...(bp.wingW || []), ...(bp.wingS || []), ...(bp.wingM || [])];
      } else if (t.includes('central')) {
        wingName = 'Central Lift Core';
        wingRooms = [...(bp.wingK || [])];
      } else {
        wingName = 'A-Wing';
        wingRooms = [...(bp.wingA || [])];
      }

      const catColors = { eng: '#5B84D7', arts: '#E28A5B', admin: '#4EA599', access: '#58B080', util: '#8B98AB' };
      const shownRooms = wingRooms.filter((r) => !String(r.no).startsWith('WC') && !String(r.no).startsWith('ST'));

      buildingCardContent.innerHTML = `
        <div class="bc-head">
          <div class="bc-icon" style="background:${flObj.color}22;border:1.5px solid ${flObj.color};color:${flObj.color};font-family:var(--font-mono);font-weight:800;font-size:15px;">${floorId}</div>
          <div>
            <div class="bc-title">${wingName} · ${flObj.name}</div>
            <div class="bc-sub">Rooms on this floor only</div>
          </div>
        </div>
        <div class="bc-rooms" style="max-height:190px;overflow-y:auto;margin-bottom:10px;">
          ${shownRooms.map((r) => `
            <div class="bc-room-row">
              <div class="bc-room-left">
                <span class="bc-fl-chip" style="background:${catColors[r.cat] || '#64748B'};">${r.no}</span>
                <div class="bc-room-no">${r.label}</div>
              </div>
            </div>
          `).join('')}
        </div>
        <button id="cardOpenBpBtn" class="primary-btn sm" style="width:100%;">Open ${flObj.name} Blueprint →</button>`;

      document.getElementById('cardOpenBpBtn').addEventListener('click', (ev) => {
        ev.stopPropagation();
        buildingCard.classList.add('hidden');
        stopFloorTour();
        setFloor(floorId, true);
        showToast(`Opened ${flObj.name} blueprint`);
      });
    }
  }
  closeBuildingCard.addEventListener('click', (ev) => {
    ev.stopPropagation();
    buildingCard.classList.add('hidden');
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') buildingCard.classList.add('hidden');
  });

  // Helper: find wing metadata on hit mesh or any parent group
  function findHitInfo(obj) {
    let cur = obj;
    while (cur) {
      if (cur.userData && (cur.userData.type === 'wing' || cur.userData.type === 'room')) {
        return cur.userData;
      }
      cur = cur.parent;
    }
    return null;
  }

  // Copy wing metadata onto every building block group so stair towers/awnings/solar roofs are ALL clickable!
  exteriorGroup.children.forEach((grp) => {
    const main = grp.children.find((ch) => ch.userData && ch.userData.type === 'wing');
    if (main) grp.userData = main.userData;
  });

  // Raycast click (reliable on mouse, trackpad & phone taps!)
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let downPos = { x: 0, y: 0 };
  renderer.domElement.addEventListener('pointerdown', (e) => { downPos = { x: e.clientX, y: e.clientY }; });
  renderer.domElement.addEventListener('pointerup', (e) => {
    if (e.target !== renderer.domElement) return;
    if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 10 || e.button !== 0) return;
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);

    if (exteriorGroup.visible) {
      const extHits = raycaster.intersectObjects(exteriorGroup.children, true);
      for (const h of extHits) {
        const info = findHitInfo(h.object);
        if (info) { openInfoCard(info, h.point.y); return; }
      }
    } else {
      const visRooms = clickableRooms.filter((m) => {
        let c = m; while (c) { if (!c.visible) return false; c = c.parent; } return true;
      });
      const rHits = raycaster.intersectObjects(visRooms, false);
      if (rHits.length) { openInfoCard(rHits[0].object.userData); return; }
    }

    const gHits = raycaster.intersectObjects(walkableGround, false);
    if (gHits.length) {
      const pt = gHits[0].point;
      clickWalkTarget = new THREE.Vector3(THREE.MathUtils.clamp(pt.x, -30, 30), blueprintGroup.visible ? activeRouteY : 0.1, THREE.MathUtils.clamp(pt.z, -20, 34));
      walkTargetRing.position.set(clickWalkTarget.x, blueprintGroup.visible ? activeRouteY : 0.15, clickWalkTarget.z);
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

  // ==================== NEAT INTERACTIVE MINI-MAP (CLICK TO WALK!) ====================
  const MM_W = 184;
  const MM_H = 148;
  const mmDpr = Math.min(window.devicePixelRatio || 1, 2);
  minimapCanvas.width = MM_W * mmDpr;
  minimapCanvas.height = MM_H * mmDpr;
  mmCtx.setTransform(mmDpr, 0, 0, mmDpr, 0, 0);

  const mmScale = 2.65;
  const mx = (wx) => MM_W * 0.5 + wx * mmScale;
  const mz = (wz) => MM_H * 0.45 + wz * mmScale;
  const invMx = (px) => (px - MM_W * 0.5) / mmScale;
  const invMz = (py) => (py - MM_H * 0.45) / mmScale;

  // Click anywhere on the Mini-Map to move your person there immediately!
  minimapCanvas.addEventListener('click', (e) => {
    const r = minimapCanvas.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * MM_W;
    const py = ((e.clientY - r.top) / r.height) * MM_H;
    const tx = THREE.MathUtils.clamp(invMx(px), -28, 28);
    const tz = THREE.MathUtils.clamp(invMz(py), -18, 30);
    isWalkingRoute = false;
    btnWalk.innerHTML = '<span>▶ Walk There</span>';
    clickWalkTarget = new THREE.Vector3(tx, blueprintGroup.visible ? activeRouteY : 0.1, tz);
    walkTargetRing.position.set(tx, blueprintGroup.visible ? activeRouteY : 0.15, tz);
    walkTargetRingTimer = 1.2;
    moveCamera(
      new THREE.Vector3(tx * 0.7 + 4, blueprintGroup.visible ? 42 : 24, tz * 0.7 + 34),
      new THREE.Vector3(tx * 0.65, blueprintGroup.visible ? activeRouteY : 5.0, tz * 0.65)
    );
  });

  function drawMinimap() {
    mmCtx.clearRect(0, 0, MM_W, MM_H);

    if (!blueprintGroup.visible) {
      // Exterior crisp architectural site map matching the real VPPCOE&VA photo
      mmCtx.fillStyle = '#EBF2E6';
      mmCtx.fillRect(0, 0, MM_W, MM_H);

      // Building perimeter apron
      mmCtx.fillStyle = '#E4DDD2';
      mmCtx.fillRect(mx(-27), mz(-17), 54 * mmScale, 28 * mmScale);

      // Pastel sage lawn + colorful curb strip
      mmCtx.fillStyle = '#A8D0A4';
      mmCtx.strokeStyle = '#7FB27B';
      mmCtx.lineWidth = 1;
      mmCtx.fillRect(mx(-27), mz(11.5), 29 * mmScale, 19 * mmScale);
      mmCtx.strokeRect(mx(-27), mz(11.5), 29 * mmScale, 19 * mmScale);
      const curbCols = ['#93C5FD', '#FDE68A', '#86EFAC', '#FDA4AF', '#FDBA74'];
      for (let i = 0; i < 15; i++) {
        mmCtx.fillStyle = curbCols[i % curbCols.length];
        mmCtx.fillRect(mx(-27 + i * 1.93), mz(10.8), 1.93 * mmScale, 1.3 * mmScale);
      }

      // Pastel peach sports ground
      mmCtx.fillStyle = '#DFB193';
      mmCtx.strokeStyle = '#C99574';
      mmCtx.fillRect(mx(4.5), mz(11.5), 26 * mmScale, 19 * mmScale);
      mmCtx.strokeRect(mx(4.5), mz(11.5), 26 * mmScale, 19 * mmScale);

      // Diagonal walkway & entrance tile
      mmCtx.save();
      mmCtx.translate(mx(3.2), mz(20));
      mmCtx.rotate(-0.26);
      mmCtx.fillStyle = '#EFE3D2';
      mmCtx.fillRect(-3.5, -28, 7, 56);
      mmCtx.restore();
      mmCtx.fillStyle = '#DAB8A6';
      mmCtx.fillRect(mx(-3.8), mz(1.5), 7.2 * mmScale, 6.2 * mmScale);

      // Building helper with crisp dark border
      const box = (x, z, bw, bd, fill, rot = 0) => {
        mmCtx.save();
        mmCtx.translate(mx(x), mz(z));
        mmCtx.rotate(-rot);
        mmCtx.fillStyle = fill;
        mmCtx.strokeStyle = '#64748B';
        mmCtx.lineWidth = 1.2;
        mmCtx.fillRect((-bw / 2) * mmScale, (-bd / 2) * mmScale, bw * mmScale, bd * mmScale);
        mmCtx.strokeRect((-bw / 2) * mmScale, (-bd / 2) * mmScale, bw * mmScale, bd * mmScale);
        mmCtx.restore();
      };

      // Rear annexes
      box(-18.5, -9.8, 12.2, 11.4, '#ECE4D6', 0.12);
      box(18.0, -8.6, 12.6, 10.6, '#ECE4D6', -0.1);
      // Main wings + center connector
      box(-14.2, 3.2, 20.4, 8.4, '#F5EFE4', 0.12);
      box(-1.0, -4.2, 10.6, 7.4, '#F5EFE4', -0.05);
      box(13.8, 3.8, 20.8, 8.6, '#F5EFE4', -0.1);
      // Solar roof accent on B-Wing
      box(-9.6, 3.0, 9.2, 5.4, '#6E94B8', 0.12);
      // Blue shed roof on center
      box(-1.0, -4.6, 7.4, 4.6, '#8FC1E3', -0.05);
      // Teal awning on A-Wing front
      mmCtx.fillStyle = '#7CB8BC';
      mmCtx.fillRect(mx(6.0), mz(7.8), 14 * mmScale, 2.0 * mmScale);

      // Subtle crisp micro-labels
      mmCtx.textAlign = 'center';
      mmCtx.textBaseline = 'middle';
      mmCtx.fillStyle = '#334155';
      mmCtx.font = '700 8px "JetBrains Mono", monospace';
      mmCtx.fillText('B', mx(-19.5), mz(3.2));
      mmCtx.fillText('A', mx(14.0), mz(3.8));
      mmCtx.fillStyle = '#3D6B3B';
      mmCtx.fillText('Lawn', mx(-12.5), mz(21.0));
      mmCtx.fillStyle = '#8C5837';
      mmCtx.fillText('Ground', mx(17.5), mz(21.0));
    } else {
      // Exact Blueprint Wing Mini-Map when a floor (G–6) is open!
      mmCtx.fillStyle = '#F5F7FA';
      mmCtx.fillRect(0, 0, MM_W, MM_H);

      const bpRect = (fk, x0, z0, rw, rd, col) => {
        const f = WING_FRAMES[fk];
        mmCtx.save();
        mmCtx.translate(mx(f.x), mz(f.z));
        mmCtx.rotate(-f.rotY);
        mmCtx.fillStyle = col;
        mmCtx.strokeStyle = '#64748B';
        mmCtx.lineWidth = 1;
        mmCtx.fillRect(x0 * mmScale, z0 * mmScale, rw * mmScale, rd * mmScale);
        mmCtx.strokeRect(x0 * mmScale, z0 * mmScale, rw * mmScale, rd * mmScale);
        mmCtx.restore();
      };
      bpRect('W', -3.1, -8.5, 5.4, 17.5, '#93B7F5');
      bpRect('S', -5.6, -1.8, 10.6, 3.8, '#8AD0C6');
      bpRect('M', -10.2, -2.6, 21.0, 4.8, '#93B7F5');
      bpRect('K', -3.4, -3.2, 6.8, 5.4, '#98D8B2');
      bpRect('A', -2.6, -10.8, 5.4, 22.0, activeFloor === '4' || activeFloor === '5' ? '#F7B48D' : '#8AD0C6');

      // Live route line inside mini-map
      const raw = DEST_ROUTES[activeDest.id] || DEST_ROUTES['computer-lab'];
      const pts = routeMode === 'accessible' ? raw.accessible : raw.standard;
      mmCtx.strokeStyle = routeMode === 'accessible' ? '#3FA16D' : '#5B84D7';
      mmCtx.lineWidth = 2.2;
      mmCtx.beginPath();
      pts.forEach(([px, pz], idx) => (idx === 0 ? mmCtx.moveTo(mx(px), mz(pz)) : mmCtx.lineTo(mx(px), mz(pz))));
      mmCtx.stroke();

      const end = pts[pts.length - 1];
      mmCtx.fillStyle = routeMode === 'accessible' ? '#3FA16D' : '#5B84D7';
      mmCtx.beginPath(); mmCtx.arc(mx(end[0]), mz(end[1]), 3.5, 0, Math.PI * 2); mmCtx.fill();
    }

    // Live person indicator
    mmCtx.fillStyle = '#2563EB';
    mmCtx.beginPath();
    mmCtx.arc(mx(avatarGroup.position.x), mz(avatarGroup.position.z), 4.4, 0, Math.PI * 2);
    mmCtx.fill();
    mmCtx.strokeStyle = '#FFFFFF';
    mmCtx.lineWidth = 1.8;
    mmCtx.stroke();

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
      isWalkingRoute = false;
      btnWalk.innerHTML = '<span>▶ Walk There</span>';
      const len = Math.hypot(vx, vz);
      avatarGroup.position.x = THREE.MathUtils.clamp(avatarGroup.position.x + (vx / len) * 12 * dt, -30, 30);
      avatarGroup.position.z = THREE.MathUtils.clamp(avatarGroup.position.z + (vz / len) * 12 * dt, -20, 34);
    } else if (isWalkingRoute && routeCurve) {
      walkProgress += dt * 0.22;
      if (walkProgress >= 1) {
        walkProgress = 1;
        isWalkingRoute = false;
        btnWalk.innerHTML = '<span>▶ Walk Again</span>';
        showToast(`✓ Reached ${activeDest.name} (${activeDest.room})!`);
      }
      const p = routeCurve.getPointAt(walkProgress);
      if (p) {
        avatarGroup.position.set(p.x, activeRouteY + Math.abs(Math.sin(tAccum * 10)) * 0.18, p.z);
      }
    } else if (clickWalkTarget) {
      const dx = clickWalkTarget.x - avatarGroup.position.x;
      const dz = clickWalkTarget.z - avatarGroup.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.25) clickWalkTarget = null;
      else {
        const step = Math.min(dist, 12 * dt);
        avatarGroup.position.x += (dx / dist) * step;
        avatarGroup.position.z += (dz / dist) * step;
        avatarGroup.position.y = (blueprintGroup.visible ? activeRouteY : 0.1) + Math.abs(Math.sin(tAccum * 10)) * 0.14;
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
