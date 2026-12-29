import Image from 'next/image'
import avatar from '../../../public/images/sk-portrait-min.jpg'
import { Bio, WorkHistory } from '@/components/About'
import ContactBand from '@/components/ContactBand'
import PageGraph from '@/components/PageGraph'
import PageHead from '@/components/PageHead'
import Section from '@/components/Section'
import { pageMetadata } from '@/lib/metadata'

export const metadata = pageMetadata({
  title: 'About | Stefan Kudla',
  description:
    'Stefan Kudla is a Czech-American software developer and designer in Las Vegas. Read about work in fintech, SaaS and AI, and a start in music production.',
  url: 'https://stefankudla.com/about',
})

const About = () => (
  <>
    <PageHead title="About Stefan" />
    <div className="section">
      <div className="sheet section-grid lg:!grid-cols-2">
        <Image
          src={avatar}
          alt="Portrait of Stefan Kudla, Software Developer in Las Vegas"
          placeholder="blur"
          priority
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="aspect-[4/5] h-auto w-full object-cover"
        />
        <div className="section-body flex items-end px-[var(--gutter)] py-12">
          <Bio />
        </div>
      </div>
    </div>
    <Section title="Work history">
      <WorkHistory />
    </Section>
    <ContactBand />
    <PageGraph metadata={metadata} type="ProfilePage" crumb="About" />
  </>
)

export default About
