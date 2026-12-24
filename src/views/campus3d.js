// View 1: Exact 1:1 3D Architectural Extrusion of the VPPCOE&VA Blueprint (Pages 7–13)
// Architect P. M. Gajeralwar · Approval CE/2828/BPES/AL · C.T.S. No. 126/1 · Ground + 6 Floors
// ZERO imagined scenery — strictly A-Wing, B-Wing (West Arm + Spur + Angled Bar), Knuckle (Lifts/Toilets),
// 3 Stair Cores, Ground Floor Ramp (004), Generator, Pump Room, Corridors, and Open-to-Sky Courtyard.

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { DEPARTMENTS, FLOORS, DESTINATIONS, QR_POLES } from '../data/campusData.js';
import { FLOOR_HEIGHT, CAT_COLORS, WING_FRAMES, FLOOR_ROOMS } from '../data/blueprintLayout.js';
import { getDeptIconSVG } from '../assets/icons.js';

// Crisp top-face texture printing exact room number & name directly onto each room block
function createRoomLabelTexture(roomNo, roomLabel, cat) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');

  const bgMap = {
    eng: '#EFF6FF',
    arts: '#FFF7ED',
    admin: '#F0FDFA',
    access: '#ECFDF5',
    util: '#F1F5F9',
  };
  const strokeMap = {
    eng: '#2563EB',
    arts: '#EA580C',
    admin: '#0D9488',
    access: '#059669',
    util: '#64748B',
  };

  ctx.fillStyle = bgMap[cat] || '#F8FAFC';
  ctx.fillRect(0, 0, c.width, c.height);

  // Subtle architectural border
  ctx.strokeStyle = strokeMap[cat] || '#475569';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, c.width - 8, c.height - 8);

  // Room Number
  ctx.fillStyle = strokeMap[cat] || '#0F172A';
  ctx.font = '800 34px "JetBrains Mono", ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(roomNo, c.width / 2, 46);

  // Room Name
  ctx.fillStyle = '#0F172A';
  ctx.font = '700 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(roomLabel.length > 16 ? roomLabel.slice(0, 15) + '…' : roomLabel, c.width / 2, 88);

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  return tex;
}

// Flat printed ground-plan text (e.g., "OPEN TO SKY", "B WING", "A WING", "RAMP")
function createGroundTextMesh(text, w, d, color = '#475569', bg = null) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const ctx = c.getContext('2d');
  if (bg) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, c.width, c.height);
  }
  ctx.fillStyle = color;
  ctx.font = '800 58px "JetBrains Mono", ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, c.width / 2, c.height / 2);

  const tex = new THREE.CanvasTexture(c);
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(w, d),
    new THREE.MeshBasicMaterial({ map: tex, transparent: !bg, depthWrite: false })
  );
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}

function createWingLabelSprite(text, color = '#0F172A') {
  const c = document.createElement('canvas');
  c.width = 260;
  c.height = 54;
  const ctx = c.getContext('2d');
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.beginPath();
  ctx.roundRect(5, 5, c.width - 10, c.height - 10, 18);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 3.5;
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.font = '800 23px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, c.width / 2, c.height / 2 + 1);

  const tex = new THREE.CanvasTexture(c);
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const spr = new THREE.Sprite(mat);
  spr.scale.set(4.5, 0.94, 1);
  spr.renderOrder = 16;
  return spr;
}

// Blueprint corridor waypoints (matches actual A-Wing & B-Wing passages!)
const BP_PATHS = {
  'computer-lab': [[7.95, 16.0], [7.95, 18.8], [10.4, 18.8]],
  'visual-arts-studio': [[7.95, 16.0], [7.95, -0.5], [5.0, -2.8]],
  'painting-studio': [[7.95, 16.0], [7.95, -0.5], [5.0, -2.8]],
  'auditorium': [[7.95, 16.0], [7.95, -0.5], [5.0, -2.8], [-4.5, -7.2], [-14.4, -7.2], [-14.4, -6.6]],
  'cafeteria': [[7.95, 16.0], [7.95, -0.5], [4.6, -2.8], [1.8, -5.8]],
  'library': [[7.95, 16.0], [7.95, -0.5], [5.0, -2.8]],
  'workshop': [[7.95, 16.0], [-4.2, 4.0], [-14.4, -3.5], [-16.5, -8.5]],
  'accessible-restroom': [[7.95, 16.0], [7.95, 1.0], [8.6, -2.2]],
  'exam-section': [[-5.6, 4.8], [-8.8, 2.2], [-12.2, 0.2]],
};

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

  // Clean Light Architectural Drafting Table Background
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xeef2f7);
  scene.fog = new THREE.FogExp2(0xeef2f7, 0.0032);

  const camera = new THREE.PerspectiveCamera(38, wrap.clientWidth / Math.max(1, wrap.clientHeight), 0.5, 280);
  // Centered elevated view showing the exact A-Wing / B-Wing / Open-to-Sky L-shape with generous margin!
  camera.position.set(12, 50, 56);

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
  controls.maxPolarAngle = Math.PI * 0.48;
  controls.minDistance = 8;
  controls.maxDistance = 120;
  controls.target.set(-2.5, 4.0, 1.5);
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

  // Soft crisp studio lighting
  const hemiLight = new THREE.HemisphereLight(0xffffff, 0xb6c3d1, 1.25);
  scene.add(hemiLight);

  const dirLight = new THREE.DirectionalLight(0xfffcf7, 1.25);
  dirLight.position.set(30, 56, 28);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.width = 2048;
  dirLight.shadow.mapSize.height = 2048;
  dirLight.shadow.camera.near = 10;
  dirLight.shadow.camera.far = 140;
  const sd = 38;
  dirLight.shadow.camera.left = -sd;
  dirLight.shadow.camera.right = sd;
  dirLight.shadow.camera.top = sd;
  dirLight.shadow.camera.bottom = -sd;
  dirLight.shadow.bias = -0.0004;
  scene.add(dirLight);

  const fillLight = new THREE.DirectionalLight(0xd6e4f5, 0.5);
  fillLight.position.set(-30, 24, -22);
  scene.add(fillLight);

  const clickableRooms = [];
  const walkableGround = [];
  const floorLayers = [];

  // ==================== ARCHITECTURAL BLUEPRINT BASE SHEET (NO IMAGINED SCENERY) ====================
  const sheet = new THREE.Mesh(
    new THREE.BoxGeometry(50, 0.6, 48),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.9 })
  );
  sheet.position.set(-2.5, -0.32, 1.5);
  sheet.receiveShadow = true;
  scene.add(sheet);

  const groundPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(50, 48),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.95 })
  );
  groundPlane.rotation.x = -Math.PI / 2;
  groundPlane.position.set(-2.5, 0.01, 1.5);
  groundPlane.receiveShadow = true;
  scene.add(groundPlane);
  walkableGround.push(groundPlane);

  // Subtle CAD drafting grid
  const gridHelper = new THREE.GridHelper(48, 24, 0xcbd5e1, 0xe2e8f0);
  gridHelper.position.set(-2.5, 0.02, 1.5);
  scene.add(gridHelper);

  // Ground-printed blueprint text labels (EXACTLY from Page 7!)
  const openSkyLbl = createGroundTextMesh('OPEN TO SKY', 8.5, 2.6, '#64748B');
  openSkyLbl.position.set(-1.5, 0.04, 1.8);
  scene.add(openSkyLbl);

  const bWingFloorLbl = createGroundTextMesh('B WING', 6.5, 2.0, '#1E40AF');
  bWingFloorLbl.position.set(-16.8, 0.04, 4.5);
  scene.add(bWingFloorLbl);

  const aWingFloorLbl = createGroundTextMesh('A WING', 6.5, 2.0, '#0F766E');
  aWingFloorLbl.position.set(11.0, 0.04, 22.8);
  scene.add(aWingFloorLbl);

  // Wing floating overview markers (subtle & crisp)
  const overviewLabels = new THREE.Group();
  const topY = FLOORS.length * FLOOR_HEIGHT;
  const lblB = createWingLabelSprite('B WING (Engg / Studios)', '#2563EB');
  lblB.position.set(-12.5, topY + 2.0, -7.8);
  lblB.scale.set(5.4, 0.92, 1);
  const lblA = createWingLabelSprite('A WING (Admin / Arts)', '#0D9488');
  lblA.position.set(10.8, topY + 2.0, 9.2);
  lblA.scale.set(5.2, 0.92, 1);
  const lblK = createWingLabelSprite('Lifts 1–2', '#059669');
  lblK.position.set(5.0, topY + 1.8, -2.8);
  lblK.scale.set(3.2, 0.78, 1);
  overviewLabels.add(lblB, lblA, lblK);
  scene.add(overviewLabels);

  // ==================== BUILD ALL 7 FLOORS (G–6) DIRECTLY FROM BLUEPRINT ====================
  const corridorMat = new THREE.MeshStandardMaterial({ color: CAT_COLORS.corridor, roughness: 0.78 });
  const slabMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.7 });
  const wallEdgeMat = new THREE.LineBasicMaterial({ color: 0x334155, transparent: true, opacity: 0.45 });

  function buildWingOnFloor(wingKey, rooms, floorObj, floorId) {
    const f = WING_FRAMES[wingKey];
    const wg = new THREE.Group();
    wg.position.set(f.x, 0, f.z);
    wg.rotation.y = f.rotY;

    // Continuous blueprint corridor slab
    if (f.corridor) {
      const cSlab = new THREE.Mesh(
        new THREE.BoxGeometry(f.corridor.w, 0.24, f.corridor.d),
        corridorMat
      );
      cSlab.position.set(f.corridor.x, 0.12, f.corridor.z);
      cSlab.receiveShadow = true;
      wg.add(cSlab);
    }

    // Subdivided exact rooms from blueprintLayout.js
    rooms.forEach((r) => {
      const baseColor = CAT_COLORS[r.cat] || CAT_COLORS.eng;
      const roomH = FLOOR_HEIGHT - 0.32;

      // Room structural walls/volume
      const wallMat = new THREE.MeshStandardMaterial({
        color: baseColor,
        roughness: 0.56,
        metalness: 0.04,
      });
      const topMat = new THREE.MeshStandardMaterial({
        map: createRoomLabelTexture(r.no, r.label, r.cat),
        roughness: 0.75,
      });

      // Multi-material box: printed exact Room No. + Name right on the top face!
      const mats = [wallMat, wallMat, topMat, slabMat, wallMat, wallMat];
      const box = new THREE.Mesh(new THREE.BoxGeometry(r.w, roomH, r.d), mats);
      box.position.set(r.u, roomH / 2 + 0.14, r.v);
      box.castShadow = true;
      box.receiveShadow = true;
      box.userData = {
        type: 'room',
        roomNo: r.no,
        roomLabel: r.label,
        cat: r.cat,
        floorId,
        floorName: floorObj.name,
        wing: wingKey === 'A' ? 'A-Wing' : wingKey === 'K' ? 'Central Lift Core' : 'B-Wing',
      };
      wg.add(box);
      clickableRooms.push(box);

      // Crisp architectural outline edges (just like a CAD drawing!)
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

    // Real blueprint Ground Floor Ramp (near Room 004 Tutorial Room, Page 7!)
    if (bp.ramp) {
      const rg = new THREE.Group();
      const rampSlab = new THREE.Mesh(
        new THREE.BoxGeometry(bp.ramp.w, 0.22, bp.ramp.len),
        new THREE.MeshStandardMaterial({ color: CAT_COLORS.access, roughness: 0.55 })
      );
      rampSlab.rotation.x = 0.14;
      rampSlab.position.y = 0.28;
      rampSlab.castShadow = true;
      rampSlab.receiveShadow = true;
      rg.add(rampSlab);
      const railMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.4 });
      [-bp.ramp.w / 2 + 0.08, bp.ramp.w / 2 - 0.08].forEach((rx) => {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, bp.ramp.len), railMat);
        rail.position.set(rx, 0.72, 0);
        rail.rotation.x = 0.14;
        rg.add(rail);
      });
      rg.position.set(bp.ramp.x, 0, bp.ramp.z);
      rg.rotation.y = bp.ramp.rotY;
      fg.add(rg);

      const rampLbl = createGroundTextMesh('RAMP', 2.4, 0.9, '#065F46');
      rampLbl.position.set(bp.ramp.x, 0.05, bp.ramp.z + 2.3);
      fg.add(rampLbl);
    }

    // Real blueprint utility extras (Generator, Pump Room on Ground; Proposed Stair on Floor 6)
    if (bp.extras) {
      bp.extras.forEach((ex) => {
        const box = new THREE.Mesh(
          new THREE.BoxGeometry(ex.w, ex.h, ex.d),
          new THREE.MeshStandardMaterial({ color: CAT_COLORS.util, roughness: 0.7 })
        );
        box.position.set(ex.x, ex.h / 2, ex.z);
        box.castShadow = true;
        box.receiveShadow = true;
        box.userData = { type: 'room', roomNo: ex.no, roomLabel: ex.label, cat: 'util', floorId: fl.id, floorName: fl.name, wing: 'Exterior (Blueprint)' };
        fg.add(box);
        clickableRooms.push(box);

        const exLbl = createGroundTextMesh(ex.label.toUpperCase(), ex.w + 1.8, 1.0, '#475569');
        exLbl.position.set(ex.x, 0.05, ex.z + ex.d * 0.65 + 0.5);
        fg.add(exLbl);
      });
    }

    // Ground Floor A-Wing Entrance colonnade indicator (exact blueprint corridor entry!)
    if (fl.id === 'G') {
      const colMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 });
      for (let i = -3; i <= 3; i++) {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, FLOOR_HEIGHT - 0.25, 10), colMat);
        col.position.set(-14.2, (FLOOR_HEIGHT - 0.25) / 2, -8.6 + i * 2.1);
        fg.add(col);
      }
    }

    scene.add(fg);
    floorLayers.push({ index: fl.index, id: fl.id, group: fg, targetY: fl.index * FLOOR_HEIGHT });
  });

  // Subtle animated elevator cab moving strictly INSIDE the real Lift shaft (Lifts 1–2 inside Knuckle!)
  const liftCab = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 1.2, 2.1),
    new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.35 })
  );
  liftCab.position.set(WING_FRAMES.K.x - 1.2, 1.2, WING_FRAMES.K.z + 0.5);
  scene.add(liftCab);

  // Brief click-to-walk ground marker
  const walkTargetRingMat = new THREE.MeshBasicMaterial({ color: 0x2563eb, transparent: true, opacity: 0, side: THREE.DoubleSide });
  const walkTargetRing = new THREE.Mesh(new THREE.RingGeometry(0.4, 0.65, 28), walkTargetRingMat);
  walkTargetRing.rotation.x = -Math.PI / 2;
  walkTargetRing.position.y = 0.08;
  scene.add(walkTargetRing);
  let walkTargetRingTimer = 0;

  // ==================== FLAT CORRIDOR ROUTE LINE ====================
  const routeGroup = new THREE.Group();
  scene.add(routeGroup);
  let routeCurve = null;
  let routeDots = [];

  function buildActiveRoute() {
    while (routeGroup.children.length) {
      const ch = routeGroup.children[0];
      routeGroup.remove(ch);
      if (ch.geometry) ch.geometry.dispose();
    }
    routeDots = [];

    const pts2d = BP_PATHS[activeDest.id] || BP_PATHS['computer-lab'];
    const pts = pts2d.map(([x, z]) => new THREE.Vector3(x, 0.16, z));
    const routeColor = routeMode === 'accessible' ? 0x059669 : 0x2563eb;

    if (pts.length >= 2) {
      const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.1);
      const geo = new THREE.TubeGeometry(curve, 56, 0.22, 6, false);
      geo.scale(1, 0.15, 1);
      const ribbon = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: routeColor }));
      ribbon.position.y = 0.14;
      routeGroup.add(ribbon);

      const dotGeo = new THREE.SphereGeometry(0.14, 10, 10);
      dotGeo.scale(1, 0.35, 1);
      const dotMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      for (let i = 0; i < 6; i++) {
        const d = new THREE.Mesh(dotGeo, dotMat);
        routeGroup.add(d);
        routeDots.push({ mesh: d, offset: i / 6, curve });
      }
      routeCurve = curve;
    }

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
      <div class="rm-meta"><span>${eta}</span><span>·</span><span>${dist}</span><span>·</span><span>${activeDest.room}</span></div>
      <div class="rm-note">${routeMode === 'accessible' ? 'Via Ramp (004) & Lifts 1–2.' : 'Along blueprint corridor.'}</div>
    `;
  }

  // ==================== MINI PERSON AVATAR ====================
  const avatarGroup = new THREE.Group();
  const avBody = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.28, 0.56, 8, 12),
    new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.38 })
  );
  avBody.position.y = 0.6;
  const avHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 12, 12),
    new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.5 })
  );
  avHead.position.y = 1.18;
  avatarGroup.add(avBody, avHead);
  avatarGroup.position.set(7.95, 0.05, 16.0);
  scene.add(avatarGroup);

  // ==================== KEYBOARD + EXPORT .GLB ====================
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
    const hidden = [];
    scene.traverse((obj) => {
      if ((obj.isSprite || obj.type === 'GridHelper' || obj === walkTargetRing) && obj.visible) {
        obj.visible = false;
        hidden.push(obj);
      }
    });
    const restore = () => { hidden.forEach((o) => { o.visible = true; }); isExporting = false; };
    const exporter = new GLTFExporter();
    showToast('Exporting vppcoe_campus.glb…');
    exporter.parse(
      scene,
      (result) => {
        try {
          const blob = new Blob([result], { type: 'model/gltf-binary' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'vppcoe_campus.glb';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(() => URL.revokeObjectURL(url), 1000);
          showToast('✓ Downloaded vppcoe_campus.glb!');
        } catch (err) {
          console.error('Export failed:', err);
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
  if (exportGlbBtn) exportGlbBtn.addEventListener('click', exportSceneToGLB);

  // ==================== EXACT FLOOR CUTAWAY ====================
  function updateFloorVisuals() {
    const activeFlObj = activeFloor === 'ALL' ? null : FLOORS.find((f) => f.id === activeFloor);
    const gap = FLOOR_HEIGHT + explodeAmount * 1.55;
    floorLayers.forEach((fl) => {
      fl.targetY = fl.index * gap;
      fl.group.visible = !activeFlObj || fl.index <= activeFlObj.index;
    });
    overviewLabels.visible = !activeFlObj;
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
        if (focusCamera) {
          const y = fo.index * (FLOOR_HEIGHT + explodeAmount * 1.55) + 0.5;
          // Crisp straight-down architectural plan view so EVERY room number printed on the floor is readable!
          moveCamera(new THREE.Vector3(-2.5, y + 48, 12.0), new THREE.Vector3(-2.5, y, 1.5));
        }
      }
    } else if (focusCamera) {
      moveCamera(new THREE.Vector3(10, 44, 48), new THREE.Vector3(-2.5, 4.0, 1.5));
    }
  }

  function stopFloorTour() {
    isFloorTourRunning = false;
    if (floorTourTimer) { clearInterval(floorTourTimer); floorTourTimer = null; }
    btnFloorTour.innerHTML = '<span>▶ Animate All Floors</span>';
  }

  btnFloorTour.addEventListener('click', () => {
    if (isFloorTourRunning) { stopFloorTour(); setFloor('ALL', true); return; }
    isFloorTourRunning = true;
    floorTourStep = 0;
    btnFloorTour.innerHTML = '<span>⏹ Stop Tour</span>';
    const order = ['G', '1', '2', '3', '4', '5', '6', 'ALL'];
    setFloor(order[0], true);
    showToast(`Floor Plan: ${FLOORS[0].name}`);
    floorTourTimer = setInterval(() => {
      floorTourStep++;
      if (floorTourStep >= order.length) {
        stopFloorTour(); setFloor('ALL', true); showToast('Tour finished!');
        return;
      }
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
    if (found) selectDestination(found);
  });

  function selectDestination(dest) {
    stopFloorTour();
    activeDest = dest;
    destSelect.value = dest.id;
    isWalkingRoute = false; clickWalkTarget = null; walkProgress = 0;
    btnWalk.innerHTML = '<span>▶ Walk There</span>';
    setFloor(dest.floor, true);
    showToast(`Showing ${dest.name} (${dest.room})`);
  }

  btnStd.addEventListener('click', () => {
    routeMode = 'standard'; btnStd.classList.add('active'); btnAcc.classList.remove('active');
    buildActiveRoute(); showToast('Normal corridor route');
  });
  btnAcc.addEventListener('click', () => {
    routeMode = 'accessible'; btnAcc.classList.add('active'); btnStd.classList.remove('active');
    buildActiveRoute(); showToast('Via Ramp (004) & Lifts 1–2');
  });
  btnWalk.addEventListener('click', () => {
    if (!routeCurve) return;
    clickWalkTarget = null;
    isWalkingRoute = !isWalkingRoute;
    if (isWalkingRoute && walkProgress >= 0.99) walkProgress = 0;
    btnWalk.innerHTML = isWalkingRoute ? '<span>⏸ Stop</span>' : '<span>▶ Walk There</span>';
  });
  btnScanQR.addEventListener('click', () => {
    const qp = QR_POLES[qrCycleIdx % QR_POLES.length];
    qrCycleIdx++;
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

  explodeSlider.addEventListener('input', (e) => {
    explodeAmount = Number(e.target.value) / 100;
    updateFloorVisuals();
  });

  const simpleLegend = [
    { id: 'eng', name: 'Engineering / Labs', sub: 'Classrooms & Workshop', color: '#3B82F6' },
    { id: 'arts', name: 'Visual Arts', sub: 'Applied & Fine Art Studios', color: '#F97316' },
    { id: 'admin', name: 'Admin & Amenities', sub: 'Offices, Library & Canteen', color: '#0D9488' },
    { id: 'access', name: 'Lift & Ramp', sub: 'Lifts 1–2, Ramp (004)', color: '#10B981' },
    { id: 'util', name: 'Stairs & Utilities', sub: 'Stairs, Toilets, Gen, Pump', color: '#94A3B8' },
  ];
  deptLegend.innerHTML = simpleLegend.map((d) => `
    <div class="legend-item" data-dept="${d.id}">
      <span class="legend-dot" style="background:${d.color};"></span>
      <div class="legend-text"><strong>${d.name}</strong><span>${d.sub}</span></div>
    </div>
  `).join('');

  // Blueprint Camera Views
  const CAM_PRESETS = {
    iso: { pos: [12, 50, 56], target: [-2.5, 4.0, 2.5] },
    wingB: { pos: [-32, 28, 18], target: [-10.5, 5.5, -5.5] },
    wingA: { pos: [36, 26, 22], target: [10.8, 5.5, 11.0] },
    courtyard: { pos: [-4, 24, 24], target: [-2.0, 1.5, 1.5] },
    top: { pos: [-2.5, 82, 2.5], target: [-2.5, 0, 2.0] },
  };
  camChips.forEach((btn) => {
    btn.addEventListener('click', () => {
      camChips.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const key = btn.dataset.cam;
      const p = CAM_PRESETS[key];
      overviewLabels.visible = activeFloor === 'ALL' && key !== 'top';
      if (p) moveCamera(new THREE.Vector3(...p.pos), new THREE.Vector3(...p.target));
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

  // ==================== ROOM INFO CARD ====================
  function openRoomCard(ud) {
    const catColors = { eng: '#2563EB', arts: '#F97316', admin: '#0D9488', access: '#10B981', util: '#64748B' };
    const col = catColors[ud.cat] || '#2563EB';
    buildingCard.classList.remove('hidden');
    buildingCardContent.innerHTML = `
      <div class="bc-head">
        <div class="bc-icon" style="background:${col}18;border:1.5px solid ${col};color:${col};font-family:var(--font-mono);font-weight:800;font-size:13px;padding:0 6px;">
          ${ud.roomNo}
        </div>
        <div>
          <div class="bc-title">${ud.roomLabel}</div>
          <div class="bc-sub">${ud.floorName} · ${ud.wing}</div>
        </div>
      </div>
      <div class="bc-desc">Directly from the approved VPPCOE&amp;VA blueprint (CE/2828/BPES/AL).</div>
    `;
  }
  closeBuildingCard.addEventListener('click', () => buildingCard.classList.add('hidden'));

  // ==================== MOUSE CLICK TO INSPECT ROOM / WALK ====================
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

    const visibleRooms = clickableRooms.filter((m) => {
      let cur = m;
      while (cur) { if (!cur.visible) return false; cur = cur.parent; }
      return true;
    });
    const hits = raycaster.intersectObjects(visibleRooms, false);
    if (hits.length) {
      openRoomCard(hits[0].object.userData);
      return;
    }

    const gHits = raycaster.intersectObjects(walkableGround, false);
    if (gHits.length) {
      const pt = gHits[0].point;
      clickWalkTarget = new THREE.Vector3(THREE.MathUtils.clamp(pt.x, -24, 20), 0.05, THREE.MathUtils.clamp(pt.z, -20, 22));
      isWalkingRoute = false;
      btnWalk.innerHTML = '<span>▶ Walk There</span>';
      walkTargetRing.position.set(clickWalkTarget.x, 0.08, clickWalkTarget.z);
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

  // ==================== EXACT 2D BLUEPRINT MINI-MAP ====================
  function drawMinimap() {
    const w = minimapCanvas.width;
    const h = minimapCanvas.height;
    mmCtx.clearRect(0, 0, w, h);
    mmCtx.fillStyle = '#F1F5F9';
    mmCtx.fillRect(0, 0, w, h);

    const mx = (wx) => w * 0.56 + wx * 3.1;
    const mz = (wz) => h * 0.44 + wz * 3.0;

    // Exact wing outlines matching WING_FRAMES
    const drawFrameRect = (fk, x0, z0, rw, rd, col) => {
      const f = WING_FRAMES[fk];
      mmCtx.save();
      mmCtx.translate(mx(f.x), mz(f.z));
      mmCtx.rotate(-f.rotY);
      mmCtx.fillStyle = col;
      mmCtx.fillRect(x0 * 3.1, z0 * 3.0, rw * 3.1, rd * 3.0);
      mmCtx.restore();
    };
    drawFrameRect('W', -3.1, -8.5, 5.4, 17.5, '#3B82F6');
    drawFrameRect('S', -5.6, -1.8, 10.6, 3.8, '#0D9488');
    drawFrameRect('M', -10.2, -2.6, 21.0, 4.8, '#3B82F6');
    drawFrameRect('K', -3.4, -3.2, 6.8, 5.4, '#10B981');
    drawFrameRect('A', -2.6, -10.8, 5.4, 22.0, '#0D9488');

    mmCtx.fillStyle = '#1D4ED8';
    mmCtx.beginPath();
    mmCtx.arc(mx(avatarGroup.position.x), mz(avatarGroup.position.z), 4.2, 0, Math.PI * 2);
    mmCtx.fill();
    mmCtx.strokeStyle = '#FFFFFF';
    mmCtx.lineWidth = 1.6;
    mmCtx.stroke();

    avatarCoordsEl.textContent = activeFloor === 'ALL' ? 'G–6' : activeFloor === 'G' ? 'G' : `F${activeFloor}`;
  }

  // ==================== LOOP ====================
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

    floorLayers.forEach((fl) => {
      fl.group.position.y = THREE.MathUtils.lerp(fl.group.position.y, fl.targetY, 0.14);
    });

    const maxLiftH = (FLOORS.length - 1) * (FLOOR_HEIGHT + explodeAmount * 1.55);
    liftCab.position.y = 1.0 + ((Math.sin(tAccum * 0.48) + 1) * 0.5) * maxLiftH;

    routeDots.forEach((d) => {
      const u = (((d.offset + tAccum * 0.22) % 1) + 1) % 1;
      const p = d.curve.getPointAt(u);
      if (p) d.mesh.position.set(p.x, 0.26, p.z);
    });

    if (walkTargetRingTimer > 0) {
      walkTargetRingTimer -= dt;
      walkTargetRing.scale.set(1 + (1.1 - walkTargetRingTimer) * 0.6, 1 + (1.1 - walkTargetRingTimer) * 0.6, 1);
      walkTargetRingMat.opacity = Math.max(0, walkTargetRingTimer * 0.6);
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
      const len = Math.hypot(vx, vz);
      avatarGroup.position.x = THREE.MathUtils.clamp(avatarGroup.position.x + (vx / len) * 11 * dt, -24, 20);
      avatarGroup.position.z = THREE.MathUtils.clamp(avatarGroup.position.z + (vz / len) * 11 * dt, -20, 22);
    } else if (clickWalkTarget) {
      const dx = clickWalkTarget.x - avatarGroup.position.x;
      const dz = clickWalkTarget.z - avatarGroup.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.2) clickWalkTarget = null;
      else {
        const step = Math.min(dist, 11 * dt);
        avatarGroup.position.x += (dx / dist) * step;
        avatarGroup.position.z += (dz / dist) * step;
      }
    } else if (isWalkingRoute && routeCurve) {
      walkProgress += dt * 0.2;
      if (walkProgress >= 1) {
        walkProgress = 1; isWalkingRoute = false;
        btnWalk.innerHTML = '<span>▶ Walk Again</span>';
        showToast(`Reached ${activeDest.name}!`);
      }
      const p = routeCurve.getPointAt(walkProgress);
      avatarGroup.position.set(p.x, 0.05, p.z);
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
    jumpToDestination(destId) {
      const found = DESTINATIONS.find((d) => d.id === destId);
      if (found) selectDestination(found);
    },
  };
}
