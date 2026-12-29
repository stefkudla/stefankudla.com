import { notFound } from 'next/navigation'
import MdxBody from '@/components/MdxBody'
import PostHeader from '@/components/PostHeader'
import { getAllPosts, getPost } from '@/lib/content'
import Author from '@/components/Author'
import PostNeighbours from '@/components/PostNeighbours'
import TableOfContents from '@/components/TableOfContents'
import { postMetadata } from '@/lib/metadata'
import Breadcrumbs from '@/components/Breadcrumbs'
import JsonLd from '@/components/JsonLd'
import { blogPosting, SITE_URL, type Crumb } from '@/lib/structured-data'
import { resolveImage } from '@/lib/images'
import { getHeadings, readingMinutes, TOC_MIN_HEADINGS } from '@/lib/headings'

type PageProps = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  // Drafts render on request but are never prerendered, which is what keeps
  // them out of the sitemap on every environment. In production `getPost` also
  // refuses them, so the route 404s.
  return getAllPosts()
    .filter(post => !post.frontmatter.draft)
    .map(post => ({ slug: post.slug }))
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params
  const local = getPost(slug)
  if (!local) return {}

  return postMetadata({
    title: local.frontmatter.title,
    description: local.frontmatter.excerpt,
    canonical:
      local.frontmatter.canonical || `https://stefankudla.com/posts/${slug}`,
    imageUrl: resolveImage(slug, local.frontmatter.cover).src,
  })
}

const Post = async ({ params }: PageProps) => {
  const { slug } = await params
  const post = getPost(slug)

  if (!post) {
    notFound()
  }

  const headings = getHeadings(post.body)

  const crumbs: Crumb[] = [
    { name: 'Home', href: '/' },
    { name: 'Posts', href: '/posts' },
    // Categories are a client-side filter on /posts, not a route, so the
    // post's category is deliberately not a crumb — it has no URL to link.
    { name: post.frontmatter.title },
  ]

  return (
    <article className="sheet pt-[calc(var(--header)+2.5rem)]">
      <div className="px-[var(--gutter)]">
        <Breadcrumbs crumbs={crumbs} pageUrl={`${SITE_URL}/posts/${slug}`} />
      </div>
      <PostHeader
        frontmatter={post.frontmatter}
        minutes={readingMinutes(post.body)}
      />
      <div className="post-grid">
        {headings.length >= TOC_MIN_HEADINGS && (
          <TableOfContents headings={headings} />
        )}
        <div className="post-column">
          <MdxBody slug={post.slug} body={post.body} />
          <Author />
        </div>
      </div>
      <PostNeighbours slug={slug} />
      <JsonLd
        data={blogPosting({
          slug,
          frontmatter: post.frontmatter,
          image: resolveImage(slug, post.frontmatter.cover).src,
        })}
      />
    </article>
  )
}

export default Post
