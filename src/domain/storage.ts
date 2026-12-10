import { validateConfig, type Config } from './config'

const SAVED_KEY = 'motostudio:saved-builds:v1'
const MAX_SAVED = 6

export interface SavedBuild {
  id: string
  savedAt: string
  config: Config
}

// localStorage can be missing or throw (private mode, full quota, sandboxed frames): never let that break the page.
function read(): unknown {
  try {
    return JSON.parse(localStorage.getItem(SAVED_KEY) ?? '[]')
  } catch {
    return []
  }
}

export function loadSavedBuilds(): SavedBuild[] {
  const raw = read()
  if (!Array.isArray(raw)) return []
  return raw.flatMap((item) => {
    if (typeof item !== 'object' || item === null || typeof item.id !== 'string' || typeof item.savedAt !== 'string') return []
    return [{ id: item.id, savedAt: item.savedAt, config: validateConfig(item.config).config }]
  })
}

/** Saves the build first in the list (newest first, at most 6). Returns the new list, or null if storage failed. */
export function saveBuild(config: Config): SavedBuild[] | null {
  const build: SavedBuild = { id: crypto.randomUUID(), savedAt: new Date().toISOString(), config }
  const next = [build, ...loadSavedBuilds()].slice(0, MAX_SAVED)
  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify(next))
    return next
  } catch {
    return null
  }
}

export function deleteBuild(id: string): SavedBuild[] {
  const next = loadSavedBuilds().filter((b) => b.id !== id)
  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify(next))
  } catch {
    // Ignore: the list in memory still updates for this visit.
  }
  return next
}
