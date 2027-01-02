import { describe, expect, it } from 'vitest'
import { getHeadings, readingMinutes } from '../src/lib/headings'

const texts = (body: string) => getHeadings(body).map(({ text }) => text)

describe('getHeadings', () => {
  it('lists h2s and h3s in order, with their levels', () => {
    expect(getHeadings('# One\n\n## Two\n\n### Three\n\n#### Four\n')).toEqual([
      { id: 'two', text: 'Two', level: 2 },
      { id: 'three', text: 'Three', level: 3 },
    ])
  })

  it('numbers a repeated heading, as the rendered page does', () => {
    expect(
      getHeadings('### Explanation\n\n### Explanation\n').map(({ id }) => id)
    ).toEqual(['explanation', 'explanation-1'])
  })

  it('drops inline markdown', () => {
    expect(
      getHeadings('## Using `pre` in [React](https://react.dev)\n')
    ).toEqual([
      { id: 'using-pre-in-react', text: 'Using pre in React', level: 2 },
    ])
  })

  it('ignores ## inside a fenced code block', () => {
    expect(
      texts(
        '## Install\n\n```bash\npnpm add x\n## or\nnpm i x\n```\n\n## Next\n'
      )
    ).toEqual(['Install', 'Next'])
  })

  it('needs a space and some text after the hashes', () => {
    expect(texts('##NoSpace\n## \n##\nthe ## marker\n')).toEqual([])
  })
})

describe('readingMinutes', () => {
  it('rounds to whole minutes', () => {
    expect(readingMinutes('word '.repeat(660))).toBe(3)
  })

  it('is never less than one', () => {
    expect(readingMinutes('Short.')).toBe(1)
  })
})
