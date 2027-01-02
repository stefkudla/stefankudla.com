'use client'

import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import type { Work } from '@/lib/profile'
import type { Frame, Placement, Scene } from '@/scene/renderer'

const SMALL = 900 // narrower than this, it's laid out for a phone
const PIXELS = 3_600_000 // the most the canvas draws, whatever the screen

/**
 * Runs a 3D scene behind its panels: the homepage's, or with `jobs`, the
 * career on the About page.
 *
 * The server HTML is already finished: every panel carries a still of its
 * moment. Once the page is idle this fades a canvas in over the first still
 * and lets the scroll move the scene from one panel's moment to the next. The
 * stills stay, and three.js is never downloaded, for someone who asked for
 * less motion. Without a graphics chip the stills stay too.
 *
 * It draws only while it's on screen, and the button stops everything that
 * moves by itself.
 */
const Stage: React.FC<{ children: React.ReactNode; jobs?: Work[] }> = ({
  children,
  jobs,
}) => {
  const root = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const playing = useRef(true)
  const wake = useRef<() => void>(() => {})
  const [live, setLive] = useState(false)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
    let stop: (() => void) | undefined
    let unmounted = false

    const start = async () => {
      const small = innerWidth < SMALL
      const create = jobs
        ? await import('@/scene/career').then(
            ({ createCareer }) =>
              (canvas: HTMLCanvasElement) =>
                createCareer(canvas, jobs, small)
          )
        : await import('@/scene/stage').then(
            ({ createScene }) =>
              (canvas: HTMLCanvasElement) =>
                createScene(canvas, small ? 28 : 32, small)
          )
      if (unmounted || calm.matches || stop) return
      if (!root.current || !canvas.current) return
      const scene = create(canvas.current)
      if (!scene) return
      stop = run(root.current, canvas.current, scene, playing, wake, () =>
        setLive(false)
      )
      setLive(true)
    }

    const whenIdle = () => {
      if (calm.matches) return
      if ('requestIdleCallback' in window) {
        requestIdleCallback(start, { timeout: 2500 })
      } else {
        setTimeout(start, 700)
      }
    }
    const onCalm = () => {
      if (!calm.matches) return
      stop?.()
      setLive(false)
    }

    if (document.readyState === 'complete') whenIdle()
    else window.addEventListener('load', whenIdle, { once: true })
    calm.addEventListener('change', onCalm)
    return () => {
      unmounted = true
      window.removeEventListener('load', whenIdle)
      calm.removeEventListener('change', onCalm)
      stop?.()
    }
    // The jobs come from the build and never change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const toggle = () => {
    playing.current = paused
    setPaused(!paused)
    wake.current()
  }

  return (
    <div ref={root} className="stage" data-live={live || undefined}>
      <div className="stage-view">
        <canvas ref={canvas} aria-hidden="true" />
        <i className="stage-place" data-place />
        {live && (
          <button
            type="button"
            className="stage-toggle"
            onClick={toggle}
            aria-label={paused ? 'Play the animation' : 'Pause the animation'}
          >
            {paused ? <Play size={16} /> : <Pause size={16} />}
          </button>
        )}
      </div>
      <div className="stage-panels">{children}</div>
    </div>
  )
}

const run = (
  root: HTMLElement,
  canvas: HTMLCanvasElement,
  scene: Scene,
  playing: React.RefObject<boolean>,
  wake: React.RefObject<() => void>,
  onLost: () => void
) => {
  const panels = [...root.querySelectorAll<HTMLElement>('[data-panel]')]
  // The picture starts where the first still is, and then moves to its place.
  const still = root.querySelector<HTMLElement>('[data-still]')
  const place = root.querySelector<HTMLElement>('[data-place]')
  let first: Placement | undefined
  let rest: Placement | undefined
  // A phone has no pixels to lose, but it's warm in the hand: what moves by
  // itself there gets every other frame, and all of them while you scroll.
  const touch = matchMedia('(pointer: coarse)').matches
  const least = touch ? 1.5 : 1
  let skipped = false
  const state: Frame = {
    act: 0,
    time: 0,
    pointer: { x: 0, y: 0, weight: 0 },
  }
  const aim = { act: 0, x: 0, y: 0, weight: 0 }
  let frame = 0
  let last = 0
  let onScreen = true
  let ratio = 1
  let slow = 0

  const tick = (now: number) => {
    frame = 0
    const step = Math.min(0.05, (now - last) / 1000)
    last = now
    if (playing.current) state.time += step
    const follow = 1 - Math.exp(-step * 7)
    state.act += (aim.act - state.act) * follow
    state.pointer.x += (aim.x - state.pointer.x) * follow * 0.6
    state.pointer.y += (aim.y - state.pointer.y) * follow * 0.6
    state.pointer.weight += (aim.weight - state.pointer.weight) * follow
    const settling =
      Math.abs(aim.act - state.act) > 0.0005 ||
      Math.abs(aim.x - state.pointer.x) > 0.002 ||
      Math.abs(aim.weight - state.pointer.weight) > 0.005
    skipped = touch && !settling && !skipped && playing.current
    if (!skipped) {
      frameIt()
      scene.draw(state)
    }

    // A chip that can't hold about 40 frames a second gets fewer pixels.
    slow = step > 0.026 ? slow + 1 : Math.max(0, slow - 1)
    if (slow > 40 && ratio > least) {
      ratio = least
      slow = 0
      fit()
    }

    if (playing.current || settling) request()
  }
  const request = () => {
    if (!frame && onScreen) frame = requestAnimationFrame(tick)
  }
  const resume = () => {
    if (frame) return
    last = performance.now()
    request()
  }
  wake.current = resume

  /**
   * An act is reached when its panel fills the screen, and starts when the one
   * before it did. On a phone that one is shorter than the screen can be, and
   * the first act has to be at rest before anyone scrolls.
   */
  const onScroll = () => {
    // Not the window's height, which changes as a phone's toolbar goes away.
    const height = canvas.clientHeight
    let act = 0
    for (let i = 1; i < panels.length; i++) {
      const { top } = panels[i].getBoundingClientRect()
      const far = Math.min(height, panels[i - 1].offsetHeight)
      act += Math.min(1, Math.max(0, 1 - top / far))
    }
    aim.act = act
    resume()
  }

  /** Puts the picture where it belongs in this act. */
  const frameIt = () => {
    if (!first || !rest) return
    const t = Math.min(1, state.act)
    const step = t * t * (3 - 2 * t)
    const between = (key: keyof Placement) =>
      first![key] + (rest![key] - first![key]) * step
    scene.resize(canvas.clientWidth, canvas.clientHeight, ratio, {
      x: between('x'),
      y: between('y'),
      height: between('height'),
    })
  }
  function fit() {
    if (!still || !place || !canvas.clientHeight) return
    const within = (element: HTMLElement, box: DOMRect): Placement => {
      const picture = element.getBoundingClientRect()
      return {
        x: picture.left - box.left + picture.width / 2,
        y: picture.top - box.top + picture.height / 2,
        height: picture.height,
      }
    }
    first = within(still, panels[0].getBoundingClientRect())
    rest = within(place, canvas.getBoundingClientRect())
    frameIt()
    scene.draw(state)
  }
  const measure = () => {
    const { width, height } = canvas.getBoundingClientRect()
    ratio = Math.min(devicePixelRatio, 2, Math.sqrt(PIXELS / (width * height)))
    fit()
  }

  const onMove = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return
    aim.x = (event.clientX / innerWidth) * 2 - 1
    aim.y = (event.clientY / innerHeight) * 2 - 1
    aim.weight = 1
    resume()
  }
  const onLeave = () => {
    aim.x = aim.y = aim.weight = 0
    resume()
  }

  const resizes = new ResizeObserver(measure)
  resizes.observe(canvas)
  const sights = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting
    if (onScreen) resume()
  })
  sights.observe(root)
  addEventListener('scroll', onScroll, { passive: true })
  root.addEventListener('pointermove', onMove)
  root.addEventListener('pointerleave', onLeave)
  // A phone short of memory can take the canvas away. The stills are under it.
  canvas.addEventListener('webglcontextlost', onLost)

  measure()
  onScroll()
  state.act = aim.act

  if (process.env.NODE_ENV === 'development') {
    // scripts/render-stills.mjs photographs the scene through this.
    Object.assign(window, { stageScene: scene })
  }

  return () => {
    cancelAnimationFrame(frame)
    onScreen = false
    resizes.disconnect()
    sights.disconnect()
    removeEventListener('scroll', onScroll)
    root.removeEventListener('pointermove', onMove)
    root.removeEventListener('pointerleave', onLeave)
    canvas.removeEventListener('webglcontextlost', onLost)
    scene.destroy()
    // A phone keeps few of these, so it goes back now and not at some point.
    setTimeout(() => {
      if (!canvas.isConnected)
        canvas
          .getContext('webgl2')
          ?.getExtension('WEBGL_lose_context')
          ?.loseContext()
    })
  }
}

export default Stage
