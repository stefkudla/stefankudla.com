import PageGraph from '@/components/PageGraph'
import PageHead from '@/components/PageHead'
import Section from '@/components/Section'
import { pageMetadata } from '@/lib/metadata'
import { PERSON } from '@/lib/profile'

export const metadata = pageMetadata({
  title: 'Privacy | Stefan Kudla',
  description:
    'What stefankudla.com collects when you visit: anonymous page counts from Vercel Web Analytics, with no cookies, forms, accounts or ads anywhere on the site.',
  url: 'https://stefankudla.com/privacy',
})

/** Keep this true: anything that collects something new belongs in here. */
const Privacy = () => (
  <>
    <PageHead title="Privacy">
      This site has no forms, accounts, newsletter or ads, and it doesn&apos;t
      set any cookies.
    </PageHead>
    <Section title="Counting visits">
      <Words>
        <p>
          I use Vercel Web Analytics to see which pages people read. For each
          page view it can record the time, the page, the site you came from,
          your approximate location, and your type of device, browser and
          operating system.
        </p>
        <p>
          It doesn&apos;t use third-party cookies or tie a visit to your name or
          IP address. Vercel tells visitors apart with a code made from the
          request, and discards it after 24 hours.{' '}
          <a
            href="https://vercel.com/docs/analytics/privacy-policy"
            className="text-link"
          >
            Read how Vercel handles it
          </a>
          .
        </p>
      </Words>
    </Section>
    <Section title="Hosting">
      <Words>
        <p>
          Vercel also hosts this site. Like any web host, it receives your IP
          address when your browser asks for a page.
        </p>
      </Words>
    </Section>
    <Section title="Email">
      <Words>
        <p>
          If you email me, I get your address and whatever you write, and I use
          them to reply.
        </p>
      </Words>
    </Section>
    <Section title="Other sites">
      <Words>
        <p>
          Some links go to other sites, like LinkedIn, GitHub and Upwork. They
          have privacy policies of their own.
        </p>
      </Words>
    </Section>
    <Section title="Questions">
      <Words>
        <p>
          Email me at{' '}
          <a href={`mailto:${PERSON.email}`} className="text-link">
            {PERSON.email}
          </a>
          .
        </p>
        <p>Last updated in January 2027.</p>
      </Words>
    </Section>
    <PageGraph metadata={metadata} type="WebPage" crumb="Privacy" />
  </>
)

const Words: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="copy space-y-4 border-line px-[var(--gutter)] py-[1.6rem] max-lg:border-t">
    {children}
  </div>
)

export default Privacy
