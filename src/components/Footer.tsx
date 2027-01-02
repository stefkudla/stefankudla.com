import Link from 'next/link'
import { LogoName } from './Logo'
import { GUIDES, STUDIO } from '@/lib/profile'
import Profiles from './Profiles'
import Year from './Year'

const PAGES = [
  ['/', 'Home'],
  ['/projects', 'Projects'],
  ['/posts', 'Posts'],
  ['/about', 'About'],
  ['/contact', 'Contact'],
]

const Footer: React.FC = () => (
  <footer className="site-footer">
    <div className="sheet flex flex-col gap-8 px-[var(--gutter)] py-10 lg:flex-row lg:justify-between">
      <div className="max-w-[34rem] space-y-3 leading-relaxed">
        <LogoName className="mb-6 h-7 w-auto text-fore-primary" />
        <p>
          I also run{' '}
          <a href={STUDIO.url} className="text-link">
            {STUDIO.name}
          </a>
          , websites and apps for small businesses in Las Vegas, and its
          developer guides at{' '}
          <a href={GUIDES.url} className="text-link">
            {GUIDES.name}
          </a>
          .
        </p>
        <p>
          &copy; <Year built={new Date().getFullYear()} /> Stefan Kudla. All
          rights reserved.
        </p>
      </div>
      <div className="lg:text-right">
        <nav aria-label="Footer">
          <ul>
            {PAGES.map(([href, label]) => (
              <li key={href}>
                <Link href={href}>{label}</Link>
              </li>
            ))}
            <li>
              <a href="/feed.xml">RSS</a>
            </li>
            <li>
              <Link href="/privacy">Privacy</Link>
            </li>
          </ul>
        </nav>
        <Profiles />
      </div>
    </div>
  </footer>
)

export default Footer
