import { useState } from 'react'
import { accessories, accessoryCategories, finishes, motorcycle, paints, type AccessoryCategory } from '../data/catalog'
import { formatPrice } from '../domain/pricing'
import { useConfigStore } from '../store/useConfigStore'
import { useStageFocus } from '../store/useStageFocus'

const upgrade = (price: number) => (price ? `+${formatPrice(price)}` : 'Included')

export function PaintOptions() {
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
              <span className="flex flex-col items-center gap-2 rounded-xl border border-transparent p-2 text-center transition-colors group-hover:border-line peer-checked:border-accent/70 peer-checked:bg-accent/[0.06] peer-focus-visible:outline-2 peer-focus-visible:outline-ink">
                <span className="block size-10 rounded-full shadow-[inset_0_-6px_12px_rgb(0_0_0/0.35),inset_0_4px_8px_rgb(255_255_255/0.25)] ring-1 ring-line" style={{ background: p.hex }} />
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
              <span className="flex items-start justify-between gap-4 rounded-xl border border-line p-4 transition-colors hover:border-muted peer-checked:border-accent/70 peer-checked:bg-accent/[0.06] peer-focus-visible:outline-2 peer-focus-visible:outline-ink">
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

export function AccessoryOptions() {
  const [category, setCategory] = useState<AccessoryCategory | 'all'>('all')
  const selected = useConfigStore((s) => s.config.accessoryIds)
  const add = useConfigStore((s) => s.addAccessory)
  const remove = useConfigStore((s) => s.removeAccessory)
  const setFocus = useStageFocus((s) => s.setFocus)
  const list = accessories.filter((a) => a.compatibleWith.includes(motorcycle.id) && (category === 'all' || a.category === category))
  const categoryName = accessoryCategories.find((c) => c.id === category)?.name

  // Adding an accessory also moves the camera in close, so you watch it being fitted.
  const toggle = (id: string, isSelected: boolean) => {
    if (isSelected) remove(id)
    else add(id)
    setFocus(id)
  }

  return (
    <>
      <div role="group" aria-label="Accessory category" className="flex flex-wrap gap-1.5">
        {[{ id: 'all' as const, name: 'All' }, ...accessoryCategories].map((c) => (
          <button
            key={c.id}
            type="button"
            aria-pressed={category === c.id}
            onClick={() => setCategory(c.id)}
            className={`h-8 rounded-full border px-3 text-xs font-semibold transition-colors ${
              category === c.id ? 'border-accent/70 bg-accent/10 text-ink' : 'border-line text-muted hover:text-ink'
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <p className="mt-6 rounded-xl border border-dashed border-line p-6 text-sm text-muted">
          No {categoryName?.toLowerCase()} accessories for the Apex 400 yet.
        </p>
      ) : (
        <ul className="mt-5 grid gap-3 sm:grid-cols-2">
          {list.map((a) => {
            const isSelected = selected.includes(a.id)
            const mount = motorcycle.mountPoints[a.mountPoint]
            return (
              <li
                key={a.id}
                className={`flex flex-col rounded-2xl border p-4 transition-colors duration-(--duration-base) ${
                  isSelected ? 'border-accent/60 bg-accent/[0.06]' : 'border-line bg-ink/[0.02] hover:border-ink/25'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-display text-xl leading-tight">{a.name}</h3>
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-[0.625rem] font-semibold tracking-wider uppercase ${isSelected ? 'bg-accent text-on-accent' : 'text-muted ring-1 ring-line'}`}>
                    {isSelected ? 'Fitted' : accessoryCategories.find((c) => c.id === a.category)?.name}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-muted">{a.description}</p>
                <p className="mt-2 text-[0.6875rem] text-muted/80">
                  {mount.label} · {a.modelled ? 'shown in 3D' : 'no 3D model'}
                </p>
                <div className="mt-auto flex items-center justify-between gap-3 pt-4">
                  <p className="text-sm">
                    <span className="font-semibold tabular-nums">{formatPrice(a.price)}</span>
                    <span className="ml-1 text-[0.6875rem] text-muted">+ {formatPrice(a.installationPrice)} fitting</span>
                  </p>
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    aria-label={`${isSelected ? 'Remove' : 'Add'} ${a.name}`}
                    onClick={() => toggle(a.id, isSelected)}
                    className={`h-9 shrink-0 rounded-full px-4 text-xs font-semibold transition-colors ${
                      isSelected ? 'border border-line text-ink hover:border-ink' : 'bg-accent text-on-accent hover:bg-accent-hover'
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
      <p className="mt-5 text-xs leading-relaxed text-muted">
        Each accessory is a 3D model made for the Apex 400 and fitted at its real mounting point. Prices are fictional concept pricing.
      </p>
    </>
  )
}
