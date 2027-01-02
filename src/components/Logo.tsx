import { LOGO_MARK, LOGO_NAME } from '@/lib/logo'

/** What the second half is painted: the logo's blue, or the same as the first. */
type Props = { className?: string; oneColor?: boolean }
const second = (oneColor?: boolean) =>
  oneColor ? 'currentColor' : 'var(--color-accent)'

/** The name in two tones, where there is about 100px or more for it. */
export const LogoName: React.FC<Props> = ({ className, oneColor }) => (
  <svg
    viewBox={`0 0 ${LOGO_NAME.width} ${LOGO_NAME.height}`}
    className={className}
    aria-hidden="true"
  >
    <path d={LOGO_NAME.stefan} fill="currentColor" />
    <path d={LOGO_NAME.kudla} fill={second(oneColor)} />
  </svg>
)

/** The "sk" mark, for tighter spots. */
export const LogoMark: React.FC<Props> = ({ className, oneColor }) => (
  <svg
    viewBox={`0 0 ${LOGO_MARK.width} ${LOGO_MARK.height}`}
    className={className}
    aria-hidden="true"
  >
    <path d={LOGO_MARK.s} fill="currentColor" />
    <path d={LOGO_MARK.k} fill={second(oneColor)} />
  </svg>
)
