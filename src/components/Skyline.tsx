'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import dynamic from 'next/dynamic'
import { usePathname } from 'next/navigation'
import type { City, Layout } from '@/scene/skyline'
import { paintPage } from './desk/paint'
import { model } from './model'

const SECONDS = 3
const DeskComputer = dynamic(() => import('./desk/DeskComputer'))

const APPROACH = 1.3 // seconds to go up to the desk's screen
const TURN = 0.16 // how far a model turns toward the pointer, in radians

const layoutFor = (pathname: string): Layout | null => {
  if (pathname === '/') return null
  // A post is for reading.
  if (pathname.startsWith('/posts/')) return null
  if (pathname === '/posts' || pathname.startsWith('/notes')) return 'posts'
  if (pathname === '/projects') return 'projects'
  if (pathname === '/about') return 'about'
  if (pathname === '/contact') return 'contact'
  return 'valley'
}

/** How tall the picture is on a phone. The typewriter's keys need the size. */
const phonePicture = (layout: Layout) => (layout === 'posts' ? 450 : 310)

/** Fills the space the page's title has, above the first ruled line. */
const fillTitle = (element: HTMLElement) => {
  const end = document
    .querySelector('.page-head')
    ?.getBoundingClientRect().bottom
  if (end === undefined) return
  const height = Math.min(640, end + scrollY - element.offsetTop)
  element.style.height = `${height}px`
}

/**
 * The city behind the page titles. It lives in the layout, so it's still there
 * when the page changes and rearranges itself for the new one. The homepage
 * has its own scene and a post has none, so there it waits out of sight.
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
  const shown = useRef(false)
  const waiting = useRef<(() => void) | null>(null)
  const [ready, setReady] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const display = useRef<HTMLDivElement>(null)
  /** How near the desk's screen we are, and where the scene was before. */
  const near = useRef({
    now: 0,
    aim: 0,
    home: { left: 0, bottom: 0, width: 0 },
  })
  const fit = useRef(() => {})
  const phone = useRef({ from: 310, to: 310 })
  const [desk, setDesk] = useState<'away' | 'moving' | 'there'>('away')

  /** Back on the page, at once. */
  const stay = useCallback(() => {
    near.current.now = near.current.aim = 0
    setDesk('away')
    dialog.current?.close()
    document.documentElement.style.overflow = ''
    if (root.current) fillTitle(root.current)
  }, [])

  useEffect(() => {
    const element = canvas.current
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (!element || calm.matches) return
    let gone = false

    const place = () => {
      const { width, height } = element.getBoundingClientRect()
      if (!width || !height || !city.current) return
      const { now, home } = near.current
      const step = now * now * (3 - 2 * now)
      // Going up to the desk, the canvas fills the window. The picture starts
      // where it was on the page, so nothing jumps.
      const box = now > 0 ? home : { left: 0, bottom: height, width }
      // The page fades away early on, and comes back last.
      element.style.setProperty('--near', String(Math.min(1, now * 4)))
      const wide = box.width >= 900
      const picture = wide
        ? Math.min(560, Math.max(380, box.width * 0.3))
        : phone.current.from +
          (phone.current.to - phone.current.from) *
            Math.min(1, move.current * 2)
      const toward = (from: number, to: number) => from + (to - from) * step
      city.current.resize(width, height, Math.min(devicePixelRatio, 2), {
        x: toward(box.left + box.width * (wide ? 0.74 : 0.53), width / 2),
        // Its foot runs off the bottom of the title's space.
        y: toward(box.bottom - picture * (wide ? 0.42 : 0.36), height / 2),
        height: toward(picture, height),
      })
      if (now > 0 && display.current) {
        const page = display.current.getBoundingClientRect()
        city.current.approach(step, page.width, page.height, height)
      } else city.current.approach(0, 16, 9, 9)
      city.current.draw(move.current, yaw.current.now * (1 - step))
    }
    fit.current = place
    const onResize = () =>
      root.current && !near.current.now && fillTitle(root.current)
    const resizes = new ResizeObserver(place)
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
      // The homepage has a scene already, and a phone shouldn't hold two.
      if (!shown.current && innerWidth < 900) {
        waiting.current = start
        return
      }
      city.current = createSkyline(element, innerWidth < 900, () =>
        wake.current()
      )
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
    shown.current = layout !== null
    if (shown.current) waiting.current?.()
    if (shown.current) waiting.current = null
  }, [layout])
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
    const sizes = phone.current
    sizes.from = sizes.to
    sizes.to = phonePicture(layout)
    let last = 0
    const tick = (now: number) => {
      frame.current = 0
      const step = Math.min(0.05, (now - last) / 1000)
      last = now
      move.current = Math.min(1, move.current + step / SECONDS)
      const turn = yaw.current
      turn.now += (turn.aim - turn.now) * (1 - Math.exp(-step * 5))
      const busy = city.current?.step(step)
      const zoom = near.current
      if (zoom.now !== zoom.aim) {
        const go = step / APPROACH
        zoom.now =
          zoom.aim > zoom.now
            ? Math.min(1, zoom.now + go)
            : Math.max(0, zoom.now - go * 1.4)
        if (zoom.now === 1) setDesk('there')
        if (zoom.now === 0) stay()
        fit.current()
      } else if (sizes.from !== sizes.to && move.current < 1) fit.current()
      else city.current?.draw(move.current, turn.now * (1 - zoom.now))
      if (
        busy ||
        move.current < 1 ||
        zoom.now !== zoom.aim ||
        (!zoom.now && Math.abs(turn.aim - turn.now) > 0.001)
      )
        request()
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
    const touch = (x: number, y: number, act: boolean) => {
      const box = canvas.current!.getBoundingClientRect()
      const hit = city.current?.touch(
        (x - box.left) / box.width,
        (y - box.top) / box.height,
        act
      )
      if (hit && act) wake.current()
      return !!hit
    }
    model.current = {
      press: (x, y) => touch(x, y, true),
      over: (x, y) => touch(x, y, false),
      type(key) {
        city.current?.type(key)
        wake.current()
      },
    }
    addEventListener('pointermove', onMove)
    return () => {
      removeEventListener('pointermove', onMove)
      wake.current = () => {}
      model.current = null
      cancelAnimationFrame(frame.current)
      frame.current = 0
    }
  }, [pathname, layout, ready, stay])

  /** Draws the desk's page, as it is now, on the monitor. */
  const paint = useCallback(() => {
    const page = display.current
    const screen = city.current?.screen()
    if (!page?.clientWidth || !screen) return
    const { width, height } = page.getBoundingClientRect()
    const [across, down] = screen.size
    // A phone's page is the left of the monitor. See approach().
    const full = Math.max(width, (height * across) / down)
    const sharp = Math.min(devicePixelRatio, 2, 2560 / full)
    screen.paint(
      Math.round(full * sharp),
      Math.round(((full * down) / across) * sharp),
      context => {
        context.scale(sharp, sharp)
        paintPage(context, page, full)
      }
    )
    wake.current()
  }, [])
  useEffect(() => {
    if (!ready || layout !== 'about') return
    let width = innerWidth
    const onResize = () => {
      // Not when a phone's toolbar comes and goes. Opening it paints it again.
      if (innerWidth !== width) paint()
      width = innerWidth
    }
    addEventListener('resize', onResize)
    return () => removeEventListener('resize', onResize)
  }, [ready, layout, paint])

  // The desk on the About page. Without the scene its screen just opens.
  useEffect(() => {
    const open = () => {
      if (!dialog.current || dialog.current.open) return
      const live = city.current && root.current?.dataset.live
      if (live && canvas.current)
        near.current.home = canvas.current.getBoundingClientRect()
      dialog.current.showModal()
      document.documentElement.style.overflow = 'hidden'
      setDesk(live ? 'moving' : 'there')
      if (!live) return
      paint()
      near.current.now = 0.0001
      near.current.aim = 1
      wake.current()
    }
    addEventListener('desk:open', open)
    return () => removeEventListener('desk:open', open)
  }, [paint])
  const leave = () => {
    if (city.current && near.current.now) {
      // It may be another file by now, or further down.
      paint()
      fit.current()
      setDesk('moving')
      near.current.aim = 0
      wake.current()
    } else stay()
  }
  // Leaving the page, by the back button, leaves the desk.
  useEffect(() => stay, [stay, pathname])

  return (
    <>
      <div
        ref={root}
        className="skyline"
        data-near={(desk !== 'away' && ready) || undefined}
        data-live={(ready && layout !== null) || undefined}
        aria-hidden="true"
      >
        <canvas ref={canvas} />
      </div>
      {layout === 'about' && (
        <dialog
          ref={dialog}
          className="desk"
          aria-label="My screen"
          data-there={desk === 'there' || undefined}
          // Some browsers close it on a second Escape, whatever we say.
          onClose={stay}
          onCancel={event => {
            event.preventDefault()
            leave()
          }}
          onClick={event => event.target === dialog.current && leave()}
        >
          <div ref={display} className="desk-screen">
            {(ready || desk !== 'away') && (
              <DeskComputer onClose={leave} onChange={paint} />
            )}
          </div>
        </dialog>
      )}
    </>
  )
}

export default Skyline
