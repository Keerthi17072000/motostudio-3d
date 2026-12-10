import { useEffect, useRef, useState } from 'react'
import { buttonClass } from '../components/button'
import { useCustomModel } from '../store/useCustomModel'
import { explain, generateModel } from './trellis'

type Mode = 'single' | 'multi'

const modes: { id: Mode; label: string; text: string }[] = [
  {
    id: 'single',
    label: 'One photo',
    text: 'Quickest. The AI sees one side only, so it guesses the back and anything hidden. The front usually looks close; the back is an invention.',
  },
  {
    id: 'multi',
    label: 'Several angles',
    text: 'Closer to the real object all the way round. Add 2 to 4 photos: front, one side, back, the other side. Keep the same object, pose and lighting in every photo.',
  },
]

const MAX_PHOTOS = 4
const TOKEN_KEY = 'motostudio.hfToken'

export function PhotoTo3D() {
  const [mode, setMode] = useState<Mode>('single')
  // Each photo keeps its preview URL with it, so removing a photo can free its memory.
  const [photos, setPhotosState] = useState<{ file: File; url: string }[]>([])
  const live = useRef(photos)
  const setPhotos = (update: (current: typeof photos) => typeof photos) => {
    const next = update(live.current)
    for (const p of live.current) if (!next.includes(p)) URL.revokeObjectURL(p.url)
    live.current = next
    setPhotosState(next)
  }
  useEffect(() => () => live.current.forEach((p) => URL.revokeObjectURL(p.url)), [])
  const model = useCustomModel((s) => s.model)
  const error = useCustomModel((s) => s.error)
  const loading = useCustomModel((s) => s.loading)
  const show = useCustomModel((s) => s.show)
  const clear = useCustomModel((s) => s.clear)

  const limit = mode === 'single' ? 1 : MAX_PHOTOS
  const [status, setStatus] = useState('')
  // Kept only in this browser; it is sent to Hugging Face and nowhere else.
  const [token, setTokenState] = useState(() => localStorage.getItem(TOKEN_KEY) ?? '')
  const setToken = (value: string) => {
    setTokenState(value)
    if (value) localStorage.setItem(TOKEN_KEY, value)
    else localStorage.removeItem(TOKEN_KEY)
  }
  const busy = status !== ''

  const generate = async () => {
    clear()
    try {
      const glb = await generateModel(photos.map((p) => p.file), setStatus, token.trim())
      const base = photos[0].file.name.replace(/\.[^.]+$/, '')
      await show(glb, `${base}.glb`)
    } catch (e) {
      clear(explain(e))
    } finally {
      setStatus('')
    }
  }

  const addPhotos = (files: FileList | null) => {
    const room = mode === 'single' ? 1 : MAX_PHOTOS - live.current.length
    const images = Array.from(files ?? [])
      .filter((f) => f.type.startsWith('image/'))
      .slice(0, room)
      .map((file) => ({ file, url: URL.createObjectURL(file) }))
    setPhotos((current) => (mode === 'single' ? images : [...current, ...images]))
  }

  const openGlb = (file: File | undefined) => {
    if (!file) return
    if (!/\.glb$/i.test(file.name)) return clear(`“${file.name}” is not a .glb file.`)
    void show(file, file.name)
  }

  return (
    <div>
      <fieldset>
        <legend className="label">How many photos?</legend>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {modes.map((m) => (
            <label key={m.id} className="cursor-pointer">
              <input
                type="radio"
                name="photo-mode"
                value={m.id}
                checked={mode === m.id}
                onChange={() => {
                  setMode(m.id)
                  setPhotos((p) => (m.id === 'single' ? p.slice(0, 1) : p))
                }}
                className="peer sr-only"
              />
              <span className="block rounded-sm border border-line px-3 py-3 text-center text-sm font-semibold transition-colors peer-checked:border-accent peer-checked:text-accent peer-focus-visible:outline-2 peer-focus-visible:outline-ink">
                {m.label}
              </span>
            </label>
          ))}
        </div>
        <p className="mt-3 text-sm text-muted">{modes.find((m) => m.id === mode)!.text}</p>
      </fieldset>

      <label className="mt-6 flex cursor-pointer flex-col items-center gap-2 rounded-sm border border-dashed border-line px-4 py-7 text-center transition-colors hover:border-accent focus-within:border-accent">
        <span className="text-sm font-semibold">{photos.length >= limit ? 'Replace photos' : mode === 'single' ? 'Choose a photo' : `Add photos (${photos.length} of ${MAX_PHOTOS})`}</span>
        <span className="text-xs text-muted">One object, plain background, whole object in frame. JPG or PNG.</span>
        <input
          type="file"
          accept="image/*"
          multiple={mode === 'multi'}
          className="sr-only"
          onChange={(e) => {
            if (photos.length >= limit) setPhotos(() => [])
            addPhotos(e.currentTarget.files)
            e.currentTarget.value = ''
          }}
        />
      </label>

      {photos.length > 0 && (
        <ul className="mt-4 grid grid-cols-4 gap-2" aria-label="Chosen photos">
          {photos.map((p, i) => (
            <li key={p.url} className="relative">
              <img src={p.url} alt={`Photo ${i + 1}: ${p.file.name}`} className="aspect-square w-full rounded-sm bg-raised object-cover" />
              <button
                type="button"
                aria-label={`Remove photo ${i + 1}`}
                onClick={() => setPhotos((all) => all.filter((_, j) => j !== i))}
                className="absolute top-1 right-1 grid size-6 place-items-center rounded-full bg-bg/85 text-xs"
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}

      <button
        type="button"
        className={buttonClass('primary', 'mt-6 w-full')}
        disabled={busy || photos.length === 0 || (mode === 'multi' && photos.length < 2)}
        onClick={() => void generate()}
      >
        {busy ? 'Making your 3D model…' : 'Make 3D model'}
      </button>
      {mode === 'multi' && photos.length === 1 && <p className="mt-2 text-xs text-muted">Add at least one more angle, or switch to One photo.</p>}
      {busy && (
        <p role="status" className="mt-3 text-sm text-muted">
          {status}
        </p>
      )}
      <p className="mt-3 text-xs leading-relaxed text-muted">
        Free service: your photos are sent to the public TRELLIS model on Hugging Face. It can be slow or busy at times. Without an account you get about one model a day.
      </p>
      <details className="mt-3 text-xs text-muted">
        <summary className="cursor-pointer font-semibold">More free models a day (optional)</summary>
        <p className="mt-2 leading-relaxed">
          Paste a free Hugging Face token (from huggingface.co, Settings, Access Tokens, type Read). It is saved only in this browser.
        </p>
        <input
          type="password"
          autoComplete="off"
          spellCheck={false}
          placeholder="hf_…"
          aria-label="Hugging Face token"
          value={token}
          onChange={(e) => setToken(e.currentTarget.value)}
          className="mt-2 w-full rounded-sm border border-line bg-transparent px-3 py-2 text-sm text-ink"
        />
      </details>

      <div className="mt-6 border-t border-line pt-5">
        <p className="text-sm font-semibold">Already have a 3D file?</p>
        <label className={buttonClass('secondary', 'mt-3 cursor-pointer')}>
          Open a .glb file
          <input type="file" accept=".glb,model/gltf-binary" className="sr-only" onChange={(e) => openGlb(e.currentTarget.files?.[0])} />
        </label>
        {loading && (
          <p role="status" className="mt-3 text-sm text-muted">
            Opening the file…
          </p>
        )}
        {model && !loading && (
          <p role="status" className="mt-3 text-sm">
            Showing <span className="font-semibold">{model.name}</span> on the stage.{' '}
            <button type="button" className="underline underline-offset-4" onClick={() => clear()}>
              Back to the Apex 400
            </button>
          </p>
        )}
        {error && (
          <p role="alert" className="mt-3 text-sm text-heat">
            {error}
          </p>
        )}
      </div>
    </div>
  )
}
