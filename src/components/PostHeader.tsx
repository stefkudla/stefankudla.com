import DateFormat from './Date'
import type { PostFrontmatter } from '@/lib/content'

const PostHeader: React.FC<{ frontmatter: PostFrontmatter }> = ({
  frontmatter: { title, date, updated, category, canonical },
}) => (
  <header>
    <h1 className="title max-w-[22ch] !text-[clamp(2rem,4.2vw,4rem)]">
      {title}
    </h1>
    <p className="mt-6 flex flex-wrap gap-x-6 text-fore-subtle">
      <DateFormat dateString={date} formatStyle="MMM dd, yyyy" />
      <span className="capitalize">{category}</span>
      {updated && (
        <span>
          Updated{' '}
          <DateFormat dateString={updated} formatStyle="MMM dd, yyyy" />
        </span>
      )}
      {canonical && (
        <span>
          Originally published at{' '}
          <a className="text-link" href={canonical}>
            {new URL(canonical).hostname.replace('www.', '')}
          </a>
        </span>
      )}
    </p>
  </header>
)

export default PostHeader
