# Twilight Putt

A 3D browser mini-golf game built with **Three.js**, **cannon-es**, and **Vite**—featuring 5 progressive space-and-twilight courses, real-time shadows and dynamic lighting, procedural Web Audio SFX, and a local 3-star speedrun leaderboard.

## Features

- **5 Progressive Wacky Holes** (`1.00x` → `1.21x` scaling), each introducing a new mechanic while building on earlier ones:
  1. **Twisted Skyway** *(Par 5)* — Spinning 4-blade windmill archway, turbo boost jump ramp, elevated shortcut bridge vs. pinball bumper alley, and moving sweeper gate.
  2. **Portal Crossing** *(Par 5)* — **Teleporter Portals** linking disconnected floating sky islands while preserving shot momentum.
  3. **Gravity Gauntlet** *(Par 6)* — **Wind Gust Force Zones** (crosswinds and tailwinds) over an open-sided sky bridge and pinball rescue basin.
  4. **Pendulum Carousel** *(Par 6)* — **Spinning Carousel Turntable** with orbiting bumpers and tangential carry physics.
  5. **Cosmic Finale** *(Par 7)* — **Spring Bounce Trampoline Pads** launching high sky arcs across multi-tier islands with dual moving sweepers.
- **3D Lighting & Space Environment:** Dusk directional shadows (`PCFSoftShadowMap`), sky/ground hemisphere fill, cup spotlight, local colored point lights, textured nebula sky shader, spinning black hole with swirling accretion disk, ringed planet, tumbling asteroids, and shooting stars.
- **Menus & Speedrun Leaderboard:**
  - Deep-space Main Menu with a live orbiting showcase course (*Orbital Sanctuary*).
  - Horizontally scrollable **Level Select Carousel** with live-rendered 3D thumbnails.
  - Split **Level Detail** view with a **Top 5 Fastest 3★ Runs** local leaderboard (`localStorage`).
  - **Pause Menu** (`Esc` / `P`) with exclusive **Mouse** (*Click & drag*) vs. **Keyboard** (*WASD & Space*) control styles, sensitivity slider, sound mute, and shadow quality toggle.
- **Procedural Assets:** All textures (striped turf, wood rails, boost chevrons, wind streams, portal vortices, ball dimples) and Web Audio sound effects are generated procedurally with zero external asset dependencies.

## Controls

- **Mouse Mode:** Left-drag from the ball to aim & set power; drag elsewhere to orbit; scroll wheel to zoom.
- **Keyboard Mode:** `W A S D` / Arrow keys to aim & pitch; hold and release `Space` to putt.
- **Shortcuts:** `C` toggles aerial course overview, `M` toggles mute, `Esc` / `P` pauses.

## Getting Started

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Tech Stack

- [Three.js](https://threejs.org/) — 3D rendering, shaders, lighting, and shadows
- [cannon-es](https://pmndrs.github.io/cannon-es/) — 3D rigid-body physics (`240 Hz` substeps)
- [Vite](https://vite.dev/) — Dev server and bundler
