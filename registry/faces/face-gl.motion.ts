import type { FaceState } from "./face-recipe"

/** The pose of a 3D face: the light phase `ph`, the look `lx`/`ly`, the eyes and the effects, each eased toward its state. */
type GlPose = {
  ph: number
  rate: number
  spin: number
  roll: number
  eye: number
  happy: number
  open: number
  slant: number
  moon: number
  ecl: number
  dim: number
  glow: number
  bright: number
  lx: number
  ly: number
  scroll: number
  wind: number
  pulse: number
  glint: number
  follow: number
}

const REST: Omit<GlPose, "ph"> = {
  rate: 0,
  spin: 0.1,
  roll: 0,
  eye: 1,
  happy: 0,
  open: 1,
  slant: 0,
  moon: 0,
  ecl: 0,
  dim: 0,
  glow: 1,
  bright: 1,
  lx: 0,
  ly: 0,
  scroll: 0,
  wind: 0,
  pulse: 0,
  glint: 0,
  follow: 1,
}

const POSE: Record<FaceState, Partial<GlPose>> = {
  idle: {},
  think: { rate: 1.5, lx: 0.35, ly: 0.55, follow: 0, scroll: 0.035, glint: 1 },
  work: { spin: 1.1, moon: 1, scroll: 0.11, wind: 1, ly: -0.1, follow: 0.3 },
  speak: { pulse: 1, ph: -0.65 },
  wait: { eye: 1.18, roll: 0.13, ph: -0.55, spin: 0, follow: 0 },
  done: { ph: -0.12, happy: 1, bright: 1.1, follow: 0.3 },
  error: {
    ph: Math.PI,
    ecl: 1,
    slant: 0.42,
    spin: 0,
    ly: -0.2,
    open: 0.72,
    bright: 0.8,
    follow: 0,
  },
  pause: {
    ph: Math.PI,
    dim: 1,
    open: 0,
    glow: 0.3,
    spin: 0,
    ly: -0.35,
    roll: -0.05,
    bright: 0.75,
    follow: 0,
  },
}

const EASED = [
  "rate",
  "spin",
  "roll",
  "eye",
  "happy",
  "open",
  "slant",
  "moon",
  "ecl",
  "dim",
  "glow",
  "bright",
  "scroll",
  "wind",
  "pulse",
  "glint",
] as const satisfies readonly (keyof GlPose)[]

const BLINK = 0.17
const TAU = Math.PI * 2

const ease = (dt: number, rate: number) => 1 - Math.exp(-dt * rate)

/* The clocks of one face: the pose eases toward its state while the spin, the moons, the blinks and the hop keep time. */
class FaceMotion {
  pose: GlPose
  time: number
  spin: number
  moon: number
  scroll = 0
  hop = 0
  blink = 0
  private nextBlink: number
  private readonly seed: number

  constructor(seed: number, state: FaceState, rest: number) {
    this.seed = seed
    this.time = seed * 2.7
    this.spin = seed * 1.3
    this.moon = seed
    this.nextBlink = 1 + (seed % 3)
    this.pose = FaceMotion.target(state, rest)
    this.settle(state, rest)
  }

  static target(state: FaceState, rest: number): GlPose {
    return { ...REST, ph: rest, ...POSE[state] }
  }

  /* Jumps to the state's pose with the eyes open; a turning light starts from its darkest point. */
  settle(state: FaceState, rest: number) {
    this.pose = FaceMotion.target(state, rest)
    this.blink = 0
    if (this.pose.rate) this.pose.ph = -2.05
  }

  /** `aim` is where the pointer is, from -1 to 1 on each axis; without it the eyes wander. */
  step(dt: number, state: FaceState, rest: number, aim?: readonly number[]) {
    const x = this.pose
    const goal = FaceMotion.target(state, rest)
    const k = ease(dt, 6)
    this.time += dt
    for (const key of EASED) x[key] += (goal[key] - x[key]) * k
    if (goal.rate) x.ph += goal.rate * dt
    else {
      const near = goal.ph + Math.round((x.ph - goal.ph) / TAU) * TAU
      x.ph += (near - x.ph) * ease(dt, 3.6)
    }
    const [lx, ly] = this.look(state, goal, aim)
    const g = ease(dt, 7)
    x.lx += (lx - x.lx) * g
    x.ly += (ly - x.ly) * g
    this.spin += x.spin * dt
    this.moon += (0.35 + 1.5 * x.moon) * dt
    this.scroll += x.scroll * dt
    this.hop += dt
    this.nextBlink -= dt
    if (this.nextBlink < 0) {
      this.blink = BLINK
      this.nextBlink = 2.2 + 3.2 * Math.abs(Math.sin(this.time * 9.1))
    }
    this.blink = Math.max(0, this.blink - dt)
  }

  private look(state: FaceState, goal: GlPose, aim?: readonly number[]) {
    const think = state === "think"
    let lx = think ? 0.45 * Math.sin(this.time * 0.9) : goal.lx
    let ly = think ? 0.45 : goal.ly
    if (aim) {
      lx += goal.follow * aim[0]
      ly += goal.follow * aim[1]
    } else if (goal.follow) {
      const q = Math.floor(this.time / 2.6 + this.seed * 0.37)
      lx += goal.follow * 0.42 * Math.sin(q * 12.9 + this.seed)
      ly += goal.follow * 0.22 * Math.sin(q * 7.3 + this.seed * 2)
    }
    return [lx, ly] as const
  }

  /** 1 with the eyes open, down to 0 in the middle of a blink. */
  get lids() {
    return this.blink > 0 ? Math.abs((this.blink / BLINK) * 2 - 1) : 1
  }

  /** The speaking beat, from 0 to the pose's `pulse`. */
  get beat() {
    const t = this.time
    return (
      this.pose.pulse * (0.5 + 0.5 * Math.sin(t * 7) * Math.sin(t * 2.3 + 1))
    )
  }

  /** The hop of `done`, as a lift of the drawing. */
  hopLift(state: FaceState) {
    const t = this.hop % 3.2
    const hopping = this.pose.happy > 0.2 && state === "done" && t < 0.55
    return hopping ? Math.sin((t / 0.55) * Math.PI) * 0.1 : 0
  }
}

export type { GlPose }
export { FaceMotion }
