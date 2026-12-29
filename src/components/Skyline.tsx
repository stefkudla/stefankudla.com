'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import type { City, Layout } from '@/scene/skyline'

const SECONDS = 2.1
const TURN = 0.16 // how far a model turns toward the pointer, in radians

const layoutFor = (pathname: string): Layout | null => {
  if (pathname === '/') return null
  if (pathname.startsWith('/posts/')) return 'post'
  if (pathname === '/posts' || pathname.startsWith('/notes')) return 'posts'
  if (pathname === '/projects') return 'projects'
  if (pathname === '/about') return 'about'
  if (pathname === '/contact') return 'contact'
  return 'valley'
}

/** Fills the space the page's title has, above the first ruled line. */
const fillTitle = (element: HTMLElement) => {
  const end =
    document.querySelector('.page-head')?.getBoundingClientRect().bottom ??
    document.querySelector('.post-facts')?.getBoundingClientRect().top
  if (end === undefined) return
  const height = Math.min(640, end + scrollY - element.offsetTop)
  element.style.height = `${height}px`
}

/**
 * The city behind the page titles. It lives in the layout, so it's still there
 * when the page changes and rearranges itself for the new one. The homepage
 * has its own scene, so there it waits out of sight.
 *
 * It's decoration that loads once the page is idle. With reduced motion on, or
 * without a graphics chip, it never appears and the titles stand alone.
 */
const Skyline: React.FC = () => {
  const pathname = usePathname()
  const layout = layoutFor(pathname)
  const root = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const city = useRef<City | null>(null)
  const move = useRef(1)
  const frame = useRef(0)
  const yaw = useRef({ now: 0, aim: 0 })
  const wake = useRef(() => {})
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const element = canvas.current
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (!element || calm.matches) return
    let gone = false

    const fit = () => {
      const { width, height } = element.getBoundingClientRect()
      if (!width || !height || !city.current) return
      const wide = width >= 900
      const picture = wide ? Math.min(560, Math.max(380, width * 0.3)) : 230
      city.current.resize(width, height, Math.min(devicePixelRatio, 2), {
        x: width * (wide ? 0.74 : 0.6),
        // Its foot runs off the bottom of the title's space.
        y: height - picture * (wide ? 0.42 : 0.36),
        height: picture,
      })
      city.current.draw(move.current, yaw.current.now)
    }
    const onResize = () => root.current && fillTitle(root.current)
    const resizes = new ResizeObserver(fit)
    const stop = () => {
      cancelAnimationFrame(frame.current)
      resizes.disconnect()
      city.current?.destroy()
      city.current = null
      setReady(false)
    }
    const start = async () => {
      const { createSkyline } = await import('@/scene/skyline')
      if (gone || calm.matches) return
      city.current = createSkyline(element, () => wake.current())
      if (!city.current) return
      resizes.observe(element)
      if (process.env.NODE_ENV === 'development')
        Object.assign(window, { skylineScene: city.current })
      setReady(true)
    }
    const onCalm = () => calm.matches && stop()

    if ('requestIdleCallback' in window)
      requestIdleCallback(start, { timeout: 2500 })
    else setTimeout(start, 700)
    calm.addEventListener('change', onCalm)
    addEventListener('resize', onResize)
    element.addEventListener('webglcontextlost', stop)
    return () => {
      gone = true
      calm.removeEventListener('change', onCalm)
      removeEventListener('resize', onResize)
      element.removeEventListener('webglcontextlost', stop)
      stop()
    }
  }, [])

  const arrived = useRef(false)
  useEffect(() => {
    if (!ready || !city.current) return
    if (root.current) fillTitle(root.current)
    if (!layout) {
      arrived.current = false
      return
    }
    // Fresh from the homepage, or a first visit, it starts as that valley.
    city.current.arrange(layout, arrived.current ? undefined : 'valley')
    arrived.current = true
    move.current = 0
    let last = 0
    const tick = (now: number) => {
      frame.current = 0
      const step = Math.min(0.05, (now - last) / 1000)
      last = now
      move.current = Math.min(1, move.current + step / SECONDS)
      const turn = yaw.current
      turn.now += (turn.aim - turn.now) * (1 - Math.exp(-step * 5))
      city.current?.draw(move.current, turn.now)
      if (move.current < 1 || Math.abs(turn.aim - turn.now) > 0.001) request()
    }
    const request = () => {
      frame.current ||= requestAnimationFrame(tick)
    }
    wake.current = () => {
      if (frame.current) return
      last = performance.now()
      request()
    }
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || scrollY > innerHeight) return
      yaw.current.aim = ((event.clientX / innerWidth) * 2 - 1) * TURN
      wake.current()
    }
    wake.current()
    addEventListener('pointermove', onMove)
    return () => {
      removeEventListener('pointermove', onMove)
      wake.current = () => {}
      cancelAnimationFrame(frame.current)
      frame.current = 0
    }
  }, [pathname, layout, ready])

  return (
    <div
      ref={root}
      className="skyline"
      data-live={(ready && layout !== null) || undefined}
      aria-hidden="true"
    >
      <canvas ref={canvas} />
    </div>
  )
}

export default Skyline
