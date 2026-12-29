/**
 * A small drawing made of blocks, printed by the build as SVG. x runs right,
 * y toward the viewer, z up. Boxes are drawn in the order given, so list the
 * far ones first. One block in a drawing is lit: the thing the project is for.
 */
export type Box = [
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
  h: number,
  tone?: 'lit' | 'soft'
]

const COS = Math.cos(Math.PI / 6)
const SIN = 0.5
const UNIT = 20

const project = (x: number, y: number, z: number) =>
  [(x - y) * COS * UNIT, ((x + y) * SIN - z) * UNIT] as const

const path = (points: (readonly [number, number])[]) =>
  `M${points.map(p => p.map(n => n.toFixed(1)).join(' ')).join('L')}Z`

const IsoDrawing: React.FC<{ boxes: Box[]; className?: string }> = ({
  boxes,
  className,
}) => {
  const corners = boxes.flatMap(([x, y, z, w, d, h]) => [
    project(x, y, z + h),
    project(x + w, y, z + h),
    project(x, y + d, z + h),
    project(x + w, y + d, z),
    project(x, y + d, z),
    project(x + w, y, z),
  ])
  const xs = corners.map(([x]) => x)
  const ys = corners.map(([, y]) => y)
  const pad = 26
  const left = Math.min(...xs) - pad
  const top = Math.min(...ys) - pad
  const width = Math.max(...xs) - left + pad
  const height = Math.max(...ys) - top + pad

  return (
    <svg
      viewBox={[left, top, width, height].map(n => n.toFixed(1)).join(' ')}
      className={`iso ${className ?? ''}`}
      aria-hidden="true"
    >
      {boxes.map(([x, y, z, w, d, h, tone], i) => {
        const [x2, y2, z2] = [x + w, y + d, z + h]
        return (
          <g
            key={i}
            className={tone && `iso-${tone}`}
            style={{ '--z': z } as React.CSSProperties}
          >
            <path
              className="iso-top"
              d={path([
                project(x, y, z2),
                project(x2, y, z2),
                project(x2, y2, z2),
                project(x, y2, z2),
              ])}
            />
            <path
              className="iso-left"
              d={path([
                project(x, y2, z2),
                project(x2, y2, z2),
                project(x2, y2, z),
                project(x, y2, z),
              ])}
            />
            <path
              className="iso-right"
              d={path([
                project(x2, y, z2),
                project(x2, y2, z2),
                project(x2, y2, z),
                project(x2, y, z),
              ])}
            />
          </g>
        )
      })}
    </svg>
  )
}

export default IsoDrawing
