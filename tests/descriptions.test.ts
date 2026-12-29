import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const APP_DIR = fileURLToPath(new URL('../src/app', import.meta.url))

const pages = fs
  .readdirSync(APP_DIR, { recursive: true, encoding: 'utf8' })
  .filter(file => path.basename(file) === 'page.tsx' && !file.includes('['))
  .map(file => {
    const source = fs.readFileSync(path.join(APP_DIR, file), 'utf8')
    const call = source.slice(source.indexOf('pageMetadata({'))
    const read = (key: string) =>
      call.match(new RegExp(`\\b${key}:\\s*(['"])(.*?)\\1,\\n`))?.[2] ?? ''
    return { file, title: read('title'), description: read('description') }
  })

describe('page titles and descriptions', () => {
  it.each(pages)('$file fits a search result', ({ title, description }) => {
    expect(title.length).toBeGreaterThan(0)
    expect(title.length).toBeLessThanOrEqual(65)
    expect(description.length).toBeGreaterThanOrEqual(120)
    expect(description.length).toBeLessThanOrEqual(165)
  })

  it('are different on every page', () => {
    expect(new Set(pages.map(page => page.title)).size).toBe(pages.length)
    expect(new Set(pages.map(page => page.description)).size).toBe(pages.length)
  })

  it('keeps the homepage title it already ranks with', () => {
    expect(pages.find(page => page.file === 'page.tsx')?.title).toBe(
      'Stefan Kudla | Software Engineer in Las Vegas'
    )
  })
})
