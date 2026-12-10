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
| `npm run test:e2e` | Build, serve and test every route and the full configurator flow at desktop and mobile size (Playwright) |
| `npm run prepare-model` | Rebuild `public/models/apex-400.glb` from the raw model in `assets-src/` (not committed) |

First Playwright run on a new machine: `npx playwright install chromium`.

## Structure

```
src/
  app/           router, layout, header, footer, 404 page
  pages/         one file per route, each loaded on demand
  data/          catalog.ts: motorcycle, specs, paints, finishes, accessories, prices (concept data)
  domain/        plain TypeScript business logic: config validation, pricing, share codes, saved builds
  store/         Zustand store: current build, camera preset (remembered in localStorage)
  configurator/  configurator panels: options, summary, viewer toolbar
  three/         React Three Fiber: viewers, model, studio lighting, paint controller, asset manifest
  styles/        design tokens (Tailwind @theme) and global CSS
public/models/   apex-400.glb (4 MB, quantized and simplified, no decoder needed)
public/images/   studio renders of the real model and accessory illustrations
scripts/         prepare-model.mjs (model pipeline), render-stills.mjs (studio renders)
e2e/             Playwright tests
```

### How paint works
`three/apex400.manifest.ts` lists the materials that may be repainted (only `Paint`: fuel tank, tail panels, front fender), taken from an inspection of the real file. `paintController.ts` changes those shared materials in place when the store's paint or finish changes, so the seat, tyres, engine, exhaust, frame and wheels never change. A unit test checks the manifest against the GLB.

### Known limitations
- Tank side panels and scoops share a black plastic material with many small parts, so they stay black.
- No licensed accessory 3D models exist yet: accessories are priced and saved, but not drawn on the bike.
- Share links use the real site URL; inside the claude.ai preview the address bar cannot change, so open them on a deployed copy.

## Routes

| URL | Page |
|---|---|
| `/` | Landing page |
| `/apex-400` | Motorcycle introduction |
| `/configure` | Configurator |

## Credits

The 3D motorcycle (added in milestone 6) is based on "Three Cylinder Naked Street Bike" (https://sketchfab.com/3d-models/three-cylinder-naked-street-bike-0897a975845647919728095d117a6255) by Jamie Hamel-Smith (https://sketchfab.com/jamie3d), licensed under CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/).
