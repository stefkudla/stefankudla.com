import type { PostFrontmatter } from './content'
import { PERSON, PROFILES, STUDIO } from './profile'

/**
 * Structured data as pure functions returning plain objects, so a graph can be
 * asserted in a test without rendering a page.
 *
 * `@id` values follow the convention T-28 sets out — `<page-url>#breadcrumb`,
 * `https://stefankudla.com/#person`, and so on — so when T-28 builds the full
 * site and page graphs, consumers stitch these scripts together instead of
 * seeing two unrelated ones.
 */
export const SITE_URL = 'https://stefankudla.com'

export type Crumb = {
  name: string
  /** Absent on the current page, which is a crumb but not a link. */
  href?: string
}

export const breadcrumbList = (crumbs: Crumb[], pageUrl: string) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  '@id': `${pageUrl}#breadcrumb`,
  itemListElement: crumbs.map((crumb, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: crumb.name,
    // The final crumb carries no `item`: it is the page being viewed, and
    // Google treats a self-referencing last item as redundant.
    ...(crumb.href ? { item: `${SITE_URL}${crumb.href}` } : {}),
  })),
})

const PERSON_ID = `${SITE_URL}/#person`
const WEBSITE_ID = `${SITE_URL}/#website`

/** Who the site is about and the site itself, once per page from the root layout. */
export const siteGraph = () => ({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Person',
      '@id': PERSON_ID,
      name: PERSON.name,
      url: `${SITE_URL}/`,
      image: `${SITE_URL}${PERSON.portrait}`,
      jobTitle: PERSON.jobTitle,
      knowsAbout: PERSON.knowsAbout,
      worksFor: [PERSON.employer, STUDIO].map(({ name, url }) => ({
        '@type': 'Organization',
        name,
        url,
      })),
      address: {
        '@type': 'PostalAddress',
        addressLocality: PERSON.locality,
        addressRegion: PERSON.region,
      },
      sameAs: PROFILES.map(profile => profile.url),
    },
    {
      '@type': 'WebSite',
      '@id': WEBSITE_ID,
      url: `${SITE_URL}/`,
      name: PERSON.name,
      inLanguage: 'en',
      publisher: { '@id': PERSON_ID },
    },
  ],
})

export type PageType =
  | 'WebPage'
  | 'ProfilePage'
  | 'ContactPage'
  | 'CollectionPage'

/** One static page, pointing back at the site graph by `@id`. */
export const pageGraph = ({
  type = 'WebPage',
  title,
  description,
  url,
  crumb,
}: {
  type?: PageType
  title: string
  description: string
  url: string
  crumb?: string
}) => {
  const { '@context': _, ...trail } = breadcrumbList(
    [{ name: 'Home', href: '/' }, { name: crumb ?? '' }],
    url
  )
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': type,
        '@id': `${url}#webpage`,
        url,
        name: title,
        description,
        inLanguage: 'en',
        isPartOf: { '@id': WEBSITE_ID },
        ...(type === 'ProfilePage'
          ? { mainEntity: { '@id': PERSON_ID } }
          : { about: { '@id': PERSON_ID } }),
        ...(crumb && { breadcrumb: { '@id': `${url}#breadcrumb` } }),
      },
      ...(crumb ? [trail] : []),
    ],
  }
}

/** A post, read from its frontmatter. Its breadcrumb is `Breadcrumbs`' own script. */
export const blogPosting = ({
  slug,
  frontmatter,
  image,
}: {
  slug: string
  frontmatter: PostFrontmatter
  image: string
}) => {
  const url = `${SITE_URL}/posts/${slug}`
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': `${url}#post`,
    url,
    mainEntityOfPage: url,
    headline: frontmatter.title,
    description: frontmatter.excerpt.trim(),
    datePublished: frontmatter.date,
    dateModified: frontmatter.updated ?? frontmatter.date,
    inLanguage: 'en',
    image: new URL(image, SITE_URL).href,
    author: { '@id': PERSON_ID },
    publisher: { '@id': PERSON_ID },
    isPartOf: { '@id': WEBSITE_ID },
    breadcrumb: { '@id': `${url}#breadcrumb` },
  }
}
