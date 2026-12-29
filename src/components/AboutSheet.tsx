'use client'

import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import Image from 'next/image'
import { DitherShader } from '@/components/ui/dither-shader'
import { PERSON } from '@/lib/profile'
import { Bio, WorkHistory } from './About'

const DISMISS_PULL = 110 // pixels

/** The About drawer. A native dialog, so Escape, focus and the page behind it are the browser's job. */
const AboutSheet: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const dialog = useRef<HTMLDialogElement>(null)
  const pullFrom = useRef<number | null>(null)
  const [revealed, setRevealed] = useState(false)

  useEffect(() => {
    const element = dialog.current
    element?.showModal()
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.documentElement.style.overflow = ''
    }
  }, [])

  /** Unmounts once it has slid away, or straight away if it doesn't slide. */
  const onClosed = () => {
    const element = dialog.current
    const sliding = element?.getAnimations() ?? []
    Promise.allSettled(sliding.map(slide => slide.finished)).then(onClose)
  }

  const pull = (distance: number | null) => {
    const element = dialog.current
    if (!element) return
    if (distance === null) {
      element.style.removeProperty('--pull')
      delete element.dataset.pulling
    } else {
      element.style.setProperty('--pull', `${Math.max(0, distance)}px`)
      element.dataset.pulling = ''
    }
  }

  return (
    <dialog
      ref={dialog}
      className="drawer"
      aria-labelledby="about-drawer-title"
      onClose={onClosed}
      onClick={event => {
        if (event.target === dialog.current) dialog.current?.close()
      }}
    >
      <div
        className="drawer-bar border-b border-line"
        onPointerDown={event => {
          if ((event.target as Element).closest('button')) return
          pullFrom.current = event.clientY
          event.currentTarget.setPointerCapture(event.pointerId)
        }}
        onPointerMove={event => {
          if (pullFrom.current !== null) pull(event.clientY - pullFrom.current)
        }}
        onPointerUp={event => {
          if (pullFrom.current === null) return
          const distance = event.clientY - pullFrom.current
          pullFrom.current = null
          pull(null)
          if (distance > DISMISS_PULL) dialog.current?.close()
        }}
        onPointerCancel={() => {
          pullFrom.current = null
          pull(null)
        }}
      >
        <div className="sheet flex items-center justify-between py-3 px-[var(--gutter)]">
          <h2 id="about-drawer-title" className="heading">
            About Stefan
          </h2>
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            className="grid h-11 w-11 place-items-center border border-line hover:bg-back-subtle"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>
      </div>

      <div
        className="flex-1 overflow-y-auto overscroll-contain"
        onScroll={event => {
          if (event.currentTarget.scrollTop > 8) setRevealed(true)
        }}
      >
        <div className="sheet grid gap-10 px-[var(--gutter)] py-10 md:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] lg:gap-16">
          <div
            className="relative aspect-[3/4] overflow-hidden"
            onPointerEnter={() => setRevealed(true)}
          >
            <DitherShader
              src="/_next/image?url=%2Fimages%2Fsk-portrait-min.jpg&w=640&q=75"
              gridSize={3}
              ditherMode="bayer"
              colorMode="duotone"
              primaryColor="#05070f"
              secondaryColor="#7ba6ff"
              threshold={0.5}
              className="absolute inset-0 h-full w-full"
            />
            <Image
              src={PERSON.portrait}
              alt="Portrait of Stefan Kudla"
              fill
              sizes="(min-width: 768px) 320px, 100vw"
              className="object-cover transition-[clip-path] duration-700"
              style={{ clipPath: revealed ? 'inset(0)' : 'inset(0 0 100% 0)' }}
            />
          </div>
          <Bio />
        </div>
        <div className="border-t border-line">
          <div className="sheet">
            <h3 className="heading px-[var(--gutter)] pb-6 pt-10">
              Work history
            </h3>
            <WorkHistory />
          </div>
        </div>
      </div>
    </dialog>
  )
}

export default AboutSheet
