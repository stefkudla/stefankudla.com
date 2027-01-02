import CareerWalk from '@/components/CareerWalk'
import ContactBand from '@/components/ContactBand'
import DeskButton from '@/components/desk/DeskButton'
import PageGraph from '@/components/PageGraph'
import PageHead from '@/components/PageHead'
import Profiles from '@/components/Profiles'
import Section from '@/components/Section'
import { pageMetadata } from '@/lib/metadata'
import { BIO, STUDIO } from '@/lib/profile'

export const metadata = pageMetadata({
  title: 'About | Stefan Kudla',
  description:
    'Stefan Kudla leads a team of engineers building digital payments apps at Euronet Worldwide and runs Well Coded Solutions, a software studio in Las Vegas.',
  url: 'https://stefankudla.com/about',
})

const About = () => (
  <>
    <PageHead title="About Stefan" action={<DeskButton />}>
      {BIO[0]}
    </PageHead>

    <CareerWalk />

    <Section
      title={STUDIO.name}
      aside={
        <p className="mt-3">
          <a href={STUDIO.url} className="text-link">
            Visit the studio
          </a>
        </p>
      }
    >
      <p className="lead border-line px-[var(--gutter)] py-[1.6rem] !max-w-none max-lg:border-t">
        <span className="block max-w-[44rem]">{STUDIO.story}</span>
      </p>
      <ul className="cells">
        {STUDIO.work.map(({ title, summary, url }) => (
          <li key={title}>
            <a href={url} className="cell h-full space-y-2">
              <h3 className="heading">{title}</h3>
              <p className="copy">{summary}</p>
            </a>
          </li>
        ))}
      </ul>
    </Section>

    <Section title="Music production">
      <div className="space-y-4 border-line px-[var(--gutter)] py-[1.6rem] max-lg:border-t">
        <p className="lead">{BIO[1]}</p>
        <Profiles />
      </div>
    </Section>

    <ContactBand />
    <PageGraph metadata={metadata} type="ProfilePage" crumb="About" />
  </>
)

export default About
