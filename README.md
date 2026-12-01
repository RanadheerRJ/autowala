# 🛺 Auto Wala 2.0 — 3D Indian Cartoon Open-World (Hyderabad Edition)

A polished, family-friendly **3D Indian Cartoon Open-World** auto-rickshaw driving, passenger-fare, and GTA-style police-chase game set in **Hyderabad** — built with Three.js r128, modular zero-build JavaScript, and GitHub Pages auto-deployment.

🌐 **Live Demo:** [https://ranadheerrj.github.io/autowala/](https://ranadheerrj.github.io/autowala/)

---

## ✨ Key Features

- **3D Indian Cartoon Visual Pipeline (`js/cartoon-materials.js`)**: Cel-shaded `MeshToonMaterial` with custom procedural gradient maps, painted Indian building facades, `"HORN OK PLEASE"` rear plate, gradient sky dome, and 24 drifting volumetric cartoon clouds.
- **Expressive Animated Characters & LOD Pedestrian Pool (`js/cartoon-characters.js`, `js/character-manager.js`, `js/asset-manager.js`)**:
  - Realistic human-proportioned 3D characters (~7.5-head anatomy, articulated elbows & knees, natural skin/hair tones, faces with blinking eyes, animated eyebrows & mouths (`neutral`, `happy`, `surprised`), and articulated animations (`idle`, `walk`, `run`, `jump`, `wave`, `talk`, `sit`, `drive`).
  - Distance-based LOD pool renders the closest pedestrians with full animated cartoon rigs while distant pedestrians use lightweight `InstancedMesh` silhouettes for smooth mobile FPS.
  - `AssetManager` supports GLB/GLTF loading with progress tracking and graceful procedural fallbacks.
- **Detailed Animated Auto-Rickshaw (`js/cartoon-auto.js`)**:
  - Physically steering front fork & handlebar, rotating rimmed wheels, 2-stroke suspension bounce, interior dashboard & glowing fare meter, side mirrors, headlights + glow cone, brake lights, blinking turn indicators, object-pooled exhaust smoke puffs, seated cartoon driver, and animated seated passenger.
- **Stylized Cartoon Traffic LOD (`js/vehicle-manager.js`)**:
  - Distance-based LOD pool for Indian auto-rickshaws, hatchbacks/sedans, RTC buses, trucks, and scooters with helmeted riders — complete with rotating wheels, headlights, and dynamic brake lights.
- **Hyderabad Landmarks & Environment (`js/hyderabad-cartoon-env.js`)**:
  - 14 stylized Hyderabad landmarks (Charminar, Tank Bund & Hussain Sagar with Buddha Statue island, HITEC City / Cyber Towers, Golconda Fort, Secunderabad Station, Ameerpet Metro, Salar Jung Museum, Banjara Hills, Jubilee Hills, etc.), 15 connected road corridors, animated intersection traffic signals, offline vector map + async OpenStreetMap tiles.
- **On-Foot Mode, Vehicle Jacking & Cartoon Weapons (`index.html`)**:
  - Hop out of your auto with `F` and explore Hyderabad on foot with an animated character (walk/run/attack), then walk up to your auto — or **jack any traffic vehicle** (autos, cars, buses, trucks, scooters) and drive it. Abandoned vehicles stay parked where you left them.
  - Family-friendly weapon/object wheel: **Chappal** (ranged throw), **Pani Bomb** (arcing water balloon with splash), **Lathi** (melee), and **Pataka** (firecracker AOE that scatters the street) — selectable with `1`–`4`/`Q`, used with `Space` on foot. Attacking raises your Wanted level.
- **Full GTA-Style Gameplay Preserved**:
  - Passenger pickup/drop missions with Hinglish chatter, distance-scaled fares & speed tips, 1–5★ Wanted system with 5 police jeeps + helicopter + BUSTED modal, day/night cycle, monsoon rain, zoomed radar minimap, 5+ camera modes (`CHASE`, `TOP-DOWN`, `CINEMATIC`, `DRIVER`, `CLOSE-UP`, plus intro & pickup/drop-off cameras), Web Audio synthesizer, and responsive mobile touch controls.

---

## 🎮 Controls

| Key | Action |
|---|---|
| `W` / `↑` | Accelerate (driving) / Walk forward (on foot) |
| `S` / `↓` | Brake / Reverse (driving) / Walk back (on foot) |
| `A` / `D` or `←` / `→` | Steer (driving) / Turn (on foot) |
| `Shift` | Run (on foot) |
| `F` | Enter / Exit vehicle — walk up to your auto or any traffic vehicle and press `F` to drive it |
| `Space` | Handbrake (driving) / Use weapon (on foot) |
| `1`–`4` | Select weapon/object: `1` Chappal · `2` Pani Bomb · `3` Lathi · `4` Pataka |
| `Q` | Cycle weapon/object |
| `H` | Auto Horn (scatters cows & pedestrians, swerves traffic) |
| `C` | Cycle Camera (`CHASE` → `TOP-DOWN` → `CINEMATIC` → `DRIVER` → `CLOSE-UP`) |
| `L` | Look Behind |
| `R` | Toggle Monsoon Rain |
| `M` | Toggle Radio (`HYD DHOL FM` / `OFF`) |
| `P` / `Esc` | Pause / Resume |

Mobile/touch controls automatically appear on touch devices and narrow screens (`≤ 820px`), including 🎯 attack and 🚪 enter/exit buttons.

---

## 🏗️ Modular Architecture (Zero-Build, GitHub Pages Ready)

```text
.
├── index.html                    # Main entry point, HUD, physics, AI & game loop
├── js/
│   ├── postfx.js                 # ACESFilmic + Bloom + Vignette/Grain/Chromatic post-FX
│   ├── cartoon-materials.js      # Gritty PBR / Toon dual-style materials, sky & sun disc
│   ├── cartoon-characters.js     # Realistic-stylised articulated 3D character rigs
│   ├── asset-manager.js          # GLTFLoader + manifest, dedupe, timeouts & fallbacks
│   ├── character-manager.js      # Distance-based LOD pool for 80 pedestrians
│   ├── vehicle-manager.js        # Distance-based LOD pool for stylized Indian traffic
│   ├── cartoon-auto.js           # Detailed animated player auto-rickshaw & exhaust pool
│   ├── hyderabad-cartoon-env.js  # Upgraded Hyderabad landmarks & traffic signals
│   ├── city-gen.js               # Elevated Metro viaduct, bus stops, parked cars & puddles
│   ├── vehicle-physics.js        # Handbrake drift, pooled skid-mark decals & scrape sparks
│   └── police-ai.js              # 3★+ roadblock barricades & "Lose the cops" cooldown
├── tests/
│   └── smoke.spec.js             # Playwright desktop & mobile browser smoke tests
├── .nojekyll
└── .github/workflows/
    ├── ci.yml                    # Automated JS syntax, DOM & Playwright smoke tests
    └── pages.yml                 # Gated GitHub Pages deployment on main
```

---

## 🚀 Run Locally
Open `index.html` in a browser or serve locally:
```bash
npx serve .
```
