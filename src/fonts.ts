import localFont from 'next/font/local'

// The files are here, not fetched from Google while the site builds, so a
// build can't fail because Google Fonts can't be reached. They hold the Latin
// characters; anything else falls back to the visitor's own fonts.

/** Every word on the site. The width axis is what sets headings apart. */
export const archivo = localFont({
  src: './assets/fonts/archivo.woff2',
  weight: '100 900',
  declarations: [{ prop: 'font-stretch', value: '62% 125%' }],
  display: 'swap',
  variable: '--font-archivo',
  fallback: ['system-ui', 'arial'],
})

/** Code, and only code. */
export const ibmPlexMono = localFont({
  src: [
    { path: './assets/fonts/ibm-plex-mono-400.woff2', weight: '400' },
    { path: './assets/fonts/ibm-plex-mono-600.woff2', weight: '600' },
  ],
  display: 'swap',
  variable: '--font-plex-mono',
  preload: false,
  fallback: ['ui-monospace', 'monospace'],
})
