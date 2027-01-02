import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'

/** @type {import('next-sitemap').IConfig} */

// D-11 (answered 2026-09-04): allow every AI crawler, named explicitly. Naming
// them changes no behaviour — the wildcard `Allow: /` below already admits all
// of them — but it makes the decision readable instead of inferred from an
// omission. The two lists below are D-11's split by what an agent does with a
// page; keep the names exactly as the decision spells them.

/** Agents that crawl to build training corpora. */
export const TRAINING_AGENTS = [
  'GPTBot',
  'ClaudeBot',
  'Google-Extended',
  'Applebot-Extended',
  'CCBot',
  'anthropic-ai',
  'meta-externalagent',
  'Amazonbot',
]

/** Agents that crawl to cite or retrieve a page in an answer. */
export const CITATION_AGENTS = [
  'OAI-SearchBot',
  'ChatGPT-User',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
  'DuckAssistBot',
  'Applebot',
  'Bingbot',
]

export const AI_AGENTS = [...TRAINING_AGENTS, ...CITATION_AGENTS]

/**
 * A post's own date, from its frontmatter. Everything else goes without a
 * `lastmod`: a build timestamp on every page is a date search engines learn
 * to ignore.
 */
const lastChanged = route => {
  const slug = route.match(/^\/posts\/([^/]+)$/)?.[1]
  if (!slug) return undefined
  const file = path.join(process.cwd(), 'content', 'posts', slug, 'index.mdx')
  const { date, updated } = matter(fs.readFileSync(file, 'utf8')).data
  return new Date(updated ?? date).toISOString().slice(0, 10)
}

const config = {
  siteUrl: 'https://stefankudla.com',
  generateIndexSitemap: false,
  // `/services` is noindex (D-07a); the others are files, not pages.
  exclude: [
    '/services',
    '/feed.xml',
    '/llms.txt',
    '/llms-full.txt',
    '/desk-code',
  ],
  transform: (_, route) => ({ loc: route, lastmod: lastChanged(route) }),
  generateRobotsTxt: process.env.NEXT_PUBLIC_GENERATE_ROBOTS === 'true',
  robotsTxtOptions: {
    policies: [
      // `/api/` holds route handlers and no content, so keep crawlers out.
      { userAgent: '*', allow: '/', disallow: '/api/' },
      ...AI_AGENTS.map(userAgent => ({ userAgent, allow: '/' })),
    ],
  },
}
export default config
