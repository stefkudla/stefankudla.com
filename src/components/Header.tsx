'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LogoName } from './Logo'

const ROUTES = [
  { path: '/projects', label: 'Projects' },
  { path: '/posts', label: 'Posts' },
  { path: '/about', label: 'About' },
  { path: '/contact', label: 'Contact' },
]

const Header: React.FC = () => {
  const pathname = usePathname()

  return (
    <header className="site-header">
      <div className="sheet">
        <Link href="/" className="home-link">
          <LogoName />
          <span className="sr-only">Stefan Kudla, home</span>
        </Link>
        <nav className="site-nav" aria-label="Main">
          {ROUTES.map(({ path, label }) => (
            <Link
              key={path}
              href={path}
              aria-current={
                pathname === path
                  ? 'page'
                  : pathname.startsWith(`${path}/`)
                  ? 'true'
                  : undefined
              }
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  )
}

export default Header
