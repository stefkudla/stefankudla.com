import Link from 'next/link'
import DateFormat from '@/components/Date'
import MdxBody from '@/components/MdxBody'
import PageGraph from '@/components/PageGraph'
import PageHead from '@/components/PageHead'
import { getAllNotes } from '@/lib/content'
import { noteTitle } from '@/lib/notes'
import { pageMetadata } from '@/lib/metadata'

export const metadata = pageMetadata({
  title: 'Notes | Stefan Kudla',
  description:
    'Short-form notes by Stefan Kudla, a software engineer in Las Vegas: one thought at a time on building software, each published in full on this page.',
  url: 'https://stefankudla.com/notes',
})

const Notes = () => {
  const notes = getAllNotes()

  return (
    <>
      <PageHead title="Notes">Short-form writing by Stefan Kudla.</PageHead>
      <div className="section">
        <div className="sheet rows">
          {notes.length === 0 && (
            <p className="copy px-[var(--gutter)] py-10">No notes yet.</p>
          )}
          {/* Full text inline, newest first: a note is short enough to read here. */}
          {notes.map(note => (
            <article key={note.slug} className="px-[var(--gutter)] py-10">
              <Link href={`/notes/${note.slug}`} className="text-link">
                <DateFormat
                  dateString={note.frontmatter.date}
                  formatStyle="MMM dd, yyyy"
                />
              </Link>
              {note.frontmatter.title && (
                <h2 className="heading mt-3">{noteTitle(note)}</h2>
              )}
              <MdxBody slug={note.slug} body={note.body} />
            </article>
          ))}
        </div>
      </div>
      <PageGraph metadata={metadata} type="CollectionPage" crumb="Notes" />
    </>
  )
}

export default Notes
