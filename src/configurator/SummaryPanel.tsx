import { useMemo, useRef, useState } from 'react'
import { buttonClass } from '../components/button'
import { finishById, paintById } from '../data/catalog'
import { calculatePrice, formatPrice } from '../domain/pricing'
import { shareUrl } from '../domain/share'
import { deleteBuild, loadSavedBuilds, saveBuild, type SavedBuild } from '../domain/storage'
import { useConfigStore } from '../store/useConfigStore'

const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' })

export function SummaryPanel() {
  const config = useConfigStore((s) => s.config)
  const reset = useConfigStore((s) => s.reset)
  const loadConfig = useConfigStore((s) => s.loadConfig)
  // Derived, not stored: the price is always calculated from the current config, so it can never go stale.
  const price = useMemo(() => calculatePrice(config), [config])
  const paint = paintById(config.paintId)
  const finish = finishById(config.finishId)

  const [saved, setSaved] = useState<SavedBuild[]>(loadSavedBuilds)
  const [status, setStatus] = useState('')
  const shareDialog = useRef<HTMLDialogElement>(null)
  const [link, setLink] = useState('')

  const onSave = () => {
    const next = saveBuild(config)
    if (next) setSaved(next)
    setStatus(next ? 'Build saved on this device.' : 'Could not save: this browser blocks local storage.')
  }

  const onShare = () => {
    setLink(shareUrl(config))
    setStatus('')
    shareDialog.current?.showModal()
  }

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(link)
      setStatus('Link copied.')
      shareDialog.current?.close()
    } catch {
      setStatus('Copy was blocked. Select the link and copy it manually.')
    }
  }

  return (
    <div className="flex flex-col gap-8 p-5 lg:p-6">
      <section aria-labelledby="your-build">
        <h2 id="your-build" className="label">
          Your build
        </h2>
        <div className="mt-4 flex items-center gap-3">
          <span className="size-9 shrink-0 rounded-full ring-1 ring-line" style={{ background: paint.hex }} />
          <div>
            <p className="font-semibold" data-testid="selected-paint">
              {paint.name}
            </p>
            <p className="text-sm text-muted">{finish.name} finish</p>
          </div>
        </div>

        <dl className="mt-6 space-y-2 text-sm">
          <Row label="Apex 400 base price" value={formatPrice(price.base)} />
          <Row label={`Paint: ${paint.name}`} value={formatPrice(price.paintUpgrade)} />
          <Row label={`Finish: ${finish.name}`} value={formatPrice(price.finishUpgrade)} />
          {price.accessories.length === 0 ? (
            <Row label="Accessories" value="None selected" muted />
          ) : (
            price.accessories.map((a) => <Row key={a.id} label={a.name} value={formatPrice(a.price)} />)
          )}
          <Row label="Installation" value={formatPrice(price.installationTotal)} />
        </dl>
        <div className="mt-4 flex items-baseline justify-between border-t border-line pt-4">
          <span className="font-semibold">Total</span>
          <span className="font-display text-3xl tabular-nums" data-testid="total-price" aria-live="polite">
            {formatPrice(price.total)}
          </span>
        </div>
        <p className="mt-2 text-xs text-muted">Concept pricing in USD. Not a real offer.</p>
      </section>

      <div className="grid grid-cols-3 gap-2">
        <button type="button" onClick={reset} aria-label="Reset build" className={buttonClass('secondary', 'px-3')}>
          Reset
        </button>
        <button type="button" onClick={onSave} className={buttonClass('secondary', 'px-3')}>
          Save
        </button>
        <button type="button" onClick={onShare} className={buttonClass('primary', 'px-3')}>
          Share
        </button>
      </div>
      <p role="status" className="-mt-5 min-h-5 text-xs text-muted">
        {status}
      </p>

      <section aria-labelledby="saved-builds">
        <h2 id="saved-builds" className="label">
          Saved builds
        </h2>
        {saved.length === 0 ? (
          <p className="mt-3 text-sm text-muted">Builds you save appear here, on this device only.</p>
        ) : (
          <ul className="mt-3 divide-y divide-line border-y border-line">
            {saved.map((b) => (
              <li key={b.id} className="flex items-center gap-3 py-3">
                <span className="size-6 shrink-0 rounded-full ring-1 ring-line" style={{ background: paintById(b.config.paintId).hex }} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm">
                    {paintById(b.config.paintId).name}, {finishById(b.config.finishId).name.toLowerCase()}
                    {b.config.accessoryIds.length > 0 && `, ${b.config.accessoryIds.length} accessor${b.config.accessoryIds.length > 1 ? 'ies' : 'y'}`}
                  </p>
                  <p className="text-xs text-muted">
                    {formatPrice(calculatePrice(b.config).total)} · {dateFormat.format(new Date(b.savedAt))}
                  </p>
                </div>
                <button type="button" className="text-xs font-semibold underline underline-offset-4" onClick={() => {
                  loadConfig(b.config)
                  setStatus('Saved build restored.')
                }}>
                  Restore
                </button>
                <button type="button" aria-label="Delete saved build" className="text-xs text-muted hover:text-ink" onClick={() => setSaved(deleteBuild(b.id))}>
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className="text-[0.6875rem] leading-relaxed text-muted">
        The Apex 400 is a fictional concept. 3D model based on{' '}
        <a className="underline" href="https://sketchfab.com/3d-models/three-cylinder-naked-street-bike-0897a975845647919728095d117a6255">
          “Three Cylinder Naked Street Bike”
        </a>{' '}
        by Jamie Hamel-Smith,{' '}
        <a className="underline" href="http://creativecommons.org/licenses/by/4.0/">
          CC BY 4.0
        </a>
        .
      </p>

      <dialog
        ref={shareDialog}
        aria-labelledby="share-title"
        className="m-auto w-[min(32rem,calc(100vw-2rem))] rounded-lg border border-line bg-surface p-6 text-ink backdrop:bg-black/70"
      >
        <h2 id="share-title" className="font-display text-xl uppercase">
          Share this build
        </h2>
        <p className="mt-2 text-sm text-muted">Anyone with this link opens the configurator with your colour, finish and accessories.</p>
        <label className="mt-5 block">
          <span className="sr-only">Share link</span>
          <input readOnly value={link} onFocus={(e) => e.currentTarget.select()} className="h-11 w-full rounded-md border border-line bg-bg px-3 text-sm" data-testid="share-link" />
        </label>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" className={buttonClass('secondary')} onClick={() => shareDialog.current?.close()}>
            Close
          </button>
          <button type="button" className={buttonClass('primary')} onClick={onCopy}>
            Copy link
          </button>
        </div>
      </dialog>
    </div>
  )
}

function Row({ label, value, muted }: { label: string; value: string; muted?: boolean }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted">{label}</dt>
      <dd className={`tabular-nums ${muted ? 'text-muted' : ''}`}>{value}</dd>
    </div>
  )
}
