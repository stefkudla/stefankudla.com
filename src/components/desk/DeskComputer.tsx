'use client'

import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import type { DeskFile } from '@/app/desk-code/route'
import { LogoMark } from '../Logo'
import MusicSession from './MusicSession'

const APPS = ['Code', 'Music'] as const

/** What's on the desk's screen: this site's code, and a music session. */
const DeskComputer: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [app, setApp] = useState<typeof APPS[number]>('Code')
  const [files, setFiles] = useState<DeskFile[] | 'failed'>([])
  const [open, setOpen] = useState(0)

  useEffect(() => {
    fetch('/desk-code')
      .then(response => (response.ok ? response.json() : Promise.reject()))
      .then(setFiles)
      .catch(() => setFiles('failed'))
  }, [])

  return (
    <>
      <div className="desk-menu">
        <LogoMark className="h-4 w-5" />
        {APPS.map(name => (
          <button
            key={name}
            type="button"
            aria-pressed={app === name}
            onClick={() => setApp(name)}
          >
            {name}
          </button>
        ))}
        <button type="button" className="desk-close" onClick={onClose}>
          <X size={16} aria-hidden />
          Back to the page
        </button>
      </div>
      <div className="desk-app editor" hidden={app !== 'Code'}>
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
      </div>
      {/* It stays, so the music plays on while you read the code. */}
      <div className="desk-app" hidden={app !== 'Music'}>
        <MusicSession />
      </div>
    </>
  )
}

export default DeskComputer
