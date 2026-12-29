import { LOGO_PIECES } from '@/lib/logo'

/** The SK monogram, flat, in the current text color. */
export const LogoIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 512 512" className={className} aria-hidden="true">
    <g transform="translate(0 512) scale(0.1 -0.1)" fill="currentColor">
      {Object.values(LOGO_PIECES).map(d => (
        <path key={d} d={d} />
      ))}
    </g>
  </svg>
)
