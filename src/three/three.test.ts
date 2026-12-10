import { readFileSync } from 'node:fs'
import { BoxGeometry, Group, Mesh, MeshStandardMaterial } from 'three'
import { describe, expect, it } from 'vitest'
import { finishes, paints } from '../data/catalog'
import { apex400Manifest } from './apex400.manifest'
import { applyPaint, findPaintMaterials } from './paintController'

describe('apex-400.glb matches its manifest', () => {
  const glb = readFileSync('public/models/apex-400.glb')
  const json = JSON.parse(glb.subarray(20, 20 + glb.readUInt32LE(12)).toString())
  const names: string[] = json.materials.map((m: { name: string }) => m.name)

  it('contains every paint material and the preserved ones', () => {
    for (const n of [...apex400Manifest.paintMaterials, ...apex400Manifest.preservedExamples]) expect(names).toContain(n)
  })

  it('needs no decoder extension', () => {
    expect(json.extensionsRequired ?? []).not.toContain('EXT_meshopt_compression')
    expect(json.extensionsRequired ?? []).not.toContain('KHR_draco_mesh_compression')
  })
})

describe('paint controller', () => {
  it('repaints only the manifest materials', () => {
    const paint = new MeshStandardMaterial({ name: 'Paint', color: 'red' })
    const seat = new MeshStandardMaterial({ name: 'Seat', color: 'black' })
    const root = new Group()
    root.add(new Mesh(new BoxGeometry(), paint), new Mesh(new BoxGeometry(), paint), new Mesh(new BoxGeometry(), seat))

    const mats = findPaintMaterials(root, ['Paint'])
    expect(mats).toHaveLength(1)
    applyPaint(mats, paints.find((p) => p.id === 'midnight-blue')!, finishes.find((f) => f.id === 'matte')!)

    const meshes = root.children as Mesh[]
    expect(meshes[0].material).toBe(meshes[1].material)
    expect(mats[0].color.getHexString()).not.toBe('ff0000')
    expect(mats[0].clearcoat).toBe(0)
    expect(meshes[2].material).toBe(seat)
    expect(seat.color.getHexString()).toBe('000000')
  })
})
