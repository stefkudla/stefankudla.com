import ContactBand from '@/components/ContactBand'
import PageGraph from '@/components/PageGraph'
import PageHead from '@/components/PageHead'
import ProjectList from '@/components/ProjectList'
import { pageMetadata } from '@/lib/metadata'

export const metadata = pageMetadata({
  title: 'Projects | Stefan Kudla',
  description:
    'Web applications by Stefan Kudla: Sitemap Compare, a free tool to compare XML sitemaps, and My Alculator, a mobile-first app built with Vue.js and Laravel.',
  url: 'https://stefankudla.com/projects',
})

const Projects = () => (
  <>
    <PageHead title="Projects">
      A collection of my professional work, ranging from website design and
      development to web applications and UI/UX design.
    </PageHead>
    <div className="section">
      <div className="sheet">
        <ProjectList detailed />
      </div>
    </div>
    <ContactBand />
    <PageGraph metadata={metadata} type="CollectionPage" crumb="Projects" />
  </>
)

export default Projects
