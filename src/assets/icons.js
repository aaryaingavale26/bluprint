// Unified Brand Identity SVG System:
// Institutional Logo, Department Sub-Logo Family, Standardized Pictograms & Crisp QR Code Generator

export function getBrandLogoSVG(size = 36) {
  return `
  <svg width="${size}" height="${size}" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="VPPCOE&VA Unified Logo">
    <defs>
      <linearGradient id="vppGradMain" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#2563EB"/>
        <stop offset="50%" stop-color="#0D9488"/>
        <stop offset="100%" stop-color="#F97316"/>
      </linearGradient>
    </defs>
    <rect x="3" y="3" width="58" height="58" rx="16" fill="#0F172A" stroke="url(#vppGradMain)" stroke-width="2.5"/>
    <!-- Unified L/Boomerang Campus Plan Geometry stylized as institutional V -->
    <path d="M16 19L30.5 46L39 30.5" stroke="#2563EB" stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M31 46L48 19" stroke="#F97316" stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round"/>
    <!-- Central Courtyard Nexus Pin -->
    <circle cx="32" cy="23" r="5" fill="#0D9488"/>
    <circle cx="32" cy="23" r="2.2" fill="#F8FAFC"/>
  </svg>`;
}

export function getDeptIconSVG(type, color = 'currentColor', size = 20) {
  const icons = {
    eng: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <polygon points="12 2 20 6.5 20 17.5 12 22 4 17.5 4 6.5 12 2" fill="${color}" fill-opacity="0.14"/>
      <circle cx="12" cy="12" r="3"/>
      <path d="M12 6v3M12 15v3M6.8 9l2.6 1.5M14.6 13.5l2.6 1.5M17.2 9l-2.6 1.5M9.4 13.5l-2.6 1.5"/>
    </svg>`,
    arts: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="5" fill="${color}" fill-opacity="0.14"/>
      <path d="M7 17c1.5-4 4-6.5 8.5-9.5"/>
      <path d="M13 6l5 5-6 6H7v-5l6-6z"/>
      <circle cx="16.5" cy="16.5" r="1.5" fill="${color}"/>
    </svg>`,
    admin: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M12 3l8 4v2H4V7l8-4z" fill="${color}" fill-opacity="0.16"/>
      <path d="M6 10v8M10 10v8M14 10v8M18 10v8"/>
      <path d="M3 20h18"/>
    </svg>`,
    access: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="12" cy="12" r="9.5" fill="${color}" fill-opacity="0.14"/>
      <circle cx="12" cy="7.2" r="1.5" fill="${color}"/>
      <path d="M12 10v4.5h4.2l1.6 3.5"/>
      <path d="M10.5 12.2A3.3 3.3 0 1 0 13.7 17"/>
    </svg>`,
    emerg: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M12 3l7 3v6c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6l7-3z" fill="${color}" fill-opacity="0.15"/>
      <path d="M12 8v8M8 12h8"/>
    </svg>`,
    lab: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <rect x="3" y="4" width="18" height="12" rx="2" fill="${color}" fill-opacity="0.14"/>
      <path d="M8 20h8M12 16v4"/>
      <path d="M7.5 10l2.5 2-2.5 2M12.5 13h3"/>
    </svg>`,
    auditorium: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M4 19V7l8-4 8 4v12" fill="${color}" fill-opacity="0.12"/>
      <path d="M4 19h16M8 15h8M7 11h10"/>
    </svg>`,
    cafe: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M4 10h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5v-5z" fill="${color}" fill-opacity="0.14"/>
      <path d="M16 11h2a2.5 2.5 0 0 1 0 5h-2"/>
      <path d="M8 4v3M12 4v3"/>
    </svg>`,
    library: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M4 19.5V5.5A2.5 2.5 0 0 1 6.5 3H12v17H6.5A2.5 2.5 0 0 0 4 19.5z" fill="${color}" fill-opacity="0.14"/>
      <path d="M20 19.5V5.5A2.5 2.5 0 0 0 17.5 3H12v17h5.5a2.5 2.5 0 0 1 2.5 2.5z"/>
    </svg>`,
    qr: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <rect x="3" y="3" width="7" height="7" rx="1"/>
      <rect x="14" y="3" width="7" height="7" rx="1"/>
      <rect x="3" y="14" width="7" height="7" rx="1"/>
      <path d="M14 14h3v3h-3zM18 18h3v3h-3zM18 14h3M14 20h2"/>
    </svg>`,
  };
  return icons[type] || icons.eng;
}

// Generates a crisp deterministic SVG QR pattern seeded by string (real finder patterns + visual authenticity)
export function generateQRSVG(seedStr = 'VPPCOE', size = 120, fg = '#0F172A', bg = '#FFFFFF', accent = '#2563EB') {
  const n = 21;
  const grid = Array.from({ length: n }, () => Array(n).fill(false));

  const placeFinder = (r0, c0) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const border = r === 0 || r === 6 || c === 0 || c === 6;
        const inner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        grid[r0 + r][c0 + c] = border || inner;
      }
    }
  };
  placeFinder(0, 0);
  placeFinder(0, n - 7);
  placeFinder(n - 7, 0);

  let hash = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    hash ^= seedStr.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const nextBit = () => {
    hash ^= hash << 13;
    hash ^= hash >>> 17;
    hash ^= hash << 5;
    return ((hash >>> 0) % 100) < 48;
  };

  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const inTL = r < 8 && c < 8;
      const inTR = r < 8 && c >= n - 8;
      const inBL = r >= n - 8 && c < 8;
      if (inTL || inTR || inBL) continue;
      if (r === 6 || c === 6) {
        grid[r][c] = (r + c) % 2 === 0;
      } else {
        grid[r][c] = nextBit();
      }
    }
  }

  let rects = '';
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (!grid[r][c]) continue;
      const isCornerCenter = (r >= 2 && r <= 4 && c >= 2 && c <= 4) ||
        (r >= 2 && r <= 4 && c >= n - 5 && c <= n - 3) ||
        (r >= n - 5 && r <= n - 3 && c >= 2 && c <= 4);
      const fill = isCornerCenter ? accent : fg;
      rects += `<rect x="${c + 1.5}" y="${r + 1.5}" width="0.92" height="0.92" rx="0.22" fill="${fill}"/>`;
    }
  }

  return `<svg width="${size}" height="${size}" viewBox="0 0 ${n + 3} ${n + 3}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="QR Code ${seedStr}">
    <rect width="${n + 3}" height="${n + 3}" rx="2.2" fill="${bg}"/>
    ${rects}
  </svg>`;
}
