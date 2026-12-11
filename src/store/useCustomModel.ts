import type { Object3D } from 'three'
import { create } from 'zustand'

export interface CustomModel {
  scene: Object3D
  name: string
}

interface CustomModelState {
  model: CustomModel | null
  loading: boolean
  error: string
  show: (file: Blob, name: string) => Promise<void>
  clear: (error?: string) => void
}

// Holds the user's own 3D model, in memory only (gone on reload). When set, the stage shows it instead of the Apex 400.
export const useCustomModel = create<CustomModelState>()((set) => ({
  model: null,
  loading: false,
  error: '',
  show: async (file, name) => {
    set({ loading: true, error: '' })
    try {
      // Parse the bytes directly instead of fetching a blob: URL, which the claude.ai preview's security policy blocks.
      const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js')
      const gltf = await new GLTFLoader().parseAsync(await file.arrayBuffer(), '')
      set({ model: { scene: gltf.scene, name }, loading: false })
    } catch {
      set({ loading: false, error: `“${name}” could not be opened as a 3D model. Use a .glb file.` })
    }
  },
  clear: (error = '') => set({ model: null, error }),
}))
