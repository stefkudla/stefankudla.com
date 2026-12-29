import { describe, expect, it } from 'vitest'
import {
  blogPosting,
  breadcrumbList,
  pageGraph,
  siteGraph,
  SITE_URL,
} from '@/lib/structured-data'
import { getAllPosts } from '@/lib/content'

const crumbs = [
  { name: 'Home', href: '/' },
  { name: 'Posts', href: '/posts' },
  { name: 'A Post Title' },
]
const pageUrl = `${SITE_URL}/posts/a-post`

describe('breadcrumbList', () => {
  const graph = breadcrumbList(crumbs, pageUrl) as any

  it('numbers positions from one, in order', () => {
    expect(graph.itemListElement.map((i: any) => [i.position, i.name])).toEqual([
      [1, 'Home'],
      [2, 'Posts'],
      [3, 'A Post Title'],
    ])
  })

  it('gives every linked crumb an absolute item URL', () => {
    expect(graph.itemListElement[0].item).toBe(`${SITE_URL}/`)
    expect(graph.itemListElement[1].item).toBe(`${SITE_URL}/posts`)
  })

  it('leaves the current page without an item', () => {
    expect(graph.itemListElement[2]).not.toHaveProperty('item')
  })

  it('uses the @id convention the rest of the graph will reference', () => {
    expect(graph['@id']).toBe(`${pageUrl}#breadcrumb`)
  })
})

/** Every `@id` a graph defines, and every one it only points at. */
const ids = (graphs: unknown[]) => {
  const defined = new Set<string>()
  const pointed = new Set<string>()
  const walk = (node: any) => {
    if (!node || typeof node !== 'object') return
    if (node['@id']) {
      const only = Object.keys(node).length === 1
      ;(only ? pointed : defined).add(node['@id'])
    }
    Object.values(node).forEach(walk)
  }
  graphs.forEach(walk)
  return { defined, pointed }
}

describe('the graphs on one page', () => {
  it('resolve every reference on a static page', () => {
    const { defined, pointed } = ids([
      siteGraph(),
      pageGraph({
        type: 'ProfilePage',
        title: 'T',
        description: 'D',
        url: `${SITE_URL}/about`,
        crumb: 'About',
      }),
    ])
    expect([...pointed].filter(id => !defined.has(id))).toEqual([])
  })

  it('resolve every reference on every post', () => {
    for (const { slug, frontmatter } of getAllPosts()) {
      const url = `${SITE_URL}/posts/${slug}`
      const { defined, pointed } = ids([
        siteGraph(),
        blogPosting({ slug, frontmatter, image: '/cover.png' }),
        breadcrumbList(crumbs, url),
      ])
      expect([...pointed].filter(id => !defined.has(id))).toEqual([])
    }
  })
})
