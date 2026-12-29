'use client'

import { useEffect, useState } from 'react'

/** The post's `h2`s, with the one being read marked. */
const TableOfContents: React.FC = () => {
  const [sections, setSections] = useState<{ id: string; text: string }[]>([])
  const [active, setActive] = useState('')

  useEffect(() => {
    const headings = [
      ...document.querySelectorAll<HTMLElement>('.prose-body h2[id]'),
    ]
    setSections(headings.map(({ id, innerText }) => ({ id, text: innerText })))

    const mark = () => {
      const passed = headings.filter(
        heading => heading.getBoundingClientRect().top < innerHeight * 0.35
      )
      setActive((passed.at(-1) ?? headings[0])?.id ?? '')
    }
    mark()
    addEventListener('scroll', mark, { passive: true })
    return () => removeEventListener('scroll', mark)
  }, [])

  return (
    <nav
      aria-labelledby="toc-title"
      className="toc sticky top-[var(--header)] max-h-[calc(100vh-var(--header))] overflow-y-auto px-[var(--gutter)] py-14"
    >
      <h2 id="toc-title" className="mb-4 font-semibold">
        On this page
      </h2>
      <ul>
        {sections.map(({ id, text }) => (
          <li key={id}>
            <a
              href={`#${id}`}
              aria-current={id === active ? 'location' : undefined}
            >
              {text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export default TableOfContents
