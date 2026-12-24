// Exact 1:1 Architectural Blueprint Geometry for VPPCOE&VA (C.T.S. No. 126/1, Village Chembur, Sion, Mumbai-400022)
// Traced directly from Architect P. M. Gajeralwar's MCGM Approved Floor Plans (CE/2828/BPES/AL, Pages 7–13)
// Coordinate orientation matches the scanned drawings (right-side up, title "A WING" at bottom-right, "B WING" top-left):
//   -X = West (B-Wing Far-West Return Arm: 001 Workshop, 101–103, ...)
//   +X = East (A-Wing Main Straight Block: 010–019, 112–113, ...)
//   -Z = North (B-Wing angled top bar toward Toilets / Stair B / Generator)
//   +Z = South (A-Wing southern tip: 019 Computer Center, 113 Library, 216 Seminar Hall, ...)
// ZERO imagined scenery (no invented road, gate arch, parking bays, fountain, or trees).

export const FLOOR_HEIGHT = 2.15;

// Category colors for clean architectural blueprint coding
export const CAT_COLORS = {
  eng: 0x3b82f6,     // Engineering / Instructional Classrooms, Labs, Workshop, Drawing Hall, Computer Centre
  arts: 0xf97316,    // Applied Art & Fine Art (Painting) Studios, Craft Center, Display Room
  admin: 0x0d9488,   // Admin, Principal, Exam, Offices, Library, Seminar Hall, Canteen, Common Rooms
  access: 0x10b981,  // Dual Lift Lobby, Ramps, First Aid
  util: 0x94a3b8,    // Toilets, Stair Cores, Stores, Meter, Server, Generator, Pump Room
  corridor: 0xe2e8f0,// Open circulation corridors & passages
  wall: 0xf8fafc,    // Crisp architectural concrete slab / wall cap
};

// Wing transform frames (shared across ALL 7 floors G–6 — exact structural stack!)
// Every room sits strictly inside one of these blueprint wing frames:
//   frame 'W': B-Wing Far-West Return Arm (vertical N-S)         origin (-15.0, -7.0), rotY = 0
//   frame 'S': B-Wing Inner Courtyard Spur (angled SW→SE)        origin (-10.0,  0.5), rotY = 0.56 (tilted along inner courtyard)
//   frame 'M': B-Wing Main Angled Bar (NW→SE to Lift Knuckle)    origin ( -2.0, -8.2), rotY = 0.56
//   frame 'K': Central Knuckle (Lifts, Toilets, Stairs, Boys Rm) origin (  4.8, -1.8), rotY = 0
//   frame 'A': A-Wing Straight Block (vertical N-S, east side)   origin (  9.6,  8.6), rotY = 0
export const WING_FRAMES = {
  W: { x: -17.4, z: -8.6, rotY: 0, corridor: { x: 2.35, z: 0, w: 1.5, d: 17.6 } },
  S: { x: -10.8, z:  1.8, rotY: -0.52, corridor: { x: 0, z: -2.0, w: 11.4, d: 1.4 } },
  M: { x:  -5.2, z: -11.4, rotY: -0.52, corridor: { x: 0, z:  2.75, w: 20.6, d: 1.5 } },
  K: { x:   7.4, z: -3.2, rotY: 0 },
  A: { x:  10.8, z: 11.4, rotY: 0, corridor: { x: -2.85, z: 0, w: 1.65, d: 22.8 } },
};

// Helper shorthand for a room box inside a wing frame
// (u = along x of wing frame, v = along z of wing frame, w = width, d = depth)
const rm = (no, label, cat, u, v, w, d) => ({ no, label, cat, u, v, w, d });

// Real rooms traced from Pages 7–13 of the scanned PDF!
export const FLOOR_ROOMS = {
  // PAGE 7 — GROUND FLOOR PLAN
  G: {
    title: 'Ground Floor Plan',
    wingW: [
      rm('001', 'Workshop', 'eng', -0.5, -1.2, 5.2, 13.8),
      rm('ST-C', 'Stair', 'util', -0.5, 7.2, 4.2, 2.8),
    ],
    wingS: [
      rm('003', 'Exam Section', 'admin', -3.0, 0.2, 5.2, 3.6),
      rm('004', 'Tutorial Rm', 'eng', 2.2, 0.2, 4.4, 3.6),
    ],
    wingM: [
      rm('ST-B', 'Stair', 'util', -8.8, -0.5, 2.6, 3.6),
      rm('WC-B', 'Toilet', 'util', -6.2, -0.5, 2.4, 3.6),
      rm('002', 'Central Stores', 'util', -3.4, -0.4, 3.0, 4.4),
      rm('005', 'Laboratory', 'eng', 0.5, -0.4, 4.6, 4.4),
      rm('006-A', 'Language Lab', 'eng', 4.3, -0.4, 2.8, 4.4),
      rm('006-B', 'Canteen & Kitchen', 'admin', 8.2, -0.4, 4.8, 4.4),
    ],
    wingK: [
      rm('009-A', 'Boys Room', 'admin', 2.4, -1.6, 3.6, 3.0),
      rm('WC-K', 'Toilet', 'util', 2.4, 1.0, 3.6, 1.8),
      rm('LIFT', 'Lifts 1–2', 'access', -1.2, 0.5, 2.8, 2.6),
      rm('020', 'Security', 'util', -1.2, -1.9, 2.8, 1.8),
    ],
    wingA: [
      rm('010', 'Principal', 'admin', 0.4, -8.8, 4.6, 3.6),
      rm('010A', 'P.A. / Admin', 'admin', 0.4, -5.8, 4.6, 2.2),
      rm('011–012', 'Admin Office', 'admin', 0.4, -2.8, 4.6, 3.4),
      rm('014–015', 'Account & Board', 'admin', 0.4, 0.8, 4.6, 3.6),
      rm('016', 'Reception', 'admin', 0.4, 4.1, 4.6, 2.8),
      rm('017–018', 'Trustee & 1st Aid', 'access', 0.4, 6.7, 4.6, 2.2),
      rm('019', 'Computer Centre', 'eng', 0.4, 9.6, 4.6, 3.4),
      rm('ST-A', 'Stair', 'util', -2.6, -9.8, 2.4, 2.4),
    ],
    extras: [
      // Real outside utility boxes shown on Page 7:
      { no: 'GEN', label: 'Generator', cat: 'util', x: 8.6, z: -8.8, w: 3.4, d: 2.0, h: 1.4 },
      { no: 'PUMP', label: 'Pump Room', cat: 'util', x: -2.6, z: 9.2, w: 2.8, d: 1.8, h: 1.3 },
    ],
    ramp: { x: -6.8, z: 5.4, rotY: -0.52, w: 1.6, len: 3.6, label: 'RAMP (004)' },
  },

  // PAGE 8 — FIRST FLOOR PLAN
  '1': {
    title: 'First Floor Plan',
    wingW: [
      rm('101', 'Laboratory', 'eng', -0.5, -5.8, 5.2, 4.6),
      rm('102', 'Laboratory', 'eng', -0.5, -1.0, 5.2, 4.6),
      rm('103', 'Laboratory', 'eng', -0.5, 3.8, 5.2, 4.6),
      rm('ST-C', 'Stair', 'util', -0.5, 7.4, 4.2, 2.4),
    ],
    wingS: [
      rm('104', 'HOD Office', 'admin', -3.2, 0.2, 3.4, 3.6),
      rm('105', 'Laboratory', 'eng', 1.4, 0.2, 5.4, 3.6),
    ],
    wingM: [
      rm('ST-B', 'Stair', 'util', -8.8, -0.5, 2.6, 3.6),
      rm('WC-B', 'Toilet', 'util', -6.2, -0.5, 2.4, 3.6),
      rm('106A', 'Server Rm', 'util', -3.5, -0.4, 2.6, 4.4),
      rm('106', 'Faculty', 'admin', -1.0, -0.4, 2.2, 4.4),
      rm('107', 'Laboratory', 'eng', 2.4, -0.4, 4.2, 4.4),
      rm('108', 'Laboratory', 'eng', 6.4, -0.4, 3.6, 4.4),
      rm('109', 'Laboratory', 'eng', 9.7, -0.4, 2.8, 4.4),
    ],
    wingK: [
      rm('110–110A', 'Faculty', 'admin', 1.6, -1.6, 3.8, 3.2),
      rm('WC-K', 'Toilet', 'util', 2.4, 1.0, 3.6, 1.8),
      rm('LIFT', 'Lifts 1–2', 'access', -1.2, 0.5, 2.8, 2.6),
      rm('111', 'Faculty Rm', 'admin', -2.0, -2.0, 2.4, 1.8),
    ],
    wingA: [
      rm('ST-A', 'Stair', 'util', -2.6, -9.8, 2.4, 2.4),
      rm('112', 'Laboratory', 'eng', 0.4, -7.8, 4.6, 5.2),
      rm('113', 'Library & Reading Rm', 'admin', 0.4, 2.8, 4.6, 15.6),
    ],
  },

  // PAGE 9 — SECOND FLOOR PLAN
  '2': {
    title: 'Second Floor Plan',
    wingW: [
      rm('201', 'Laboratory', 'eng', -0.5, -5.8, 5.2, 4.6),
      rm('202', 'Classroom', 'eng', -0.5, -1.0, 5.2, 4.6),
      rm('203', 'Classroom', 'eng', -0.5, 3.8, 5.2, 4.6),
      rm('ST-C', 'Stair', 'util', -0.5, 7.4, 4.2, 2.4),
    ],
    wingS: [
      rm('203A/204', 'GCR & HOD', 'admin', -3.2, 0.2, 3.4, 3.6),
      rm('205', 'Laboratory', 'eng', 1.4, 0.2, 5.4, 3.6),
    ],
    wingM: [
      rm('ST-B', 'Stair', 'util', -8.8, -0.5, 2.6, 3.6),
      rm('WC-B', 'Toilet', 'util', -6.2, -0.5, 2.4, 3.6),
      rm('205A', 'Faculty', 'admin', -3.1, -0.4, 3.2, 4.4),
      rm('206', 'Mechanics Lab', 'eng', 0.8, -0.4, 4.2, 4.4),
      rm('207', 'Physics Lab', 'eng', 5.0, -0.4, 4.0, 4.4),
      rm('208', 'Classroom', 'eng', 9.0, -0.4, 3.8, 4.4),
    ],
    wingK: [
      rm('209A', 'Office', 'admin', 1.6, -1.6, 3.8, 3.2),
      rm('WC-K', 'Toilet', 'util', 2.4, 1.0, 3.6, 1.8),
      rm('LIFT', 'Lifts 1–2', 'access', -1.2, 0.5, 2.8, 2.6),
      rm('210', 'Faculty Rm', 'admin', -2.0, -2.0, 2.4, 1.8),
    ],
    wingA: [
      rm('ST-A', 'Stair', 'util', -2.6, -9.8, 2.4, 2.4),
      rm('211', 'Classroom', 'eng', 0.4, -7.8, 4.6, 3.0),
      rm('212', 'Classroom', 'eng', 0.4, -4.6, 4.6, 3.0),
      rm('213', 'Classroom', 'eng', 0.4, -1.4, 4.6, 3.0),
      rm('214', 'Classroom', 'eng', 0.4, 1.8, 4.6, 3.0),
      rm('215', 'Placement Off.', 'admin', 0.4, 4.9, 4.6, 2.8),
      rm('216', 'Seminar Hall', 'admin', 0.4, 8.8, 4.6, 4.8),
    ],
  },

  // PAGE 10 — THIRD FLOOR PLAN
  '3': {
    title: 'Third Floor Plan',
    wingW: [
      rm('301', 'Laboratory', 'eng', -0.5, -5.8, 5.2, 4.6),
      rm('302', 'Laboratory', 'eng', -0.5, -1.0, 5.2, 4.6),
      rm('303', 'Laboratory', 'eng', -0.5, 3.8, 5.2, 4.6),
      rm('ST-C', 'Stair', 'util', -0.5, 7.4, 4.2, 2.4),
    ],
    wingS: [
      rm('304', 'HOD Office', 'admin', -3.2, 0.2, 3.4, 3.6),
      rm('305', 'Laboratory', 'eng', 1.4, 0.2, 5.4, 3.6),
    ],
    wingM: [
      rm('ST-B', 'Stair', 'util', -8.8, -0.5, 2.6, 3.6),
      rm('WC-B', 'Toilet', 'util', -6.2, -0.5, 2.4, 3.6),
      rm('303A', 'Tutorial', 'eng', -3.1, -0.4, 3.2, 4.4),
      rm('306', 'Laboratory', 'eng', 0.8, -0.4, 4.2, 4.4),
      rm('307', 'Laboratory', 'eng', 5.0, -0.4, 4.0, 4.4),
      rm('308', 'Classroom', 'eng', 9.0, -0.4, 3.8, 4.4),
    ],
    wingK: [
      rm('309A', 'Faculty', 'admin', 1.6, -1.6, 3.8, 3.2),
      rm('WC-K', 'Toilet', 'util', 2.4, 1.0, 3.6, 1.8),
      rm('LIFT', 'Lifts 1–2', 'access', -1.2, 0.5, 2.8, 2.6),
      rm('310', 'Office', 'admin', -2.0, -2.0, 2.4, 1.8),
    ],
    wingA: [
      rm('ST-A', 'Stair', 'util', -2.6, -9.8, 2.4, 2.4),
      rm('311', 'Classroom', 'eng', 0.4, -8.2, 4.6, 2.8),
      rm('312', 'Classroom', 'eng', 0.4, -5.2, 4.6, 2.8),
      rm('313', 'Classroom', 'eng', 0.4, -2.2, 4.6, 2.8),
      rm('314', 'Applied Studio', 'arts', 0.4, 0.9, 4.6, 3.0),
      rm('315', 'Girls Room', 'admin', 0.4, 4.1, 4.6, 3.0),
      rm('316', 'Laboratory', 'eng', 0.4, 7.2, 4.6, 2.8),
      rm('317', 'Laboratory', 'eng', 0.4, 10.1, 4.6, 2.6),
    ],
  },

  // PAGE 11 — FOURTH FLOOR PLAN
  '4': {
    title: 'Fourth Floor Plan',
    wingW: [
      rm('401', 'Laboratory', 'eng', -0.5, -5.8, 5.2, 4.6),
      rm('402–403', 'Drawing Hall', 'eng', -0.5, 1.2, 5.2, 9.2),
      rm('ST-C', 'Stair', 'util', -0.5, 7.4, 4.2, 2.4),
    ],
    wingS: [
      rm('404', 'HOD Office', 'admin', -3.2, 0.2, 3.4, 3.6),
      rm('405', 'Fine Art Studio', 'arts', 1.4, 0.2, 5.4, 3.6),
    ],
    wingM: [
      rm('ST-B', 'Stair', 'util', -8.8, -0.5, 2.6, 3.6),
      rm('WC-B', 'Toilet', 'util', -6.2, -0.5, 2.4, 3.6),
      rm('403A', 'Art Tutorial', 'arts', -3.2, -0.4, 3.0, 4.4),
      rm('406A', 'Language Lab', 'eng', -0.4, -0.4, 2.6, 4.4),
      rm('406B', 'Tutorial', 'eng', 2.4, -0.4, 2.6, 4.4),
      rm('407', 'Laboratory', 'eng', 5.8, -0.4, 3.8, 4.4),
      rm('408', 'Classroom', 'eng', 9.4, -0.4, 3.2, 4.4),
    ],
    wingK: [
      rm('409A', 'HOD / Fac', 'admin', 1.6, -1.6, 3.8, 3.2),
      rm('WC-K', 'Toilet', 'util', 2.4, 1.0, 3.6, 1.8),
      rm('LIFT', 'Lifts 1–2', 'access', -1.2, 0.5, 2.8, 2.6),
      rm('410', 'Office', 'admin', -2.0, -2.0, 2.4, 1.8),
    ],
    wingA: [
      rm('ST-A', 'Stair', 'util', -2.6, -9.8, 2.4, 2.4),
      rm('411–412', 'Studio / Display', 'arts', 0.4, -6.4, 4.6, 6.2),
      rm('413', 'Applied Class', 'arts', 0.4, -1.6, 4.6, 3.0),
      rm('414', 'Fine Art Class', 'arts', 0.4, 1.6, 4.6, 3.0),
      rm('415', 'Craft Center', 'arts', 0.4, 4.8, 4.6, 3.0),
      rm('416', 'Fine Art Studio', 'arts', 0.4, 7.9, 4.6, 2.8),
      rm('417', 'Fine Art Class', 'arts', 0.4, 10.6, 4.6, 2.2),
    ],
  },

  // PAGE 12 — FIFTH FLOOR PLAN
  '5': {
    title: 'Fifth Floor Plan',
    wingW: [
      rm('507', 'Art Studio', 'arts', -0.5, -5.8, 5.2, 4.6),
      rm('502', 'Art Class', 'arts', -0.5, -1.0, 5.2, 4.6),
      rm('503', 'Art Class', 'arts', -0.5, 3.8, 5.2, 4.6),
      rm('ST-C', 'Stair', 'util', -0.5, 7.4, 4.2, 2.4),
    ],
    wingS: [
      rm('504', 'Common Art Studio', 'arts', -0.8, 0.2, 8.8, 3.6),
    ],
    wingM: [
      rm('ST-B', 'Stair', 'util', -8.8, -0.5, 2.6, 3.6),
      rm('WC-B', 'Toilet', 'util', -6.2, -0.5, 2.4, 3.6),
      rm('505', 'Tutorial Rm', 'arts', -3.1, -0.4, 3.2, 4.4),
      rm('506', 'Art Studio', 'arts', 0.8, -0.4, 4.2, 4.4),
      rm('501', 'Art Class', 'arts', 5.0, -0.4, 4.0, 4.4),
      rm('508', 'Applied Class', 'arts', 9.0, -0.4, 3.8, 4.4),
    ],
    wingK: [
      rm('508A', 'Office', 'admin', 1.6, -1.6, 3.8, 3.2),
      rm('WC-K', 'Toilet', 'util', 2.4, 1.0, 3.6, 1.8),
      rm('LIFT', 'Lifts 1–2', 'access', -1.2, 0.5, 2.8, 2.6),
      rm('509', 'Office', 'admin', -2.0, -2.0, 2.4, 1.8),
    ],
    wingA: [
      rm('ST-A', 'Stair', 'util', -2.6, -9.8, 2.4, 2.4),
      rm('510', 'Applied Class', 'arts', 0.4, -8.2, 4.6, 2.8),
      rm('511', 'Applied Class', 'arts', 0.4, -5.2, 4.6, 2.8),
      rm('512', 'Applied Class', 'arts', 0.4, -2.2, 4.6, 2.8),
      rm('513', 'Classroom', 'eng', 0.4, 0.9, 4.6, 2.8),
      rm('514', 'Office', 'admin', 0.4, 3.9, 4.6, 2.8),
      rm('515', 'Applied Studio', 'arts', 0.4, 7.0, 4.6, 3.0),
      rm('516', 'Painting Studio', 'arts', 0.4, 10.1, 4.6, 2.8),
    ],
  },

  // PAGE 13 — SIXTH FLOOR PLAN (matched right-side up to pages 7–12!)
  '6': {
    title: 'Sixth Floor Plan',
    wingW: [
      rm('601', 'Classroom', 'arts', -0.5, -5.2, 5.2, 5.4),
      rm('602', 'Seminar Hall', 'eng', -0.5, 2.0, 5.2, 8.2),
      rm('ST-C', 'Stair', 'util', -0.5, 7.4, 4.2, 2.4),
    ],
    wingS: [
      rm('603–604', 'Boys Common Rm', 'admin', -0.8, 0.2, 8.8, 3.6),
    ],
    wingM: [
      rm('ST-B', 'Stair', 'util', -8.8, -0.5, 2.6, 3.6),
      rm('WC-B', 'Toilet', 'util', -6.2, -0.5, 2.4, 3.6),
      rm('602A', 'Tutorial', 'arts', -3.3, -0.4, 2.8, 4.4),
      rm('605', 'Tutorial', 'eng', -0.6, -0.4, 2.2, 4.4),
      rm('606', 'Language Rm', 'eng', 1.9, -0.4, 2.4, 4.4),
      rm('607', 'Computer Ctr', 'eng', 4.6, -0.4, 2.6, 4.4),
      rm('608', 'Staff Lounge', 'admin', 7.3, -0.4, 2.4, 4.4),
      rm('609', 'Classroom', 'eng', 9.9, -0.4, 2.6, 4.4),
    ],
    wingK: [
      rm('610', 'Record Rm', 'util', 1.6, -1.6, 3.8, 3.2),
      rm('WC-K', 'Toilet', 'util', 2.4, 1.0, 3.6, 1.8),
      rm('LIFT', 'Lifts 1–2', 'access', -1.2, 0.5, 2.8, 2.6),
      rm('611', 'Law Office', 'admin', -2.0, -2.0, 2.4, 1.8),
    ],
    wingA: [
      rm('ST-A', 'Stair', 'util', -2.6, -9.8, 2.4, 2.4),
      rm('612', 'Classroom', 'eng', 0.4, -7.0, 4.6, 5.4),
      rm('613', 'Classroom', 'eng', 0.4, -2.4, 4.6, 3.2),
      rm('614', 'Classroom', 'eng', 0.4, 1.0, 4.6, 3.2),
      rm('615–615A', 'Principal / Fac', 'admin', 0.4, 4.6, 4.6, 3.6),
      rm('616', 'Digital Library', 'eng', 0.4, 9.0, 4.6, 4.8),
    ],
    extras: [
      // Proposed external stair extension on Page 13 (top-left of A-Wing)
      { no: 'EXT-ST', label: 'Proposed Stair', cat: 'util', x: 14.6, z: 12.2, w: 2.2, d: 3.4, h: FLOOR_HEIGHT },
    ],
  },
};
