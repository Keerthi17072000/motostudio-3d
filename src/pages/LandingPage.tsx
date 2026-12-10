import { lazy, Suspense, useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router'
import { buttonClass } from '../components/button'
import { paints, specs } from '../data/catalog'
import { encodeConfig } from '../domain/share'
import { defaultConfig } from '../domain/config'
import { asset } from '../lib/asset'
import { gsap, prefersReducedMotion } from '../lib/gsap'
import { heroScroll } from '../three/heroScroll'

// The 3D hero is its own chunk: headline and text render first, Three.js streams in behind them.
const HeroViewer = lazy(() => import('../three/HeroViewer'))

const story =
  'The Apex 400 starts from one idea: a small triple should feel as special as a big one. A short tank you can grip with your knees, a round light that looks you in the eye, and nothing on the bike that does not need to be there.'

const highlights = [
  {
    image: 'images/apex/detail-tank.webp',
    title: 'Sculpted to be held',
    text: 'The 14-litre tank narrows where your knees meet it, and its painted top flows into the side scoops so the rider and the machine read as one line.',
  },
  {
    image: 'images/apex/detail-engine.webp',
    title: 'Three cylinders, out in the open',
    text: 'No fairing hides the 399 cc triple. The trellis frame wraps it, and the stainless headers sweep under the engine to keep the profile clean.',
  },
  {
    image: 'images/apex/detail-front.webp',
    title: 'A front end with intent',
    text: 'Gold upside-down forks, radial calipers and a round LED projector headlight give the Apex 400 a face you recognise from across the street.',
  },
]

export default function LandingPage() {
  const root = useRef<HTMLDivElement>(null)

  // GSAP animations are scoped to this page and reverted on unmount (gsap.context), so nothing leaks between routes.
  useLayoutEffect(() => {
    if (prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.timeline({
        scrollTrigger: {
          trigger: '[data-hero]',
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.6,
          onUpdate: (self) => {
            heroScroll.progress = self.progress
            heroScroll.invalidate()
          },
        },
      })
        .to('[data-hero-intro]', { autoAlpha: 0, y: -60, ease: 'none', duration: 0.4 })
        .fromTo('[data-hero-outro]', { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, ease: 'none', duration: 0.4 }, 0.55)

      gsap.fromTo(
        '[data-story-word]',
        { opacity: 0.18 },
        { opacity: 1, stagger: 0.05, ease: 'none', scrollTrigger: { trigger: '[data-story]', start: 'top 75%', end: 'bottom 55%', scrub: true } },
      )

      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
        gsap.from(el, { y: 48, autoAlpha: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 85%' } })
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <div ref={root}>
      {/* Hero: the section is taller than the screen; its sticky inner frame stays put while scrolling turns the bike. */}
      <section data-hero className="relative h-[200dvh]">
        <div className="sticky top-0 h-dvh overflow-hidden">
          <div className="absolute inset-x-0 top-[8dvh] bottom-[34dvh] md:inset-y-0 md:left-[22%] md:right-0">
            <Suspense fallback={null}>
              <HeroViewer />
            </Suspense>
          </div>

          <div className="container-site relative flex h-full flex-col justify-end pb-[max(3rem,7dvh)]">
            <div data-hero-intro>
              <p className="label">Apex 400 · concept roadster</p>
              <h1 className="font-display mt-5 max-w-[11ch] text-display uppercase">Design your ride.</h1>
              <p className="mt-6 max-w-md text-lead text-muted">
                Make it yours. Shape the Apex 400 in real-time 3D: paint, finish, accessories, and the price as you build.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/apex-400" className={buttonClass('secondary')}>
                  Explore the motorcycle
                </Link>
                <Link to="/configure" className={buttonClass('primary')}>
                  Customize your ride
                </Link>
              </div>
            </div>
            <p data-hero-outro className="font-display invisible absolute bottom-[max(3rem,7dvh)] max-w-[14ch] text-h1 uppercase">
              Three cylinders. One clear idea.
            </p>
          </div>
        </div>
      </section>

      <section data-story className="container-site py-(--spacing-section)">
        <p className="label">The idea</p>
        <p className="mt-8 max-w-[28ch] text-h2 font-medium tracking-tight text-balance">
          {story.split(' ').map((word, i) => (
            <span key={i} data-story-word>
              {word}{' '}
            </span>
          ))}
        </p>
      </section>

      <section aria-labelledby="highlights" className="container-site pb-(--spacing-section)">
        <h2 id="highlights" className="label">
          Design highlights
        </h2>
        <div className="mt-12 space-y-24 md:space-y-32">
          {highlights.map((h, i) => (
            <article key={h.title} data-reveal className="grid items-center gap-8 md:grid-cols-12 md:gap-12">
              <img
                src={asset(h.image)}
                alt=""
                loading="lazy"
                width={1200}
                height={1200}
                className={`aspect-square w-full rounded-sm bg-surface object-cover md:col-span-7 ${i % 2 ? 'md:order-2 md:col-start-6' : ''}`}
              />
              <div className={`md:col-span-4 ${i % 2 ? 'md:order-1 md:col-start-1' : 'md:col-start-9'}`}>
                <h3 className="font-display text-h2 uppercase">{h.title}</h3>
                <p className="mt-5 text-muted">{h.text}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="specs" className="border-y border-line bg-surface">
        <div className="container-site py-(--spacing-section)">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="specs" className="font-display text-h2 uppercase">
              The numbers
            </h2>
            <p className="text-sm text-muted">Concept data for a fictional motorcycle.</p>
          </div>
          <dl className="mt-12 grid grid-cols-2 gap-x-8 gap-y-12 md:grid-cols-3">
            {specs.map((s) => (
              <div key={s.label} data-reveal className="border-t border-line pt-5">
                <dt className="label">{s.label}</dt>
                <dd className="mt-3">
                  <span className="font-display text-[clamp(2.5rem,6vw,4.5rem)] leading-none tabular-nums">{s.value}</span>
                  <span className="ml-2 text-lg text-muted">{s.unit}</span>
                  <span className="mt-2 block text-sm text-muted">{s.detail}</span>
                </dd>
              </div>
            ))}
          </dl>
          <Link to="/apex-400" className={buttonClass('secondary', 'mt-14')}>
            Full specifications
          </Link>
        </div>
      </section>

      <section className="container-site py-(--spacing-section) text-center">
        <h2 className="font-display mx-auto max-w-[12ch] text-display uppercase">Make it yours.</h2>
        <p className="mx-auto mt-6 max-w-md text-lead text-muted">Pick a colour to start your build.</p>
        <ul className="mt-10 flex flex-wrap justify-center gap-4">
          {paints.map((p) => (
            <li key={p.id}>
              <Link
                to={`/configure?build=${encodeConfig({ ...defaultConfig, paintId: p.id })}`}
                className="group flex flex-col items-center gap-2"
              >
                <span
                  className="block size-12 rounded-full ring-1 ring-line ring-offset-4 ring-offset-bg transition-transform duration-(--duration-base) ease-(--ease-out-expo) group-hover:scale-110"
                  style={{ background: p.hex }}
                />
                <span className="text-xs text-muted group-hover:text-ink">{p.name}</span>
              </Link>
            </li>
          ))}
        </ul>
        <Link to="/configure" className={buttonClass('primary', 'mt-12')}>
          Open the configurator
        </Link>
      </section>
    </div>
  )
}
