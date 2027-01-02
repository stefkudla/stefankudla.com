import Link from 'next/link'
import DateFormat from './Date'

export type PostRow = {
  slug: string
  title: string
  date: string
  excerpt: string
  category: string
  draft: boolean
}

const PostRows: React.FC<{ posts: PostRow[]; as?: 'h2' | 'h3' }> = ({
  posts,
  as: Heading = 'h3',
}) => (
  <ul className="rows">
    {posts.map(post => (
      <li key={post.slug}>
        <Link
          href={`/posts/${post.slug}`}
          className="cell grid gap-x-10 gap-y-2 md:grid-cols-[minmax(0,1fr)_9rem]"
        >
          <span className="space-y-2">
            <Heading className="heading">{post.title}</Heading>
            <span className="copy block">{post.excerpt}</span>
          </span>
          <span className="flex gap-4 text-fore-subtle max-md:order-first md:flex-col md:gap-1 md:pt-1 md:text-right">
            <DateFormat dateString={post.date} formatStyle="MMM d, yyyy" />
            <span className="capitalize">
              {post.draft ? 'Draft' : post.category}
            </span>
          </span>
        </Link>
      </li>
    ))}
  </ul>
)

export default PostRows
