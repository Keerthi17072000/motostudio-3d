import { Link } from 'react-router'
import { navLinks } from './navigation'
import { Wordmark } from './Wordmark'

const MODEL_URL = 'https://sketchfab.com/3d-models/three-cylinder-naked-street-bike-0897a975845647919728095d117a6255'

export function SiteFooter() {
  return (
    <footer className="relative z-10 border-t border-line bg-bg">
      <div className="container-site grid gap-12 py-16 md:grid-cols-[1fr_auto]">
        <div className="max-w-md">
          <Wordmark />
          <p className="mt-4 text-muted">Design your ride. Make it yours.</p>
        </div>
        <nav aria-label="Footer" className="flex gap-8 text-sm">
          {navLinks.map((link) => (
            <Link key={link.to} to={link.to} className="text-muted transition-colors hover:text-ink">
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="space-y-2 text-[0.8125rem] leading-relaxed text-muted md:col-span-2">
          <p>
            The Apex 400 is a fictional concept. All specifications and prices on this site are concept data, not a
            real product or offer.
          </p>
          {/* Required by the model's CC-BY-4.0 licence. */}
          <p>
            3D motorcycle based on{' '}
            <a href={MODEL_URL} className="underline underline-offset-2 hover:text-ink">
              “Three Cylinder Naked Street Bike”
            </a>{' '}
            by{' '}
            <a href="https://sketchfab.com/jamie3d" className="underline underline-offset-2 hover:text-ink">
              Jamie Hamel-Smith
            </a>
            , licensed under{' '}
            <a href="http://creativecommons.org/licenses/by/4.0/" className="underline underline-offset-2 hover:text-ink">
              CC BY 4.0
            </a>
            .
          </p>
        </div>
      </div>
    </footer>
  )
}
