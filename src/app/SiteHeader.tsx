import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { buttonClass } from '../components/button'
import { navLinks } from './navigation'
import { Wordmark } from './Wordmark'

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const { pathname } = useLocation()

  // Transparent over the hero, solid once the page scrolls. setState only fires when the value flips.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close the mobile menu when the route changes.
  const [lastPath, setLastPath] = useState(pathname)
  if (pathname !== lastPath) {
    setLastPath(pathname)
    setMenuOpen(false)
  }

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false)
    document.addEventListener('keydown', onKey)
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.documentElement.style.overflow = ''
    }
  }, [menuOpen])

  const solid = scrolled || menuOpen

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-(--duration-base) ease-(--ease-out-expo) ${
        solid ? 'border-b border-line bg-bg/85 backdrop-blur-md' : 'border-b border-transparent'
      }`}
    >
      <div className="container-site flex h-(--spacing-header) items-center justify-between">
        <Link to="/" aria-label="MotoStudio 3D home">
          <Wordmark />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-10 md:flex">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `text-sm font-medium transition-colors duration-(--duration-fast) ${isActive ? 'text-ink' : 'text-muted hover:text-ink'}`
              }
            >
              {link.label}
            </NavLink>
          ))}
          <Link to="/configure" className={buttonClass('primary')}>
            Build yours
          </Link>
        </nav>

        <button
          type="button"
          className="-mr-2 flex h-11 items-center gap-3 px-2 text-sm font-medium md:hidden"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? 'Close' : 'Menu'}
          <span aria-hidden className="relative block h-3 w-5">
            <span
              className={`absolute left-0 h-px w-5 bg-ink transition-transform duration-(--duration-base) ease-(--ease-out-expo) ${menuOpen ? 'top-1.5 rotate-45' : 'top-0.5'}`}
            />
            <span
              className={`absolute left-0 h-px w-5 bg-ink transition-transform duration-(--duration-base) ease-(--ease-out-expo) ${menuOpen ? 'top-1.5 -rotate-45' : 'top-2.5'}`}
            />
          </span>
        </button>
      </div>

      <div
        id="mobile-menu"
        hidden={!menuOpen}
        className="h-[calc(100dvh-var(--spacing-header))] overflow-y-auto border-t border-line bg-bg md:hidden"
      >
        <nav aria-label="Mobile" className="container-site flex flex-col gap-2 pt-10">
          <NavLink to="/" end className="font-display py-2 text-[clamp(1.75rem,9vw,2.5rem)] uppercase">
            Home
          </NavLink>
          {navLinks.map((link) => (
            <NavLink key={link.to} to={link.to} className="font-display py-2 text-[clamp(1.75rem,9vw,2.5rem)] uppercase">
              {link.label}
            </NavLink>
          ))}
          <Link to="/configure" className={buttonClass('primary', 'mt-8 self-start')}>
            Build yours
          </Link>
        </nav>
      </div>
    </header>
  )
}
