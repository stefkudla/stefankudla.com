import { Archivo, IBM_Plex_Mono } from 'next/font/google'

/** Every word on the site. The width axis is what sets headings apart. */
export const archivo = Archivo({
  display: 'swap',
  subsets: ['latin'],
  axes: ['wdth'],
  variable: '--font-archivo',
  fallback: ['system-ui', 'arial'],
})

/** Code, and only code. */
export const ibmPlexMono = IBM_Plex_Mono({
  display: 'swap',
  weight: ['400', '600'],
  subsets: ['latin'],
  variable: '--font-plex-mono',
  preload: false,
  fallback: ['ui-monospace', 'monospace'],
})
