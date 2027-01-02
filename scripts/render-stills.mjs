/**
 * Photographs the homepage's 3D scene and the About page's career for public/images/stage. Those stills
 * are what people see before the scene starts, with reduced motion on, and
 * without a graphics chip. Run it again whenever src/scene changes.
 *
 * It needs the dev server, Chrome, and Playwright, which isn't a dependency:
 *
 *   bun run dev
 *   npx -p playwright-core node scripts/render-stills.mjs
 *
 * On a machine without a graphics chip, add SOFTWARE=1. The scene refuses to
 * run there for visitors; this tells it the renderer is something else.
 */
import sharp from 'sharp'

const { chromium } = await import(process.env.PLAYWRIGHT ?? 'playwright-core')
const base = process.argv[2] ?? 'http://localhost:3000'
const height = 800

const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-gpu', '--ignore-gpu-blocklist'],
})
const page = await browser.newPage()
if (process.env.SOFTWARE) {
  await page.addInitScript(() => {
    const { getContext } = HTMLCanvasElement.prototype
    HTMLCanvasElement.prototype.getContext = function (kind, options) {
      return getContext.call(this, kind, {
        ...options,
        failIfMajorPerformanceCaveat: false,
      })
    }
    const { getParameter } = WebGL2RenderingContext.prototype
    WebGL2RenderingContext.prototype.getParameter = function (name) {
      const UNMASKED_RENDERER = 0x9246
      return name === UNMASKED_RENDERER
        ? 'still'
        : getParameter.call(this, name)
    }
  })
}

/**
 * Photographs a page's scene once for each panel. A phone shows only the
 * middle, and stands somewhere else for some of them, so it has its own.
 */
const photograph = async (path, name, phone) => {
  const width = phone ? 1040 : 2080
  await page.setViewportSize(
    phone ? { width: 390, height: 844 } : { width: 1280, height: 720 }
  )
  await page.goto(base + path)
  await page.waitForFunction(() => window.stageScene, null, { timeout: 20_000 })
  // The scene builds a model a frame, so give it time to build them all.
  await page.waitForTimeout(3000)
  const panels = await page.locator('[data-panel]').count()
  for (let act = 0; act < panels; act++) {
    const picture = await page.evaluate(
      ([act, width, height]) => {
        const scene = window.stageScene
        // Drawn at twice the size, then scaled down for smooth edges.
        scene.resize(width, height, 2, { x: width / 2, y: height / 2, height })
        scene.draw({
          act,
          time: 0,
          pointer: { x: 0, y: 0, weight: 0 },
        })
        return document.querySelector('.stage canvas').toDataURL('image/png')
      },
      [act, width, height]
    )
    const { size } = await sharp(Buffer.from(picture.split(',')[1], 'base64'))
      .resize(width, height)
      .flatten({ background: '#05070f' })
      .webp({ quality: 74, effort: 6 })
      .toFile(`public/images/stage/${phone ? 'phone/' : ''}${name(act)}.webp`)
    console.log(name(act), `${Math.round(size / 1024)} KB`)
  }
}
for (const phone of [false, true]) {
  await photograph(
    '/',
    act => ['mark', 'waveform', 'card', 'studio'][act],
    phone
  )
  await photograph('/about', act => `career-${act}`, phone)
}
await browser.close()
