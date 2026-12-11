import { useEffect, useRef } from 'react'

const labels: Record<string, string> = {
  hero: 'Start',
  create: 'Photo to 3D',
  profile: 'The idea',
  tank: 'Tank',
  engine: 'Engine',
  front: 'Front end',
  rear: 'Numbers',
  colour: 'Colour',
  accessories: 'Accessories',
  build: 'Your build',
}

// The arc sweeps 270°, from -135° (0 rpm) to +135° (12,000 rpm). Redline starts at 10,000.
const START = -135
const SWEEP = 270
const angle = (rpm: number) => START + (rpm / 12) * SWEEP
const polar = (deg: number, r: number) => {
  const a = ((deg - 90) * Math.PI) / 180
  return [60 + r * Math.cos(a), 60 + r * Math.sin(a)] as const
}

/** A tachometer that reads page progress: scrolling revs the needle from idle to redline. Decorative, so hidden from screen readers. */
export function ScrollGauge() {
  const needle = useRef<SVGGElement>(null)
  const rpm = useRef<HTMLSpanElement>(null)
  const label = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const max = document.documentElement.scrollHeight - window.innerHeight
      const progress = max > 0 ? Math.min(1, window.scrollY / max) : 0
      const value = 1 + progress * 10.6 // idles at 1,000 rpm, tops out just into the redline
      if (needle.current) needle.current.style.transform = `rotate(${angle(value)}deg)`
      if (rpm.current) rpm.current.textContent = String(Math.round(value * 1000)).padStart(5, '0')
      const mid = window.innerHeight / 2
      const current = Array.from(document.querySelectorAll<HTMLElement>('[data-shot]')).find((el) => {
        const r = el.getBoundingClientRect()
        return r.top <= mid && r.bottom > mid
      })
      if (label.current && current) label.current.textContent = labels[current.dataset.shot ?? ''] ?? ''
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  const ticks = Array.from({ length: 25 }, (_, i) => i / 2) // every 500 rpm
  const [rx, ry] = polar(angle(10), 50)
  const [ex, ey] = polar(angle(12), 50)

  return (
    <div aria-hidden className="pointer-events-none fixed bottom-5 left-1/2 z-30 hidden w-[104px] -translate-x-1/2 select-none lg:block">
      <svg viewBox="0 0 120 120" className="w-full overflow-visible">
        <circle cx="60" cy="60" r="56" fill="rgb(6 8 13 / 0.6)" stroke="var(--color-line)" />
        <path d={`M ${rx} ${ry} A 50 50 0 0 1 ${ex} ${ey}`} fill="none" stroke="var(--color-heat)" strokeWidth="3" />
        {ticks.map((t) => {
          const major = Number.isInteger(t)
          const [x1, y1] = polar(angle(t), major ? 42 : 45)
          const [x2, y2] = polar(angle(t), 48)
          return <line key={t} x1={x1} y1={y1} x2={x2} y2={y2} stroke={t >= 10 ? 'var(--color-heat)' : 'var(--color-ink)'} strokeOpacity={major ? 0.9 : 0.4} strokeWidth={major ? 1.4 : 0.8} />
        })}
        {ticks.filter((t) => Number.isInteger(t) && t % 2 === 0).map((t) => {
          const [x, y] = polar(angle(t), 34)
          return (
            <text key={t} x={x} y={y + 2.5} textAnchor="middle" fontSize="7" fill="var(--color-muted)" fontWeight="600">
              {t}
            </text>
          )
        })}
        <g ref={needle} style={{ transform: `rotate(${angle(1)}deg)`, transformOrigin: '60px 60px' }} className="transition-transform duration-300 ease-(--ease-out-expo)">
          <line x1="60" y1="66" x2="60" y2="16" stroke="var(--color-accent)" strokeWidth="2" strokeLinecap="round" />
        </g>
        <circle cx="60" cy="60" r="4" fill="var(--color-accent)" />
      </svg>
      <p className="mt-2 text-center font-mono text-[0.6875rem] tracking-[0.18em] text-accent tabular-nums">
        <span ref={rpm}>01000</span> RPM
      </p>
      <p className="label mt-1 text-center !text-[0.625rem]">
        <span ref={label}>Start</span>
      </p>
    </div>
  )
}
