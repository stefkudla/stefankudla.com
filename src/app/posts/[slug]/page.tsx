import { notFound } from 'next/navigation'
import MdxBody from '@/components/MdxBody'
import PostHeader from '@/components/PostHeader'
import { getAllPosts, getPost } from '@/lib/content'
import Author from '@/components/Author'
import TableOfContents from '@/components/TableOfContents'
import { postMetadata } from '@/lib/metadata'
import Breadcrumbs from '@/components/Breadcrumbs'
import JsonLd from '@/components/JsonLd'
import { blogPosting, SITE_URL, type Crumb } from '@/lib/structured-data'
import { resolveImage } from '@/lib/images'
import { countHeadings, TOC_MIN_HEADINGS } from '@/lib/headings'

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

  // The table of contents is a client component that reads `h2`s out of the
  // DOM, so it cannot know whether it will be empty until after it mounts.
  // Deciding here instead keeps the empty panel out of the server HTML and out
  // of the flex row entirely, so the article closes up rather than sitting
  // beside a reserved gap.
  const showToc = countHeadings(post.body) >= TOC_MIN_HEADINGS

  const crumbs: Crumb[] = [
    { name: 'Home', href: '/' },
    { name: 'Posts', href: '/posts' },
    // Categories are a client-side filter on /posts, not a route, so the
    // post's category is deliberately not a crumb — it has no URL to link.
    { name: post.frontmatter.title },
  ]

  return (
    <article className="sheet pt-[calc(var(--header)+2.5rem)]">
      <div className="px-[var(--gutter)] pb-10 lg:pb-14">
        <Breadcrumbs crumbs={crumbs} pageUrl={`${SITE_URL}/posts/${slug}`} />
        <PostHeader frontmatter={post.frontmatter} />
      </div>
      <div className="border-t border-line lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)]">
        <div className="max-lg:hidden">{showToc && <TableOfContents />}</div>
        <div className="min-w-0 border-line px-[var(--gutter)] py-10 lg:border-l lg:py-14">
          <MdxBody slug={post.slug} body={post.body} />
          <Author />
        </div>
      </div>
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
