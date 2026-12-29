import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import Stage from '@/components/Stage'
import Section from '@/components/Section'
import PostRows from '@/components/PostRows'
import ContactBand from '@/components/ContactBand'
import PageGraph from '@/components/PageGraph'
import { getPostRows } from '@/lib/posts'
import { pageMetadata } from '@/lib/metadata'
import { PERSON, PUBLICATIONS, UPWORK } from '@/lib/profile'

export const metadata = pageMetadata({
  title: 'Stefan Kudla | Software Engineer in Las Vegas',
  description:
    'Stefan Kudla is a software engineer in Las Vegas and Lead Full Stack Developer at Euronet Worldwide, building cashless gaming technology with MoolahPlay.',
  url: 'https://stefankudla.com/',
})

/** The 3D scene's moment for a panel, as a picture. scripts/render-stills.mjs makes them. */
const Still: React.FC<{ name: string; first?: boolean }> = ({
  name,
  first,
}) => (
  // Already sized and compressed; the optimizer would only add a request hop.
  // eslint-disable-next-line @next/next/no-img-element
  <img
    className="panel-still"
    data-still={first || undefined}
    src={`/images/stage/${name}.webp`}
    alt=""
    width={2080}
    height={800}
    loading={first ? 'eager' : 'lazy'}
    fetchPriority={first ? 'high' : undefined}
  />
)

const Home = () => (
  <>
    <Stage>
      <section className="panel" data-panel>
        <Still name="mark" first />
        <div className="sheet panel-words">
          <h1>
            <span className="display block">
              Stefan <br />
              Kudla
            </span>{' '}
            <span className="heading mt-6 block">{PERSON.roles}</span>
          </h1>
        </div>
        <div className="hero-facts">
          <ul className="sheet">
            <li>
              <span>Based in</span>
              Las Vegas, Nevada
            </li>
            <li>
              <a href={PERSON.employer.url}>
                <span>{PERSON.employer.name}</span>
                {PERSON.jobTitle}
              </a>
            </li>
            <li>
              <a href={UPWORK.url}>
                <span>Upwork</span>
                {UPWORK.success}
              </a>
            </li>
            <li>
              <Link href="/contact" className="hero-contact">
                Contact me
                <ArrowRight size={20} aria-hidden="true" />
              </Link>
            </li>
          </ul>
        </div>
      </section>

      <section className="panel" data-panel>
        <Still name="waveform" />
        <div className="sheet !max-w-[1680px]">
          <div className="panel-words">
            <h2 className="title">Music came first</h2>
            <p className="lead">
              Before software I worked in music production, as both a recording
              artist and an audio engineer.
            </p>
          </div>
        </div>
      </section>

      <section className="panel" data-panel>
        <Still name="card" />
        <div className="sheet">
          <div className="panel-words">
            <h2 className="title">Today it&apos;s cashless gaming</h2>
            <p className="lead">
              I&apos;m currently a Lead Full Stack Developer at Euronet
              Worldwide, building the forefront of cashless gaming technology
              with{' '}
              <a
                href="https://www.markertrax.com/moolah-play"
                className="text-link"
              >
                MoolahPlay
              </a>
              , powered by Euronet&apos;s{' '}
              <a
                href="https://www.euronetworldwide.com/products-and-solutions/ren/"
                className="text-link"
              >
                Ren
              </a>{' '}
              platform.
            </p>
            <p className="mt-6">
              <Link href="/about" className="text-link">
                See my work history
              </Link>
            </p>
          </div>
        </div>
      </section>
    </Stage>

    <Section
      title="Freelance work"
      aside={
        <p className="mt-3">
          <a href={UPWORK.url} className="text-link">
            My Upwork profile
          </a>
        </p>
      }
    >
      <dl className="stats">
        {UPWORK.stats.map(({ figure, label }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{figure}</dd>
          </div>
        ))}
      </dl>
      <div className="quotes">
        {UPWORK.quotes.map(quote => (
          <figure key={quote}>
            <blockquote>&ldquo;{quote}&rdquo;</blockquote>
            <figcaption>Client review on Upwork</figcaption>
          </figure>
        ))}
      </div>
    </Section>

    <Section
      title="Recent posts"
      aside={
        <p className="mt-3">
          <Link href="/posts" className="text-link">
            All posts
          </Link>
        </p>
      }
    >
      <PostRows posts={getPostRows().slice(0, 4)} />
    </Section>

    <Section id="publications" title="Publications and documentation">
      <ul className="rows">
        {PUBLICATIONS.map(({ where, title, url }) => (
          <li key={url}>
            <a
              href={url}
              className="cell grid gap-x-10 gap-y-1 md:grid-cols-[minmax(0,1fr)_12rem]"
            >
              <span className="heading">{title}</span>
              <span className="text-fore-subtle md:pt-1 md:text-right">
                {where}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </Section>

    <ContactBand />
    <PageGraph metadata={metadata} />
  </>
)

export default Home
