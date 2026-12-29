import IsoDrawing, { type Box } from './IsoDrawing'

const DRAWINGS: Record<string, Box[]> = {
  // Domain, website and email, stacked, with the one you can't get into lit.
  ownership: [
    [0, 0, 0, 6, 4.6, 0.45],
    [0, 0, 1.2, 6, 4.6, 0.45, 'lit'],
    [0, 0, 2.4, 6, 4.6, 0.45],
    [0.7, 0.7, 2.85, 2, 1.2, 0.25, 'soft'],
    [0.7, 2.5, 2.85, 4.4, 0.45, 0.25, 'soft'],
    [0.7, 3.4, 2.85, 3, 0.45, 0.25, 'soft'],
  ],
  // Six answers going into a one-page plan.
  'app-plan': [
    ...Array.from(
      { length: 6 },
      (_, i): Box => [
        (i % 2) * 2.4,
        Math.floor(i / 2) * 2.2,
        0,
        1.8,
        1.6,
        0.5 + i * 0.35,
        'soft',
      ]
    ),
    [6.4, -0.4, 0, 5.6, 7, 0.4],
    [7.2, 0.4, 0.4, 4, 1.3, 0.9, 'lit'],
    [7.2, 2.6, 0.4, 4, 0.5, 0.2, 'soft'],
    [7.2, 3.8, 0.4, 4, 0.5, 0.2, 'soft'],
    [7.2, 5, 0.4, 2.6, 0.5, 0.2, 'soft'],
  ],
  // A map of states, and the one with a law that applies.
  'chatbot-law': Array.from({ length: 20 }, (_, i): Box => {
    const [column, row] = [i % 5, Math.floor(i / 5)]
    const height = [0.4, 0.4, 1, 0.4, 0.7][(column + row * 2) % 5]
    return i === 12
      ? [column * 2, row * 2, 0, 1.7, 1.7, 2.6, 'lit']
      : [column * 2, row * 2, 0, 1.7, 1.7, height]
  }),
}

const ProjectDrawing: React.FC<{ slug: string }> = ({ slug }) => (
  <IsoDrawing boxes={DRAWINGS[slug]} />
)

export default ProjectDrawing
