// Records the film frames: node docs/film/record.mjs <url> <folder> [fps] [part] [parts]
import { mkdirSync, writeFileSync } from "node:fs"
import { createRequire } from "node:module"
import { join } from "node:path"

const { chromium } = createRequire(
  new URL("../../registry/package.json", import.meta.url),
)("playwright")

const [url, out, ...numbers] = process.argv.slice(2)
const [fps = 30, part = 0, parts = 1] = numbers.map(Number)
const KEY_S = 0.055

mkdirSync(out, { recursive: true })
const browser = await chromium.launch({
  args: ["--font-render-hinting=none", "--enable-font-subpixel-positioning"],
})
const context = await browser.newContext({
  viewport: { width: 1920, height: 1080 },
  deviceScaleFactor: 2,
})
const page = await context.newPage()
page.on("pageerror", (error) => console.error(error.message))
await page.clock.install({ time: new Date("2026-12-14T09:00:00-03:00") })
await page.goto(url, { waitUntil: "networkidle" })
await page.waitForFunction(() => window.film)
await page.clock.pauseAt(new Date("2026-12-14T09:01:00-03:00"))
await page.evaluate(() => document.fonts.ready)
const cdp = await context.newCDPSession(page)

const { acts, duration } = await page.evaluate(() => window.film)
const inputs = acts
  .flatMap((act) =>
    act.do === "type"
      ? [...act.text].map((key, index) => ({
          at: act.at + index * KEY_S,
          run: () => page.keyboard.insertText(key),
        }))
      : [
          { at: act.at - 0.05, run: () => page.mouse.down() },
          { at: act.at + 0.05, run: () => page.mouse.up() },
        ],
  )
  .sort((a, b) => a.at - b.at)

// React schedules with MessageChannel, which the fake clock doesn't control: the round trip waits for what is in the queue.
const settle = () =>
  Promise.all(
    page.frames().map((frame) =>
      frame.evaluate(
        () =>
          new Promise((resolve) => {
            const channel = new MessageChannel()
            channel.port1.onmessage = () => resolve()
            channel.port2.postMessage(0)
          }),
      ),
    ),
  )

const total = Math.round(duration * fps)
const from = Math.round((total * part) / parts)
const to = Math.round((total * (part + 1)) / parts)
let clock = 0
for (let index = 0; index < to; index++) {
  const t = index / fps
  while (inputs.length && inputs[0].at <= t) await inputs.shift().run()
  const ms = Math.round(t * 1000) - clock
  clock += ms
  if (ms) await page.clock.runFor(ms)
  await settle()
  const pointer = await page.evaluate(
    ([time, step]) => window.film.frame(time, step),
    [t, index ? 1 / fps : 0],
  )
  await page.mouse.move(pointer.x, pointer.y)
  if (index < from) continue
  const { data } = await cdp.send("Page.captureScreenshot", {
    format: "jpeg",
    quality: 96,
  })
  const name = `${String(index).padStart(5, "0")}.jpg`
  writeFileSync(join(out, name), Buffer.from(data, "base64"))
}
await browser.close()
