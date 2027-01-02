import type { ThemeRegistrationRaw } from 'shiki'

const tokenColors = [
  { settings: { background: '#0a0e1b', foreground: '#fcd34d' } },
  {
    scope: ['comment', 'punctuation.definition.comment'],
    settings: { foreground: '#8b97b0' },
  },
  {
    scope: ['punctuation', 'meta.brace'],
    settings: { foreground: '#f4f4f5' },
  },
  {
    scope: [
      'constant',
      'constant.numeric',
      'constant.language',
      'entity.name.tag',
      'support.type.property-name',
    ],
    settings: { foreground: '#e4e4e7' },
  },
  {
    scope: [
      'string',
      'entity.other.attribute-name',
      'entity.name.tag.css',
      'support.function.builtin',
    ],
    settings: { foreground: '#7ba6ff' },
  },
  {
    scope: [
      'keyword',
      'keyword.operator',
      'keyword.control',
      'storage',
      'storage.type',
      'support.type',
      'meta.at-rule',
      'meta.property-value',
    ],
    settings: { foreground: '#67e8f9' },
  },
  {
    scope: [
      'entity.name.function',
      'support.function',
      'meta.function-call',
      'string.regexp',
    ],
    settings: { foreground: '#d946ef' },
  },
]

/**
 * The colors of code in posts. Each is at least 4.5:1 on the background.
 *
 * Shiki reads the token list from `settings`, while rehype-pretty-code only
 * recognises an inline theme — rather than a map of named themes — when
 * `tokenColors` is present. Both point at the same array.
 */
export const codeTheme: ThemeRegistrationRaw & {
  tokenColors: typeof tokenColors
} = {
  name: 'stefankudla-dark',
  type: 'dark',
  colors: {
    'editor.background': '#0a0e1b',
    'editor.foreground': '#fcd34d',
  },
  settings: tokenColors,
  tokenColors,
}
