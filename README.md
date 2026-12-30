# Reelify Studio

An open-source, browser-based **3D Vertical Reel Studio (9:16)** built on Three.js with a completely original procedural open-world sandbox environment.

> Zero API keys, zero personal data, and zero external map downloads required — just `npm start` and open `http://127.0.0.1:5173`.

## Highlights
- **Original Procedural Open World** (`client/open-world.js`): Rolling emerald valley, snow-capped mountain ring, Town Plaza, fountain, amphitheatre stage, café kiosk, benches, streetlights, stylized pine & broadleaf trees, sky dome, drifting clouds, and live **Day / Night** lighting.
- **Scout → Drop → Reel Workflow**: Orbit freely (`Drag` / `Scroll` / `WASD`), click **Drop** to place your character anywhere on the terrain, then hit **Reel** to open the full 3-column studio.
- **Director Monitor**:
  - `150` center-locked cinematography camera presets across `16` categories.
  - Per-scene **Eye Contact with Camera** toggle & `8` `THREE.AnimationMixer` character actions.
  - Free Orbit / Auto Cam switching and exact coordinate readout.
- **Multitrack Timeline Editor**: Manage Video, Captions, Props, and Audio clips cleanly with Spacebar play/pause and live scrubbing.
- **Pro Captions Studio**: `28` caption presets (`Styles`, `Animate`, `Font`, `Layout`, `Background`) synced to rolling 4–5 word chunks.
- **Script-Aware Dynamic Props & 7,200+ Parametric Library**: Offline `/api/scene-props` analyzer times props cleanly to spoken phrases with eased keyframe animations (phone call, lattice tower, banana slip, steaming pot, confetti, trophy, storm cloud, and more).
- **Native 9:16 Video Export**: Export directly from the browser in `720p`, `1080p`, `2K`, or `4K` WebM with burned-in subtitles and FX grading.
- **FX Studio & Color Grading**: Film / Golden Hr / Alpine / Crisp Doc looks, volumetric shafts, particles, and lighting tweaks.

## Quickstart
```bash
git clone https://github.com/Mandyalmanish87/reelify-studio.git
cd reelify-studio
npm start
```
Then open **`http://127.0.0.1:5173`**.

*(Requires Node.js 18+ — no `npm install` needed; Three.js r128 is bundled under `client/vendor/` with its MIT license.)*

## Optional AI Voiceover
The studio works fully offline out of the box with built-in Web Audio SFX. To connect your own TTS backend, copy `.env.example` to `.env` and supply your own API key (never commit `.env`).

## License
MIT License — see [LICENSE](LICENSE). Three.js is licensed under the MIT License (`client/vendor/THREE-LICENSE.txt`).
