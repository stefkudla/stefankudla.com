import PageGraph from '@/components/PageGraph'
import PageHead from '@/components/PageHead'
import Typewriter from '@/components/Typewriter'
import PostIndex from '@/components/PostIndex'
import { pageMetadata } from '@/lib/metadata'
import { getPostRows } from '@/lib/posts'

export const metadata = pageMetadata({
  title: 'Blog Posts | Stefan Kudla',
  description:
    'Tutorials and essays by Stefan Kudla on Next.js, React, Tailwind CSS, headless CMS images, web animation and deploying a static website to Vercel.',
  url: 'https://stefankudla.com/posts',
})

const Posts = () => (
  <>
    <PageHead title="Blog posts" action={<Typewriter />}>
      Technical articles, guides and blog posts written by Stefan Kudla.
    </PageHead>
    <PostIndex posts={getPostRows()} />
    <PageGraph metadata={metadata} type="CollectionPage" crumb="Posts" />
  </>
)

export default Posts
