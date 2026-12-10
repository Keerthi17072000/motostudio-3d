// Renders the still images used on the landing and introduction pages from the real GLB.
// Run: node scripts/render-stills.mjs   (set PW_CHROMIUM_PATH to use a pre-installed Chromium)
import { chromium } from '@playwright/test'
import { readFile, writeFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { extname, join } from 'node:path'

const types = { '.html': 'text/html', '.js': 'text/javascript', '.glb': 'model/gltf-binary' }
const server = createServer(async (req, res) => {
  const path = req.url === '/' ? 'scripts/stills/index.html' : join('.', decodeURIComponent(req.url.split('?')[0]))
  try {
    res.setHeader('content-type', types[extname(path)] ?? 'application/octet-stream')
    res.end(await readFile(path))
  } catch {
    res.statusCode = 404
    res.end()
  }
}).listen(8799)

const paints = {
  'racing-red': '#b3150f',
  'graphite-black': '#1c1d1f',
  'arctic-white': '#e4e6e7',
  'titanium-grey': '#6d7073',
  'midnight-blue': '#14234a',
  'desert-sand': '#b59c76',
}
const shots = [
  ...Object.entries(paints).map(([id, hex]) => ({ file: `side-${id}`, w: 1600, h: 900, hex, pos: [3.35, 0.7, 0], target: [0, 0.56, 0] })),
  { file: 'detail-tank', w: 1200, h: 1200, hex: paints['racing-red'], pos: [1.05, 1.75, -1.55], target: [0, 0.95, -0.35], fov: 30 },
  { file: 'detail-front', w: 1200, h: 1200, hex: paints['racing-red'], pos: [0.9, 1.05, -2.0], target: [0, 0.8, -0.8], fov: 30 },
  { file: 'detail-engine', w: 1200, h: 1200, hex: paints['racing-red'], pos: [-1.45, 0.62, -0.75], target: [0, 0.5, -0.2], fov: 30 },
  { file: 'rear-three-quarter', w: 1600, h: 1100, hex: paints['racing-red'], pos: [-2.6, 1.3, 2.8], target: [0, 0.55, 0] },
]

const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM_PATH || undefined })
const page = await browser.newPage({ viewport: { width: 1600, height: 1200 } })
await page.goto('http://localhost:8799/')
await page.waitForFunction('window.ready', null, { timeout: 120_000 })
for (const s of shots) {
  const url = await page.evaluate((args) => window.shot(args), s)
  await writeFile(`public/images/apex/${s.file}.webp`, Buffer.from(url.split(',')[1], 'base64'))
  console.log('wrote', s.file)
}
await browser.close()
server.close()
