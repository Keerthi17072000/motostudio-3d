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
| `npm run typecheck` | TypeScript check (`tsc -b`) |
| `npm run lint` | Lint with oxlint |
| `npm run build` | Type check + production build into `dist/` |
| `npm run build:preview` | Build for the claude.ai preview into `dist-preview/` (routes kept in memory, since the preview frame cannot change its URL) |
| `npm run test:e2e` | Build, serve and test every route at desktop and mobile size (Playwright) |

First Playwright run on a new machine: `npx playwright install chromium`.

## Structure

```
src/
  app/      router, root layout, error / 404 page
  pages/    one file per route, each loaded on demand
  styles/   global CSS (design tokens arrive in milestone 3)
e2e/        Playwright tests
```

Folders for data, pricing logic, state and the 3D scene are added in the milestones that need them.

## Routes

| URL | Page |
|---|---|
| `/` | Landing page |
| `/apex-400` | Motorcycle introduction |
| `/configure` | Configurator |

## Credits

The 3D motorcycle (added in milestone 6) is based on "Three Cylinder Naked Street Bike" (https://sketchfab.com/3d-models/three-cylinder-naked-street-bike-0897a975845647919728095d117a6255) by Jamie Hamel-Smith (https://sketchfab.com/jamie3d), licensed under CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/).
