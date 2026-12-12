# Lantern Gorge

A one-button 3D arcade flyer: keep a paper lantern aloft through a moonlit gorge. Desktop and phone, in the browser.

**Play it: https://lantern-gorge.vercel.app**

![Gameplay on the live site](screenshots/desktop-live.jpg)

## Features

- One-button flight with randomised openings
- Speed rises and openings narrow as your score grows
- Three lantern colours, pause, mute, best score saved in your browser
- Art and sound generated in code, with no asset downloads

## How to play

| Action | Control |
| --- | --- |
| Lift | Tap, click, Space or Up arrow |
| Pause | Pause button, P or Esc |
| Mute | Sound button or M |

Each pillar pair you clear scores a point. Touching a pillar or the river ends the run.

## Screenshots

| Menu | Game over |
| --- | --- |
| ![Main menu](screenshots/desktop-menu.png) | ![Game over](screenshots/desktop-game-over.png) |

| Phone menu | Phone gameplay | Phone game over |
| --- | --- | --- |
| <img src="screenshots/mobile-menu.png" width="240" alt="Menu on a phone-sized screen"> | <img src="screenshots/mobile-gameplay.png" width="240" alt="Gameplay on a phone-sized screen"> | <img src="screenshots/mobile-game-over.png" width="240" alt="Game over on a phone-sized screen"> |

The top image was captured from the live site. The others come from the same production build in Google Chrome; phone images use mobile emulation.

## Technology

JavaScript, [three.js](https://threejs.org/), [Vite](https://vite.dev/), Web Audio API. Hosted on Vercel.

## Run locally

Needs Node.js 20.19 or newer.

```bash
git clone https://github.com/SYMOIZ/lantern-gorge.git
cd lantern-gorge
npm install
npm run dev
```

## Test, build and deploy

```bash
npm test          # flight and collision tests
npm run build     # output in dist/
npm run preview   # serve the build locally
```

Optional browser test (Python, Playwright, Google Chrome): `python3 tests/smoke.py http://localhost:4173`

Deployment: connected to Vercel with the Vite preset; every push to `main` publishes. No environment variables.

## Credits and license

Developed by Syed Moiz Musharraf with AI assistance (Claude).

Copyright (c) 2026 Syed Moiz Musharraf. All rights reserved. See [LICENSE](LICENSE) and [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
