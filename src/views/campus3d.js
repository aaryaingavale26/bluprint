// View 1: Clean, Realistic Interactive 3D Campus Map (Three.js)
// Modern architectural diorama — NO holograms, NO floating pipes, NO rainbow stripes!
// Flat map-style route ribbon · Clean dollhouse floor cutaway · One-click visit to every building

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import {
  DEPARTMENTS,
  FLOORS,
  DESTINATIONS,
  QR_POLES,
} from '../data/campusData.js';
import { getDeptIconSVG } from '../assets/icons.js';

const FLOOR_HEIGHT = 1.9;

// Calm matte building colors (clear department identity without neon glare)
const DEPT_MAT_COLORS = {
  eng: 0x3b82f6,   // Clean Royal Blue
  arts: 0xf97316,  // Warm Coral Orange
  admin: 0x0d9488, // Calm Teal
  access: 0x10b981,
  emerg: 0xdc2626,
};

function createLabelSprite(text, color = '#2563EB', small = false) {
  const c = document.createElement('canvas');
  c.width = small ? 280 : 256;
  c.height = small ? 48 : 54;
  const ctx = c.getContext('2d');

  ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
  ctx.beginPath();
  ctx.roundRect(5, 5, c.width - 10, c.height - 10, 20);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 3.5;
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(small ? 26 : 30, c.height / 2, small ? 5.5 : 6.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#0F172A';
  ctx.font = `700 ${small ? 19 : 22}px "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, small ? 40 : 46, c.height / 2 + 1);

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(small ? 4.1 : 4.2, small ? 0.72 : 0.88, 1);
  sprite.renderOrder = 16;
  return sprite;
}

const FLOOR_ROOM_PINS = {
  G: [
    { label: '010 Principal', x: 10.6, z: 4.5, color: '#0D9488' },
    { label: '019 Computer Lab', x: 10.6, z: 9.8, color: '#2563EB' },
    { label: '006-B Canteen', x: 0.2, z: -4.2, color: '#0D9488' },
    { label: '001 Workshop', x: -12.6, z: 2.0, color: '#2563EB' },
  ],
  1: [
    { label: '113 Central Library', x: 10.6, z: 7.4, color: '#0D9488' },
    { label: '112 Lab', x: 10.6, z: 0.4, color: '#2563EB' },
    { label: '105–109 Labs', x: -4.2, z: -5.8, color: '#2563EB' },
    { label: '101–103 Labs', x: -12.6, z: -0.6, color: '#2563EB' },
  ],
  2: [
    { label: '216 Seminar Hall', x: 10.6, z: 9.0, color: '#0D9488' },
    { label: '215 Placement', x: 10.6, z: 5.0, color: '#0D9488' },
    { label: '206–207 Physics/Mech', x: -4.2, z: -5.8, color: '#2563EB' },
    { label: '201–203 Labs', x: -12.6, z: -0.8, color: '#2563EB' },
  ],
  3: [
    { label: '314 Art Studio', x: 10.6, z: 3.4, color: '#F97316' },
    { label: '315 Girls Room', x: 10.6, z: 8.2, color: '#0D9488' },
    { label: '305–307 Labs', x: -4.2, z: -5.8, color: '#2563EB' },
    { label: '301–303 Labs', x: -12.6, z: -0.8, color: '#2563EB' },
  ],
  4: [
    { label: '411–412 Display Gallery', x: 10.6, z: 2.2, color: '#F97316' },
    { label: '415 Craft Center', x: 10.6, z: 7.4, color: '#F97316' },
    { label: '405 Fine Art Studio', x: -7.5, z: -3.2, color: '#F97316' },
    { label: '402–403 Drawing Hall', x: -12.6, z: 1.0, color: '#2563EB' },
  ],
  5: [
    { label: '516 Painting Studio', x: 10.6, z: 9.2, color: '#F97316' },
    { label: '515 Applied Studio', x: 10.6, z: 5.2, color: '#F97316' },
    { label: '504 Common Workshop', x: -6.4, z: -4.4, color: '#F97316' },
    { label: '506–507 Studios', x: -12.6, z: -0.5, color: '#F97316' },
  ],
  6: [
    { label: '616 Digital Library', x: 10.6, z: 8.8, color: '#2563EB' },
    { label: '611 Law Office', x: 10.6, z: 0.4, color: '#0D9488' },
    { label: '607 Computer Ctr', x: -3.8, z: -5.8, color: '#2563EB' },
    { label: '602 Auditorium', x: -12.6, z: -1.0, color: '#2563EB' },
  ],
};

// Clean subdivided architectural rooms inside each wing
function buildDetailedRooms({ w, d, count, deptPattern, floorObj }) {
  const roomGroup = new THREE.Group();
  const gap = 0.24;
  const alongZ = d >= w;
  const roomLen = (alongZ ? d : w) / count;
  const innerSpan = (alongZ ? w : d) - 0.55;
  const meshes = [];

  for (let i = 0; i < count; i++) {
    const dk = deptPattern[i % deptPattern.length];
    const rw = alongZ ? innerSpan : roomLen - gap;
    const rd = alongZ ? roomLen - gap : innerSpan;
    const offset = -(alongZ ? d : w) / 2 + roomLen * (i + 0.5);

    const mat = new THREE.MeshStandardMaterial({
      color: DEPT_MAT_COLORS[dk] || 0x3b82f6,
      roughness: 0.58,
      metalness: 0.04,
    });
    const roomMesh = new THREE.Mesh(
      new THREE.BoxGeometry(rw, FLOOR_HEIGHT - 0.34, rd),
      mat
    );
    roomMesh.position.set(
      alongZ ? 0.16 : offset,
      (FLOOR_HEIGHT - 0.34) / 2 + 0.14,
      alongZ ? offset : -0.16
    );
    roomMesh.castShadow = true;
    roomMesh.receiveShadow = true;
    roomMesh.userData = { type: 'department', deptKey: dk, floorId: floorObj.id, floorIndex: floorObj.index };
    roomGroup.add(roomMesh);
    meshes.push(roomMesh);

    // Subtle crisp glass windows (solid matte-sky blue-grey, NO glow!)
    const winMat = new THREE.MeshStandardMaterial({
      color: 0xdbeafe,
      roughness: 0.2,
      metalness: 0.35,
    });
    const win = new THREE.Mesh(new THREE.BoxGeometry(rw + 0.05, 0.44, rd + 0.05), winMat);
    win.position.set(roomMesh.position.x, FLOOR_HEIGHT * 0.58, roomMesh.position.z);
    roomGroup.add(win);
  }
  return { roomGroup, meshes };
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

  // State
  let activeDest = DESTINATIONS[0]; // Computer Lab (clean ground route to start!)
  let routeMode = 'standard';
  let activeFloor = 'ALL';
  let explodeAmount = 0;
  let isWalkingRoute = false;
  let walkProgress = 0;
  let clickWalkTarget = null;
  let qrCycleIdx = 0;
  let isLightMode = true;
  let active = true;
  let isFloorTourRunning = false;
  let floorTourTimer = null;
  let floorTourStep = 0;

  // Scene — Calm, bright, natural architectural sky
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xe3ebf4);
  scene.fog = new THREE.FogExp2(0xe3ebf4, 0.0042);

  const camera = new THREE.PerspectiveCamera(38, wrap.clientWidth / Math.max(1, wrap.clientHeight), 0.5, 260);
  // Wide high 3/4 bird's-eye angle looking straight INTO the courtyard & ALL buildings!
  camera.position.set(14, 38, 48);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(wrap.clientWidth, wrap.clientHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.domElement.style.cursor = 'grab';
  wrap.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.enablePan = true;
  controls.enableZoom = true;
  controls.enableRotate = true;
  controls.rotateSpeed = 0.85;
  controls.zoomSpeed = 1.0;
  controls.panSpeed = 0.9;
  controls.maxPolarAngle = Math.PI * 0.47;
  controls.minDistance = 8;
  controls.maxDistance = 100;
  controls.target.set(-1.5, 3.0, 2.5);
  controls.update();

  let camGoalPos = null;
  let camGoalTarget = null;
  controls.addEventListener('start', () => {
    camGoalPos = null;
    camGoalTarget = null;
    renderer.domElement.style.cursor = 'grabbing';
  });
  controls.addEventListener('end', () => {
    renderer.domElement.style.cursor = 'grab';
  });

  // Soft Natural Sun Lighting
  const hemiLight = new THREE.HemisphereLight(0xffffff, 0xa8b6c7, 1.2);
  scene.add(hemiLight);

  const dirLight = new THREE.DirectionalLight(0xfffaf0, 1.35);
  dirLight.position.set(28, 52, 26);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.width = 2048;
  dirLight.shadow.mapSize.height = 2048;
  dirLight.shadow.camera.near = 10;
  dirLight.shadow.camera.far = 120;
  const sd = 34;
  dirLight.shadow.camera.left = -sd;
  dirLight.shadow.camera.right = sd;
  dirLight.shadow.camera.top = sd;
  dirLight.shadow.camera.bottom = -sd;
  dirLight.shadow.bias = -0.0005;
  scene.add(dirLight);

  const fillLight = new THREE.DirectionalLight(0xcfe0f5, 0.5);
  fillLight.position.set(-28, 22, -20);
  scene.add(fillLight);

  const clickableBuildings = [];
  const walkableGroundMeshes = [];
  const floorLayers = [];
  const roofObjects = [];
  const activeRoomPinGroup = new THREE.Group();
  scene.add(activeRoomPinGroup);

  // ==================== GROUND, COURTYARD, ROAD & PARKING ====================
  const plinthMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.8 });
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(48, 1.2, 42), plinthMat);
  plinth.position.set(0, -0.62, 1.5);
  plinth.receiveShadow = true;
  scene.add(plinth);

  const groundMat = new THREE.MeshStandardMaterial({ color: 0xecf1f6, roughness: 0.92 });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(46, 40), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, 0.01, 1.5);
  ground.receiveShadow = true;
  scene.add(ground);
  walkableGroundMeshes.push(ground);

  // Very subtle architectural paving grid
  const gridHelper = new THREE.GridHelper(46, 23, 0xd4dde7, 0xe1e8ef);
  gridHelper.position.set(0, 0.02, 1.5);
  scene.add(gridHelper);

  // Road
  const roadMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9 });
  const road = new THREE.Mesh(new THREE.BoxGeometry(46, 0.08, 5.2), roadMat);
  road.position.set(0, 0.04, 18.8);
  road.receiveShadow = true;
  scene.add(road);
  walkableGroundMeshes.push(road);

  const dashMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });
  for (let x = -20; x <= 20; x += 3.5) {
    const dash = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.16), dashMat);
    dash.rotation.x = -Math.PI / 2;
    dash.position.set(x, 0.09, 18.8);
    scene.add(dash);
  }

  // Entry Walkway (Warm Stone)
  const walkMat = new THREE.MeshStandardMaterial({ color: 0xd1dae5, roughness: 0.78 });
  const entryWalk = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.06, 12.2), walkMat);
  entryWalk.position.set(0, 0.035, 10.6);
  entryWalk.receiveShadow = true;
  scene.add(entryWalk);
  walkableGroundMeshes.push(entryWalk);

  // Clean Courtyard Lawn & Stone Plaza
  const courtLawn = new THREE.Mesh(
    new THREE.CylinderGeometry(6.0, 6.1, 0.09, 48),
    new THREE.MeshStandardMaterial({ color: 0xa7d7be, roughness: 0.85 })
  );
  courtLawn.position.set(0, 0.045, 2.2);
  courtLawn.receiveShadow = true;
  scene.add(courtLawn);
  walkableGroundMeshes.push(courtLawn);

  const courtOuter = new THREE.Mesh(
    new THREE.CylinderGeometry(4.4, 4.5, 0.11, 48),
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.65 })
  );
  courtOuter.position.set(0, 0.055, 2.2);
  courtOuter.receiveShadow = true;
  scene.add(courtOuter);
  walkableGroundMeshes.push(courtOuter);

  const courtPool = new THREE.Mesh(
    new THREE.CylinderGeometry(1.65, 1.78, 0.3, 32),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.25, metalness: 0.15 })
  );
  courtPool.position.set(0, 0.19, 2.2);
  scene.add(courtPool);

  // Trees
  function addTree(x, z, scale = 1) {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14 * scale, 0.2 * scale, 1.25 * scale, 8),
      new THREE.MeshStandardMaterial({ color: 0x8d6e63, roughness: 0.9 })
    );
    trunk.position.y = 0.62 * scale;
    trunk.castShadow = true;
    const canopy = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.92 * scale, 1),
      new THREE.MeshStandardMaterial({ color: 0x4ca678, roughness: 0.78 })
    );
    canopy.position.y = 1.72 * scale;
    canopy.castShadow = true;
    g.add(trunk, canopy);
    g.position.set(x, 0.08, z);
    scene.add(g);
  }
  addTree(-4.4, 5.4, 0.9);
  addTree(4.2, 5.5, 0.84);
  addTree(-4.6, -0.4, 0.85);
  addTree(4.4, -0.6, 0.82);
  addTree(-16.2, 11.4, 1.0);
  addTree(16.6, 12.6, 1.0);
  addTree(16.8, 3.0, 0.88);
  addTree(-17.2, 1.2, 0.95);

  // Parking Area
  const parkingPad = new THREE.Mesh(
    new THREE.BoxGeometry(11.8, 0.07, 7.6),
    new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.9 })
  );
  parkingPad.position.set(-11.4, 0.04, 12.2);
  parkingPad.receiveShadow = true;
  scene.add(parkingPad);
  walkableGroundMeshes.push(parkingPad);

  for (let i = 0; i < 5; i++) {
    const px = -15.6 + i * 2.1;
    const isAccBay = i === 4;
    const bay = new THREE.Mesh(
      new THREE.PlaneGeometry(1.65, 3.7),
      new THREE.MeshBasicMaterial({ color: isAccBay ? 0x10b981 : 0xe2e8f0, opacity: isAccBay ? 0.85 : 0.45, transparent: true })
    );
    bay.rotation.x = -Math.PI / 2;
    bay.position.set(px, 0.09, 13.4);
    scene.add(bay);
  }

  const parkLabel = createLabelSprite('Parking', '#059669');
  parkLabel.position.set(-11.4, 1.9, 12.2);
  parkLabel.scale.set(2.9, 0.65, 1);
  scene.add(parkLabel);

  // Clean Main Gate Arch
  const pillarMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 });
  const pLeft = new THREE.Mesh(new THREE.BoxGeometry(0.85, 4.0, 0.85), pillarMat);
  pLeft.position.set(-3.4, 2.0, 16.0); pLeft.castShadow = true;
  const pRight = pLeft.clone();
  pRight.position.set(3.4, 2.0, 16.0);
  const crossBeam = new THREE.Mesh(
    new THREE.BoxGeometry(8.2, 0.78, 1.0),
    new THREE.MeshStandardMaterial({ color: 0x0d9488, roughness: 0.42 })
  );
  crossBeam.position.set(0, 4.05, 16.0); crossBeam.castShadow = true;
  scene.add(pLeft, pRight, crossBeam);

  const gateLbl = createLabelSprite('Main Gate', '#0D9488');
  gateLbl.position.set(0, 5.3, 16.0);
  gateLbl.scale.set(3.3, 0.72, 1);
  scene.add(gateLbl);

  // ==================== CLEAN REALISTIC GROUND + 6 FLOORS ====================
  function makeCleanWing({ x, z, w, d, rotY = 0, roomCount, deptPattern, floorObj }) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;

    // Crisp ivory concrete slab (NO neon rainbow stripes!)
    const slabMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.65 });
    const slab = new THREE.Mesh(new THREE.BoxGeometry(w + 0.34, 0.2, d + 0.34), slabMat);
    slab.position.y = 0.1;
    slab.receiveShadow = true;
    slab.castShadow = true;
    g.add(slab);

    // Subtle thin trim strip on selected floor ONLY when inspecting
    const trimMat = new THREE.MeshBasicMaterial({ color: floorObj.hexInt, visible: false });
    const trim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.44, 0.16, d + 0.44), trimMat);
    trim.position.y = 0.11;
    g.add(trim);

    // Interior subdivided rooms
    const { roomGroup, meshes } = buildDetailedRooms({ w, d, count: roomCount, deptPattern, floorObj });
    g.add(roomGroup);
    meshes.forEach((m) => clickableBuildings.push(m));

    return { group: g, trimMat };
  }

  // Exact department mix per floor from the VPPCOE&VA Blueprints
  const FLOOR_RECIPES = [
    { aS: ['admin', 'admin', 'eng'], aN: ['admin', 'admin'], bM: ['eng', 'eng', 'admin'], bW: ['eng', 'eng', 'admin'] }, // G: 005 Lab, 006-A Lang Lab, 006-B Canteen next to Lift!
    { aS: ['admin', 'admin', 'eng'], aN: ['eng', 'admin'], bM: ['eng', 'eng', 'admin'], bW: ['eng', 'eng', 'eng'] },     // 1
    { aS: ['admin', 'admin', 'eng'], aN: ['eng', 'eng'], bM: ['eng', 'eng', 'admin'], bW: ['eng', 'eng', 'admin'] },     // 2
    { aS: ['admin', 'eng', 'eng'], aN: ['arts', 'admin'], bM: ['eng', 'eng', 'admin'], bW: ['eng', 'eng', 'eng'] },      // 3
    { aS: ['arts', 'arts', 'arts'], aN: ['arts', 'arts'], bM: ['arts', 'eng', 'admin'], bW: ['eng', 'eng', 'arts'] },    // 4
    { aS: ['arts', 'arts', 'arts'], aN: ['arts', 'admin'], bM: ['arts', 'arts', 'arts'], bW: ['arts', 'arts', 'arts'] }, // 5
    { aS: ['eng', 'eng', 'eng'], aN: ['admin', 'eng'], bM: ['admin', 'eng', 'eng'], bW: ['arts', 'eng', 'admin'] },      // 6
  ];

  const trimMatsByFloor = {};
  FLOORS.forEach((fl) => {
    const flGroup = new THREE.Group();
    flGroup.position.y = fl.index * FLOOR_HEIGHT;
    const rec = FLOOR_RECIPES[fl.index];
    trimMatsByFloor[fl.id] = [];

    [
      makeCleanWing({ x: 10.6, z: 7.4, w: 5.4, d: 8.8, roomCount: 3, deptPattern: rec.aS, floorObj: fl }),
      makeCleanWing({ x: 10.6, z: -0.6, w: 5.4, d: 6.4, roomCount: 2, deptPattern: rec.aN, floorObj: fl }),
      makeCleanWing({ x: -3.8, z: -5.8, w: 12.6, d: 5.2, rotY: 0.38, roomCount: 3, deptPattern: rec.bM, floorObj: fl }),
      makeCleanWing({ x: -12.6, z: -1.0, w: 5.0, d: 10.6, rotY: -0.1, roomCount: 3, deptPattern: rec.bW, floorObj: fl }),
    ].forEach((w) => {
      flGroup.add(w.group);
      trimMatsByFloor[fl.id].push(w.trimMat);
    });

    scene.add(flGroup);
    floorLayers.push({ index: fl.index, id: fl.id, group: flGroup, targetY: fl.index * FLOOR_HEIGHT });
  });

  // Clean Solid Roof Cap sitting flush on top of Floor 6 (NO floating slab!)
  const roofGroup = new THREE.Group();
  const topY = FLOORS.length * FLOOR_HEIGHT;
  roofGroup.position.y = topY;
  const roofSlabMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.72 });
  function addRoofPiece(x, z, w, d, rotY = 0) {
    const piece = new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, 0.34, d + 0.5), roofSlabMat);
    piece.position.set(x, 0.17, z);
    piece.rotation.y = rotY;
    piece.castShadow = true;
    piece.receiveShadow = true;
    roofGroup.add(piece);
  }
  addRoofPiece(10.6, 7.4, 5.4, 8.8);
  addRoofPiece(10.6, -0.6, 5.4, 6.4);
  addRoofPiece(-3.8, -5.8, 12.6, 5.2, 0.38);
  addRoofPiece(-12.6, -1.0, 5.0, 10.6, -0.1);
  scene.add(roofGroup);
  roofObjects.push(roofGroup);

  // ==================== SOLID ARCHITECTURAL LIFT & STAIR CORES (NO HOLOGRAMS!) ====================
  const totalH = topY + 0.5;
  // Clean architectural slate-framed Lift Tower with real steel corners
  const liftFrameGroup = new THREE.Group();
  liftFrameGroup.position.set(2.8, 0, -4.4);
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.45 });
  [[-1.65, -1.65], [1.65, -1.65], [-1.65, 1.65], [1.65, 1.65]].forEach(([cx, cz]) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.24, totalH, 0.24), frameMat);
    col.position.set(cx, totalH / 2, cz);
    col.castShadow = true;
    liftFrameGroup.add(col);
  });
  const liftCap = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.4, 3.6), frameMat);
  liftCap.position.y = totalH + 0.2;
  liftFrameGroup.add(liftCap);
  const liftGlass = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, totalH, 3.2),
    new THREE.MeshStandardMaterial({ color: 0xbfdbfe, transparent: true, opacity: 0.22, roughness: 0.15, metalness: 0.3 })
  );
  liftGlass.position.y = totalH / 2;
  liftGlass.userData = { type: 'department', deptKey: 'access' };
  liftFrameGroup.add(liftGlass);
  clickableBuildings.push(liftGlass);
  scene.add(liftFrameGroup);

  // Clean moving elevator cab inside
  const liftCabin = new THREE.Mesh(
    new THREE.BoxGeometry(2.3, 1.4, 2.3),
    new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.35 })
  );
  liftCabin.position.set(2.8, 1.8, -4.4);
  scene.add(liftCabin);

  // Solid architectural Stair Cores (calm warm concrete stone — NOT glowing orange!)
  const stairStoneMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.72 });
  [{ x: 9.4, z: -2.0 }, { x: -11.4, z: -7.2 }, { x: -8.6, z: 2.2 }].forEach((sp) => {
    const tower = new THREE.Mesh(new THREE.BoxGeometry(2.2, totalH, 2.2), stairStoneMat);
    tower.position.set(sp.x, totalH / 2, sp.z);
    tower.castShadow = true;
    tower.receiveShadow = true;
    tower.userData = { type: 'department', deptKey: 'emerg' };
    scene.add(tower);
    clickableBuildings.push(tower);
  });

  // Clean Wheelchair Ramps (subtle green concrete slope + metal handrails)
  function addRamp(x, z, len, width, rotY) {
    const g = new THREE.Group();
    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(width, 0.2, len),
      new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.6 })
    );
    slab.rotation.x = 0.12; slab.position.y = 0.26; slab.receiveShadow = true;
    const railMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.6, roughness: 0.3 });
    const railL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, len), railMat);
    railL.position.set(-width / 2 + 0.1, 0.74, 0); railL.rotation.x = 0.12;
    const railR = railL.clone(); railR.position.x = width / 2 - 0.1;
    g.add(slab, railL, railR);
    g.position.set(x, 0, z); g.rotation.y = rotY;
    scene.add(g);
  }
  addRamp(6.3, 8.6, 4.8, 1.6, 0.55);
  addRamp(-6.0, 3.4, 4.6, 1.6, -0.58);

  // Clean Well-Spaced Floating Labels
  const overviewLabels = new THREE.Group();
  const lblEng = createLabelSprite('Engineering', '#2563EB');
  lblEng.position.set(-9.5, topY + 2.2, -3.5);
  const lblArts = createLabelSprite('Visual Arts', '#F97316');
  lblArts.position.set(10.6, topY + 2.2, -0.2);
  const lblAdmin = createLabelSprite('Admin & Food', '#0D9488');
  lblAdmin.position.set(10.6, topY + 1.8, 9.0);
  const lblLift = createLabelSprite('Lift', '#059669');
  lblLift.position.set(2.8, topY + 2.2, -4.4);
  lblLift.scale.set(2.4, 0.65, 1);
  overviewLabels.add(lblEng, lblArts, lblAdmin, lblLift);
  scene.add(overviewLabels);

  // Clean Physical QR Sign Posts (NO pulsing hologram circles!)
  QR_POLES.forEach((qp) => {
    const dept = DEPARTMENTS[qp.dept] || DEPARTMENTS.admin;
    const g = new THREE.Group();
    g.position.set(qp.x, 0.08, qp.z);
    const pole = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 2.0, 0.2),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.5 })
    );
    pole.position.y = 1.0; pole.castShadow = true;
    const cap = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.3, 0.24),
      new THREE.MeshStandardMaterial({ color: dept.hexInt, roughness: 0.35 })
    );
    cap.position.y = 1.92;
    const qrTile = new THREE.Mesh(
      new THREE.PlaneGeometry(0.3, 0.3),
      new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })
    );
    qrTile.position.set(0, 1.32, 0.11);
    g.add(pole, cap, qrTile);
    pole.userData = { type: 'qr', qrPole: qp };
    clickableBuildings.push(pole);
    scene.add(g);
  });

  // Ground click-to-walk marker (brief subtle circle only when you click)
  const walkTargetRingMat = new THREE.MeshBasicMaterial({ color: 0x2563eb, transparent: true, opacity: 0, side: THREE.DoubleSide });
  const walkTargetRing = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.72, 28), walkTargetRingMat);
  walkTargetRing.rotation.x = -Math.PI / 2; walkTargetRing.position.y = 0.14;
  scene.add(walkTargetRing);
  let walkTargetRingTimer = 0;

  // ==================== ROOM PINS WHEN A FLOOR IS SELECTED ====================
  function rebuildActiveFloorPins(floorId) {
    while (activeRoomPinGroup.children.length) activeRoomPinGroup.remove(activeRoomPinGroup.children[0]);
    overviewLabels.visible = floorId === 'ALL';
    if (floorId === 'ALL') return;
    const fl = FLOORS.find((f) => f.id === floorId);
    const pins = FLOOR_ROOM_PINS[floorId] || [];
    const baseY = fl.index * (FLOOR_HEIGHT + explodeAmount * 1.45);
    pins.forEach((p) => {
      const spr = createLabelSprite(p.label, p.color, true);
      spr.position.set(p.x, baseY + FLOOR_HEIGHT + 1.1, p.z);
      activeRoomPinGroup.add(spr);
    });
  }

  // ==================== SLEEK FLAT MAP-STYLE ROUTE RIBBON (NO FLOATING PIPE!) ====================
  const routeGroup = new THREE.Group();
  scene.add(routeGroup);
  let routeCurve = null;
  let routeDots = [];
  let destPinGroup = null;

  function buildActiveRoute() {
    while (routeGroup.children.length) {
      const ch = routeGroup.children[0];
      routeGroup.remove(ch);
      if (ch.geometry) ch.geometry.dispose();
    }
    routeDots = [];

    const ptsRaw = routeMode === 'accessible' ? activeDest.accessiblePath : activeDest.standardPath;
    // Keep ground path flat ON the pavement (y = 0.14)! Only rise cleanly inside buildings if upstairs
    const groundPts = ptsRaw
      .filter(([, y]) => y <= 1.2)
      .map(([x, , z]) => new THREE.Vector3(x, 0.14, z));

    const finalRaw = ptsRaw[ptsRaw.length - 1];
    const endTarget = new THREE.Vector3(
      finalRaw[0],
      finalRaw[1] <= 1.2 ? 0.14 : activeDest.target.floorIndex * (FLOOR_HEIGHT + explodeAmount * 1.45) + 1.4,
      finalRaw[2]
    );

    const routeColor = routeMode === 'accessible' ? 0x059669 : 0x2563eb;

    if (groundPts.length >= 2) {
      const groundCurve = new THREE.CatmullRomCurve3(groundPts, false, 'catmullrom', 0.15);
      // Thin flat ribbon right on the ground — looks like Google Maps, NOT a floating pipe!
      const ribbonGeo = new THREE.TubeGeometry(groundCurve, 64, 0.24, 6, false);
      ribbonGeo.scale(1, 0.16, 1); // flatten vertically into a crisp strip!
      const ribbon = new THREE.Mesh(ribbonGeo, new THREE.MeshBasicMaterial({ color: routeColor }));
      ribbon.position.y = 0.12;
      routeGroup.add(ribbon);

      // Subtle white animated directional dots sliding flat along the ground strip
      const dotGeo = new THREE.SphereGeometry(0.14, 10, 10);
      dotGeo.scale(1, 0.35, 1);
      const dotMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      for (let i = 0; i < 6; i++) {
        const d = new THREE.Mesh(dotGeo, dotMat);
        routeGroup.add(d);
        routeDots.push({ mesh: d, offset: i / 6, curve: groundCurve });
      }
      routeCurve = groundCurve;
    }

    // Clean minimalist Destination Pin
    destPinGroup = new THREE.Group();
    destPinGroup.position.copy(endTarget);
    const pinStick = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 1.5, 8),
      new THREE.MeshBasicMaterial({ color: routeColor })
    );
    pinStick.position.y = 0.75;
    const pinHead = new THREE.Mesh(
      new THREE.SphereGeometry(0.45, 16, 16),
      new THREE.MeshStandardMaterial({ color: routeColor, roughness: 0.3 })
    );
    pinHead.position.y = 1.65;
    destPinGroup.add(pinStick, pinHead);
    routeGroup.add(destPinGroup);

    const dist = routeMode === 'accessible' ? activeDest.accessDist : activeDest.standardDist;
    const eta = routeMode === 'accessible' ? activeDest.accessTime : activeDest.standardTime;
    const flColor = (FLOORS.find((f) => f.id === activeDest.floor) || FLOORS[0]).color;
    const floorText = activeDest.floor === 'G' ? 'Ground' : `Floor ${activeDest.floor}`;

    routeBadge.className = `route-pill ${routeMode}`;
    routeBadge.textContent = routeMode === 'accessible' ? 'RAMP & LIFT' : 'NORMAL';
    routeMetrics.innerHTML = `
      <div class="rm-top">
        <span>${activeDest.name}</span>
        <span class="badge-mono" style="background:${flColor};color:#fff;">${floorText}</span>
      </div>
      <div class="rm-meta">
        <span>${eta}</span><span>·</span><span>${dist}</span><span>·</span><span>${activeDest.room}</span>
      </div>
      <div class="rm-note">${routeMode === 'accessible' ? 'Uses ramp and lift (no stairs).' : 'Walk path from Main Gate.'}</div>
    `;
  }

  // ==================== CLEAN MINI PERSON (NO HOLOGRAM RING!) ====================
  const avatarGroup = new THREE.Group();
  const avBody = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.32, 0.62, 8, 14),
    new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.38 })
  );
  avBody.position.y = 0.68; avBody.castShadow = true;
  const avHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.26, 14, 14),
    new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.5 })
  );
  avHead.position.y = 1.32; avHead.castShadow = true;
  avatarGroup.add(avBody, avHead);
  avatarGroup.position.set(0, 0.1, 14.5);
  scene.add(avatarGroup);

  const keys = {};
  window.addEventListener('keydown', (e) => {
    if (document.activeElement && ['INPUT', 'SELECT'].includes(document.activeElement.tagName)) return;
    const key = e.key.toLowerCase();
    keys[key] = true;
    if (key === 'e' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) {
      exportSceneToGLB();
    }
  });
  window.addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });

  // ==================== EXPORT 3D SCENE AS .GLB (FOR WINDOWS 3D VIEWER / BLENDER) ====================
  const exportGlbBtn = document.getElementById('exportGlbBtn');
  let isExporting = false;

  function exportSceneToGLB() {
    if (isExporting) return;
    isExporting = true;

    // Temporarily hide 2D label sprites, grid helper, and transient click ring for a clean .glb
    const hidden = [];
    scene.traverse((obj) => {
      if ((obj.isSprite || obj.type === 'GridHelper' || obj === walkTargetRing) && obj.visible) {
        obj.visible = false;
        hidden.push(obj);
      }
    });

    const restore = () => {
      hidden.forEach((obj) => { obj.visible = true; });
      isExporting = false;
    };

    const exporter = new GLTFExporter();
    showToast('Exporting vppcoe_campus.glb…');
    exporter.parse(
      scene,
      (result) => {
        try {
          const blob = new Blob([result], { type: 'model/gltf-binary' });
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = 'vppcoe_campus.glb';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          setTimeout(() => URL.revokeObjectURL(url), 1000);
          showToast('✓ Downloaded vppcoe_campus.glb!');
        } catch (err) {
          console.error('GLB download failed:', err);
          showToast('Export failed — check console.');
        } finally {
          restore();
        }
      },
      (err) => {
        console.error('Export failed:', err);
        showToast('Export failed — check console.');
        restore();
      },
      { binary: true, onlyVisible: true }
    );
  }

  if (exportGlbBtn) {
    exportGlbBtn.addEventListener('click', exportSceneToGLB);
  }

  // ==================== CLEAN DOLLHOUSE FLOOR CUTAWAY ====================
  function updateFloorVisuals() {
    const activeFlObj = activeFloor === 'ALL' ? null : FLOORS.find((f) => f.id === activeFloor);
    const gap = FLOOR_HEIGHT + explodeAmount * 1.45;

    // Show roof only when looking at ALL floors stacked together
    roofObjects.forEach((r) => { r.visible = !activeFlObj && explodeAmount < 0.08; });

    floorLayers.forEach((fl) => {
      fl.targetY = fl.index * gap;
      // Clean dollhouse slice: simply hide floors ABOVE the chosen floor!
      fl.group.visible = !activeFlObj || fl.index <= activeFlObj.index;

      // Subtle floor trim highlight only on the chosen floor
      const isSelected = activeFlObj && fl.id === activeFloor;
      (trimMatsByFloor[fl.id] || []).forEach((tm) => {
        tm.visible = Boolean(isSelected);
      });
    });

    rebuildActiveFloorPins(activeFloor);
    buildActiveRoute();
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
      if (fo) {
        openFloorCard(fo);
        if (focusCamera) {
          const y = fo.index * (FLOOR_HEIGHT + explodeAmount * 1.45) + 0.5;
          // High clear top-down dollhouse angle so EVERY room is crystal clear!
          moveCamera(new THREE.Vector3(6, y + 32, 26), new THREE.Vector3(-1.5, y, 1.5));
        }
      }
    } else if (focusCamera) {
      moveCamera(new THREE.Vector3(14, 38, 48), new THREE.Vector3(-1.5, 3.0, 2.5));
    }
  }

  function stopFloorTour() {
    isFloorTourRunning = false;
    if (floorTourTimer) { clearInterval(floorTourTimer); floorTourTimer = null; }
    btnFloorTour.innerHTML = '<span>▶ Animate All Floors</span>';
  }

  btnFloorTour.addEventListener('click', () => {
    if (isFloorTourRunning) {
      stopFloorTour();
      setFloor('ALL', true);
      return;
    }
    isFloorTourRunning = true;
    floorTourStep = 0;
    btnFloorTour.innerHTML = '<span>⏹ Stop Tour</span>';
    const order = ['G', '1', '2', '3', '4', '5', '6', 'ALL'];
    setFloor(order[0], true);
    showToast(`Showing: ${FLOORS[0].name}`);
    floorTourTimer = setInterval(() => {
      floorTourStep++;
      if (floorTourStep >= order.length) {
        stopFloorTour(); setFloor('ALL', true); showToast('Done! Back to full campus.');
        return;
      }
      const id = order[floorTourStep];
      setFloor(id, true);
      const fo = FLOORS.find((f) => f.id === id);
      if (fo) showToast(`Showing: ${fo.name}`);
    }, 2800);
  });

  // ==================== HUD & ONE-CLICK BUILDING VISIT ====================
  function populateDestinations(filter = '') {
    const q = filter.trim().toLowerCase();
    const list = DESTINATIONS.filter(
      (d) => !q || d.name.toLowerCase().includes(q) || d.room.toLowerCase().includes(q)
    );
    destSelect.innerHTML = list.map((d) =>
      `<option value="${d.id}" ${d.id === activeDest.id ? 'selected' : ''}>${d.name} (${d.floor === 'G' ? 'G' : 'F' + d.floor})</option>`
    ).join('');
  }
  populateDestinations();

  destSearch.addEventListener('input', (e) => populateDestinations(e.target.value));
  destSelect.addEventListener('change', (e) => {
    const found = DESTINATIONS.find((d) => d.id === e.target.value);
    if (found) selectDestination(found, false);
  });

  function selectDestination(dest, shouldZoom = false) {
    stopFloorTour();
    activeDest = dest;
    destSelect.value = dest.id;
    isWalkingRoute = false; clickWalkTarget = null; walkProgress = 0;
    btnWalk.innerHTML = '<span>▶ Walk There</span>';
    buildActiveRoute();
    if (shouldZoom) {
      moveCamera(
        new THREE.Vector3(dest.target.x + 16, 22, dest.target.z + 24),
        new THREE.Vector3(dest.target.x * 0.55, 2.0, dest.target.z * 0.55)
      );
    }
    showToast(`Path to ${dest.name}`);
  }

  btnStd.addEventListener('click', () => {
    routeMode = 'standard'; btnStd.classList.add('active'); btnAcc.classList.remove('active');
    buildActiveRoute(); showToast('Normal walking path');
  });
  btnAcc.addEventListener('click', () => {
    routeMode = 'accessible'; btnAcc.classList.add('active'); btnStd.classList.remove('active');
    buildActiveRoute(); showToast('Ramp & lift path (no stairs)');
  });

  btnWalk.addEventListener('click', () => {
    if (!routeCurve) return;
    clickWalkTarget = null;
    isWalkingRoute = !isWalkingRoute;
    if (isWalkingRoute && walkProgress >= 0.99) walkProgress = 0;
    btnWalk.innerHTML = isWalkingRoute ? '<span>⏸ Stop</span>' : '<span>▶ Walk There</span>';
  });

  btnScanQR.addEventListener('click', () => {
    stopFloorTour();
    const qp = QR_POLES[qrCycleIdx % QR_POLES.length];
    qrCycleIdx++;
    clickWalkTarget = null; isWalkingRoute = false;
    avatarGroup.position.set(qp.x, 0.1, qp.z + 1.0);
    moveCamera(new THREE.Vector3(qp.x + 8, 12, qp.z + 13), new THREE.Vector3(qp.x, 1.2, qp.z));
    showToast(`QR Sign: ${qp.title}`, () => onOpenHandshake && onOpenHandshake(qp.template), 'See on Phone →');
    openQRCard(qp);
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

  explodeSlider.addEventListener('input', (e) => {
    explodeAmount = Number(e.target.value) / 100;
    updateFloorVisuals();
  });

  const simpleLegend = [
    { id: 'eng', name: 'Engineering', sub: 'Labs & Workshop', color: '#2563EB' },
    { id: 'arts', name: 'Visual Arts', sub: 'Studios (Floors 4–5)', color: '#F97316' },
    { id: 'admin', name: 'Admin & Food', sub: 'Office, Library & Canteen', color: '#0D9488' },
    { id: 'access', name: 'Ramp & Lift', sub: 'No-stair path', color: '#10B981' },
  ];
  deptLegend.innerHTML = simpleLegend.map((d) => `
    <div class="legend-item" data-dept="${d.id}">
      <span class="legend-dot" style="background:${d.color};"></span>
      <div class="legend-text"><strong>${d.name}</strong><span>${d.sub}</span></div>
    </div>
  `).join('');
  deptLegend.querySelectorAll('.legend-item').forEach((el) => {
    el.addEventListener('click', () => {
      openDepartmentCard(el.dataset.dept);
      const p = CAM_PRESETS[el.dataset.dept];
      if (p) moveCamera(new THREE.Vector3(...p.pos), new THREE.Vector3(...p.target));
    });
  });

  // Direct One-Click Camera Visits for EVERY Building!
  const CAM_PRESETS = {
    iso: { pos: [14, 38, 48], target: [-1.5, 3.0, 2.5] },
    eng: { pos: [-26, 22, 16], target: [-7.5, 5.5, -3.5] },
    arts: { pos: [28, 22, -10], target: [10.6, 7.5, 1.5] },
    admin: { pos: [26, 17, 24], target: [9.5, 3.5, 7.0] },
    gate: { pos: [2, 12, 32], target: [0, 2.5, 12] },
    top: { pos: [-1.5, 62, 4.5], target: [-1.5, 0, 1.5] },
    access: { pos: [14, 18, 12], target: [2.8, 5.0, -4.0] },
  };
  camChips.forEach((btn) => {
    btn.addEventListener('click', () => {
      camChips.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const key = btn.dataset.cam;
      const p = CAM_PRESETS[key];
      if (p) moveCamera(new THREE.Vector3(...p.pos), new THREE.Vector3(...p.target));
      if (['eng', 'arts', 'admin'].includes(key)) openDepartmentCard(key);
    });
  });

  // On-screen Rotate Left / Right & Zoom In / Out (perfect for laptop trackpads!)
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

  // ==================== INFO CARDS ====================
  function openDepartmentCard(deptKey) {
    const dept = DEPARTMENTS[deptKey];
    if (!dept) return;
    buildingCard.classList.remove('hidden');
    buildingCardContent.innerHTML = `
      <div class="bc-head">
        <div class="bc-icon" style="background:${dept.colorSoft};border:1.5px solid ${dept.color};">
          ${getDeptIconSVG(dept.icon, dept.color, 24)}
        </div>
        <div>
          <div class="bc-title" style="color:${dept.color};">${dept.short}</div>
          <div class="bc-sub">Main rooms inside</div>
        </div>
      </div>
      <div class="bc-rooms">
        ${dept.keyRooms.slice(0, 6).map((r) => {
          const flColor = (FLOORS.find((f) => f.id === r.floor[0]) || FLOORS[0]).color;
          return `
            <div class="bc-room-row">
              <div class="bc-room-left">
                <span class="bc-fl-chip" style="background:${flColor};">${r.floor === 'G' ? 'G' : 'F' + r.floor}</span>
                <div class="bc-room-no">${r.label}</div>
              </div>
              <span class="bc-room-area">${r.no}</span>
            </div>`;
        }).join('')}
      </div>
    `;
  }

  function openFloorCard(flObj) {
    buildingCard.classList.remove('hidden');
    buildingCardContent.innerHTML = `
      <div class="bc-head">
        <div class="bc-icon" style="background:${flObj.color}20;border:1.5px solid ${flObj.color};color:${flObj.color};font-family:var(--font-mono);font-weight:800;font-size:17px;">
          ${flObj.id}
        </div>
        <div>
          <div class="bc-title">${flObj.name}</div>
          <div class="bc-sub">Rooms on this floor</div>
        </div>
      </div>
      <div class="bc-rooms">
        ${flObj.rooms.map((r) => {
          const d = DEPARTMENTS[r.dept] || DEPARTMENTS.admin;
          return `
            <div class="bc-room-row">
              <div class="bc-room-left">
                <span class="bc-fl-chip" style="background:${d.color};">${r.no}</span>
                <div class="bc-room-no">${r.name}</div>
              </div>
            </div>`;
        }).join('')}
      </div>
    `;
  }

  function openQRCard(qp) {
    const dept = DEPARTMENTS[qp.dept] || DEPARTMENTS.admin;
    buildingCard.classList.remove('hidden');
    buildingCardContent.innerHTML = `
      <div class="bc-head">
        <div class="bc-icon" style="background:${dept.colorSoft};border:1.5px solid ${dept.color};">
          ${getDeptIconSVG('qr', dept.color, 24)}
        </div>
        <div>
          <div class="bc-title">${qp.title}</div>
          <div class="bc-sub">QR sign location</div>
        </div>
      </div>
      <div class="bc-desc">${qp.desc}</div>
      <button id="cardJumpHandshake" class="primary-btn" style="width:100%;">Open Sign &amp; Phone View →</button>
    `;
    document.getElementById('cardJumpHandshake').addEventListener('click', () => {
      if (onOpenHandshake) onOpenHandshake(qp.template);
    });
  }

  closeBuildingCard.addEventListener('click', () => buildingCard.classList.add('hidden'));

  // ==================== MOUSE CLICK-TO-WALK & BUILDING CLICK ====================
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

    const bHits = raycaster.intersectObjects(clickableBuildings, false);
    if (bHits.length) {
      const ud = bHits[0].object.userData;
      if (ud.type === 'department') openDepartmentCard(ud.deptKey);
      else if (ud.type === 'qr') openQRCard(ud.qrPole);
      return;
    }

    const gHits = raycaster.intersectObjects(walkableGroundMeshes, false);
    if (gHits.length) {
      const pt = gHits[0].point;
      const cx = THREE.MathUtils.clamp(pt.x, -20, 20);
      const cz = THREE.MathUtils.clamp(pt.z, -16, 18.5);
      clickWalkTarget = new THREE.Vector3(cx, 0.1, cz);
      isWalkingRoute = false;
      btnWalk.innerHTML = '<span>▶ Walk There</span>';
      walkTargetRing.position.set(cx, 0.14, cz);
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

  // ==================== MINI MAP ====================
  function drawMinimap() {
    const w = minimapCanvas.width;
    const h = minimapCanvas.height;
    mmCtx.clearRect(0, 0, w, h);
    mmCtx.fillStyle = isLightMode ? '#DCE6F2' : '#091120';
    mmCtx.fillRect(0, 0, w, h);

    const mx = (wx) => w * 0.5 + wx * 4.0;
    const mz = (wz) => h * 0.44 + wz * 3.6;

    mmCtx.fillStyle = '#0D9488'; mmCtx.fillRect(mx(7.9), mz(3.0), 22, 31);
    mmCtx.fillStyle = '#F97316'; mmCtx.fillRect(mx(7.9), mz(-3.8), 22, 23);
    mmCtx.fillStyle = '#2563EB';
    mmCtx.save(); mmCtx.translate(mx(-3.8), mz(-5.8)); mmCtx.rotate(-0.38); mmCtx.fillRect(-25, -9, 50, 18); mmCtx.restore();
    mmCtx.fillRect(mx(-15.1), mz(-6.2), 20, 38);

    mmCtx.strokeStyle = '#0D9488'; mmCtx.lineWidth = 1.4;
    mmCtx.beginPath(); mmCtx.arc(mx(0), mz(2.2), 15, 0, Math.PI * 2); mmCtx.stroke();

    const pts = routeMode === 'accessible' ? activeDest.accessiblePath : activeDest.standardPath;
    mmCtx.strokeStyle = routeMode === 'accessible' ? '#059669' : '#2563EB';
    mmCtx.lineWidth = 2.2;
    mmCtx.beginPath();
    pts.forEach(([px, , pz], idx) => (idx === 0 ? mmCtx.moveTo(mx(px), mz(pz)) : mmCtx.lineTo(mx(px), mz(pz))));
    mmCtx.stroke();

    mmCtx.fillStyle = '#1D4ED8';
    mmCtx.beginPath(); mmCtx.arc(mx(avatarGroup.position.x), mz(avatarGroup.position.z), 4.5, 0, Math.PI * 2); mmCtx.fill();
    mmCtx.strokeStyle = '#FFFFFF'; mmCtx.lineWidth = 1.8; mmCtx.stroke();

    const ax = avatarGroup.position.x; const az = avatarGroup.position.z;
    let zone = 'MIDDLE';
    if (az > 13.5) zone = 'GATE';
    else if (ax < -8 && az > 8) zone = 'PARKING';
    else if (ax > 6.5) zone = 'ADMIN';
    else if (ax < -6.5) zone = 'ENGG';
    else if (az < -2.2) zone = 'LIFT';
    avatarCoordsEl.textContent = zone;
  }

  // ==================== LOOP ====================
  let prevTime = performance.now();
  let tAccum = 0;

  function animate(now) {
    requestAnimationFrame(animate);
    if (!active) { prevTime = now; return; }
    const dt = Math.min(0.05, (now - prevTime) / 1000);
    prevTime = now;
    tAccum += dt;

    if (camGoalPos && camGoalTarget) {
      camera.position.lerp(camGoalPos, 0.09);
      controls.target.lerp(camGoalTarget, 0.09);
      if (camera.position.distanceTo(camGoalPos) < 0.15) {
        camGoalPos = null; camGoalTarget = null;
      }
    }
    controls.update();

    floorLayers.forEach((fl) => {
      fl.group.position.y = THREE.MathUtils.lerp(fl.group.position.y, fl.targetY, 0.14);
    });

    const maxLiftH = (FLOORS.length - 1) * FLOOR_HEIGHT + 0.5;
    liftCabin.position.y = 1.0 + ((Math.sin(tAccum * 0.5) + 1) * 0.5) * maxLiftH;

    routeDots.forEach((d) => {
      const p = d.curve.getPointAt((d.offset + tAccum * 0.25) % 1);
      d.mesh.position.set(p.x, 0.24, p.z);
    });

    if (destPinGroup) {
      destPinGroup.children[1].position.y = 1.65 + Math.sin(tAccum * 3.0) * 0.12;
    }

    if (walkTargetRingTimer > 0) {
      walkTargetRingTimer -= dt;
      walkTargetRing.scale.set(1 + (1.1 - walkTargetRingTimer) * 0.65, 1 + (1.1 - walkTargetRingTimer) * 0.65, 1);
      walkTargetRingMat.opacity = Math.max(0, walkTargetRingTimer * 0.65);
    } else {
      walkTargetRingMat.opacity = 0;
    }

    let vx = 0; let vz = 0;
    if (keys['w'] || keys['arrowup']) vz -= 1;
    if (keys['s'] || keys['arrowdown']) vz += 1;
    if (keys['a'] || keys['arrowleft']) vx -= 1;
    if (keys['d'] || keys['arrowright']) vx += 1;

    if (vx !== 0 || vz !== 0) {
      isWalkingRoute = false; clickWalkTarget = null;
      btnWalk.innerHTML = '<span>▶ Walk There</span>';
      const len = Math.hypot(vx, vz);
      avatarGroup.position.x = THREE.MathUtils.clamp(avatarGroup.position.x + (vx / len) * 11 * dt, -20, 20);
      avatarGroup.position.z = THREE.MathUtils.clamp(avatarGroup.position.z + (vz / len) * 11 * dt, -16, 18.5);
      avatarGroup.position.y = 0.1;
    } else if (clickWalkTarget) {
      const dx = clickWalkTarget.x - avatarGroup.position.x;
      const dz = clickWalkTarget.z - avatarGroup.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.2) clickWalkTarget = null;
      else {
        const step = Math.min(dist, 11 * dt);
        avatarGroup.position.x += (dx / dist) * step;
        avatarGroup.position.z += (dz / dist) * step;
        avatarGroup.position.y = 0.1 + Math.abs(Math.sin(tAccum * 12)) * 0.1;
      }
    } else if (isWalkingRoute && routeCurve) {
      walkProgress += dt * 0.2;
      if (walkProgress >= 1) {
        walkProgress = 1; isWalkingRoute = false;
        btnWalk.innerHTML = '<span>▶ Walk Again</span>';
        showToast(`Reached ${activeDest.name}!`);
      }
      const p = routeCurve.getPointAt(walkProgress);
      avatarGroup.position.set(p.x, 0.1, p.z);
    }

    drawMinimap();
    renderer.render(scene, camera);
  }

  function handleResize() {
    const w = wrap.clientWidth;
    const h = Math.max(1, wrap.clientHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  window.addEventListener('resize', handleResize);

  updateFloorVisuals();
  requestAnimationFrame(animate);

  return {
    setActive(v) { active = v; if (v) handleResize(); },
    setTheme(light) {
      isLightMode = light;
      const bgHex = light ? 0xe3ebf4 : 0x0b1220;
      scene.background = new THREE.Color(bgHex);
      scene.fog = new THREE.FogExp2(bgHex, light ? 0.0042 : 0.009);
      groundMat.color.setHex(light ? 0xecf1f6 : 0x162235);
      plinthMat.color.setHex(light ? 0xcbd5e1 : 0x0f172a);
      roadMat.color.setHex(light ? 0x475569 : 0x0c1322);
      hemiLight.intensity = light ? 1.2 : 0.9;
      dirLight.intensity = light ? 1.35 : 1.75;
    },
    jumpToDestination(destId) {
      const found = DESTINATIONS.find((d) => d.id === destId);
      if (found) selectDestination(found, true);
    },
  };
}
