/**
 * The music on the desk: a row for each kind, and a clip on each track. Every
 * note is played by the browser's own oscillators, so there are no recordings
 * to download. All of it is in A minor, so any clip goes with any other.
 */

/** When it starts and how long it lasts, in sixteenths, and its notes. */
export type Note = [start: number, length: number, ...pitches: number[]]
/** Drums are written a sixteenth at a time: x is a hit. */
type Drums = { kick: string; snare: string; hat: string }

export const STEPS = 32
export const TRACKS = ['Drums', 'Bass', 'Keys', 'Lead'] as const

export type Row = {
  name: string
  tempo: number
  /** How late every second sixteenth is, as a share of one. */
  swing: number
  drums: Drums
  bass: Note[]
  wobble?: boolean
  keys: Note[]
  lead: Note[]
}

export const ROWS: Row[] = [
  {
    name: 'Hip hop',
    tempo: 88,
    swing: 0.28,
    drums: {
      kick: 'x......x..x.....x..x...x..x.....',
      snare: '....x.......x.......x.......x..x',
      hat: 'x.x.x.x.x.x.x.xxx.x.x.x.x.x.x.x.',
    },
    bass: [
      [0, 5, 33],
      [7, 2, 33],
      [10, 4, 36],
      [16, 5, 29],
      [23, 2, 29],
      [26, 4, 31],
    ],
    keys: [
      [0, 6, 57, 60, 64, 67],
      [10, 4, 57, 60, 64],
      [16, 6, 53, 57, 60, 64],
      [26, 4, 55, 59, 62],
    ],
    lead: [
      [4, 2, 76],
      [7, 1, 74],
      [8, 4, 72],
      [20, 2, 69],
      [23, 1, 72],
      [24, 5, 74],
    ],
  },
  {
    name: 'R&B',
    tempo: 72,
    swing: 0.18,
    drums: {
      kick: 'x.....x...x.....x.....x..x......',
      snare: '....x.......x.......x.......x...',
      hat: 'x.xxx.x.x.xxx.x.x.xxx.x.x.x.xxxx',
    },
    bass: [
      [0, 6, 29],
      [6, 3, 36],
      [10, 5, 31],
      [16, 8, 33],
      [25, 3, 31],
      [28, 3, 28],
    ],
    keys: [
      [0, 9, 53, 57, 60, 64, 67],
      [10, 6, 55, 59, 62, 65],
      [16, 15, 57, 60, 64, 67, 71],
    ],
    lead: [
      [2, 3, 72],
      [6, 4, 76],
      [12, 3, 74],
      [18, 2, 72],
      [20, 2, 71],
      [22, 7, 67],
    ],
  },
  {
    name: 'House',
    tempo: 124,
    swing: 0.06,
    drums: {
      kick: 'x...x...x...x...x...x...x...x...',
      snare: '....x.......x.......x.......x...',
      hat: '..x...x...x...x...x...x...x..xx.',
    },
    bass: [
      [2, 1, 33],
      [6, 1, 33],
      [10, 1, 45],
      [14, 1, 33],
      [18, 1, 29],
      [22, 1, 29],
      [26, 1, 31],
      [30, 1, 43],
    ],
    keys: [
      [0, 2, 57, 60, 64, 67],
      [3, 2, 57, 60, 64, 67],
      [6, 3, 57, 60, 64, 67],
      [11, 2, 57, 60, 64, 67],
      [16, 2, 53, 57, 60, 64],
      [19, 2, 53, 57, 60, 64],
      [22, 3, 55, 59, 62, 65],
      [27, 2, 55, 59, 62, 65],
    ],
    lead: [
      [0, 1, 81],
      [3, 1, 79],
      [6, 1, 76],
      [8, 1, 81],
      [11, 1, 79],
      [14, 1, 84],
      [16, 1, 81],
      [19, 1, 77],
      [22, 1, 76],
      [24, 1, 79],
      [27, 1, 74],
      [30, 1, 76],
    ],
  },
  {
    name: 'Dubstep',
    tempo: 140,
    swing: 0,
    drums: {
      kick: 'x.........x.....x..x......x.....',
      snare: '........x...............x.......',
      hat: 'x..x..x.x..x..x.x..x..x.x.xxx.x.',
    },
    wobble: true,
    bass: [
      [0, 7, 33],
      [8, 7, 33],
      [16, 7, 29],
      [24, 3, 31],
      [28, 3, 28],
    ],
    keys: [
      [0, 15, 45, 57, 64],
      [16, 8, 41, 57, 60],
      [24, 7, 43, 55, 62],
    ],
    lead: [
      [0, 2, 81],
      [6, 2, 76],
      [12, 3, 72],
      [18, 2, 77],
      [22, 2, 76],
      [28, 3, 71],
    ],
  },
]

const hertz = (pitch: number) => 440 * 2 ** ((pitch - 69) / 12)

/** Plays whichever clips are on. `playing` holds a row for each track. */
export const createPlayer = (
  playing: (number | null)[],
  tempo: { now: number; swing: number }
) => {
  // An iPhone's silent switch mutes web pages, unless they say they play music.
  const { audioSession } = navigator as Navigator & {
    audioSession?: { type: string }
  }
  if (audioSession) audioSession.type = 'playback'
  const context = new AudioContext()
  void context.resume()
  const out = context.createDynamicsCompressor()
  const volume = context.createGain()
  volume.gain.value = 0.55
  volume.connect(out).connect(context.destination)

  const echo = context.createDelay(1)
  const again = context.createGain()
  again.gain.value = 0.32
  echo.connect(again).connect(echo)
  echo.connect(volume)

  const noise = context.createBuffer(
    1,
    context.sampleRate / 2,
    context.sampleRate
  )
  const samples = noise.getChannelData(0)
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1

  /** A gain that jumps to `level` and dies away over `length` seconds. */
  const hit = (at: number, level: number, length: number) => {
    const gain = context.createGain()
    gain.gain.setValueAtTime(level, at)
    gain.gain.exponentialRampToValueAtTime(0.001, at + length)
    gain.connect(volume)
    return gain
  }
  const hiss = (
    at: number,
    level: number,
    length: number,
    type: BiquadFilterType,
    frequency: number
  ) => {
    const source = context.createBufferSource()
    source.buffer = noise
    const filter = context.createBiquadFilter()
    filter.type = type
    filter.frequency.value = frequency
    source.connect(filter).connect(hit(at, level, length))
    source.start(at)
    source.stop(at + length)
  }
  const thump = (
    at: number,
    level: number,
    length: number,
    from: number,
    to: number
  ) => {
    const drum = context.createOscillator()
    drum.frequency.setValueAtTime(from, at)
    drum.frequency.exponentialRampToValueAtTime(to, at + length * 0.4)
    drum.connect(hit(at, level, length))
    drum.start(at)
    drum.stop(at + length)
  }

  const tone = (
    at: number,
    length: number,
    pitch: number,
    {
      type,
      level,
      bright,
      attack = 0.006,
      wobble = 0,
      delayed = false,
    }: {
      type: OscillatorType
      level: number
      bright: number
      attack?: number
      wobble?: number
      delayed?: boolean
    }
  ) => {
    const filter = context.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = bright
    filter.Q.value = wobble ? 7 : 1
    const gain = context.createGain()
    const end = at + length
    gain.gain.setValueAtTime(0, at)
    gain.gain.linearRampToValueAtTime(level, at + attack)
    gain.gain.setTargetAtTime(level * 0.6, at + attack, 0.2)
    gain.gain.setTargetAtTime(0, end, 0.04)
    filter.connect(gain).connect(volume)
    if (delayed) gain.connect(echo)
    for (const detune of [-5, 5]) {
      const voice = context.createOscillator()
      voice.type = type
      voice.frequency.value = hertz(pitch)
      voice.detune.value = detune
      voice.connect(filter)
      voice.start(at)
      voice.stop(end + 0.3)
    }
    if (wobble) {
      const shake = context.createOscillator()
      const depth = context.createGain()
      shake.frequency.value = wobble
      depth.gain.value = bright * 0.8
      shake.connect(depth).connect(filter.frequency)
      shake.start(at)
      shake.stop(end + 0.3)
    }
  }

  const play = (step: number, at: number, sixteenth: number) => {
    const [drums, bass, keys, lead] = playing.map(row =>
      row === null ? undefined : ROWS[row]
    )
    if (drums) {
      const { kick, snare, hat } = drums.drums
      if (kick[step] === 'x') thump(at, 1, 0.34, 150, 44)
      if (snare[step] === 'x') {
        hiss(at, 0.5, 0.19, 'bandpass', 1900)
        thump(at, 0.4, 0.12, 240, 150)
      }
      if (hat[step] === 'x') hiss(at, 0.16, 0.05, 'highpass', 7800)
    }
    const each = (
      notes: Note[] | undefined,
      sound: (pitch: number, length: number) => void
    ) => {
      for (const [start, length, ...pitches] of notes ?? [])
        if (start === step)
          for (const pitch of pitches) sound(pitch, length * sixteenth * 0.92)
    }
    each(bass?.bass, (pitch, length) =>
      tone(at, length, pitch, {
        type: bass?.wobble ? 'sawtooth' : 'triangle',
        level: bass?.wobble ? 0.24 : 0.42,
        bright: bass?.wobble ? 620 : 520,
        wobble: bass?.wobble ? 1 / (sixteenth * 2) : 0,
      })
    )
    each(keys?.keys, (pitch, length) =>
      tone(at, length, pitch, {
        type: 'triangle',
        level: 0.075,
        bright: 1700,
        attack: 0.015,
      })
    )
    each(lead?.lead, (pitch, length) =>
      tone(at, length, pitch, {
        type: 'square',
        level: 0.035,
        bright: 2300,
        delayed: true,
      })
    )
  }

  let step = 0
  let next = context.currentTime + 0.06
  /** What's been handed to the speakers, for showing where the music is. */
  const queue: { step: number; at: number }[] = []
  let shown = 0
  const ahead = () => {
    while (next < context.currentTime + 0.14) {
      const sixteenth = 60 / tempo.now / 4
      echo.delayTime.value = Math.min(1, sixteenth * 3)
      const late = step % 2 ? tempo.swing * sixteenth : 0
      play(step, next + late, sixteenth)
      queue.push({ step, at: next + late })
      step = (step + 1) % STEPS
      next += sixteenth
    }
  }
  ahead()
  const timer = setInterval(ahead, 30)

  return {
    /** The sixteenth you can hear now. */
    step() {
      while (queue.length && queue[0].at <= context.currentTime)
        shown = queue.shift()!.step
      return shown
    },
    stop() {
      clearInterval(timer)
      volume.gain.setTargetAtTime(0, context.currentTime, 0.02)
      if (audioSession) audioSession.type = 'auto'
      setTimeout(() => context.close(), 150)
    },
  }
}
