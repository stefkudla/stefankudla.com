import type { PostRow } from '@/components/PostRows'
import { getAllPosts } from './content'

/** What a list of posts shows, newest first, without the bodies. */
export const getPostRows = (): PostRow[] =>
  getAllPosts().map(({ slug, frontmatter }) => ({
    slug,
    title: frontmatter.title,
    date: frontmatter.date,
    excerpt: frontmatter.excerpt,
    category: frontmatter.category,
    draft: frontmatter.draft,
  }))
