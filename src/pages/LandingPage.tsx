import { Link } from 'react-router'
import { buttonClass } from '../components/button'

// shortcut: type-only hero; the cinematic 3D hero and scroll story replace this in milestone 4.
export default function LandingPage() {
  return (
    <section className="container-site flex min-h-dvh flex-col justify-end pt-(--spacing-header) pb-20">
      <p className="label">Apex 400 · concept roadster</p>
      <h1 className="font-display mt-6 max-w-[12ch] text-display uppercase">Design your ride.</h1>
      <p className="mt-8 max-w-xl text-lead text-muted">
        Make it yours. Shape the Apex 400 in real-time 3D: choose its paint and finish, add accessories and see the
        price as you build.
      </p>
      <div className="mt-10 flex flex-wrap gap-3">
        <Link to="/apex-400" className={buttonClass('secondary')}>
          Explore the motorcycle
        </Link>
        <Link to="/configure" className={buttonClass('primary')}>
          Customize your ride
        </Link>
      </div>
    </section>
  )
}
