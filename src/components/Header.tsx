'use client'

import { useState } from 'react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LogoName } from './Logo'

const AboutSheet = dynamic(() => import('./AboutSheet'), { ssr: false })

const ROUTES = [
  { path: '/projects', label: 'Projects' },
  { path: '/posts', label: 'Posts' },
  { path: '/about', label: 'About' },
  { path: '/contact', label: 'Contact' },
]

const Header: React.FC = () => {
  const pathname = usePathname()
  const [aboutOpen, setAboutOpen] = useState(false)

  /**
   * About opens the drawer over the page you're on. It's a real link to
   * /about underneath, so a new tab, a crawler or no script gets the page.
   */
  const onAbout = (event: React.MouseEvent) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    if (pathname === '/about') return
    event.preventDefault()
    setAboutOpen(true)
  }

  return (
    <>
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
                onClick={path === '/about' ? onAbout : undefined}
              >
                {label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      {aboutOpen && <AboutSheet onClose={() => setAboutOpen(false)} />}
    </>
  )
}

export default Header
