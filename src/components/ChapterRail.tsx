import { useEffect, useState } from 'react'

/**
 * Chapter index fixed on the right edge: every section with a data-label gets a tick, the one in the middle of the
 * screen is lit, and hovering a tick names it. Clicking a tick scrolls to that chapter. Desktop only; phones have the menu.
 * `labels` must match the page's data-label attributes, in order.
 */
export function ChapterRail({ labels }: { labels: string[] }) {
  const [active, setActive] = useState(0)

  useEffect(() => {
    const sections = () => Array.from(document.querySelectorAll<HTMLElement>('[data-label]'))
    const onScroll = () => {
      const mid = window.innerHeight / 2
      const i = sections().findLastIndex((el) => el.getBoundingClientRect().top <= mid)
      setActive(Math.max(0, i))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <nav aria-label="Chapters" className="fixed top-1/2 right-3 z-20 hidden -translate-y-1/2 lg:block">
      <ol className="flex flex-col items-end gap-3">
        {labels.map((label, i) => (
          <li key={label}>
            <button
              type="button"
              aria-current={i === active ? 'step' : undefined}
              onClick={() => document.querySelectorAll<HTMLElement>('[data-label]')[i]?.scrollIntoView({ behavior: 'smooth' })}
              className="group flex items-center gap-3 py-0.5"
            >
              <span
                className={`translate-x-2 text-[0.625rem] font-semibold tracking-[0.2em] uppercase opacity-0 transition-all duration-(--duration-base) group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 ${
                  i === active ? 'text-ink' : 'text-muted'
                }`}
              >
                {label}
              </span>
              <span
                aria-hidden
                className={`block h-px transition-all duration-(--duration-slow) ease-(--ease-out-expo) ${
                  i === active ? 'w-8 bg-accent' : 'w-4 bg-ink/30 group-hover:w-6 group-hover:bg-ink/60'
                }`}
              />
            </button>
          </li>
        ))}
      </ol>
    </nav>
  )
}
