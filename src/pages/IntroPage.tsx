import { Link } from 'react-router'
import { buttonClass } from '../components/button'

// shortcut: heading only; the full introduction page is milestone 5.
export default function IntroPage() {
  return (
    <section className="container-site pt-[calc(var(--spacing-header)+var(--spacing-section))] pb-(--spacing-section)">
      <p className="label">Concept roadster</p>
      <h1 className="font-display mt-6 text-h1 uppercase">Apex 400</h1>
      <p className="mt-6 max-w-xl text-lead text-muted">
        The design story, specifications and paint finishes arrive in milestone 5.
      </p>
      <Link to="/configure" className={buttonClass('primary', 'mt-10')}>
        Launch the configurator
      </Link>
    </section>
  )
}
