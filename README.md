# VPPCOE&VA — Interactive 3D Campus Map & Wayfinding System

An interactive 3D campus wayfinding simulation and physical-to-digital QR signage showcase for **Vasantdada Patil Pratishthan's College of Engineering & Visual Arts (VPPCOE&VA), Sion, Mumbai** — built for the **Quasar 5.0 Design Hackathon**.

Grounded in the approved Architect Floor Plans (`CE/2828/BPES/AL`, Plot `C.T.S. No. 126/1`, Ground + 6 floors).

## Features

1. **Interactive 3D Campus Map (Three.js)**
   - Accurate A-Wing, angled B-Wing, western return arm, Open-to-Sky Courtyard, Central Dual Lift Tower, 3 Stair Cores, and B-Wing accessible ramp (`004`).
   - Department color coding: **Engineering** (Blue), **Visual Arts** (Orange), **Admin & Food** (Teal), **Ramp & Lift** (Green).
   - Clean dollhouse cutaway for every floor (`G`–`6`) with an automatic **Animate All Floors** tour.
   - **Normal** vs. **Ramp & Lift** (step-free) route modes with flat ground navigation lines.
   - One-click camera buttons (`All Campus`, `Engineering`, `Visual Arts`, `Admin & Food`, `Gate`, `Top Map`), rotate (`↺`/`↻`), zoom (`+`/`−`), and mouse click-to-walk.

2. **Signs & Phone QR Sync**
   - Split-screen physical campus sign and matching Mobile Campus Guide with an animated QR scan beam across 4 templates: **Main Gate**, **Building Entry**, **Floor List (`G`–`6`)**, and **Ramp & Safety**.
   - Direct link from the mobile view straight to the 3D Campus Map.

## Run Locally

```bash
npm install
npm run dev
```

Or build and preview the production bundle:

```bash
npm run build
npm run preview
```
