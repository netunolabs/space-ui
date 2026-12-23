// The pictures of the demos in the showcase, in both themes. node docs/film/thumbs.mjs <url> <folder>
import { mkdirSync, writeFileSync } from "node:fs"
import { createRequire } from "node:module"
import { join } from "node:path"

const { chromium } = createRequire(
  new URL("../../registry/package.json", import.meta.url),
)("playwright")

const [url, out] = process.argv.slice(2)
const BAR = 48
const VIEW = { width: 860, height: 645 }
const SCALE = 1.3

/* In short steps: each reply schedules the next one only after React renders. */
async function play(page, seconds) {
  for (let step = 0; step < seconds * 4; step++) await page.clock.runFor(250)
}
const calm = (page) => play(page, 2)
const ask = (title) => async (page) => {
  await page.getByRole("button", { name: title }).first().click()
  await page.keyboard.press("Enter")
  await play(page, 12)
}

const demos = {
  scheduler: calm,
  settings: calm,
  workspace: calm,
  inspector: calm,
  chat: ask("New Year's Eve post"),
  planning: calm,
  ads: ask("The week's ads"),
  comments: ask("New comments"),
  faces: calm,
}

mkdirSync(out, { recursive: true })
const browser = await chromium.launch()

async function shoot(slug, prepare, theme) {
  const page = await browser.newPage({
    viewport: { width: VIEW.width, height: VIEW.height + BAR },
    reducedMotion: "reduce",
  })
  await page.clock.install({ time: new Date("2026-12-14T09:00:00-03:00") })
  await page.addInitScript(
    (value) => localStorage.setItem("space-ui-docs-theme", value),
    theme,
  )
  await page.goto(`${url}/demo/${slug}`, { waitUntil: "networkidle" })
  await prepare(page)
  await page.evaluate(() => document.fonts.ready)
  const cdp = await page.context().newCDPSession(page)
  const { data } = await cdp.send("Page.captureScreenshot", {
    format: "webp",
    quality: 82,
    clip: { x: 0, y: BAR, ...VIEW, scale: SCALE },
  })
  writeFileSync(join(out, `${slug}-${theme}.webp`), Buffer.from(data, "base64"))
  await page.close()
}

for (const [slug, prepare] of Object.entries(demos))
  await Promise.all(
    ["dark", "light"].map((theme) => shoot(slug, prepare, theme)),
  )
await browser.close()
