'use client'

import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import type { DeskFile } from '@/app/desk-code/route'
import { LogoMark } from '../Logo'

type Props = {
  onClose: () => void
  /** When there's something new to see on the screen. */
  onChange: () => void
}

/** What's on the desk's screen: this site's own code. */
const DeskComputer: React.FC<Props> = ({ onClose, onChange }) => {
  const [files, setFiles] = useState<DeskFile[] | 'failed'>([])
  const [open, setOpen] = useState(0)

  useEffect(() => {
    fetch('/desk-code')
      .then(response => (response.ok ? response.json() : Promise.reject()))
      .then(setFiles)
      .catch(() => setFiles('failed'))
  }, [])
  useEffect(() => {
    if (files.length) void document.fonts.ready.then(onChange)
  }, [files, onChange])

  return (
    <>
      <div className="desk-menu">
        <LogoMark className="h-4 w-5" />
        <button type="button" className="desk-close" onClick={onClose}>
          <X size={16} aria-hidden />
          Back to the page
        </button>
      </div>
      {files === 'failed' ? (
        <p className="p-6">
          The code didn&apos;t load. It&apos;s all on{' '}
          <a
            className="text-link"
            href="https://github.com/stefkudla/stefankudla.com"
          >
            GitHub
          </a>
          .
        </p>
      ) : (
        <>
          <div className="editor-files">
            {files.map(({ path }, i) => (
              <button
                key={path}
                type="button"
                aria-pressed={open === i}
                onClick={() => setOpen(i)}
              >
                {path.split('/').pop()}
              </button>
            ))}
          </div>
          {files[open] && (
            <div
              key={open}
              className="editor-code"
              tabIndex={0}
              role="region"
              aria-label={files[open].path}
              dangerouslySetInnerHTML={{ __html: files[open].html }}
            />
          )}
        </>
      )}
    </>
  )
}

export default DeskComputer
