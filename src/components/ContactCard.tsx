'use client'

import { useState } from 'react'
import { CARD, cardWave } from '@/lib/card'
import { PERSON } from '@/lib/profile'
import { LogoMark } from './Logo'

const { width, height } = CARD
const WAVE = cardWave()
  .map(({ x, tall }) => {
    const top = ((height - tall) / 2).toFixed(2)
    return `M${x.toFixed(2)} ${top}h.17v${tall.toFixed(2)}h-.17z`
  })
  .join('')

/**
 * The payment card from the homepage, in the same print: the song across it,
 * the chip, tap to pay and the mark. It leans toward the pointer and turns over
 * when pressed.
 */
const ContactCard: React.FC = () => {
  const [flipped, setFlipped] = useState(false)

  const lean = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse') return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const box = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - box.left) / box.width - 0.5
    const y = (event.clientY - box.top) / box.height - 0.5
    event.currentTarget.style.setProperty('--turn', `${x * 24}deg`)
    event.currentTarget.style.setProperty('--tip', `${y * -18}deg`)
    event.currentTarget.style.setProperty('--sheen', `${x * 90}%`)
  }
  const rest = (event: React.PointerEvent<HTMLDivElement>) => {
    for (const name of ['--turn', '--tip', '--sheen'])
      event.currentTarget.style.removeProperty(name)
  }

  return (
    <div className="pay-card-scene" onPointerMove={lean} onPointerLeave={rest}>
      <span className="pay-shadow" />
      <button
        type="button"
        className="pay-card"
        aria-pressed={flipped}
        aria-label="Turn the card over"
        onClick={() => setFlipped(!flipped)}
      >
        {[0, 1, 2, 3, 4].map(z => (
          <span
            key={z}
            className="pay-edge"
            style={{ transform: `translateZ(${z - 2}px)` }}
          />
        ))}
        <span className="pay-face">
          <svg viewBox={`0 0 ${width} ${height}`} className="pay-print">
            <path d={WAVE} fill="#0f4be0" />
            <rect
              x="2.85"
              y="5.49"
              width="3.1"
              height="2.4"
              rx=".42"
              fill="url(#pay-chip)"
            />
            <path
              d="M2.85 6.29h1m2.1 0h-1M2.85 7.09h1m2.1 0h-1M4.4 5.49v.55m0 1.3v.55M4.1 6.04h.6a.25.25 0 0 1 .25.25v.8a.25.25 0 0 1-.25.25h-.6a.25.25 0 0 1-.25-.25v-.8a.25.25 0 0 1 .25-.25z"
              fill="none"
              stroke="#5d6b92"
              strokeWidth=".075"
            />
            <path
              d="M6.85 6.32a.55.55 0 0 1 0 .75M7.18 6.01a1 1 0 0 1 0 1.36M7.51 5.7a1.45 1.45 0 0 1 0 1.98"
              fill="none"
              stroke="#fff"
              strokeWidth=".17"
              strokeLinecap="round"
            />
            <defs>
              <linearGradient id="pay-chip" x2="1" y2="1">
                <stop stopColor="#fff" />
                <stop offset=".5" stopColor="#d3dcf2" />
                <stop offset="1" stopColor="#f1f5ff" />
              </linearGradient>
            </defs>
          </svg>
          <span className="pay-name">{PERSON.name}</span>
          <LogoMark oneColor className="pay-mark" />
        </span>
        <span className="pay-face pay-back">
          <span className="pay-stripe" />
          <span className="pay-sign">{PERSON.email}</span>
          <span className="pay-small">
            {PERSON.jobTitle}
            <br />
            {PERSON.locality}, {PERSON.region}
          </span>
          <LogoMark oneColor className="pay-mark" />
        </span>
      </button>
    </div>
  )
}

export default ContactCard
