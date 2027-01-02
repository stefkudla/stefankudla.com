import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { codeToHtml } from 'shiki'
import { codeTheme } from '@/lib/code-theme'

/** What's open in the editor on the About page's desk: this site's own code. */
const FILES = [
  'src/scene/models/desk.ts',
  'src/scene/models/blocks.ts',
  'src/scene/skyline.ts',
  'src/lib/career.ts',
]

export type DeskFile = { path: string; html: string }

// Written once, when the site is built.
export const dynamic = 'force-static'

export const GET = async () => {
  const files: DeskFile[] = await Promise.all(
    FILES.map(async file => ({
      path: file,
      html: await codeToHtml(
        (await readFile(path.join(process.cwd(), file), 'utf8')).trimEnd(),
        {
          lang: 'typescript',
          theme: codeTheme,
          // The editor around it is what scrolls.
          transformers: [
            {
              pre(node) {
                delete node.properties.tabindex
              },
            },
          ],
        }
      ),
    }))
  )
  return Response.json(files, { headers: { 'X-Robots-Tag': 'noindex' } })
}
