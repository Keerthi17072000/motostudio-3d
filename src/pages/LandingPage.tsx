import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router'
import { AccessoryOptions, PaintOptions } from '../configurator/Options'
import { SummaryPanel } from '../configurator/SummaryPanel'
import { PhotoTo3D } from '../create/PhotoTo3D'
import { ScrollGauge } from '../components/ScrollGauge'
import { specs } from '../data/catalog'
import { buttonClass } from '../components/button'
import { calculatePrice, formatPrice } from '../domain/pricing'
import { decodeConfig } from '../domain/share'
import { gsap, prefersReducedMotion } from '../lib/gsap'
import { Loader } from '../three/Loader'
import type { ShotName } from '../three/shots'
import { useConfigStore } from '../store/useConfigStore'

// Three.js is its own chunk: the text renders first and the 3D stage streams in behind it.
const Stage = lazy(() => import('../three/Stage'))

const story =
  'The Apex 400 starts from one idea: a small triple should feel as special as a big one. A short tank you can grip with your knees, a round light that looks you in the eye, and nothing on the bike that does not need to be there.'

const details: { shot: ShotName; kicker: string; title: string; text: string; side: 'left' | 'right' }[] = [
  {
    shot: 'tank',
    kicker: '01 · Tank',
    title: 'Sculpted to be held',
    text: 'The 14-litre tank narrows where your knees meet it, and its painted top flows into the side scoops so rider and machine read as one line.',
    side: 'left',
  },
  {
    shot: 'engine',
    kicker: '02 · Engine',
    title: 'Three cylinders, out in the open',
    text: 'No fairing hides the 399 cc triple. The trellis frame wraps it, and the stainless headers sweep under the engine to keep the profile clean.',
    side: 'right',
  },
  {
    shot: 'front',
    kicker: '03 · Front end',
    title: 'A face you recognise',
    text: 'Gold upside-down forks, radial calipers and a round LED projector give the Apex 400 a face you know from across the street.',
    side: 'left',
  },
]

/** A full-width band that asks the 3D stage behind it for a camera shot. */
function Chapter({ shot, id, className = '', children }: { shot: ShotName; id?: string; className?: string; children: ReactNode }) {
  return (
    <section id={id} data-shot={shot} className={`relative ${className}`}>
      {children}
    </section>
  )
}

/** Glass panel that keeps controls readable over the 3D scene. */
const panel = 'hud rounded-sm border border-line bg-bg/75 p-5 backdrop-blur-xl md:p-7'

export default function LandingPage() {
  const root = useRef<HTMLDivElement>(null)
  const [params, setParams] = useSearchParams()
  const loadConfig = useConfigStore((s) => s.loadConfig)
  const total = useConfigStore((s) => calculatePrice(s.config).total)

  // A shared link (?build=...) wins over the remembered build. Invalid links fall back safely and say so.
  const [shared] = useState(() => {
    const code = params.get('build')
    return code === null ? null : decodeConfig(code)
  })
  const [notice, setNotice] = useState(
    !shared ? '' : shared.valid ? 'Shared build loaded.' : 'That share link was incomplete or invalid, so some options were reset to defaults.',
  )
  useEffect(() => {
    if (!shared) return
    loadConfig(shared.config)
    setParams({}, { replace: true }) // later reloads use the remembered build, not the old link
    document.getElementById('build')?.scrollIntoView()
  }, [shared, loadConfig, setParams])

  // GSAP animations are scoped to this page and reverted on unmount (gsap.context), so nothing leaks between routes.
  useLayoutEffect(() => {
    if (prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      // Hero title rises out of a mask line by line while the camera dollies in from the dark.
      gsap.from('[data-line]', { yPercent: 110, duration: 1.6, ease: 'expo.out', stagger: 0.12, delay: 0.9 })
      gsap.from('[data-fade-in]', { autoAlpha: 0, y: 16, duration: 1.2, ease: 'expo.out', stagger: 0.1, delay: 1.5 })

      // Hero copy drifts up and away as you leave it.
      gsap.to('[data-hero-copy]', {
        yPercent: -30,
        autoAlpha: 0,
        ease: 'none',
        scrollTrigger: { trigger: '[data-shot="hero"]', start: 'top top', end: 'bottom 30%', scrub: true },
      })

      gsap.fromTo(
        '[data-story-word]',
        { opacity: 0.14 },
        { opacity: 1, stagger: 0.05, ease: 'none', scrollTrigger: { trigger: '[data-story]', start: 'top 70%', end: 'bottom 60%', scrub: true } },
      )

      // Chapter copy: a thin rule draws in, then the words slide up out of their mask.
      gsap.utils.toArray<HTMLElement>('[data-chapter]').forEach((el) => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 75%', end: 'bottom 25%', toggleActions: 'play reverse play reverse' } })
        tl.from(el.querySelector('[data-rule]'), { scaleX: 0, transformOrigin: 'left', duration: 0.9, ease: 'expo.out' })
          .from(el.querySelectorAll('[data-mask] > *'), { yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: 0.08 }, 0.1)
          .from(el.querySelectorAll('[data-soft]'), { autoAlpha: 0, y: 20, duration: 1, ease: 'expo.out' }, 0.35)
      })

      // Big outlined chapter numbers drift slower than the text in front of them (parallax depth).
      gsap.utils.toArray<HTMLElement>('[data-numeral]').forEach((el) => {
        gsap.fromTo(el, { yPercent: 40 }, { yPercent: -40, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } })
      })

      // Spec numbers count up from zero when they come into view.
      gsap.utils.toArray<HTMLElement>('[data-count]').forEach((el) => {
        gsap.from(el, { textContent: 0, duration: 1.6, ease: 'power3.out', snap: { textContent: 1 }, scrollTrigger: { trigger: el, start: 'top 90%' } })
      })

      // opacity, not visibility: the build panels hold controls that keyboard users must reach before they scroll there.
      gsap.utils.toArray<HTMLElement>('[data-rise]').forEach((el) => {
        gsap.from(el, { y: 60, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 85%' } })
      })

      // The running total appears once you start building.
      gsap.to('[data-total-pill]', {
        autoAlpha: 1,
        y: 0,
        duration: 0.5,
        ease: 'expo.out',
        scrollTrigger: { trigger: '#colour', start: 'top 60%', endTrigger: '#build', end: 'top 40%', toggleActions: 'play reverse play reverse' },
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <div ref={root}>
      <Suspense fallback={<Loader done={false} />}>
        <Stage />
      </Suspense>

      {/* Blueprint grid between the 3D stage and the text: the bike reads as if pinned on a drawing board. */}
      <div aria-hidden className="blueprint pointer-events-none fixed inset-0 z-[1]" />
      <ScrollGauge />

      <div className="relative z-10">
        <Chapter shot="hero" className="h-svh">
          <div data-fade-in aria-hidden className="absolute top-[calc(var(--spacing-header)+2rem)] right-(--spacing-gutter) hidden text-right font-mono text-[0.6875rem] leading-6 tracking-[0.18em] text-muted uppercase md:block">
            <p className="flex items-center justify-end gap-2 text-accent">
              <span className="size-1.5 animate-pulse rounded-full bg-accent" /> Live render
            </p>
            <p>APX-400 / triple / 399 cc</p>
            <p>Studio 03 · night circuit</p>
          </div>
          <div data-hero-copy className="container-site flex h-full flex-col justify-end pb-[max(3rem,8svh)]">
            <p data-fade-in className="label">Apex 400 · concept roadster</p>
            <h1 className="font-display mt-5 text-display uppercase">
              <span className="block overflow-hidden pb-[0.06em]"><span data-line className="block">Design</span></span>{' '}
              <span className="block overflow-hidden pb-[0.06em]"><span data-line className="block text-accent">your ride.</span></span>
            </h1>
            <p data-fade-in className="mt-6 max-w-sm text-lead text-muted">
              Make it yours. Paint, finish and accessories, rendered live on the bike as you scroll.
            </p>
            <div data-fade-in className="mt-8">
              <Link to="/#create" className={buttonClass('primary')}>
                Turn a photo into 3D
              </Link>
            </div>
            <div data-fade-in className="mt-10 flex items-center gap-3 text-xs tracking-[0.2em] text-muted uppercase">
              <span className="block h-8 w-px animate-pulse bg-accent" aria-hidden />
              Scroll to explore
            </div>
          </div>
        </Chapter>

        <Chapter shot="create" id="create" className="min-h-[130svh]">
          <div className="container-site flex min-h-[130svh] items-center pt-[50svh] pb-16 md:pt-16">
            <div data-rise className={`${panel} w-full md:max-w-md`}>
              <p className="label">Your own object</p>
              <h2 className="font-display mt-3 text-h2 uppercase">Photo to 3D</h2>
              <p className="mt-2 mb-7 text-sm text-muted">Turn a photo of any object into a 3D model on this stage.</p>
              <PhotoTo3D />
            </div>
          </div>
        </Chapter>

        <Chapter shot="profile" id="design" className="min-h-[150svh]">
          <div data-story className="container-site flex min-h-[150svh] items-center md:justify-end">
            <div className="max-w-[30rem] pt-[45svh] md:pt-0">
              <p className="label">The idea</p>
              <p className="mt-6 text-h2 font-medium tracking-tight text-balance [text-shadow:0_2px_24px_rgb(0_0_0/0.8)]">
                {story.split(' ').map((word, i) => (
                  <span key={i} data-story-word>
                    {word}{' '}
                  </span>
                ))}
              </p>
            </div>
          </div>
        </Chapter>

        {details.map((d) => (
          <Chapter key={d.shot} shot={d.shot} className="min-h-[130svh]">
            <div className={`container-site flex min-h-[130svh] items-end pb-[12svh] md:items-center md:pb-0 ${d.side === 'right' ? 'md:justify-end' : ''}`}>
              <article data-chapter className="relative max-w-md [text-shadow:0_2px_24px_rgb(0_0_0/0.85)]">
                <span aria-hidden data-numeral className="font-display text-outline pointer-events-none absolute -top-[0.62em] -left-[0.06em] -z-10 text-[clamp(7rem,16vw,14rem)] leading-none">
                  {d.kicker.slice(0, 2)}
                </span>
                <span data-rule className="block h-px w-16 bg-accent" aria-hidden />
                <p className="label mt-6 !text-accent">{d.kicker}</p>
                <h2 data-mask className="font-display mt-4 overflow-hidden text-[clamp(2rem,3.6vw,3.25rem)] leading-none uppercase">
                  <span className="block">{d.title}</span>
                </h2>
                <p data-soft className="mt-6 text-lead text-ink/80">{d.text}</p>
              </article>
            </div>
          </Chapter>
        ))}

        <Chapter shot="rear" id="specs" className="min-h-[140svh]">
          <div className="container-site flex min-h-[140svh] flex-col justify-end pb-[40svh] md:pb-[38svh]">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="font-display text-h1 uppercase">The numbers</h2>
              <p className="text-sm text-muted">Concept data for a fictional motorcycle.</p>
            </div>
            <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-6">
              {specs.map((s) => (
                <div key={s.label} data-rise className="border-t border-ink/25 pt-4 first:border-accent">
                  <dt className="label">{s.label}</dt>
                  <dd className="mt-3">
                    <span data-count className="font-display text-[clamp(2.25rem,4.5vw,3.75rem)] leading-none tabular-nums">
                      {s.value}
                    </span>
                    <span className="ml-1.5 text-muted">{s.unit}</span>
                    <span className="mt-2 block text-xs text-muted">{s.detail}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </Chapter>

        <div aria-hidden className="relative -my-10 -rotate-2 overflow-hidden bg-accent py-3 text-on-accent">
          <div className="animate-marquee flex w-max motion-reduce:animate-none">
            {[0, 1].map((copy) => (
              <p key={copy} className="font-display flex shrink-0 items-center text-2xl uppercase md:text-4xl">
                {['Make it yours', '399 cc inline triple', '52 hp', '168 kg', 'Six colours', 'Three finishes', 'Built live in 3D'].map((t) => (
                  <span key={t} className="flex items-center">
                    <span className="px-6">{t}</span>
                    <span className="text-heat">◆</span>
                  </span>
                ))}
              </p>
            ))}
          </div>
        </div>

        <Chapter shot="colour" id="colour" className="min-h-[130svh]">
          <div className="container-site flex min-h-[130svh] items-center pt-[50svh] pb-16 md:pt-16">
            <div data-rise className={`${panel} w-full md:max-w-sm`}>
              <p className="label">Make it yours · 1 of 3</p>
              <h2 className="font-display mt-3 text-h2 uppercase">Colour & finish</h2>
              <p className="mt-2 mb-7 text-sm text-muted">Pick one and watch the bike change behind this panel.</p>
              <PaintOptions />
            </div>
          </div>
        </Chapter>

        <Chapter shot="accessories" id="accessories" className="min-h-[130svh]">
          <div className="container-site flex min-h-[130svh] items-center pt-[50svh] pb-16 md:justify-end md:pt-16">
            <div data-rise className={`${panel} w-full md:max-w-md`}>
              <p className="label">Make it yours · 2 of 3</p>
              <h2 className="font-display mt-3 mb-7 text-h2 uppercase">Accessories</h2>
              <AccessoryOptions />
            </div>
          </div>
        </Chapter>

        <Chapter shot="build" id="build" className="min-h-[120svh]">
          <div className="container-site flex min-h-[120svh] items-center pt-[50svh] pb-16 md:pt-16">
            <div data-rise className={`${panel} w-full !p-0 md:max-w-sm`}>
              <div className="px-5 pt-6 md:px-6">
                <p className="label">Make it yours · 3 of 3</p>
                <h2 className="font-display mt-3 text-h2 uppercase">Your Apex 400</h2>
              </div>
              {notice && (
                <p role="status" className="mx-5 mt-4 rounded-md border border-line bg-surface px-4 py-3 text-xs md:mx-6">
                  {notice}
                  <button type="button" className="ml-2 underline" onClick={() => setNotice('')}>
                    Dismiss
                  </button>
                </p>
              )}
              <SummaryPanel />
            </div>
          </div>
        </Chapter>
      </div>

      <a
        href="#build"
        data-total-pill
        className="invisible fixed right-4 motion-reduce:visible motion-reduce:translate-y-0 motion-reduce:opacity-100 bottom-4 z-30 flex translate-y-4 items-center gap-3 rounded-full border border-line bg-bg/85 py-2 pr-2 pl-5 text-sm opacity-0 backdrop-blur-xl md:right-8 md:bottom-8"
      >
        <span className="text-muted">Your build</span>
        <span className="font-display tabular-nums">{formatPrice(total)}</span>
        <span className="rounded-full bg-accent px-3 py-1.5 text-xs font-semibold text-on-accent">Review</span>
      </a>
    </div>
  )
}
