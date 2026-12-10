import { useState } from 'react'
import { accessories, accessoryCategories, finishes, motorcycle, paints, type AccessoryCategory } from '../data/catalog'
import { formatPrice } from '../domain/pricing'
import { asset } from '../lib/asset'
import { useConfigStore } from '../store/useConfigStore'

const tabs = [
  { id: 'paint', label: 'Paint & finish' },
  { id: 'accessories', label: 'Accessories' },
] as const

const upgrade = (price: number) => (price ? `+${formatPrice(price)}` : 'Included')

export function OptionsPanel() {
  const [tab, setTab] = useState<(typeof tabs)[number]['id']>('paint')
  return (
    <div>
      <div role="tablist" aria-label="Customization categories" className="sticky top-0 z-10 flex border-b border-line bg-bg">
        {tabs.map((t) => (
          <button
            key={t.id}
            id={`tab-${t.id}`}
            role="tab"
            type="button"
            aria-selected={tab === t.id}
            aria-controls={`panel-${t.id}`}
            onClick={() => setTab(t.id)}
            className={`h-12 flex-1 border-b-2 text-sm font-semibold transition-colors ${
              tab === t.id ? 'border-ink text-ink' : 'border-transparent text-muted hover:text-ink'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div id={`panel-${tab}`} role="tabpanel" aria-labelledby={`tab-${tab}`} className="p-5 lg:p-6">
        {tab === 'paint' ? <PaintOptions /> : <AccessoryOptions />}
      </div>
    </div>
  )
}

function PaintOptions() {
  const paintId = useConfigStore((s) => s.config.paintId)
  const finishId = useConfigStore((s) => s.config.finishId)
  const setPaint = useConfigStore((s) => s.setPaint)
  const setFinish = useConfigStore((s) => s.setFinish)

  return (
    <>
      <fieldset>
        <legend className="label">Colour</legend>
        <div className="mt-4 grid grid-cols-3 gap-2">
          {paints.map((p) => (
            <label key={p.id} className="group cursor-pointer">
              <input type="radio" name="paint" value={p.id} checked={p.id === paintId} onChange={() => setPaint(p.id)} className="peer sr-only" />
              <span className="flex flex-col items-center gap-2 rounded-md border border-transparent p-2 text-center transition-colors group-hover:border-line peer-checked:border-ink peer-focus-visible:outline-2 peer-focus-visible:outline-ink">
                <span className="block size-10 rounded-full ring-1 ring-line" style={{ background: p.hex }} />
                <span className="text-xs leading-tight">{p.name}</span>
                <span className="text-[0.6875rem] text-muted">{upgrade(p.upgradePrice)}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="mt-8">
        <legend className="label">Finish</legend>
        <div className="mt-4 space-y-2">
          {finishes.map((f) => (
            <label key={f.id} className="block cursor-pointer">
              <input type="radio" name="finish" value={f.id} checked={f.id === finishId} onChange={() => setFinish(f.id)} className="peer sr-only" />
              <span className="flex items-start justify-between gap-4 rounded-md border border-line p-4 transition-colors hover:border-muted peer-checked:border-ink peer-checked:bg-surface peer-focus-visible:outline-2 peer-focus-visible:outline-ink">
                <span>
                  <span className="block text-sm font-semibold">{f.name}</span>
                  <span className="mt-1 block text-xs text-muted">{f.description}</span>
                </span>
                <span className="shrink-0 text-xs text-muted">{upgrade(f.upgradePrice)}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <p className="mt-6 text-xs leading-relaxed text-muted">
        Paint covers the fuel tank, tail panels and front fender. Frame, engine, wheels, seat and tank side panels keep their factory finish.
      </p>
    </>
  )
}

function AccessoryOptions() {
  const [category, setCategory] = useState<AccessoryCategory | 'all'>('all')
  const selected = useConfigStore((s) => s.config.accessoryIds)
  const add = useConfigStore((s) => s.addAccessory)
  const remove = useConfigStore((s) => s.removeAccessory)
  const list = accessories.filter((a) => a.compatibleWith.includes(motorcycle.id) && (category === 'all' || a.category === category))
  const categoryName = accessoryCategories.find((c) => c.id === category)?.name

  return (
    <>
      <div role="group" aria-label="Accessory category" className="flex flex-wrap gap-2">
        {[{ id: 'all' as const, name: 'All' }, ...accessoryCategories].map((c) => (
          <button
            key={c.id}
            type="button"
            aria-pressed={category === c.id}
            onClick={() => setCategory(c.id)}
            className={`h-9 rounded-full border px-3.5 text-xs font-semibold transition-colors ${
              category === c.id ? 'border-ink bg-ink text-bg' : 'border-line text-muted hover:text-ink'
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <p className="mt-8 rounded-md border border-dashed border-line p-6 text-sm text-muted">
          No {categoryName?.toLowerCase()} accessories for the Apex 400 yet.
        </p>
      ) : (
        <ul className="mt-6 space-y-4">
          {list.map((a) => {
            const isSelected = selected.includes(a.id)
            const mount = motorcycle.mountPoints[a.mountPoint]
            return (
              <li key={a.id} className={`rounded-md border p-4 transition-colors ${isSelected ? 'border-ink bg-surface' : 'border-line'}`}>
                <div className="flex gap-4">
                  <img src={asset(a.image)} alt="" width={96} height={72} className="h-18 w-24 shrink-0 rounded-sm bg-raised object-contain p-1" />
                  <div className="min-w-0">
                    <p className="label !text-[0.625rem]">{accessoryCategories.find((c) => c.id === a.category)?.name}</p>
                    <h3 className="mt-1 text-sm font-semibold">{a.name}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-muted">{a.description}</p>
                  </div>
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-[0.6875rem] text-muted">
                  <dt>Fits</dt>
                  <dd className="text-right">Apex 400</dd>
                  <dt>Mounts to</dt>
                  <dd className="text-right">{mount.label}</dd>
                  <dt>3D preview</dt>
                  <dd className="text-right">{a.modelUrl ? 'Shown on bike' : 'Not available yet'}</dd>
                </dl>
                <div className="mt-4 flex items-center justify-between gap-3">
                  <p className="text-sm">
                    <span className="font-semibold tabular-nums">{formatPrice(a.price)}</span>
                    <span className="ml-1 text-xs text-muted">+ {formatPrice(a.installationPrice)} fitting</span>
                  </p>
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    aria-label={`${isSelected ? 'Remove' : 'Add'} ${a.name}`}
                    onClick={() => (isSelected ? remove(a.id) : add(a.id))}
                    className={`h-9 rounded-full px-4 text-xs font-semibold transition-colors ${
                      isSelected ? 'border border-line text-ink hover:border-ink' : 'bg-ink text-bg hover:bg-muted'
                    }`}
                  >
                    {isSelected ? 'Remove' : 'Add'}
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
      <p className="mt-6 text-xs leading-relaxed text-muted">
        No licensed 3D models of these accessories exist yet, so they are not drawn on the bike. They are priced and saved with your build.
      </p>
    </>
  )
}
