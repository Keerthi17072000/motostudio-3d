import { NavLink, Outlet, ScrollRestoration } from 'react-router'

const links = [
  { to: '/', label: 'Home' },
  { to: '/apex-400', label: 'Apex 400' },
  { to: '/configure', label: 'Configure' },
]

// shortcut: plain navigation for the foundation milestone, replaced by the designed nav in milestone 3.
export function RootLayout() {
  return (
    <>
      <header className="flex items-center justify-between px-6 py-4">
        <NavLink to="/" className="font-semibold tracking-tight">
          MotoStudio 3D
        </NavLink>
        <nav aria-label="Main">
          <ul className="flex gap-6 text-sm">
            {links.map((link) => (
              <li key={link.to}>
                <NavLink
                  to={link.to}
                  end
                  className={({ isActive }) => (isActive ? 'underline underline-offset-4' : 'opacity-70 hover:opacity-100')}
                >
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
      <ScrollRestoration />
    </>
  )
}
