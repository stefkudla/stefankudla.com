import GithubSlugger from 'github-slugger'

export type PostHeading = { id: string; text: string; level: 2 | 3 }

/** The body without its fenced code, where a `##` is a comment. */
const prose = (body: string): string => body.replace(/^```[\s\S]*?^```/gm, '')

/**
 * The `h2`s and `h3`s in a post body, with the ids the page gives them.
 *
 * `rehype-slug` makes the ids in the rendered post, and this uses the same
 * slugger, so the table of contents can be in the server HTML. Every level goes
 * through the slugger because a repeated heading is numbered across all of them.
 */
export const getHeadings = (body: string): PostHeading[] => {
  const slugger = new GithubSlugger()
  return [...prose(body).matchAll(/^(#{1,6}) +(\S.*)$/gm)].flatMap(
    ([, hashes, raw]) => {
      const text = raw
        .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
        .replace(/[`*]/g, '')
        .trim()
      const id = slugger.slug(text)
      const level = hashes.length
      return level === 2 || level === 3 ? [{ id, text, level }] : []
    }
  )
}

/** One link to a heading already on screen isn't a table of contents. */
export const TOC_MIN_HEADINGS = 2

/** Whole minutes to read the post, code included, at 220 words a minute. */
export const readingMinutes = (body: string): number => {
  const words = body.match(/[\p{L}\p{N}][^\s]*/gu)?.length ?? 0
  return Math.max(1, Math.round(words / 220))
}
