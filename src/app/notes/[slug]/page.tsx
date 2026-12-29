import { notFound } from 'next/navigation'
import MdxBody from '@/components/MdxBody'
import DateFormat from '@/components/Date'
import Author from '@/components/Author'
import { getAllNotes } from '@/lib/content'
import { noteTitle } from '@/lib/notes'
import { pageMetadata } from '@/lib/metadata'

type PageProps = { params: Promise<{ slug: string }> }

const findNote = (slug: string) =>
  getAllNotes().find(note => note.slug === slug) ?? null

export function generateStaticParams() {
  return getAllNotes()
    .filter(note => !note.frontmatter.draft)
    .map(note => ({ slug: note.slug }))
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params
  const note = findNote(slug)
  if (!note) return {}

  return pageMetadata({
    title: `${noteTitle(note)} | Stefan Kudla`,
    description: note.body.trim().slice(0, 160),
    url: `https://stefankudla.com/notes/${note.slug}`,
  })
}

const NotePage = async ({ params }: PageProps) => {
  const { slug } = await params
  const note = findNote(slug)

  if (!note) {
    notFound()
  }

  return (
    <article className="sheet page-head">
      <p className="text-fore-subtle">
        <DateFormat
          dateString={note.frontmatter.date}
          formatStyle="MMM dd, yyyy"
        />
      </p>
      {/* An untitled note still needs a heading, for anyone not looking at it. */}
      <h1 className={note.frontmatter.title ? 'title mb-8 mt-4' : 'sr-only'}>
        {noteTitle(note)}
      </h1>
      <MdxBody slug={note.slug} body={note.body} />
      <Author />
    </article>
  )
}

export default NotePage
