import IsoDrawing, { type Box } from './IsoDrawing'

const page = (x: number, y: number, tone?: Box[6], z = 0.5): Box => [
  x,
  y,
  z,
  1.5,
  1,
  0.25,
  tone,
]
const grid = (from: number, skip?: number): Box[] =>
  Array.from({ length: 9 }, (_, i) => i)
    .filter(i => i !== skip)
    .map(i => page(from + (i % 3) * 2, 0.6 + Math.floor(i / 3) * 1.6))

const DRAWINGS: Record<string, Box[]> = {
  // Two sitemaps, page for page, and the one page the new site lost.
  'sitemap-compare': [
    [0, 0, 0, 6.6, 5.4, 0.35],
    ...grid(0.55),
    [8, 0, 0, 6.6, 5.4, 0.35],
    ...grid(8.55, 5),
    page(8.55 + 4, 0.6 + 1.6, 'lit', 2.4),
  ],
  // The database, the admin dashboard, and the phone in front.
  'my-alculator': [
    [0, 0, 0, 3.4, 3.4, 0.7],
    [0, 0, 1.1, 3.4, 3.4, 0.7],
    [0, 0, 2.2, 3.4, 3.4, 0.7],
    [5, -0.4, 0, 7.6, 4.6, 0.35],
    [5.6, 0.2, 0.35, 0.9, 0.9, 1.1, 'soft'],
    [7, 0.2, 0.35, 0.9, 0.9, 2, 'soft'],
    [8.4, 0.2, 0.35, 0.9, 0.9, 1.5, 'soft'],
    [9.8, 0.2, 0.35, 0.9, 0.9, 2.6, 'soft'],
    [5.6, 2, 0.35, 6.4, 0.5, 0.15, 'soft'],
    [5.6, 3, 0.35, 4.6, 0.5, 0.15, 'soft'],
    [4.4, 5.6, 0, 7.4, 3.6, 0.45],
    [5, 6.1, 0.45, 1.6, 2.6, 0.2, 'soft'],
    [7.1, 6.1, 0.45, 1.6, 2.6, 0.2, 'soft'],
    [9.2, 6.1, 0.45, 2, 2.6, 0.75, 'lit'],
  ],
}

const ProjectDrawing: React.FC<{ slug: string }> = ({ slug }) => (
  <IsoDrawing boxes={DRAWINGS[slug]} />
)

export default ProjectDrawing
