// View 3: Signage Family & QR Digital Handshake Animation
// Split-screen 3D-tilted physical totem + animated QR scan beam + synced Mobile Digital Campus Guide

import { SIGNAGE_TEMPLATES, FLOORS, CAMPUS_META } from '../data/campusData.js';
import { getBrandLogoSVG, getDeptIconSVG, generateQRSVG } from '../assets/icons.js';

export function initHandshakeView({ onJumpTo3D }) {
  const totemEl = document.getElementById('physicalTotem');
  const mobileEl = document.getElementById('mobileScreen');
  const tabs = Array.from(document.querySelectorAll('.hs-tab'));
  const replayBtn = document.getElementById('hsReplayBtn');
  const statusChip = document.getElementById('hsStatusChip');
  const bridgePacket = document.getElementById('bridgePacket');
  const bridgeBadge = document.getElementById('bridgeBadge');

  let currentTplKey = 'gateway';
  let selectedDirFloor = '4'; // Defaults to Visual Arts Hub 4th Floor
  let timers = [];

  function clearTimers() {
    timers.forEach((id) => clearTimeout(id));
    timers = [];
  }

  // Subtle interactive 3D tilt parallax on mouse move
  totemEl.addEventListener('mousemove', (e) => {
    const r = totemEl.getBoundingClientRect();
    const dx = (e.clientX - r.left) / r.width - 0.5;
    const dy = (e.clientY - r.top) / r.height - 0.5;
    totemEl.style.transform = `rotateY(${10 + dx * 12}deg) rotateX(${2 - dy * 10}deg)`;
  });
  totemEl.addEventListener('mouseleave', () => {
    totemEl.style.transform = '';
  });

  function getTemplateRows(tpl) {
    if (!tpl.interactiveFloors) return tpl.items;
    const fl = FLOORS.find((f) => f.id === selectedDirFloor) || FLOORS[4];
    return fl.rooms.slice(0, 6).map((rm) => ({
      arrow: fl.id === 'G' ? '→' : '↑',
      label: rm.name,
      sub: `${rm.wing}-Wing · ${rm.area}`,
      color: fl.color,
      badge: rm.no,
    }));
  }

  function renderPair(tplKey) {
    currentTplKey = tplKey;
    const tpl = SIGNAGE_TEMPLATES[tplKey];
    const activeFloorObj = FLOORS.find((f) => f.id === selectedDirFloor) || FLOORS[4];
    const rows = getTemplateRows(tpl);
    const accent = tpl.interactiveFloors ? activeFloorObj.color : tpl.accent;

    tabs.forEach((btn) => btn.classList.toggle('active', btn.dataset.template === tplKey));

    // Physical Totem HTML
    totemEl.innerHTML = `
      <div class="totem-accent-bar" style="background: linear-gradient(90deg, ${accent}, ${tpl.accentSecondary});"></div>
      <div class="totem-header">
        ${getBrandLogoSVG(38)}
        <div class="totem-title-block">
          <h3>${tpl.physicalTitle}</h3>
          <p>${tpl.zoneLabel}</p>
        </div>
        <div style="margin-left:auto;">${getDeptIconSVG(tpl.dept, accent, 26)}</div>
      </div>

      <div class="totem-body">
        ${tpl.interactiveFloors ? `
          <div class="totem-floor-strip">
            ${FLOORS.map(f => `
              <button class="tf-btn ${f.id === selectedDirFloor ? 'active' : ''}" data-fl="${f.id}"
                style="${f.id === selectedDirFloor ? `background:${f.color};` : `border-color:${f.color}88;`}">
                ${f.id}
              </button>
            `).join('')}
          </div>
          <div style="font-family:var(--font-mono);font-size:9.5px;color:${activeFloorObj.color};padding:2px 2px 4px;font-weight:700;">
            ${activeFloorObj.name.toUpperCase()} · ${activeFloorObj.code} SERIES
          </div>
        ` : ''}

        ${rows.map((it) => `
          <div class="totem-row" style="border-left-color:${it.color};">
            <div class="totem-arrow" style="color:${it.color};">${it.arrow}</div>
            <div>
              <div class="totem-row-label">${it.label}</div>
              <div class="totem-row-sub">${it.sub}</div>
            </div>
            <span class="totem-badge" style="background:${it.color};">${it.badge}</span>
          </div>
        `).join('')}
      </div>

      <div id="totemQrZone" class="totem-qr-zone">
        <div class="qr-frame">
          ${generateQRSVG(tpl.code + '-' + selectedDirFloor, 76, '#0F172A', '#FFFFFF', accent)}
          <div class="qr-scan-beam"></div>
        </div>
        <div class="qr-meta">
          <strong>SCAN FOR LIVE GUIDE</strong>
          <span>${tpl.locationBadge}</span>
          <span style="font-family:var(--font-mono);font-size:9px;color:${accent};margin-top:4px;">${tpl.code}</span>
        </div>
      </div>
    `;

    // Bind floor buttons on physical sign when viewing Floor Directory
    totemEl.querySelectorAll('.tf-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedDirFloor = btn.dataset.fl;
        renderPair(currentTplKey);
        triggerScanSequence(false);
      });
    });

    // Mobile Digital Campus Guide HTML (exact 1:1 brand/color/typography parity!)
    mobileEl.innerHTML = `
      <div id="phoneLockOverlay" class="phone-lock-overlay">
        <div class="scanner-reticle">${getDeptIconSVG('qr', '#2DD4BF', 52)}</div>
        <div style="font-family:var(--font-display);font-weight:700;font-size:14px;">Scanning Totem QR...</div>
        <div style="font-family:var(--font-mono);font-size:10px;color:#94A3B8;">${tpl.code}</div>
      </div>

      <div class="mobile-hero" style="background: linear-gradient(135deg, ${accent} 0%, #0F172A 130%);">
        <div class="mobile-loc-chip">● ${tpl.locationBadge}</div>
        <h4>${tpl.mobileGreeting}</h4>
        <p>${tpl.interactiveFloors ? `${activeFloorObj.name} (${activeFloorObj.code}) — Live Rooms` : tpl.mobileSub}</p>
      </div>

      <div class="mobile-body">
        <div class="mobile-actions-grid">
          ${tpl.mobileActions.map((a) => `<div class="ma-btn">${a}</div>`).join('')}
        </div>

        <div style="font-family:var(--font-mono);font-size:9.5px;color:#94A3B8;letter-spacing:0.08em;margin-top:2px;">
          SYNCED FROM ${tpl.code}
        </div>

        <div class="mobile-list">
          ${rows.map((it) => `
            <div class="ml-row">
              <div class="ml-row-left">
                <div class="ml-arrow" style="background:${it.color};">${it.arrow}</div>
                <div>
                  <div class="ml-title">${it.label}</div>
                  <div class="ml-sub">${it.sub}</div>
                </div>
              </div>
              <span style="font-family:var(--font-mono);font-size:9px;color:${it.color};font-weight:700;">${it.badge}</span>
            </div>
          `).join('')}
        </div>

        <button id="mobileJumpBtn" class="mobile-open3d-btn" style="background: linear-gradient(90deg, ${accent}, ${tpl.accentSecondary});">
          Show on 3D Map →
        </button>
      </div>
    `;

    const jumpBtn = mobileEl.querySelector('#mobileJumpBtn');
    if (jumpBtn) {
      jumpBtn.addEventListener('click', () => {
        if (onJumpTo3D) onJumpTo3D(tpl.jumpDestId);
      });
    }
  }

  function triggerScanSequence(withZoom = true) {
    clearTimers();
    const qrZone = document.getElementById('totemQrZone');
    const lockOverlay = document.getElementById('phoneLockOverlay');
    if (!qrZone || !lockOverlay) return;

    // Reset state
    lockOverlay.classList.remove('unlocked');
    qrZone.classList.remove('scanning');
    totemEl.classList.remove('zoom-qr');
    bridgePacket.setAttribute('opacity', '0');
    bridgeBadge.textContent = '1 · Focusing QR';
    statusChip.textContent = 'Focusing QR…';

    // Step 1: Zoom focus & sweep beam across physical QR code
    timers.push(setTimeout(() => {
      if (withZoom) totemEl.classList.add('zoom-qr');
      qrZone.classList.add('scanning');
      bridgeBadge.textContent = 'Scanning QR…';
      statusChip.textContent = 'Scanning QR…';
    }, 180));

    // Step 2: Shoot glowing packet across bridge to mobile phone
    timers.push(setTimeout(() => {
      bridgePacket.setAttribute('opacity', '1');
      bridgeBadge.textContent = 'Opening phone…';
      statusChip.textContent = 'Opening phone…';
    }, 980));

    // Step 3: Unlock & reveal matching Digital Campus Guide
    timers.push(setTimeout(() => {
      lockOverlay.classList.add('unlocked');
      qrZone.classList.remove('scanning');
      totemEl.classList.remove('zoom-qr');
      bridgePacket.setAttribute('opacity', '0');
      bridgeBadge.textContent = '✓ Matched!';
      statusChip.textContent = '✓ Matched on phone';
    }, 1850));
  }

  tabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      renderPair(btn.dataset.template);
      triggerScanSequence(true);
    });
  });

  replayBtn.addEventListener('click', () => triggerScanSequence(true));

  renderPair('gateway');

  return {
    openTemplate(key = 'gateway') {
      if (SIGNAGE_TEMPLATES[key]) {
        renderPair(key);
        triggerScanSequence(true);
      }
    },
    onActivate() {
      triggerScanSequence(true);
    },
  };
}
