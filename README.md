# MotoStudio 3D

*Design your ride. Make it yours.*

A frontend-only concept motorcycle configurator for the fictional **Apex 400** roadster, built with React, TypeScript, Vite, Tailwind CSS and (from milestone 6) React Three Fiber.

All specifications and prices in this project are fictional concept data.

## Run it

```bash
npm install
npm run dev          # http://localhost:5173
```

| Command | What it does |
|---|---|
| `npm test` | Unit tests (Vitest): pricing, config validation, share codes, saved builds, paint controller, model manifest |
| `npm run typecheck` | TypeScript check (`tsc -b`) |
| `npm run lint` | Lint with oxlint |
| `npm run build` | Type check + production build into `dist/` |
| `npm run build:preview` | Build for the claude.ai preview into `dist-preview/` (routes kept in memory, since the preview frame cannot change its URL). The preview host stores the model as an uploaded asset: build with `VITE_MODEL_URL=/_blob/<asset id> npm run build:preview` |
| `npm run test:e2e` | Build, serve and test every route and the full build flow at desktop and mobile size (Playwright) |
| `npm run prepare-model` | Rebuild `public/models/apex-400.glb` from the raw model in `assets-src/` (not committed) |

First Playwright run on a new machine: `npx playwright install chromium`.

## Structure

```
src/
  app/           router, layout, header, footer, 404 page
  pages/         LandingPage.tsx: the whole site is one scrolling page of sections
  data/          catalog.ts: motorcycle, specs, paints, finishes, accessories, prices (concept data)
  domain/        plain TypeScript business logic: config validation, pricing, share codes, saved builds
  store/         Zustand store: current build (remembered in localStorage)
  configurator/  the build controls shown in the page sections: colour, finish, accessories, summary
  three/         React Three Fiber: Stage (lighting, floor, post-processing, scroll camera), shots, model, realism tweaks, paint controller
  styles/        design tokens (Tailwind @theme) and global CSS
public/models/   apex-400.glb (4 MB, quantized and simplified, no decoder needed)
public/images/   accessory illustrations
scripts/         prepare-model.mjs (model pipeline)
e2e/             Playwright tests
```

### Photo to 3D (in progress)
The **Photo to 3D** section takes one photo (the AI guesses the hidden sides) or 2 to 4 photos from different angles (closer all the way round). Generation will use the free TRELLIS model on Hugging Face; it is not connected yet. What works now: choosing photos in both modes, and opening any `.glb` file, which replaces the Apex 400 on the stage (scaled to about 1.9 m, kept in memory only). Paint and accessories apply to the Apex 400 only.

### Hosting on GitHub Pages
`.github/workflows/pages.yml` builds with `npm run build:pages` and publishes on every push to `main`. One-time setup: repository **Settings > Pages > Source: GitHub Actions**. The site is then at `https://<user>.github.io/motostudio-3d/`. The claude.ai preview cannot call other websites, so the photo-to-3D generation will only work on a real host like this.

### How the cinematic stage works
One fixed 3D canvas sits behind the whole page. Each section carries `data-shot="<name>"`; `three/shots.ts` holds a camera position, target, lens and on-screen offset for each name. As you scroll, `blendShots` works out which two sections are around the middle of the screen and the camera glides between their shots (damped, like a camera dolly). Nothing renders while nothing moves (`frameloop="demand"`).

Realism comes from the lighting and the lens, not from the model: soft overhead light strips for long reflections, a cool key light with real shadows, a warm rim light, a blurred reflective floor that fades into fog, then ambient occlusion (N8AO), bloom on the LEDs, AgX film tone mapping, a vignette and light grain. `three/realism.ts` fixes the untextured model's materials (no pure blacks, rough rubber and leather, glowing LEDs). With reduced motion the camera cuts between shots and text animations are off.

### How paint works
`three/apex400.manifest.ts` lists the materials that may be repainted (only `Paint`: fuel tank, tail panels, front fender), taken from an inspection of the real file. `paintController.ts` changes those shared materials in place when the store's paint or finish changes, so the seat, tyres, engine, exhaust, frame and wheels never change. A unit test checks the manifest against the GLB.

### Known limitations
- Tank side panels and scoops share a black plastic material with many small parts, so they stay black.
- The four accessories are 3D models built in code for the Apex 400 (src/three/Accessories.tsx), not scans of real parts. Adding one fits it to the bike live and the camera moves in close.
- Share links use the real site URL; inside the claude.ai preview the address bar cannot change, so open them on a deployed copy.

## Routes

| URL | Page |
|---|---|
| `/` | The site: hero, story, three detail chapters, specs, then Colour & finish, Accessories and Your build |
| `/apex-400` | Redirects to `/#design` (old address) |
| `/configure?build=…` | Redirects to `/?build=…`, so old share links still open the build |

## Credits

The 3D motorcycle (added in milestone 6) is based on "Three Cylinder Naked Street Bike" (https://sketchfab.com/3d-models/three-cylinder-naked-street-bike-0897a975845647919728095d117a6255) by Jamie Hamel-Smith (https://sketchfab.com/jamie3d), licensed under CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/).
