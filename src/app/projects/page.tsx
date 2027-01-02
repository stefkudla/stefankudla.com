import ContactBand from '@/components/ContactBand'
import PageGraph from '@/components/PageGraph'
import PageHead from '@/components/PageHead'
import ProjectDrawing from '@/components/ProjectDrawing'
import ProjectShowcase from '@/components/ProjectShowcase'
import { pageMetadata } from '@/lib/metadata'
import { STUDIO, TOOLS } from '@/lib/profile'

export const metadata = pageMetadata({
  title: 'Projects | Stefan Kudla',
  description:
    'Apps and tools by Stefan Kudla at Well Coded Solutions: CurbCheck, a free check of a business’s Google listing and website, and the Jesus & Friends app.',
  url: 'https://stefankudla.com/projects',
})

const Projects = () => (
  <>
    <PageHead title="Projects">
      Apps and tools I&apos;ve built and released through my studio,{' '}
      <a href={STUDIO.url} className="text-link">
        {STUDIO.name}
      </a>
      .
    </PageHead>
    <ProjectShowcase />
    <section className="section">
      <div className="sheet">
        <div className="section-head">
          <h2 className="heading !text-[1.75rem]">Free tools</h2>
          <p className="copy mt-3">
            Small tools on the studio&apos;s site. None of them needs a sign-up.
          </p>
        </div>
        <ul className="tools">
          {TOOLS.map(({ slug, title, summary, url }) => (
            <li key={slug} className="project">
              <a href={url} className="cell grid h-full !p-0">
                <span className="project-art">
                  <ProjectDrawing slug={slug} />
                </span>
                <span className="block space-y-3 px-[var(--gutter)] py-8">
                  <h3 className="heading">{title}</h3>
                  <span className="copy block">{summary}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
    <ContactBand />
    <PageGraph metadata={metadata} type="CollectionPage" crumb="Projects" />
  </>
)

export default Projects
