import type { Metadata } from 'next'
import { metadata as home } from '@/app/page'
import { metadata as about } from '@/app/about/page'
import { metadata as contact } from '@/app/contact/page'
import { metadata as notes } from '@/app/notes/page'
import { metadata as posts } from '@/app/posts/page'
import { metadata as privacy } from '@/app/privacy/page'
import { metadata as projects } from '@/app/projects/page'
import { metadata as services } from '@/app/services/page'
import { getAllNotes, getAllPosts } from './content'
import { bodyToMarkdown } from './feed'
import { noteTitle } from './notes'
import {
  BIO,
  GUIDES,
  PERSON,
  PROFILES,
  PROJECTS,
  STUDIO,
  TOOLS,
  WORK_HISTORY,
} from './profile'
import { jobDates } from './career'
import { SITE_URL } from './structured-data'

/**
 * llms.txt and llms-full.txt (llmstxt.org), built from the same metadata,
 * profile and posts the pages render, so they can't say anything the site
 * doesn't.
 */
const PAGES: Metadata[] = [
  home,
  about,
  projects,
  posts,
  notes,
  contact,
  services,
  privacy,
]

const link = (title: string, url: string, note: string) =>
  `- [${title}](${url}): ${note.trim()}`

const header = () => `# ${PERSON.name}

> ${home.description}

- Role: ${PERSON.jobTitle} at ${PERSON.employer.name}
- Location: ${PERSON.locality}, ${PERSON.region}
- Email: ${PERSON.email}
${PROFILES.map(({ name, url }) => `- ${name}: ${url}`).join('\n')}`

export const llmsIndex = () => `${header()}

## Pages

${PAGES.map(page =>
  link(
    page.title as string,
    page.alternates?.canonical as string,
    page.description as string
  )
).join('\n')}

## Posts

${getAllPosts()
  .map(({ slug, frontmatter }) =>
    link(frontmatter.title, `${SITE_URL}/posts/${slug}`, frontmatter.excerpt)
  )
  .join('\n')}

## Full text

- [llms-full.txt](${SITE_URL}/llms-full.txt): everything above as one Markdown file
`

export const llmsFull = () =>
  [
    header(),
    `# About ${PERSON.name}

${SITE_URL}/about

${BIO.join('\n\n')}

## ${STUDIO.name}

${STUDIO.story} ${STUDIO.url}

Its developer guides are at ${GUIDES.url}

## Work history

${WORK_HISTORY.map(
  job =>
    `### ${job.company}, ${jobDates(job)}\n\n${job.role}\n\n${job.story.join(
      '\n\n'
    )}`
).join('\n\n')}`,
    `# Projects

${SITE_URL}/projects

${PROJECTS.map(
  ({ title, summary, facts, links }) =>
    `## ${title}\n\n${summary} ${facts.join('. ')}. ${links
      .map(({ url }) => url)
      .join(' ')}`
).join('\n\n')}

## Free tools

${TOOLS.map(
  ({ title, summary, url }) => `- [${title}](${url}): ${summary}`
).join('\n')}`,
    ...getAllPosts().map(
      ({ slug, frontmatter, body }) =>
        `# ${frontmatter.title}

${SITE_URL}/posts/${slug}

Published ${frontmatter.date}. ${frontmatter.excerpt.trim()}

${bodyToMarkdown(slug, body)}`
    ),
    ...getAllNotes().map(
      note =>
        `# ${noteTitle(note)}

${SITE_URL}/notes/${note.slug}

${bodyToMarkdown(note.slug, note.body)}`
    ),
  ].join('\n\n---\n\n') + '\n'
