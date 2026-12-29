import type { Metadata } from 'next'
import Image from 'next/image'
import featureImage from '@/assets/services/service-feature-1.png'
import ContactBand from '@/components/ContactBand'
import PageHead from '@/components/PageHead'
import Section from '@/components/Section'
import { pageMetadata } from '@/lib/metadata'

/**
 * Kept at its URL but out of search and the sitemap (D-07a). The copy is what
 * the CMS served, inlined; rewriting it is Stefan's to do.
 */
export const metadata: Metadata = {
  ...pageMetadata({
    title: 'Services | Stefan Kudla',
    description:
      'Web development services by Stefan Kudla in Las Vegas: custom websites, React and JavaScript development, WordPress, web design and technical SEO.',
    url: 'https://stefankudla.com/services',
  }),
  robots: { index: false, follow: true },
}

const SERVICES = [
  'Web Design',
  'Ecommerce Websites',
  'Custom Websites',
  'Javascript Development',
  'Technical SEO',
  'Custom landing pages',
  'React development',
  'Mobile friendly websites',
  'Web animations',
  'Custom CSS',
  'Wordpress development',
  'Responsive design',
]

const OFFERED = [
  {
    title: 'Frontend Web Development',
    items: [
      'HTML, CSS, and JavaScript Development',
      'Custom landing pages',
      'HTML forms and email lead generation',
      'Technical SEO',
      'Image optimization',
      'Mobile optimization',
      'Responsive design',
      'Mobile HTML, CSS, and JavaScript Development',
    ],
  },
  {
    title: 'Wordpress Development',
    items: [
      'Custom Wordpress web design',
      'Elementor development',
      'Thrive Themes development',
      'WooCommerce Development',
      'Blog design',
      'Wordpress SEO Implementation',
      'Wordpress speed optimization',
      'Custom PHP development',
    ],
  },
  {
    title: 'Web Design',
    items: [
      'Website mockup and design',
      'Figma prototype design',
      'Business card design',
      'Image editing/optimization',
      'Mobile mockup and design',
      'Tablet mockup and design',
      'Responsive web design mockup',
      'Image creation and product mockup design',
    ],
  },
]

const TOOLS = [
  {
    title: 'Frontend Web Development',
    items: [
      'Next.js',
      'React',
      'Node.js',
      'Astro',
      'Framer Motion',
      'Tailwind CSS',
    ],
  },
  {
    title: 'Wordpress Development',
    items: [
      'Elementor',
      'Thrive Themes',
      'Blocksy',
      'Coblocks',
      'Gutenberg block editor',
      'Yoast SEO',
    ],
  },
  {
    title: 'Web Design',
    items: [
      'Figma',
      'Sketch',
      'Adobe Photoshop',
      'Adobe Illustrator',
      'Adobe XD',
      'Canva',
    ],
  },
]

const Columns: React.FC<{ groups: typeof OFFERED }> = ({ groups }) => (
  <div className="grid md:grid-cols-3">
    {groups.map(({ title, items }) => (
      <div
        key={title}
        className="border-line px-[var(--gutter)] py-10 max-md:border-b max-md:last:border-b-0 md:border-r md:last:border-r-0"
      >
        <h3 className="mb-4 text-lg font-semibold">{title}</h3>
        <ul className="copy space-y-1">
          {items.map(item => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    ))}
  </div>
)

const Services = () => (
  <>
    <PageHead title="I Offer Web Development Services That Bring Your Digital Vision to Life" />
    <Section title="Services">
      <ul className="heading flex flex-wrap gap-x-8 gap-y-3 px-[var(--gutter)] py-12">
        {SERVICES.map(service => (
          <li key={service}>{service}</li>
        ))}
      </ul>
    </Section>
    <Section title="Optimized For Every User">
      <div className="grid items-center gap-8 px-[var(--gutter)] py-12 md:grid-cols-2">
        <div className="space-y-5">
          <p className="copy">
            I leverage the best web development tools and frameworks to ensure
            that your website will achieve fast page loads, great SEO, and will
            be accessible to a global user base.
          </p>
          <p className="copy">
            I have a deep understanding of what it takes to optimize your
            website on all devices. With high ranking performance scores, your
            site will not only appeal to real world user experience, but search
            engines will reward you by ranking your pages higher on each search.
          </p>
        </div>
        <Image
          src={featureImage}
          alt="Website view and mobile view mockups of Ajpropertiesllc.com website designed by Stefan Kudla"
          sizes="(min-width: 768px) 40vw, 100vw"
          placeholder="blur"
        />
      </div>
    </Section>
    <Section title="Web Development Services I Offer">
      <Columns groups={OFFERED} />
    </Section>
    <Section title="Tools and Frameworks I Use">
      <Columns groups={TOOLS} />
    </Section>
    <ContactBand />
  </>
)

export default Services
