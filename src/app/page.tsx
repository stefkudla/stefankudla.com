import Image from 'next/image'
import Link from 'next/link'
import Stage from '@/components/Stage'
import Still from '@/components/Still'
import Section from '@/components/Section'
import PostRows from '@/components/PostRows'
import ContactBand from '@/components/ContactBand'
import PageGraph from '@/components/PageGraph'
import { getPostRows } from '@/lib/posts'
import { pageMetadata } from '@/lib/metadata'
import {
  EXPO_VIDEO,
  GUIDES,
  PERSON,
  PUBLICATIONS,
  STUDIO,
  UPWORK,
} from '@/lib/profile'
import EuronetLogo from '../../public/images/logos/euronet_worldwide_logo.jpeg'

export const metadata = pageMetadata({
  title: 'Stefan Kudla | Software Engineer in Las Vegas',
  description:
    'Stefan Kudla is a software engineer in Las Vegas and Lead Full Stack Developer at Euronet Worldwide, building digital payments and fintech apps.',
  url: 'https://stefankudla.com/',
})

const Home = () => (
  <>
    <Stage>
      <section className="panel" data-panel>
        <Still name="mark" first eager />
        <div className="sheet panel-words">
          <h1>
            <span className="display block">
              Stefan <br />
              Kudla
            </span>{' '}
            <span className="heading mt-6 block">{PERSON.roles}</span>
          </h1>
          <p className="lead !mt-3">
            {PERSON.jobTitle} at{' '}
            <a href={PERSON.employer.url} className="employer text-link">
              <Image src={EuronetLogo} alt="" width={28} height={28} />
              {PERSON.employer.name}
            </a>
          </p>
          <Link href="/contact" className="button mt-8">
            Contact me
          </Link>
        </div>
      </section>

      <section className="panel" data-panel>
        <Still name="waveform" />
        <div className="sheet !max-w-[1680px]">
          <div className="panel-words">
            <h2 className="title">Music came first</h2>
            <p className="lead">
              I moved to Las Vegas to pursue a career in music. I studied the
              ins and outs of Ableton, then began recording local artists from
              my home studio, producing everything from hip hop and R&amp;B to
              house and dubstep.
            </p>
          </div>
        </div>
      </section>

      <section className="panel" data-panel>
        <Still name="card" />
        <div className="sheet">
          <div className="panel-words">
            <h2 className="title">Today it&apos;s digital payments</h2>
            <p className="lead">
              I&apos;m a Lead Full Stack Developer in Euronet Worldwide&apos;s
              Real Money Gaming division, building digital payments technology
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
            <p className="copy mt-5">
              I lead development of a white-label mobile payments app that moves
              money from a player&apos;s phone onto slot machines and table
              games. It&apos;s built with Expo, with agentic CI/CD workflows for
              white labeling, separate environments and automated UI testing.
            </p>
            <p className="mt-6 flex flex-col items-start gap-3">
              <a href={EXPO_VIDEO.url} className="text-link">
                {EXPO_VIDEO.label}
              </a>
              <Link href="/about" className="text-link">
                See my work history
              </Link>
            </p>
          </div>
        </div>
      </section>

      <section className="panel" data-panel>
        <Still name="studio" />
        <div className="sheet">
          <div className="panel-words">
            <h2 className="title">I also run my own studio</h2>
            <p className="lead">
              I&apos;m the founder of{' '}
              <a href={STUDIO.url} className="text-link">
                {STUDIO.name}
              </a>
              , a software studio in Las Vegas. It plans, designs and builds
              custom websites, apps and AI workflows for small businesses.
            </p>
            <p className="copy mt-5">
              The studio also publishes{' '}
              <a href={GUIDES.url} className="text-link">
                {GUIDES.name}
              </a>
              , free guides to software engineering and building with AI.
            </p>
            <p className="mt-6">
              <Link href="/projects" className="text-link">
                See what I&apos;ve built there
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
