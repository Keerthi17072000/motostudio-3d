import { useState } from 'react'
import { Link } from 'react-router'
import { buttonClass } from '../components/button'
import { detailedSpecs, finishes, paints, specs, type PaintId } from '../data/catalog'
import { asset } from '../lib/asset'
import { formatPrice } from '../domain/pricing'

const features = [
  ['Trellis frame', 'Steel tubes in plain view carry the engine as a stressed member: light, stiff and honest about how the bike is built.'],
  ['Inline triple', 'Three cylinders give the smoothness of a four with the low-down pull of a twin, in a package narrow enough for a 400.'],
  ['Short tail', 'The subframe ends right behind the pillion seat, with the plate hanger tucked low to keep the rear light and lean.'],
  ['Round LED projector', 'One circular headlight with a daytime running signature: the face of the bike, and the first thing people see.'],
] as const

// No Three.js here: this page uses pre-rendered studio stills of the same 3D model, so it loads fast.
export default function IntroPage() {
  const [paintId, setPaintId] = useState<PaintId>('racing-red')
  const paint = paints.find((p) => p.id === paintId)!

  return (
    <>
      <section className="container-site pt-[calc(var(--spacing-header)+4rem)]">
        <p className="label">Concept roadster</p>
        <h1 className="font-display mt-5 text-[clamp(3.5rem,12.5vw,11rem)] leading-[0.85] uppercase">Apex 400</h1>
        <div className="relative mt-4 md:-mt-16">
          <img
            src={asset(`images/apex/side-${paintId}.webp`)}
            alt={`Apex 400 side view in ${paint.name}`}
            width={1600}
            height={900}
            className="mx-auto w-full max-w-6xl"
          />
        </div>

        <div aria-labelledby="finishes" className="mx-auto max-w-6xl border-t border-line pt-8 pb-(--spacing-section)">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <h2 id="finishes" className="label">
              Available paint finishes
            </h2>
            <p className="text-sm text-muted">
              {paint.name} · {paint.upgradePrice ? `+${formatPrice(paint.upgradePrice)}` : 'no extra cost'}
            </p>
          </div>
          <div role="radiogroup" aria-label="Preview paint colour" className="mt-6 flex flex-wrap gap-3">
            {paints.map((p) => (
              <button
                key={p.id}
                type="button"
                role="radio"
                aria-checked={p.id === paintId}
                aria-label={p.name}
                onClick={() => setPaintId(p.id)}
                className={`size-11 rounded-full ring-offset-4 ring-offset-bg transition-shadow duration-(--duration-fast) ${
                  p.id === paintId ? 'ring-2 ring-ink' : 'ring-1 ring-line hover:ring-muted'
                }`}
                style={{ background: p.hex }}
              />
            ))}
          </div>
          <p className="mt-5 text-sm text-muted">
            Each colour comes in {finishes.map((f) => f.name.toLowerCase()).join(', ')} finish. Preview finishes in the configurator.
          </p>
        </div>
      </section>

      <section className="border-y border-line bg-surface">
        <div className="container-site grid gap-12 py-(--spacing-section) md:grid-cols-12">
          <h2 className="font-display text-h2 uppercase md:col-span-5">Small engine. Big character.</h2>
          <div className="space-y-5 text-lead text-muted md:col-span-6 md:col-start-7">
            <p>
              Most 400s are sensible. The Apex 400 is designed to be wanted. It borrows the stance of larger naked bikes, a
              high, forward-leaning tank, a short tail and the engine on show, and scales it to a machine a new rider can
              live with every day.
            </p>
            <p>
              The bodywork is reduced to three painted pieces: tank, tail and front fender. Everything else is engineering
              you can see. That is why paint matters so much here, and why the configurator starts with colour.
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="spec-table" className="container-site py-(--spacing-section)">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="spec-table" className="font-display text-h2 uppercase">
            Specifications
          </h2>
          <p className="text-sm text-muted">Concept data. The Apex 400 is a fictional motorcycle.</p>
        </div>
        <dl className="mt-10 grid grid-cols-2 gap-6 md:grid-cols-6">
          {specs.map((s) => (
            <div key={s.label} className="border-t border-line pt-4">
              <dt className="label">{s.label}</dt>
              <dd className="font-display mt-2 text-3xl tabular-nums">
                {s.value}
                <span className="ml-1 text-base text-muted">{s.unit}</span>
              </dd>
            </div>
          ))}
        </dl>
        <table className="mt-14 w-full text-left">
          <caption className="sr-only">Detailed specifications (concept data)</caption>
          <tbody>
            {detailedSpecs.map(([label, value]) => (
              <tr key={label} className="border-t border-line">
                <th scope="row" className="w-1/3 py-4 pr-6 align-top text-sm font-medium text-muted">
                  {label}
                </th>
                <td className="py-4">{value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section aria-labelledby="features" className="container-site grid items-center gap-12 pb-(--spacing-section) md:grid-cols-2">
        <img
          src={asset('images/apex/rear-three-quarter.webp')}
          alt="Apex 400 from the rear three-quarter, showing the short tail and chain drive"
          loading="lazy"
          width={1600}
          height={1100}
          className="w-full"
        />
        <div>
          <h2 id="features" className="font-display text-h2 uppercase">
            Key design features
          </h2>
          <dl className="mt-8 divide-y divide-line border-y border-line">
            {features.map(([name, text]) => (
              <div key={name} className="py-5">
                <dt className="font-semibold">{name}</dt>
                <dd className="mt-1 text-muted">{text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="container-site flex flex-wrap items-center justify-between gap-8 py-20">
          <p className="font-display max-w-[16ch] text-h2 uppercase">Build your Apex 400 in 3D.</p>
          <Link to="/configure" className={buttonClass('primary')}>
            Launch the configurator
          </Link>
        </div>
      </section>
    </>
  )
}
