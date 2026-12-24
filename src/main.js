// VPPCOE&VA — Campus Map & Sign System Controller

import { getBrandLogoSVG } from './assets/icons.js';
import { initCampus3D } from './views/campus3d.js';
import { initHandshakeView } from './views/handshake.js';

// Mount institutional logo
document.getElementById('headerLogo').innerHTML = getBrandLogoSVG(38);

const modeTabs = Array.from(document.querySelectorAll('.mode-tab'));
const views = {
  campus3d: document.getElementById('view-campus3d'),
  handshake: document.getElementById('view-handshake'),
};

let campus3dApi = null;
let handshakeApi = null;

function switchView(name) {
  modeTabs.forEach((btn) => {
    const active = btn.dataset.view === name;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', String(active));
  });
  Object.entries(views).forEach(([k, el]) => {
    el.classList.toggle('active', k === name);
  });

  if (campus3dApi) campus3dApi.setActive(name === 'campus3d');
  if (handshakeApi && name === 'handshake') handshakeApi.onActivate();
}

modeTabs.forEach((btn) => {
  btn.addEventListener('click', () => switchView(btn.dataset.view));
});

document.getElementById('brandHome').addEventListener('click', () => switchView('campus3d'));

handshakeApi = initHandshakeView({
  onJumpTo3D(destId) {
    switchView('campus3d');
    if (campus3dApi && destId) {
      campus3dApi.jumpToDestination(destId);
    }
  },
});

campus3dApi = initCampus3D({
  onOpenHandshake(templateKey) {
    switchView('handshake');
    if (handshakeApi) handshakeApi.openTemplate(templateKey);
  },
});

// Collapsible left controls panel toggle (starts hidden for clean blueprint animation)
const hudSidebar = document.getElementById('hudSidebar');
const sidebarToggleBtn = document.getElementById('sidebarToggleBtn');
if (hudSidebar && sidebarToggleBtn) {
  sidebarToggleBtn.addEventListener('click', () => {
    const isCollapsed = hudSidebar.classList.toggle('collapsed');
    const isOpen = !isCollapsed;
    sidebarToggleBtn.classList.toggle('is-open', isOpen);
    sidebarToggleBtn.setAttribute('aria-expanded', String(isOpen));
    sidebarToggleBtn.setAttribute('title', isOpen ? 'Hide Controls' : 'Show Controls');
    sidebarToggleBtn.setAttribute('aria-label', isOpen ? 'Hide controls panel' : 'Show controls panel');
  });
}

switchView('campus3d');
