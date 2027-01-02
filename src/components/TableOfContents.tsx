'use client'

import { useEffect, useRef, useState } from 'react'
import type { PostHeading } from '@/lib/headings'

/**
 * The post's sections, with the one being read marked and a line under each
 * that fills as it is read. A column beside the post on a wide screen, and a
 * bar under the header that opens on a narrow one.
 */
const TableOfContents: React.FC<{ headings: PostHeading[] }> = ({
  headings,
}) => {
  const [active, setActive] = useState(-1)
  const root = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLDetailsElement>(null)

  useEffect(() => {
    const body = document.querySelector<HTMLElement>('.prose-body')
    if (!body || !root.current) return
    const targets = headings.map(({ id }) => document.getElementById(id))
    const lists = [...root.current.querySelectorAll('ul')]
    let frame = 0

    const measure = () => {
      frame = 0
      const line = innerHeight * 0.35
      const { top, bottom } = body.getBoundingClientRect()
      const tops = targets.map(
        target => target?.getBoundingClientRect().top ?? bottom
      )
      const share = (from: number, to: number) =>
        Math.min(1, Math.max(0, (line - from) / Math.max(1, to - from)))

      tops.forEach((from, index) => {
        const read = share(from, tops[index + 1] ?? bottom).toFixed(3)
        for (const list of lists)
          (list.children[index] as HTMLElement).style.setProperty(
            '--read',
            read
          )
      })
      root.current?.style.setProperty('--post', share(top, bottom).toFixed(3))
      setActive(tops.filter(from => from < line).length - 1)
    }
    const queue = () => {
      frame ||= requestAnimationFrame(measure)
    }
    const close = (event: Event) => {
      if (!bar.current?.open) return
      if (event instanceof KeyboardEvent) {
        if (event.key !== 'Escape') return
        bar.current.querySelector('summary')?.focus()
      } else if (bar.current.contains(event.target as Node)) return
      bar.current.open = false
    }

    queue()
    addEventListener('scroll', queue, { passive: true })
    addEventListener('resize', queue)
    addEventListener('keydown', close)
    addEventListener('pointerdown', close)
    return () => {
      cancelAnimationFrame(frame)
      removeEventListener('scroll', queue)
      removeEventListener('resize', queue)
      removeEventListener('keydown', close)
      removeEventListener('pointerdown', close)
    }
  }, [headings])

  const list = (
    <ul>
      {headings.map(({ id, text, level }, index) => (
        <li key={id} data-level={level}>
          <a
            href={`#${id}`}
            aria-current={index === active ? 'location' : undefined}
            onClick={() => bar.current && (bar.current.open = false)}
          >
            {text}
          </a>
        </li>
      ))}
    </ul>
  )

  return (
    <div ref={root} className="toc">
      <nav aria-label="On this page" className="toc-bar">
        <details ref={bar}>
          <summary>
            <span className="truncate">
              {headings[active]?.text ?? 'On this page'}
            </span>
            <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
              <path d="M1 3.5 6 8.5 11 3.5" fill="none" stroke="currentColor" />
            </svg>
          </summary>
          {list}
        </details>
      </nav>
      <nav aria-labelledby="toc-title" className="toc-column">
        <h2 id="toc-title">On this page</h2>
        {list}
      </nav>
    </div>
  )
}

export default TableOfContents
