import { GL_COMMON, GL_VERTEX } from "./face-gl.glsl"

type GlValue = number | readonly number[]
type GlValues = Record<string, GlValue>
type GlSource = { style: string; fragment: string }

/** A face on the page, as the shared loop sees it. */
type GlTarget = {
  readonly canvas: HTMLCanvasElement
  visible: boolean
  dirty: boolean
  tones?: readonly (readonly number[])[]
  /** Draws when due and says whether the face still needs frames. */
  tick: (now: number) => boolean
  /** Shows the flat fallback for good. */
  fail: () => void
}

const SIDE = 720
const FIRST_SIDE = 256
const LOSS_GRACE = 3000

type Uniform = { at: WebGLUniformLocation; type: number }
type Program = { program: WebGLProgram; uniforms: Map<string, Uniform> }
type Engine = {
  canvas: HTMLCanvasElement
  gl: WebGL2RenderingContext
  programs: Map<string, Program | null>
  lost: boolean
}

let engine: Engine | undefined
let frame = 0
let release = 0
let pointer: readonly [number, number] | undefined
let watcher: IntersectionObserver | undefined
let motion: MediaQueryList | undefined
let sizer: ResizeObserver | undefined
let switches: MutationObserver | undefined
let lossTimer = 0
let probe: CanvasRenderingContext2D | null | undefined
const faces = new Map<Element, GlTarget>()
const rgbCache = new Map<string, readonly number[]>()

function prepare(target: Engine) {
  const { gl } = target
  target.programs.clear()
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  )
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
}

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader
  console.warn("face-gl:", gl.getShaderInfoLog(shader))
  gl.deleteShader(shader)
  return null
}

function attachAndLink(
  gl: WebGL2RenderingContext,
  program: WebGLProgram,
  vertex: WebGLShader,
  pixel: WebGLShader,
) {
  gl.attachShader(program, vertex)
  gl.attachShader(program, pixel)
  gl.bindAttribLocation(program, 0, "a")
  gl.linkProgram(program)
  const linked = gl.getProgramParameter(program, gl.LINK_STATUS) === true
  if (!linked) console.warn("face-gl:", gl.getProgramInfoLog(program))
  return linked
}

/* The shaders go once the program is linked; on any failure, whatever was created goes too. */
function link(gl: WebGL2RenderingContext, fragment: string): Program | null {
  const program: WebGLProgram | null = gl.createProgram()
  const vertex = compile(gl, gl.VERTEX_SHADER, GL_VERTEX)
  const pixel = compile(gl, gl.FRAGMENT_SHADER, GL_COMMON + fragment)
  const linked =
    !!program &&
    !!vertex &&
    !!pixel &&
    attachAndLink(gl, program, vertex, pixel)
  if (vertex) gl.deleteShader(vertex)
  if (pixel) gl.deleteShader(pixel)
  if (!program || !linked) {
    if (program) gl.deleteProgram(program)
    return null
  }
  const uniforms = new Map<string, Uniform>()
  const count: number = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS)
  for (let i = 0; i < count; i++) {
    const info = gl.getActiveUniform(program, i)
    const at = info && gl.getUniformLocation(program, info.name)
    if (info && at) uniforms.set(info.name, { at, type: info.type })
  }
  return { program, uniforms }
}

/* Compiled on the first draw of each pattern; a failed link is kept as null so it is not tried every frame. */
function programFor(target: Engine, pattern: GlSource) {
  if (!target.programs.has(pattern.style))
    target.programs.set(pattern.style, link(target.gl, pattern.fragment))
  return target.programs.get(pattern.style) ?? null
}

function setUniform(gl: WebGL2RenderingContext, u: Uniform, value: GlValue) {
  const list = typeof value === "number" ? [value] : [...value]
  switch (u.type) {
    case gl.INT:
    case gl.BOOL:
    case gl.SAMPLER_2D:
      return gl.uniform1i(u.at, list[0])
    case gl.FLOAT_VEC2:
      return gl.uniform2fv(u.at, list)
    case gl.FLOAT_VEC3:
      return gl.uniform3fv(u.at, list)
    case gl.FLOAT_VEC4:
      return gl.uniform4fv(u.at, list)
    default:
      return gl.uniform1f(u.at, list[0])
  }
}

const onPointerMove = (event: Event) => {
  const { clientX, clientY } = event as PointerEvent
  pointer = [clientX, clientY]
}
const onPointerLeave = () => {
  pointer = undefined
}
const redrawAll = () => {
  for (const face of faces.values()) face.dirty = true
  wake()
}

function onLost(event: Event) {
  event.preventDefault()
  if (!engine) return
  engine.lost = true
  window.clearTimeout(lossTimer)
  lossTimer = window.setTimeout(giveUp, LOSS_GRACE)
}

function onRestored() {
  window.clearTimeout(lossTimer)
  if (!engine) return
  prepare(engine)
  engine.lost = false
  redrawAll()
}

/* A context that doesn't come back: these faces show the fallback, and the next face to mount tries a new context. */
function giveUp() {
  if (!engine?.lost) return
  for (const face of faces.values()) face.fail()
  faces.clear()
  teardown(engine)
}

const onResize = (entries: ResizeObserverEntry[]) => {
  for (const entry of entries) {
    const face = faces.get(entry.target)
    if (face) face.dirty = true
  }
  wake()
}

/* The device-pixel box also fires on zoom and on a move to another screen; Safari only knows the CSS box. */
function watchSize(canvas: HTMLCanvasElement) {
  try {
    sizer?.observe(canvas, { box: "device-pixel-content-box" })
  } catch {
    sizer?.observe(canvas)
  }
}

function listen(on: boolean) {
  const targets: [EventTarget | undefined, string, EventListener][] = [
    [window, "pointermove", onPointerMove],
    [document.documentElement, "pointerleave", onPointerLeave],
    [document, "visibilitychange", wake],
    [motion, "change", redrawAll],
  ]
  for (const [target, type, listener] of targets)
    if (on) target?.addEventListener(type, listener, { passive: true })
    else target?.removeEventListener(type, listener)
}

/* One offscreen context for the whole page: each face draws into it, then copies the pixels to its own 2D canvas. */
function createEngine(): Engine | undefined {
  const canvas = document.createElement("canvas")
  canvas.width = FIRST_SIDE
  canvas.height = FIRST_SIDE
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    preserveDrawingBuffer: true,
  })
  if (!gl) return undefined
  const created: Engine = { canvas, gl, programs: new Map(), lost: false }
  prepare(created)
  canvas.addEventListener("webglcontextlost", onLost)
  canvas.addEventListener("webglcontextrestored", onRestored)
  motion = window.matchMedia("(prefers-reduced-motion: reduce)")
  watcher = new IntersectionObserver(onIntersect, { rootMargin: "80px" })
  sizer = new ResizeObserver(onResize)
  switches = new MutationObserver(redrawAll)
  switches.observe(document.documentElement, {
    subtree: true,
    attributes: true,
    attributeFilter: ["data-motion"],
  })
  listen(true)
  return created
}

function teardown(gone: Engine) {
  listen(false)
  watcher?.disconnect()
  sizer?.disconnect()
  switches?.disconnect()
  window.clearTimeout(lossTimer)
  gone.canvas.removeEventListener("webglcontextlost", onLost)
  gone.canvas.removeEventListener("webglcontextrestored", onRestored)
  cancelAnimationFrame(frame)
  frame = 0
  engine = undefined
  watcher = undefined
  sizer = undefined
  switches = undefined
  motion = undefined
  pointer = undefined
}

function dropEngine() {
  if (!engine || faces.size > 0) return
  engine.gl.getExtension("WEBGL_lose_context")?.loseContext()
  teardown(engine)
}

function onIntersect(entries: IntersectionObserverEntry[]) {
  for (const entry of entries) {
    const face = faces.get(entry.target)
    if (!face) continue
    face.visible = entry.isIntersecting
    face.dirty = true
    face.tones = undefined
  }
  wake()
}

function attach(face: GlTarget) {
  window.clearTimeout(release)
  engine ??= createEngine()
  if (!engine) return false
  faces.set(face.canvas, face)
  watcher?.observe(face.canvas)
  watchSize(face.canvas)
  return true
}

/* The context outlives a remount: it is released a moment after the last face leaves. */
function detach(face: GlTarget) {
  if (!faces.delete(face.canvas)) return
  watcher?.unobserve(face.canvas)
  sizer?.unobserve(face.canvas)
  if (faces.size === 0) release = window.setTimeout(dropEngine, 1000)
}

function tick(now: number) {
  frame = 0
  if (document.hidden || !engine || engine.lost) return
  let again = false
  for (const face of faces.values()) again = face.tick(now) || again
  if (again) wake()
}

function wake() {
  if (!frame && faces.size > 0) frame = requestAnimationFrame(tick)
}

function rgbOf(color: string) {
  const known = rgbCache.get(color)
  if (known) return known
  probe ??= document
    .createElement("canvas")
    .getContext("2d", { willReadFrequently: true })
  if (!probe) return [0.5, 0.5, 0.5]
  probe.clearRect(0, 0, 1, 1)
  probe.fillStyle = color
  probe.fillRect(0, 0, 1, 1)
  const [r, g, b] = probe.getImageData(0, 0, 1, 1).data
  const rgb = [r / 255, g / 255, b / 255]
  rgbCache.set(color, rgb)
  return rgb
}

const toward = (rgb: readonly number[], end: number, amount: number) =>
  rgb.map((v) => v + (end - v) * amount)

/* The face's hue from CSS (`color: var(--face)` on the canvas): base, shade, accent and highlight, in that order. */
function tonesOf(canvas: HTMLCanvasElement) {
  const hue = rgbOf(getComputedStyle(canvas).color)
  return [
    toward(hue, 1, 0.14),
    toward(hue, 0, 0.62),
    toward(hue, 1, 0.52),
    toward(hue, 1, 0.88),
  ]
}

const isCalm = (canvas: HTMLCanvasElement) =>
  motion?.matches === true || canvas.closest("[data-motion=reduce]") !== null

const squash = (v: number) => v / Math.sqrt(1 + v * v)

/* Where the pointer is from the canvas's center, eased into -1..1 on each axis, y up. */
function aimOf(canvas: HTMLCanvasElement) {
  if (!pointer) return undefined
  const box = canvas.getBoundingClientRect()
  const x = (pointer[0] - box.left - box.width / 2) / 170
  const y = (pointer[1] - box.top - box.height / 2) / 170
  return [squash(x), -squash(y)]
}

/** Draws into the bottom-left `area` square of the shared canvas and returns it; null when the program fails, undefined when there is no context. */
function render(source: GlSource, area: number, values: GlValues) {
  if (!engine || engine.lost || engine.gl.isContextLost()) return undefined
  const program = programFor(engine, source)
  if (!program) return null
  const { gl, canvas } = engine
  /* The buffer grows with the largest face: each copy to a face reads all of it. */
  if (area > canvas.width) {
    canvas.width = Math.min(SIDE, area)
    canvas.height = canvas.width
  }
  gl.useProgram(program.program)
  gl.viewport(0, 0, area, area)
  gl.disable(gl.BLEND)
  gl.clearColor(0, 0, 0, 0)
  gl.clear(gl.COLOR_BUFFER_BIT)
  for (const [name, value] of Object.entries(values)) {
    const uniform = program.uniforms.get(name)
    if (uniform) setUniform(gl, uniform, value)
  }
  gl.drawArrays(gl.TRIANGLES, 0, 3)
  return engine.canvas
}

export type { GlValue, GlValues }
export { aimOf, attach, detach, isCalm, render, SIDE, tonesOf, wake }
