// Turns the raw Sketchfab glTF (assets-src/scene.gltf, ~20 MB) into the web-ready public/models/apex-400.glb.
// Run: node scripts/prepare-model.mjs
// Why these steps: `dedup`/`prune` drop duplicate and unused data, `join` merges meshes that share a
// material (hundreds of bolts become one draw call), `quantize` stores vertices in smaller integers.
// Quantized meshes need no decoder, so the file also loads where WebAssembly decoders are blocked.
// Material names are kept: the paint controller finds the body paint by its material name.
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { dedup, flatten, join, prune, quantize, simplify, weld } from '@gltf-transform/functions'
import { MeshoptSimplifier } from 'meshoptimizer'

const io = new NodeIO().registerExtensions(ALL_EXTENSIONS)
const doc = await io.read('assets-src/scene.gltf')

// Record mount points before `join`/`flatten` remove the named nodes (world positions, source units).
const mounts = {
  headlight: 'headlight back',
  barEnds: 'bar ends',
  frame: 'frame',
  crankcase: 'crank case',
  subframe: 'subframe',
  passengerPegs: 'passenger sets',
  fuelTank: 'fuel tank',
}
const found = {}
for (const node of doc.getRoot().listNodes()) {
  for (const [key, name] of Object.entries(mounts)) {
    if (node.getName() === name || node.getName() === name.replaceAll(' ', '_')) found[key] = node.getWorldTranslation()
  }
}

// simplify: removes triangles that change the silhouette by less than 0.05% of the model size.
await doc.transform(
  dedup(),
  prune(),
  weld(),
  flatten(),
  join(),
  simplify({ simplifier: MeshoptSimplifier, ratio: 0, error: 0.0005 }),
  quantize(),
)
await io.write('public/models/apex-400.glb', doc)

const materials = doc.getRoot().listMaterials().map((m) => m.getName())
console.log(JSON.stringify({ mounts: found, materialCount: materials.length, hasPaint: materials.includes('Paint') }, null, 1))
