import type { Film, Glide, Shot, Target } from "./script"

type Point = { x: number; y: number }
type View = Point & { zoom: number }

const FRAME = { width: 1920, height: 1080 }
const FOLLOW_S = 0.14
const SCROLL_S = 0.13

const ease = (u: number) => {
  const v = Math.min(1, Math.max(0, u))
  return v < 0.5 ? 8 * v ** 4 : 1 - (-2 * v + 2) ** 4 / 2
}
const mix = (a: number, b: number, u: number) => a + (b - a) * u
const blend = (dt: number, tau: number) => 1 - Math.exp(-dt / tau)

let camera: View = { x: 720, y: 405, zoom: FRAME.width / 1440 }

let film: Film
let scene: Document

const isShown = (node: Element) => node.getClientRects().length > 0

const layoutOf = ({
  offsetLeft,
  offsetTop,
  offsetWidth,
  offsetHeight,
}: HTMLElement) => ({
  left: offsetLeft,
  top: offsetTop,
  width: offsetWidth,
  height: offsetHeight,
})

/* The product lives in the frame, which has its own coordinates: the window's place in the world is added to them. */
function boxOf(find: string, text?: string) {
  const outside = document.querySelector<HTMLElement>(find)
  if (outside) return layoutOf(outside)
  const node = [...scene.querySelectorAll(find)]
    .filter((item) => !text || item.textContent?.includes(text))
    .filter(isShown)
    .at(-1)
  const frame = document.querySelector<HTMLElement>("#window")
  if (!node || !frame) return null
  const { left, top, width, height } = node.getBoundingClientRect()
  const origin = layoutOf(frame)
  return { left: left + origin.left, top: top + origin.top, width, height }
}

function locate({ find, text, at = [0.5, 0.5] }: Target): Point | null {
  const box = boxOf(find, text)
  if (!box) return null
  return { x: box.left + box.width * at[0], y: box.top + box.height * at[1] }
}

const toScreen = ({ x, y }: Point): Point => ({
  x: (x - camera.x) * camera.zoom + FRAME.width / 2,
  y: (y - camera.y) * camera.zoom + FRAME.height / 2,
})

/* Follows the target with a short delay: the page scrolls and changes height under the camera. */
class Follower {
  private point: Point | null = null

  aim(target: Target, dt: number, fresh: boolean): Point | null {
    const next = locate(target)
    if (!next) return this.point
    const u = fresh || !this.point ? 1 : blend(dt, FOLLOW_S)
    const from = this.point ?? next
    this.point = { x: mix(from.x, next.x, u), y: mix(from.y, next.y, u) }
    return this.point
  }
}

const currentOf = <T extends { at: number }>(list: T[], t: number) =>
  list.findLastIndex((item) => item.at <= t)

const progress = ({ at, move }: Shot | Glide, t: number) =>
  move ? ease((t - at) / move) : 1

const lens = new Follower()
let shotIndex = -1
let shotFrom: View = camera

/* The center moves with the width of the view, not the zoom: moving in while panning becomes a straight line. */
function between(from: View, to: View, u: number): View {
  const zoom = from.zoom * (to.zoom / from.zoom) ** u
  const span = 1 / to.zoom - 1 / from.zoom
  const v = Math.abs(span) < 1e-4 ? u : (1 / zoom - 1 / from.zoom) / span
  return { x: mix(from.x, to.x, v), y: mix(from.y, to.y, v), zoom }
}

function placeWorld() {
  const world = document.getElementById("world")
  if (!world) return
  const origin = toScreen({ x: 0, y: 0 })
  world.style.transform = `translate(${origin.x}px, ${origin.y}px) scale(${camera.zoom})`
}

function moveCamera(t: number, dt: number) {
  const index = currentOf(film.shots, t)
  const fresh = index !== shotIndex
  if (fresh) {
    shotIndex = index
    shotFrom = camera
  }
  const shot = film.shots[index]
  const point = lens.aim(shot.look, dt, fresh) ?? camera
  const end = film.shots[index + 1]?.at ?? film.duration
  const drift = (t - shot.at) / (end - shot.at)
  const zoom = shot.zoom[0] * (shot.zoom[1] / shot.zoom[0]) ** drift
  camera = between(shotFrom, { ...point, zoom }, progress(shot, t))
  placeWorld()
}

const hand = new Follower()
let glideIndex = -1
let pointer: Point = { x: 0, y: 0 }
let glideFrom: Point = pointer

function pressOf(t: number) {
  const near = film.acts
    .filter((act) => act.do === "click")
    .map((act) => Math.abs(t - act.at))
  return 1 - 0.16 * Math.max(0, 1 - Math.min(...near) / 0.13)
}

function moveCursor(t: number, dt: number): Point {
  const index = currentOf(film.glides, t)
  const fresh = index !== glideIndex
  if (fresh) {
    glideIndex = index
    glideFrom = pointer
  }
  const glide = film.glides[index]
  const to = hand.aim(glide.to, dt, fresh) ?? pointer
  const u = progress(glide, t)
  const bow = Math.sin(Math.PI * u) * 0.07
  pointer = {
    x: mix(glideFrom.x, to.x, u) + (to.y - glideFrom.y) * bow,
    y: mix(glideFrom.y, to.y, u) - (to.x - glideFrom.x) * bow,
  }
  const screen = toScreen(pointer)
  const size = 1.25 * (camera.zoom / 1.334) ** 0.6 * pressOf(t)
  const cursor = document.getElementById("cursor")
  if (cursor)
    cursor.style.transform = `translate(${screen.x - 4}px, ${screen.y - 4}px) scale(${size})`
  return screen
}

const scrolled = { top: 0, offset: 0 }

/* The conversation jumps to the end as it grows; here the jump becomes a glide, without touching its scroll. */
function smoothScroll(dt: number) {
  const view = scene.querySelector('[data-slot="conversation-viewport"]')
  const list = scene.querySelector<HTMLElement>(
    '[data-slot="conversation-list"]',
  )
  if (!view || !list) return
  scrolled.offset += view.scrollTop - scrolled.top
  scrolled.top = view.scrollTop
  scrolled.offset *= 1 - blend(dt, SCROLL_S)
  list.style.transform = `translateY(${scrolled.offset}px)`
}

const starts = new Map<number, number>()

function moveScrolls(t: number) {
  for (const { at, move, find, by } of film.scrolls ?? []) {
    const box = scene.querySelector(find)
    if (!box || t < at || t > at + move + 0.1) continue
    const start = starts.get(at) ?? box.scrollTop
    starts.set(at, start)
    box.scrollTop = start + by * ease((t - at) / move)
  }
}

const clocks = new WeakMap<Animation, number>()

/* CSS animations run on the film's clock, not the browser's. */
function stepAnimations(dt: number) {
  for (const animation of scene.getAnimations()) {
    const known = clocks.get(animation)
    if (known === undefined) animation.pause()
    const time = known === undefined ? 0 : known + dt * 1000
    clocks.set(animation, time)
    const end = Number(animation.effect?.getComputedTiming().endTime ?? 0)
    if (time >= end) animation.finish()
    else animation.currentTime = time
  }
}

function frame(t: number, dt: number): Point {
  stepAnimations(dt)
  smoothScroll(dt)
  moveScrolls(t)
  if (t === 0) placeWorld()
  moveCamera(t, dt)
  return moveCursor(t, dt)
}

/* The recorder (`record.mjs`) calls `frame` on every frame and reads the acts from the script. */
export function direct(script: Film, view: Window & typeof globalThis) {
  film = script
  scene = view.document
  const { prototype } = view.Element
  const { scrollTo } = prototype
  prototype.scrollTo = function (this: Element, ...args: unknown[]) {
    const [first] = args
    const options =
      first && typeof first === "object"
        ? { ...first, behavior: "auto" }
        : undefined
    Reflect.apply(scrollTo, this, options ? [options] : args)
  }
  const { acts, duration } = film
  Object.assign(window, { film: { frame, acts, duration } })
}
