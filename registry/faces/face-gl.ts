"use client"

import * as React from "react"
import { FaceFrame, type FaceProps, FaceStyleSheet } from "./face-frame"
import {
  aimOf,
  attach,
  detach,
  type GlValue,
  isCalm,
  render,
  SIDE,
  tonesOf,
  wake,
} from "./face-gl.engine"
import { FaceMotion, type GlPose } from "./face-gl.motion"
import type { FaceRecipe, FaceState } from "./face-recipe"

type GlStyle = "worlds" | "visors" | "natives"
type GlRecipe<S extends GlStyle = GlStyle> = Extract<FaceRecipe, { style: S }>

/** What a pattern draws for one recipe. */
type GlShape = {
  /** `uA`, `uB` and `uC`, the pattern's part indices. */
  a: number
  b?: number
  c?: number
  /** Width, height, spread, height on the face and lid, in the units of the common `eyes()`. */
  eyes: readonly [number, number, number, number, number]
  /** The light phase at rest, in radians. */
  rest: number
  zoom: number
  /** Any other uniform of the pattern's fragment source. */
  uniforms?: Record<string, GlValue>
}

type GlMotion = { pose: GlPose; time: number; state: FaceState; pulse: number }

type GlPattern<S extends GlStyle> = {
  style: S
  /** GLSL that follows `GL_COMMON`: the pattern's helpers and a `main()` that writes the premultiplied `O`. */
  fragment: string
  shape: (recipe: GlRecipe<S>) => GlShape
  /** Supersampling above 90 px; below it is 2, and 3 at 40 px or less. */
  supersample?: number
  /** Scales `uPx`, the width of the antialiased edge. */
  pixel?: number
  /** How much speaking brightens the face. */
  pulse?: number
  /** `uGlow`; the pose's `glow` by default. */
  glow?: (motion: GlMotion) => number
}

type GlDraw = Omit<GlPattern<GlStyle>, "shape">

const FOLLOW_MIN = 80

type GlConfig = {
  pattern: GlDraw
  shape: GlShape
  seed: number
  color: string
  state: FaceState
  still: boolean
  size: number
}

const ROOT = "[data-slot=face]:has(>canvas[data-slot=face-art])"

/* The 3D faces show their state in the drawing: no badge, no pause filter. Without WebGL2 a flat disc keeps the tile from looking empty. */
const GL_CSS = `
canvas[data-slot=face-art]{display:block;color:var(--face);transition:none!important}
[data-look=tile]>canvas[data-slot=face-art]{border-radius:inherit}
${ROOT}[data-state=pause]{filter:none}
${ROOT}>[data-slot=face-badge]{display:none}
[data-webgl=unavailable]>canvas[data-slot=face-art]{clip-path:circle(36%);background:var(--face-mid,var(--face))}
`

type GlFrame = {
  config: GlConfig
  motion: FaceMotion
  size: number
  calm: boolean
}

class GlRuntime {
  readonly canvas: HTMLCanvasElement
  config?: GlConfig
  motion?: FaceMotion
  tones?: readonly (readonly number[])[]
  visible = false
  dirty = true
  private failed = false
  private calm = false
  private last = 0
  private context?: CanvasRenderingContext2D | null
  private readonly onFail: () => void

  constructor(canvas: HTMLCanvasElement, onFail: () => void) {
    this.canvas = canvas
    this.onFail = onFail
  }

  fail() {
    this.failed = true
    this.onFail()
  }

  update(config: GlConfig) {
    const before = this.config
    this.config = config
    if (before?.color !== config.color) this.tones = undefined
    this.motion ??= new FaceMotion(config.seed, config.state, config.shape.rest)
    if (before && before.state !== config.state) this.motion.hop = 0
    this.dirty = true
    wake()
  }

  /* Draws when due and says whether the face still needs frames. */
  tick(now: number) {
    const { config, motion } = this
    if (!this.visible || this.failed || !config || !motion) return false
    const { shape, state } = config
    const size = this.canvas.parentElement?.clientWidth || config.size
    const calm = config.still || isCalm(this.canvas)
    const due = this.dirty || !this.calm
    this.calm = calm
    if (calm) {
      this.last = 0
      if (!due) return false
      this.dirty = false
      motion.settle(state, shape.rest)
      this.draw({ config, motion, size, calm: true })
      return false
    }
    if (now - this.last < (size <= 40 ? 120 : 50)) return true
    const dt = Math.min((now - (this.last || now)) / 1000, 0.1)
    this.last = now
    const aim = size >= FOLLOW_MIN ? aimOf(this.canvas) : undefined
    motion.step(dt, state, shape.rest, aim)
    this.draw({ config, motion, size, calm: false })
    return true
  }

  private draw(frame: GlFrame) {
    const { config, size } = frame
    if (size <= 0) return
    this.context ??= this.canvas.getContext("2d")
    const side = Math.round(size * Math.min(window.devicePixelRatio || 1, 2))
    const extra = size <= 40 ? 3 : size <= 90 ? 2 : config.pattern.supersample
    const area = Math.min(SIDE, Math.round(side * (extra ?? 1)))
    const drawn = render(config.pattern, area, this.values(frame, area))
    if (drawn === null) return this.fail()
    if (!drawn || !this.context) return
    if (this.canvas.width !== side) {
      this.canvas.width = side
      this.canvas.height = side
    }
    this.context.clearRect(0, 0, side, side)
    this.context.imageSmoothingQuality = "high"
    this.context.drawImage(
      drawn,
      0,
      drawn.height - area,
      area,
      area,
      0,
      0,
      side,
      side,
    )
  }

  private values({ config, motion: m, size, calm }: GlFrame, area: number) {
    const { pattern, shape, seed, state } = config
    const x = m.pose
    const beat = m.beat
    this.tones ??= tonesOf(this.canvas)
    const [base, shade, accent, highlight] = this.tones
    const sweep = -1.5 + ((m.time * 0.75) % 1) * 3.6
    const glow = pattern.glow?.({ pose: x, time: m.time, state, pulse: beat })
    return {
      uT: m.time,
      uPx: (2 / area / shape.zoom) * (pattern.pixel ?? 1),
      uSeed: seed + 0.37,
      uTilt: 0.32 + 0.1 * (seed % 4),
      uZoom: shape.zoom,
      uRoll: -x.roll,
      uLift: calm ? 0 : m.hopLift(state) + Math.sin(m.time * 1.7) * 0.008,
      uPhase: x.ph + x.pulse * 0.1 * Math.sin(m.time * 5),
      uSpin: m.spin,
      uMoon: x.moon,
      uMoonA: -m.moon,
      uEcl: x.ecl,
      uDim: x.dim,
      uGlow: Math.max(0, glow ?? x.glow),
      uBright: x.bright + (pattern.pulse ?? 0.1) * beat,
      uScroll: m.scroll,
      uWind: x.wind,
      uGlint: x.glint > 0.05 && !calm ? sweep : -9,
      uLook: [x.lx, x.ly],
      uA: shape.a,
      uB: shape.b ?? 0,
      uC: shape.c ?? 0,
      ...eyeValues(shape, x, size, m),
      uBase: base,
      uShade: shade,
      uAcc: accent,
      uHi: highlight,
      ...shape.uniforms,
    }
  }
}

/* At 40 px or less the eyes grow and spread, so they still read. */
function eyeValues(shape: GlShape, x: GlPose, size: number, m: FaceMotion) {
  const [width, height, spread, y, lid] = shape.eyes
  const small = size <= 40
  const grow = small ? 1.28 : 1
  return {
    uEye: [
      width * grow * (small ? 1.12 : 1),
      height * grow,
      spread * (small ? 1.14 : 1),
      y,
    ],
    uEyeM: [
      Math.max(0, x.open * m.lids),
      Math.min(1, x.happy),
      x.slant,
      x.eye + m.beat * 0.05,
    ],
    uLid: lid * (1 - x.happy),
  }
}

type GlFaceProps<S extends GlStyle> = FaceProps<GlRecipe<S>> & {
  pattern: GlPattern<S>
}

/* A face drawn by a GLSL pattern. Programs are cached by `pattern.style`: keep one pattern object per style, as a module constant. */
function GlFace<S extends GlStyle>({ pattern, ...props }: GlFaceProps<S>) {
  const { recipe, state = "idle", still = false, size = 32 } = props
  const ref = React.useRef<HTMLCanvasElement>(null)
  const runtime = React.useRef<GlRuntime | null>(null)
  const [unavailable, setUnavailable] = React.useState(false)

  React.useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const face = new GlRuntime(canvas, () => setUnavailable(true))
    runtime.current = face
    if (!attach(face)) setUnavailable(true)
    return () => {
      detach(face)
      runtime.current = null
    }
  }, [])

  React.useEffect(() => {
    const { seed, color }: FaceRecipe = recipe
    runtime.current?.update({
      pattern,
      shape: pattern.shape(recipe),
      seed,
      color,
      state,
      still,
      size,
    })
  }, [pattern, recipe, state, still, size])

  const frame: FaceProps = props
  const marked = {
    ...frame,
    "data-webgl": unavailable ? "unavailable" : undefined,
  }
  return React.createElement(
    FaceFrame,
    marked,
    React.createElement(FaceStyleSheet, { name: "gl", css: GL_CSS }),
    React.createElement("canvas", {
      ref,
      "data-slot": "face-art",
      "aria-hidden": true,
    }),
  )
}

export type {
  GlFaceProps,
  GlMotion,
  GlPattern,
  GlPose,
  GlRecipe,
  GlShape,
  GlStyle,
}
export { GlFace }
