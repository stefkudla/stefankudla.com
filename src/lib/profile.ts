/**
 * What the site says about Stefan, once. The About drawer, /about, the
 * homepage, the structured data and llms.txt all read from here (D-06), so no
 * two of them can disagree.
 */
export const PERSON = {
  name: 'Stefan Kudla',
  roles: 'Software Developer, Designer, Architect',
  jobTitle: 'Lead Full Stack Developer',
  employer: {
    name: 'Euronet Worldwide',
    url: 'https://www.euronetworldwide.com/',
  },
  locality: 'Las Vegas',
  region: 'NV',
  email: 'stefankudla@gmail.com',
  portrait: '/images/sk-portrait-min.jpg',
}

export const PROFILES = [
  {
    name: 'GitHub',
    handle: 'github.com/stefkudla',
    url: 'https://github.com/stefkudla',
  },
  {
    name: 'LinkedIn',
    handle: 'linkedin.com/in/stefankudla',
    url: 'https://www.linkedin.com/in/stefankudla/',
  },
  {
    name: 'Twitter',
    handle: '@stefankudla',
    url: 'https://twitter.com/stefankudla',
  },
]

/** The canonical bio (D-06): the words the About drawer has always carried. */
export const BIO = [
  "I'm a Czech-American Software Developer and Designer based in Las Vegas, Nevada, with extensive experience across diverse tech domains. My journey into software development was preceded by a rich background in music production, where I worked as both a recording artist and audio engineer.",
  "My journey in the tech world has taken me through various exciting fields, including Product Development, SaaS, AI, and Fintech. I've had the privilege of working on cutting-edge projects that have honed my skills in both full stack development and design.",
]

export type Job = {
  dates: string
  company: string
  /** Absent for freelance work, which carries the sk mark instead. */
  logo?: string
  story: string[]
}

export const WORK_HISTORY: Job[] = [
  {
    dates: 'Sep 2024 to present',
    company: 'Euronet Worldwide',
    logo: '/images/logos/euronet_worldwide_logo.jpeg',
    story: [
      'Now leading a team of engineers on a white-label React Native platform that serves multiple casino operators. Built a CLI tool to automate multi-platform builds and releases, and migrated the content system to a hybrid i18n + headless CMS architecture so non-engineering teams could update content on their own.',
      'Before that, built a self-service onboarding platform that cut operator go-live timelines from months to weeks, and shipped React Native apps across iOS and Android for multiple casino brands.',
      'Started out building web apps with Vue.js, Nuxt.js, and Laravel serving 100+ operators: payment processing, access control, and casino management workflows.',
    ],
  },
  {
    dates: 'Nov 2023 to Aug 2024',
    company: 'Strictly',
    logo: '/images/logos/strictly-logo.png',
    story: [
      'Led development of a SaaS website builder on Next.js and TypeScript. Integrated AI-powered content generation so users could create site copy in seconds, and built the auth system, i18n support, and a UI component library with Tailwind and Radix.',
      'Handled Stripe payments, Intercom integration, and managed AWS infrastructure for production deployments. Ran standups, sprint planning, and code reviews with the engineering team.',
    ],
  },
  {
    dates: 'Jun 2022 to Oct 2023',
    company: 'Cosmic',
    logo: '/images/logos/cosmic-logo.png',
    story: [
      'Software engineer at a headless CMS company. Built serverless apps with Node.js and React, shipped reusable component libraries, and created starter templates with Next.js and Astro that helped developers go from zero to production faster.',
      'Also wrote technical content on headless CMS patterns and ran SEO strategy for the knowledge base and docs. Built automated email marketing flows with MJML and third-party APIs.',
    ],
  },
  {
    dates: 'Feb 2022 to Sep 2023',
    company: 'Freelance Consulting',
    story: [
      'Built marketing websites and developer-facing content for SaaS clients. Created research-driven content strategies, solutions pages, and product demo scripts.',
      "Managed vendor workflows through Notion and GitHub, and published educational resources to help developers adopt clients' products.",
    ],
  },
  {
    dates: 'May 2021 to Jul 2022',
    company: 'Software Projex',
    logo: '/images/logos/projex-logo.png',
    story: [
      'WordPress developer who rebuilt a learning management platform and brought sales up to $2–4k/month. Shipped a storefront with WooCommerce payment integration and built custom features with JavaScript, CSS, and PHP.',
      'Also handled tech support, helping a few customers per week to improve retention.',
    ],
  },
]

export const PROJECTS = [
  {
    slug: 'sitemap-compare',
    title: 'Sitemap Compare',
    summary: 'A free tool to compare XML sitemaps',
    url: 'https://www.sitemapcompare.com/',
    details: [],
    tech: ['Next.js', 'Node.js'],
    post: '/posts/i-built-a-free-sitemap-comparison-tool',
  },
  {
    slug: 'my-alculator',
    title: 'My Alculator',
    summary: 'Custom Web Application',
    url: 'https://myalculator.com/',
    details: [
      'Vue.js web app',
      'MySQL database and admin dashboard',
      'Mobile-first build',
    ],
    tech: ['Vue.js', 'Tailwind CSS', 'Laravel'],
    post: null,
  },
] as const

/** From Stefan's Upwork profile on 2026-12-29. The quotes are word for word. */
export const UPWORK = {
  success: '100% Job Success',
  stats: [
    { figure: '100%', label: 'Job Success' },
    { figure: '19', label: 'Total jobs' },
    { figure: '648', label: 'Total hours' },
  ],
  quotes: [
    'Stefan is the definition of a Rockstar, and we have already started on multiple other projects together! His communication is impeccable and his attention to detail and teamwork are second to none.',
    'Another job well done by Stefan! Always stays on schedule and on budget, and is always willing to collaborate in a professional, effective manner.',
  ],
  url: 'https://www.upwork.com/freelancers/~011a7b5dbe8d97e935',
}

export const PUBLICATIONS = [
  {
    where: 'imgix',
    title: 'Headless CMS and image CDN for web performance',
    url: 'https://www.imgix.com/blog/headless-cms-image-cdn-for-web-performance-cosmic',
  },
  {
    where: 'Better Programming',
    title: 'How to use Next.js preview mode with the Cosmic headless CMS',
    url: 'https://betterprogramming.pub/how-to-use-next-js-preview-mode-with-the-cosmic-headless-cms-8d9ccb9bd593',
  },
  {
    where: 'Astro Docs',
    title: 'Cosmic and Astro',
    url: 'https://docs.astro.build/en/guides/cms/cosmic/',
  },
]
