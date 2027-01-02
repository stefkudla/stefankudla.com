import ContactCard from '@/components/ContactCard'
import Mailbox from '@/components/Mailbox'
import PageGraph from '@/components/PageGraph'
import PageHead from '@/components/PageHead'
import { pageMetadata } from '@/lib/metadata'
import { PERSON, PROFILES } from '@/lib/profile'

export const metadata = pageMetadata({
  title: 'Contact | Stefan Kudla',
  description:
    'Get in touch with Stefan Kudla, a full stack developer and designer in Las Vegas. Send an email, or connect on LinkedIn, GitHub and Twitter.',
  url: 'https://stefankudla.com/contact',
})

const WAYS = [
  { name: 'Email', handle: PERSON.email, url: `mailto:${PERSON.email}` },
  ...PROFILES,
]

const Contact = () => (
  <>
    <PageHead title="Contact me" action={<Mailbox />}>
      I&apos;m based in Las Vegas, Nevada. Email is the best way to reach me.
    </PageHead>
    <div className="section">
      <div className="sheet section-grid lg:!grid-cols-2">
        <div className="flex items-center overflow-hidden bg-back-secondary px-[var(--gutter)] py-16 lg:py-24">
          <ContactCard />
        </div>
        <ul className="section-body rows max-lg:border-t max-lg:border-line lg:grid">
          {WAYS.map(({ name, handle, url }) => (
            <li key={name} className="grid grid-cols-[minmax(0,1fr)]">
              <a
                href={url}
                className="cell !flex flex-col justify-center gap-1"
              >
                <span className="text-fore-subtle">{name}</span>
                <span className="heading break-words">{handle}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
    <PageGraph metadata={metadata} type="ContactPage" crumb="Contact" />
  </>
)

export default Contact
