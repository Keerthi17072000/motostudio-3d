import { motorcycle } from '../data/catalog'
import { asset } from '../lib/asset'

// VITE_MODEL_URL lets the claude.ai preview build load the model from the preview host's asset storage.
export const modelUrl: string = import.meta.env.VITE_MODEL_URL ?? asset(motorcycle.modelUrl)
