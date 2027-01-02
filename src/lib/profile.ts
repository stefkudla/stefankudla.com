/**
 * What the site says about Stefan, once. /about, the homepage, the
 * structured data and llms.txt all read from here, so no two of them can
 * disagree.
 */
export const PERSON = {
  name: 'Stefan Kudla',
  roles: 'Software Developer, Designer, Architect',
  jobTitle: 'Lead Full Stack Developer',
  employer: {
    name: 'Euronet Worldwide',
    url: 'https://www.euronetworldwide.com/',
  },
  knowsAbout: ['Digital payments', 'Fintech', 'Mobile app development'],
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

export const BIO = [
  "I'm a full stack developer and designer in Las Vegas. I lead a team of engineers at Euronet Worldwide, building digital payments apps for casino operators, and I run Well Coded Solutions, a software studio for small businesses.",
  'Before software I worked in music production, as both a recording artist and an audio engineer.',
]

/** The studio's site for developers. */
export const GUIDES = { name: 'wellcoded.dev', url: 'https://wellcoded.dev/' }

/** Stefan's own studio. The words match what its site says. */
export const STUDIO = {
  name: 'Well Coded Solutions',
  url: 'https://wellcodedsolutions.com/',
  story:
    "I founded Well Coded Solutions, a software studio in Las Vegas, in October 2026. It plans, designs and builds custom websites, apps and AI workflows for small businesses, and looks after them once they're live.",
  work: [
    {
      title: 'Websites',
      summary:
        'Custom websites for small businesses, with a fixed quote before work starts.',
      url: 'https://wellcodedsolutions.com/services/web-design/',
    },
    {
      title: 'Apps',
      summary:
        'Custom apps for iPhone, Android and the web, built from a written plan.',
      url: 'https://wellcodedsolutions.com/services/app-development/',
    },
    {
      title: 'AI automation',
      summary:
        'AI systems that each do one job, like intake or booking, with a person checking.',
      url: 'https://wellcodedsolutions.com/services/ai-automation/',
    },
    {
      title: 'CurbCheck',
      summary:
        "The studio's own tool. It checks a local business's Google listing and website, and says what to fix first.",
      url: 'https://curbcheck.io/',
    },
    {
      title: GUIDES.name,
      summary:
        "The studio's site for developers, with free guides to software engineering and building with AI.",
      url: GUIDES.url,
    },
  ],
}

/** Expo's own post of the video, on X. */
export const EXPO_VIDEO = {
  label: 'See my EAS Observe video, posted by Expo',
  url: 'https://x.com/expo/status/2137957226577002588',
}

/** The kinds of work there's a 3D model for, in src/scene/models. */
export type Work =
  | 'courses'
  | 'websites'
  | 'content'
  | 'builder'
  | 'payments'
  | 'studio'

export type Job = {
  /** Year and month, like 2024-09. */
  start: string
  /** The last month there. Leave it out for a job that's still going. */
  end?: string
  company: string
  role: string
  /** Absent for freelance work, which carries the sk mark instead. */
  logo?: string
  /** Which model stands for it in the walk on the About page. */
  work: Work
  story: string[]
  link?: { label: string; url: string }
}

/**
 * Newest first. The walk through these on the About page is built from this
 * list, so a new job here gets its own model there.
 */
export const WORK_HISTORY: Job[] = [
  {
    start: '2026-10',
    company: 'Well Coded Solutions',
    role: 'Founder',
    work: 'studio',
    logo: '/images/logos/well-coded.svg',
    story: [
      'My own software studio. It plans, designs and builds custom websites, apps and AI workflows for small businesses in Las Vegas.',
      "The studio has also released its own products: CurbCheck, a free check of a business's Google listing and website, and Jesus & Friends, a daily reading app for iPhone and iPad.",
    ],
  },
  {
    start: '2024-09',
    company: 'Euronet Worldwide',
    role: 'Lead Full Stack Developer',
    work: 'payments',
    logo: '/images/logos/euronet_worldwide_logo.jpeg',
    story: [
      "I lead a team of engineers in the Real Money Gaming division, building a white-label mobile payments app for casino operators. Players use it to move money from their phone onto slot machines and table games. It's built with Expo, and it was my move from web into mobile development.",
      'I built its CI/CD workflows, which run agentically and handle white labeling, separate environments and automated UI testing. I also added EAS Observe, which shows where the app is slow and when people use it most.',
      'Before that, I built web apps with Vue.js, Nuxt.js and Laravel serving 100+ operators, and a self-service onboarding platform that cut operator go-live timelines from months to weeks.',
    ],
    link: EXPO_VIDEO,
  },
  {
    start: '2023-11',
    end: '2024-08',
    company: 'Strictly',
    role: 'Lead Full Stack Engineer and SaaS Architect',
    work: 'builder',
    logo: '/images/logos/strictly-logo.png',
    story: [
      'Led development of a SaaS website builder on Next.js and TypeScript. Integrated AI-powered content generation so users could create site copy in seconds, and built the auth system, i18n support, and a UI component library with Tailwind and Radix.',
      'Handled Stripe payments, Intercom integration, and managed AWS infrastructure for production deployments. Ran standups, sprint planning, and code reviews with the engineering team.',
    ],
  },
  {
    start: '2022-06',
    end: '2023-10',
    company: 'Cosmic',
    role: 'Full Stack Web Developer and Developer Education Specialist',
    work: 'content',
    logo: '/images/logos/cosmic-logo.png',
    story: [
      'Software engineer at a headless CMS company. Built serverless apps with Node.js and React, shipped reusable component libraries, and created starter templates with Next.js and Astro that helped developers go from zero to production faster.',
      'Also wrote technical content on headless CMS patterns and ran SEO strategy for the knowledge base and docs. Built automated email marketing flows with MJML and third-party APIs.',
    ],
  },
  {
    start: '2022-02',
    company: 'Freelance Consulting',
    role: 'Full Stack Web Developer',
    work: 'websites',
    story: [
      'Built marketing websites and developer-facing content for SaaS clients. Created research-driven content strategies, solutions pages, and product demo scripts.',
      "Managed vendor workflows through Notion and GitHub, and published educational resources to help developers adopt clients' products.",
    ],
  },
  {
    start: '2021-05',
    end: '2022-07',
    company: 'Software Projex',
    role: 'Frontend Developer and UX/UI Designer',
    work: 'courses',
    logo: '/images/logos/projex-logo.png',
    story: [
      'WordPress developer who rebuilt a learning management platform and brought sales up to $2–4k/month. Shipped a storefront with WooCommerce payment integration and built custom features with JavaScript, CSS, and PHP.',
      'Also handled tech support, helping a few customers per week to improve retention.',
    ],
  },
]

export const PROJECTS = [
  {
    slug: 'curbcheck',
    title: 'CurbCheck',
    summary:
      "A web app that runs 17 checks on a local business's Google listing and website, then says in plain words what to fix first. It's free, there's no account, and you can ask it about your report.",
    links: [{ label: 'Run a free check', url: 'https://curbcheck.io/' }],
    facts: ['Web app', 'Live at curbcheck.io'],
  },
  {
    slug: 'jesus-and-friends',
    title: 'Jesus & Friends',
    summary:
      'A daily reading app. Each day has one card with a verse, and turning it over opens short readings on the setting, everyday life, love and work.',
    links: [
      {
        label: 'See it on the App Store',
        url: 'https://apps.apple.com/us/app/jesus-friends/id6816798520',
      },
      { label: 'Visit the website', url: 'https://jesusandfriends.app/' },
    ],
    facts: ['iPhone and iPad app', 'Live on the App Store'],
  },
] as const

/** The free tools at wellcodedsolutions.com/tools. */
export const TOOLS = [
  {
    slug: 'ownership',
    title: 'Website ownership checkup',
    summary:
      "Type in a web address to see which companies run the domain, website and email, and get a message asking for any login that's missing.",
    url: 'https://wellcodedsolutions.com/tools/website-ownership-checkup/',
  },
  {
    slug: 'app-plan',
    title: 'App plan builder',
    summary:
      'Answer six questions to get a one-page plan for an app, the checks to test it with, and three prompts for any AI tool.',
    url: 'https://wellcodedsolutions.com/tools/app-plan-builder/',
  },
  {
    slug: 'chatbot-law',
    title: 'AI chatbot law checker',
    summary:
      'Pick your states and what your chat does to see which disclosure laws apply, when each one starts, and wording to copy.',
    url: 'https://wellcodedsolutions.com/tools/ai-chatbot-law-checker/',
  },
] as const

/** From Stefan's Upwork profile on 2026-12-29. The quotes are word for word. */
export const UPWORK = {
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
