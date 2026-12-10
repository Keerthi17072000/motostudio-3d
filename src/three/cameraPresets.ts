import type { CameraPreset } from '../store/useConfigStore'

/** Camera position and look-at target per preset, in metres. The bike's front points to -Z. */
export const cameraPresets: Record<CameraPreset, { label: string; position: [number, number, number]; target: [number, number, number] }> = {
  'three-quarter': { label: 'Three-quarter', position: [2.7, 1.25, -2.6], target: [0, 0.55, 0] },
  side: { label: 'Side', position: [3.9, 0.75, 0], target: [0, 0.55, 0] },
  front: { label: 'Front', position: [0.01, 0.95, -3.6], target: [0, 0.6, 0] },
  rear: { label: 'Rear', position: [0.4, 1.1, 3.6], target: [0, 0.6, 0] },
  top: { label: 'Top', position: [0.01, 4.3, 0.2], target: [0, 0.4, 0] },
}
