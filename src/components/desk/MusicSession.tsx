'use client'

import { useEffect, useRef, useState } from 'react'
import { Play, Square } from 'lucide-react'
import {
  createPlayer,
  ROWS,
  STEPS,
  TRACKS,
  type Note,
  type Row,
} from './session'

/** A clip's notes, drawn small. */
const Clip: React.FC<{ row: Row; track: number }> = ({ row, track }) => {
  const marks: [number, number, number][] = []
  if (track === 0)
    [row.drums.hat, row.drums.snare, row.drums.kick].forEach((lane, y) =>
      [...lane].forEach(
        (hit, x) => hit === 'x' && marks.push([x, y * 4 + 1, 1])
      )
    )
  else {
    const notes = [row.bass, row.keys, row.lead][track - 1] as Note[]
    const pitches = notes.flatMap(([, , ...pitches]) => pitches)
    const low = Math.min(...pitches)
    const span = Math.max(1, Math.max(...pitches) - low)
    for (const [start, length, ...chord] of notes)
      for (const pitch of chord)
        marks.push([start, 10 - ((pitch - low) / span) * 9, length])
  }
  return (
    <svg viewBox={`0 0 ${STEPS} 12`} preserveAspectRatio="none" aria-hidden>
      {marks.map(([x, y, w]) => (
        <rect key={`${x} ${y}`} x={x} y={y} width={w - 0.2} height={1.3} />
      ))}
    </svg>
  )
}

/**
 * A session to play with, laid out the way music software does it: a column
 * for each track, a row for each kind of music. Nothing sounds until you
 * start it.
 */
const MusicSession: React.FC = () => {
  const [playing, setPlaying] = useState<(number | null)[]>([2, 2, 2, 2])
  const [on, setOn] = useState(false)
  const [tempo, setTempo] = useState(ROWS[2].tempo)
  const root = useRef<HTMLDivElement>(null)
  const position = useRef<HTMLSpanElement>(null)
  const player = useRef<ReturnType<typeof createPlayer> | null>(null)
  // The player reads these as it goes, so a change is heard at once.
  const clips = useRef<(number | null)[]>([...playing])
  const time = useRef({ now: ROWS[2].tempo, swing: ROWS[2].swing })

  const stop = () => {
    player.current?.stop()
    player.current = null
    setOn(false)
  }
  const start = () => {
    player.current ??= createPlayer(clips.current, time.current)
    setOn(true)
  }
  const change = (next: (number | null)[]) => {
    next.forEach((row, track) => (clips.current[track] = row))
    setPlaying(next)
  }
  const launch = (track: number, row: number) => {
    const off = on && playing[track] === row
    change(playing.map((now, i) => (i === track ? (off ? null : row) : now)))
    start()
  }
  const launchRow = (row: number) => {
    time.current.now = ROWS[row].tempo
    time.current.swing = ROWS[row].swing
    setTempo(ROWS[row].tempo)
    change(TRACKS.map(() => row))
    start()
  }

  useEffect(() => () => player.current?.stop(), [])
  useEffect(() => {
    if (!on) return
    let frame = 0
    const tick = () => {
      const step = player.current?.step() ?? 0
      root.current?.style.setProperty('--at', String(step / STEPS))
      if (position.current)
        position.current.textContent = `${Math.floor(step / 16) + 1}.${
          (Math.floor(step / 4) % 4) + 1
        }.${(step % 4) + 1}`
      frame = requestAnimationFrame(tick)
    }
    tick()
    return () => cancelAnimationFrame(frame)
  }, [on])

  return (
    <div ref={root} className="session" data-on={on || undefined}>
      <div className="session-bar">
        <button type="button" onClick={on ? stop : start}>
          {on ? <Square size={14} /> : <Play size={14} />}
          {on ? 'Stop' : 'Play'}
        </button>
        <span>{tempo} BPM</span>
        <span ref={position} aria-hidden>
          1.1.1
        </span>
        <p>
          The kinds of music I produced, a row for each. Press a clip, or a
          whole row. Your browser makes the sounds.
        </p>
      </div>
      <div className="session-grid">
        {TRACKS.map(name => (
          <div key={name} className="session-track">
            {name}
          </div>
        ))}
        <div className="session-track">Row</div>
        {ROWS.map((row, r) => (
          <div key={row.name} className="contents">
            {TRACKS.map((name, track) => (
              <button
                key={name}
                type="button"
                className="session-clip"
                data-track={track}
                aria-pressed={on && playing[track] === r}
                aria-label={`${row.name} ${name.toLowerCase()}`}
                onClick={() => launch(track, r)}
              >
                <Clip row={row} track={track} />
              </button>
            ))}
            <button
              type="button"
              className="session-row"
              onClick={() => launchRow(r)}
            >
              <Play size={12} aria-hidden />
              <span>
                {row.name}
                <small>{row.tempo} BPM</small>
              </span>
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

export default MusicSession
