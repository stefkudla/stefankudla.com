import { getAllNotes, getAllPosts } from '@/lib/content'
import { bodyToHtml, escapeXml } from '@/lib/feed'
import { noteTitle } from '@/lib/notes'
import { SITE_URL } from '@/lib/structured-data'

export const dynamic = 'force-static'

/** Posts and notes in full, newest first. The loader leaves drafts out in production. */
export const GET = () => {
  const entries = [
    ...getAllPosts().map(post => ({
      slug: post.slug,
      body: post.body,
      date: post.frontmatter.date,
      title: post.frontmatter.title,
      category: post.frontmatter.category as string,
      url: `${SITE_URL}/posts/${post.slug}`,
    })),
    ...getAllNotes().map(note => ({
      slug: note.slug,
      body: note.body,
      date: note.frontmatter.date,
      title: noteTitle(note),
      category: 'note',
      url: `${SITE_URL}/notes/${note.slug}`,
    })),
  ].sort((a, b) => b.date.localeCompare(a.date))

  const items = entries.map(
    ({ slug, body, date, title, category, url }) => `
    <item>
      <title>${escapeXml(title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${new Date(date).toUTCString()}</pubDate>
      <category>${category}</category>
      <content:encoded>${escapeXml(bodyToHtml(slug, body, url))}</content:encoded>
    </item>`
  )

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>Stefan Kudla</title>
    <link>${SITE_URL}/posts</link>
    <description>Technical articles, guides and blog posts written by Stefan Kudla.</description>
    <language>en</language>
    <atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml"/>${items.join('')}
  </channel>
</rss>
`,
    { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } }
  )
}
