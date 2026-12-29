import Image, { type StaticImageData } from 'next/image'
import { PROJECTS } from '@/lib/profile'
import curbcheckDesktop from '@/assets/projects/curbcheck-desktop.webp'
import curbcheckPhone from '@/assets/projects/curbcheck-phone.webp'
import jesusCard from '@/assets/projects/jesus-card.webp'
import jesusKept from '@/assets/projects/jesus-kept.webp'
import jesusReading from '@/assets/projects/jesus-reading.webp'

type Screen = { image: StaticImageData; alt: string; sizes: string }

const phone = '(min-width: 1024px) 15rem, 33vw'
const SCREENS: Record<string, Screen[]> = {
  curbcheck: [
    {
      image: curbcheckDesktop,
      alt: 'A CurbCheck report for a made-up auto repair shop: a drawing of the shop with a row of colored blocks along its curb, beside a list of 5 things to fix.',
      sizes: '(min-width: 1024px) 62vw, 90vw',
    },
    {
      image: curbcheckPhone,
      alt: 'The same report on a phone, with the 5 things to fix in order.',
      sizes: '(min-width: 1024px) 17vw, 24vw',
    },
  ],
  'jesus-and-friends': [
    {
      image: jesusReading,
      alt: 'The back of a card: a reading on Mark 5:36, with tabs for the setting, everyday life, love and work.',
      sizes: phone,
    },
    {
      image: jesusCard,
      alt: "The day's card: a verse from John 14:27 in gold type on a dark card.",
      sizes: phone,
    },
    {
      image: jesusKept,
      alt: 'A saved card with a verse from Matthew 11:28.',
      sizes: phone,
    },
  ],
}

/** The products, each with its own screens. */
const ProjectShowcase = () => (
  <>
    {PROJECTS.map(({ slug, title, summary, facts, links }, index) => (
      <section key={slug} className="section">
        <div className="sheet showcase">
          <div className="showcase-art">
            <div className={`screens screens-${slug}`}>
              {SCREENS[slug].map(({ image, alt, sizes }) => (
                <Image
                  key={image.src}
                  src={image}
                  alt={alt}
                  sizes={sizes}
                  priority={index === 0}
                  className="screen"
                />
              ))}
            </div>
          </div>
          <div className="showcase-words">
            <h2 className="heading !text-[1.75rem]">{title}</h2>
            <ul className="mt-3 text-fore-subtle">
              {facts.map(fact => (
                <li key={fact}>{fact}</li>
              ))}
            </ul>
            <p className="copy mt-5 max-w-[34rem]">{summary}</p>
            {slug === 'curbcheck' && (
              <p className="copy mt-4">The shop in these screens is made up.</p>
            )}
            <ul className="mt-6 space-y-3">
              {links.map(({ label, url }) => (
                <li key={url}>
                  <a href={url} className="text-link">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    ))}
  </>
)

export default ProjectShowcase
