import { MDXRemote } from 'next-mdx-remote/rsc'
import rehypeSlug from 'rehype-slug'
import rehypePrettyCode from 'rehype-pretty-code'
import PostHeading from './PostHeading'
import CodeBlock from './CodeBlock'
import MdxImage from './MdxImage'
import { codeTheme } from '@/lib/code-theme'
import rehypeUnwrapVideos from '@/lib/rehype-unwrap-videos'

/**
 * Renders repo-local MDX, for posts and notes alike.
 *
 * Shiki runs at build time, so highlighted code is in the server HTML and
 * ships no client JS. Heading anchors come from `rehype-slug` plus the shared
 * `PostHeading`, so `rehype-autolink-headings` isn't needed.
 */
const MdxBody: React.FC<{ slug: string; body: string }> = ({ slug, body }) => (
  <div className="prose-body">
    <div className="prose md:prose-lg prose-invert max-w-none prose-headings:font-semibold prose-p:text-fore-secondary prose-li:text-fore-secondary prose-pre:rounded-none prose-pre:m-0 prose-code:font-mono prose-code:before:content-none prose-code:after:content-none">
      <MDXRemote
        source={body}
        components={{
          h2: (props: any) => (
            <PostHeading id={props.id ?? ''}>{props.children}</PostHeading>
          ),
          pre: CodeBlock,
          img: (props: any) => (
            <MdxImage slug={slug} src={props.src} alt={props.alt} />
          ),
        }}
        options={{
          mdxOptions: {
            rehypePlugins: [
              rehypeSlug,
              rehypeUnwrapVideos,
              [
                rehypePrettyCode,
                {
                  theme: codeTheme,
                  keepBackground: true,
                },
              ],
            ],
          },
        }}
      />
    </div>
  </div>
)

export default MdxBody
