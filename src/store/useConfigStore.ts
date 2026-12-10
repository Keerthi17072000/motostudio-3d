import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { FinishId, PaintId } from '../data/catalog'
import { defaultConfig, validateConfig, type Config } from '../domain/config'

export type CameraPreset = 'three-quarter' | 'side' | 'front' | 'rear' | 'top'

interface ConfigState {
  config: Config
  cameraPreset: CameraPreset
  /** Bumped by "Reset view" so the viewer re-applies the preset even when it did not change. */
  viewResetToken: number
  setPaint: (paintId: PaintId) => void
  setFinish: (finishId: FinishId) => void
  addAccessory: (id: string) => void
  removeAccessory: (id: string) => void
  loadConfig: (config: Config) => void
  reset: () => void
  setCameraPreset: (preset: CameraPreset) => void
  resetView: () => void
}

// Zustand keeps state outside React. Components subscribe to one slice, e.g. useConfigStore(s => s.config.paintId),
// and only re-render when that slice changes. The 3D viewer reads the same store, so the model follows the UI.
export const useConfigStore = create<ConfigState>()(
  persist(
    (set) => ({
      config: defaultConfig,
      cameraPreset: 'three-quarter',
      viewResetToken: 0,
      setPaint: (paintId) => set((s) => ({ config: { ...s.config, paintId } })),
      setFinish: (finishId) => set((s) => ({ config: { ...s.config, finishId } })),
      // validateConfig drops duplicates and unknown ids, so adding twice is harmless.
      addAccessory: (id) =>
        set((s) => ({ config: validateConfig({ ...s.config, accessoryIds: [...s.config.accessoryIds, id] }).config })),
      removeAccessory: (id) =>
        set((s) => ({ config: { ...s.config, accessoryIds: s.config.accessoryIds.filter((a) => a !== id) } })),
      loadConfig: (config) => set({ config: validateConfig(config).config }),
      reset: () => set((s) => ({ config: defaultConfig, cameraPreset: 'three-quarter', viewResetToken: s.viewResetToken + 1 })),
      setCameraPreset: (cameraPreset) => set({ cameraPreset }),
      resetView: () => set((s) => ({ cameraPreset: 'three-quarter', viewResetToken: s.viewResetToken + 1 })),
    }),
    {
      // Remembers the current selection between visits.
      name: 'motostudio:current-build:v1',
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ config: s.config }),
      merge: (persisted, current) => ({
        ...current,
        config: validateConfig((persisted as { config?: unknown } | undefined)?.config ?? current.config).config,
      }),
    },
  ),
)
