import Link from 'next/link'
import { getPostRows } from '@/lib/posts'

/** Links to the posts published just after and just before this one. */
const PostNeighbours: React.FC<{ slug: string }> = ({ slug }) => {
  const posts = getPostRows().filter(post => !post.draft || post.slug === slug)
  const index = posts.findIndex(post => post.slug === slug)
  const neighbours = [
    { label: 'Newer post', post: posts[index - 1] },
    { label: 'Older post', post: posts[index + 1] },
  ].filter(({ post }) => post)

  if (!neighbours.length) return null
  return (
    <nav aria-label="More posts" className="neighbours">
      {neighbours.map(({ label, post }) => (
        <Link key={post.slug} href={`/posts/${post.slug}`} className="cell">
          <span className="text-fore-subtle">{label}</span>
          <span className="heading mt-2 block">{post.title}</span>
          <span className="copy mt-2 block">{post.excerpt}</span>
        </Link>
      ))}
    </nav>
  )
}

export default PostNeighbours
