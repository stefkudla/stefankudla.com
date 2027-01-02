import { describe, expect, it } from 'vitest'
import { getAllPosts } from '@/lib/content'
import { bodyToHtml, bodyToMarkdown } from '@/lib/feed'

const posts = getAllPosts()

describe('feed bodies', () => {
  it.each(posts.map(post => [post.slug, post.body]))(
    '%s has only absolute addresses and no video',
    (slug, body) => {
      const html = bodyToHtml(slug, body, `https://stefankudla.com/posts/${slug}`)
      const addresses = [...html.matchAll(/<[^<>]* (?:src|href)="([^"]*)"/g)]
      for (const [, address] of addresses) {
        expect(address).toMatch(/^(https?:|mailto:)/)
      }
      expect(html).not.toMatch(/<img[^>]*\.mp4"/)
      expect(bodyToMarkdown(slug, body)).not.toContain('](./')
    }
  )
})
