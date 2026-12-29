'use client'

import { useState } from 'react'
import { PERSON } from '@/lib/profile'
import { LogoMark } from './Logo'

/** A payment card that leans toward the pointer and turns over when pressed. */
const ContactCard: React.FC = () => {
  const [flipped, setFlipped] = useState(false)

  const lean = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse') return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const box = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - box.left) / box.width - 0.5
    const y = (event.clientY - box.top) / box.height - 0.5
    event.currentTarget.style.setProperty('--turn', `${x * 38}deg`)
    event.currentTarget.style.setProperty('--tip', `${y * -26}deg`)
  }
  const rest = (event: React.PointerEvent<HTMLDivElement>) => {
    event.currentTarget.style.removeProperty('--turn')
    event.currentTarget.style.removeProperty('--tip')
  }

  return (
    <div className="pay-card-scene" onPointerMove={lean} onPointerLeave={rest}>
      <button
        type="button"
        className="pay-card"
        aria-pressed={flipped}
        aria-label="Turn the card over"
        onClick={() => setFlipped(!flipped)}
      >
        {[-1, -2, -3, -4, -5].map(z => (
          <span
            key={z}
            className="pay-edge"
            style={{ transform: `translateZ(${z}px)` }}
          />
        ))}
        <span className="pay-face">
          <LogoMark oneColor className="pay-card-mark" />
          <span className="pay-chip" />
          <span className="pay-name">
            <span className="heading block">{PERSON.name}</span>
            <span className="block text-sm sm:text-base">
              {PERSON.jobTitle}
            </span>
          </span>
        </span>
        <span className="pay-face pay-back" style={{ transform: 'rotateY(180deg) translateZ(6px)' }}>
          <span className="pay-stripe" />
          <span className="pay-sign truncate font-semibold">
            {PERSON.email}
          </span>
          <span className="pay-name">
            {PERSON.locality}, {PERSON.region}
          </span>
        </span>
      </button>
    </div>
  )
}

export default ContactCard
