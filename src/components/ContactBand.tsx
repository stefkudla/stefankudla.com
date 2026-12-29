import Link from 'next/link'
import { LOGO_MARK } from '@/lib/logo'

const RINGS = 19
const STEP = 9 // the logo's units between one ripple and the next
const DEPTH = 17

// The mark lying on the floor, seen from above: where a step right and a step
// down land on the page.
const RIGHT = [1.3, 0.465]
const DOWN = [-0.75, 0.81]
const ORIGIN = [312, 128]
const lying = (lift: number) =>
  `matrix(${[...RIGHT, ...DOWN, ORIGIN[0], ORIGIN[1] - lift].join(' ')})`
const place = ([x, y]: number[]) =>
  [0, 1].map(axis =>
    Number((RIGHT[axis] * x + DOWN[axis] * y + ORIGIN[axis]).toFixed(1))
  )

/** The k's corners, in order, so each of its sides can be drawn flat. */
const K = [
  [59.06, 0],
  [76.907, 0],
  [76.907, 62.864],
  [100.885, 32.698],
  [121.457, 32.698],
  [95.621, 63.986],
  [122.819, 98.502],
  [101.021, 98.502],
  [76.907, 66.392],
  [76.907, 98.501],
  [59.06, 98.501],
]

/** The k's sides that face the viewer, back to front. */
const SIDES = K.map((corner, i) => [
  place(corner),
  place(K[(i + 1) % K.length]),
])
  .filter(([from, to]) => to[0] < from[0])
  .sort(([a, b], [c, d]) => a[1] + b[1] - c[1] - d[1])
  .map(
    ([[x, y], [x2, y2]]) => `M${x} ${y}V${y - DEPTH}L${x2} ${y2 - DEPTH}V${y2}z`
  )

/**
 * The mark as a solid line drawing, with ripples of its outline that fade as
 * they spread, the way the Well Coded business card is drawn. Each ripple is
 * the outline stroked wide, with a slightly narrower stroke of the band's blue
 * on top, so what's left is a line at an even distance all the way around.
 */
const Ripples: React.FC = () => (
  <svg
    className="band-art"
    viewBox="0 0 640 400"
    preserveAspectRatio="xMidYMid slice"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <defs>
      <path id="band-s" d={LOGO_MARK.s} />
      <path id="band-k" d={LOGO_MARK.k} />
      <g id="band-mark">
        <use href="#band-s" />
        <use href="#band-k" />
      </g>
    </defs>
    <g transform={lying(0)} fill="none">
      {Array.from({ length: RINGS }, (_, i) => {
        const ring = RINGS - i
        const reach = ring * STEP * 2 + 6
        const fade = `${Math.round((ring / RINGS) * 100)}%`
        return (
          <g key={ring}>
            <use
              href="#band-mark"
              className="band-line"
              style={{ '--fade': fade } as React.CSSProperties}
              strokeWidth={reach + 1.1}
            />
            <use
              href="#band-mark"
              className="band-ground"
              strokeWidth={reach}
            />
          </g>
        )
      })}
    </g>
    <g className="band-solid">
      {['band-rim', 'band-side'].map(kind =>
        Array.from({ length: DEPTH }, (_, lift) => (
          <use
            key={`${kind}${lift}`}
            href="#band-s"
            className={kind}
            transform={lying(lift)}
          />
        ))
      )}
      <use href="#band-s" className="band-top" transform={lying(DEPTH)} />
      {SIDES.map(side => (
        <path key={side} className="band-lit-side" d={side} />
      ))}
      <use href="#band-k" className="band-lit-top" transform={lying(DEPTH)} />
    </g>
  </svg>
)

const ContactBand: React.FC = () => (
  <section className="band">
    <Ripples />
    <div className="sheet">
      <h2 className="title">Have something to build?</h2>
      <Link href="/contact" className="button mt-9">
        Contact me
      </Link>
    </div>
  </section>
)

export default ContactBand
