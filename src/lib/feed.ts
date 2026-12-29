import { unified } from 'unified'
import remarkParse from 'remark-parse'
import remarkGfm from 'remark-gfm'
import remarkRehype from 'remark-rehype'
import rehypeStringify from 'rehype-stringify'
import { SKIP, visit } from 'unist-util-visit'
import { resolveImage } from './images'
import { SITE_URL } from './structured-data'

const absolute = (href: string) => new URL(href, SITE_URL).href

/**
 * A post's or a note's body as the HTML a feed reader can show: every address
 * absolute, and a video as its poster frame linked to the page, because most
 * readers strip `<video>`.
 */
export const bodyToHtml = (slug: string, body: string, url: string) =>
  String(
    unified()
      .use(remarkParse)
      .use(remarkGfm)
      .use(() => tree => {
        visit(tree, (node: any, index, parent: any) => {
          if (node.type === 'link') node.url = new URL(node.url, url).href
          if (node.type !== 'image') return
          const image = resolveImage(slug, node.url)
          node.url = absolute(image.poster ?? image.src)
          if (/\.mp4$/i.test(image.src) && parent && index !== undefined) {
            parent.children[index] = { type: 'link', url, children: [node] }
            return SKIP
          }
        })
      })
      .use(remarkRehype)
      .use(rehypeStringify)
      .processSync(body)
  )

export const escapeXml = (text: string) =>
  text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

/** The same body as Markdown, with its images' addresses made absolute. */
export const bodyToMarkdown = (slug: string, body: string) =>
  body
    .trim()
    .replace(
      /(!\[[^\]]*\]\()(\.\/[^)\s]+)/g,
      (_, before, src) => before + absolute(resolveImage(slug, src).src)
    )
