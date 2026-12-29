import DateFormat from './Date'
import type { PostFrontmatter } from '@/lib/content'

const PostHeader: React.FC<{
  frontmatter: PostFrontmatter
  minutes: number
}> = ({
  frontmatter: { title, date, updated, category, canonical },
  minutes,
}) => {
  const facts: [string, React.ReactNode][] = [
    [
      'Published',
      <DateFormat key="date" dateString={date} formatStyle="MMM d, yyyy" />,
    ],
    [
      'Type',
      <span key="type" className="capitalize">
        {category}
      </span>,
    ],
    ['Reading time', `${minutes} min`],
  ]
  if (updated)
    facts.push([
      'Updated',
      <DateFormat
        key="updated"
        dateString={updated}
        formatStyle="MMM d, yyyy"
      />,
    ])
  if (canonical)
    facts.push([
      'First published at',
      <a key="canonical" className="text-link" href={canonical}>
        {new URL(canonical).hostname.replace('www.', '')}
      </a>,
    ])

  return (
    <header>
      <h1 className="title max-w-[24ch] px-[var(--gutter)] pb-10 !text-[clamp(2rem,3.9vw,4rem)] min-[900px]:max-w-[62%] lg:pb-14">
        {title}
      </h1>
      <dl className="post-facts">
        {facts.map(([name, value]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </header>
  )
}

export default PostHeader
