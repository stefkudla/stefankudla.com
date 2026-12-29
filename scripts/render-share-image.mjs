/**
 * Makes public/images/stefan_kudla_ogImage.jpg, the card people see when a
 * page is shared: the logo over the homepage's first still. Run it again when
 * the logo or public/images/stage/mark.webp changes.
 *
 * It needs the dev server, for the font, and Chrome and Playwright:
 *
 *   bun run dev
 *   npx -p playwright-core node scripts/render-share-image.mjs
 */
import fs from 'node:fs'

const { chromium } = await import(process.env.PLAYWRIGHT ?? 'playwright-core')
const base = process.argv[2] ?? 'http://localhost:3000'
const name = fs.readFileSync('design/logo/name-on-dark.svg', 'utf8')

const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
await page.goto(`${base}/contact`)
await page.evaluate(name => {
  document.body.innerHTML = `
    <div style="position:fixed;inset:0;z-index:99;background:#05070f;overflow:hidden">
      <img src="/images/stage/mark.webp" alt="" style="position:absolute;max-width:none;height:500px;width:1300px;left:-50px;top:-28px">
      <div style="position:absolute;inset:0;background:linear-gradient(transparent 52%,#05070f 76%)"></div>
      <div id="name" style="position:absolute;left:72px;bottom:64px;width:500px">${name}</div>
      <p style="position:absolute;right:72px;bottom:62px;margin:0;color:#d3dbea;font-size:30px;line-height:1">Software engineer in Las Vegas</p>
    </div>`
  document.querySelector('#name svg').style.cssText =
    'display:block;width:100%;height:auto'
}, name)
await page.evaluate(() =>
  Promise.all([document.fonts.ready, document.querySelector('img').decode()])
)
await page.screenshot({
  path: 'public/images/stefan_kudla_ogImage.jpg',
  type: 'jpeg',
  quality: 86,
})
await browser.close()
