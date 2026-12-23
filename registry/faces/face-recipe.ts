const FACE_HUES = [
  "uranus",
  "mars",
  "nebula",
  "tide",
  "saturn",
  "graphite",
  "aurora",
] as const

const FACE_STATES = [
  "idle",
  "think",
  "work",
  "speak",
  "wait",
  "done",
  "error",
  "pause",
] as const

const FACE_STYLES = [
  "masks",
  "runes",
  "phases",
  "people",
  "orbs",
  "worlds",
  "visors",
  "natives",
  "planets",
] as const

type FaceHue = (typeof FACE_HUES)[number]
type FaceState = (typeof FACE_STATES)[number]
type FaceStyle = (typeof FACE_STYLES)[number]

const FLAT_LOOKS = ["soft", "color", "black", "painting"] as const
const SOLID_LOOKS = ["tile", "free"] as const
const FULL_LOOKS = ["tile", "free", "square"] as const

const FACE_LOOKS = {
  masks: FLAT_LOOKS,
  runes: FLAT_LOOKS,
  phases: FLAT_LOOKS,
  people: ["soft", "color"],
  orbs: FULL_LOOKS,
  worlds: SOLID_LOOKS,
  visors: SOLID_LOOKS,
  natives: SOLID_LOOKS,
  planets: FULL_LOOKS,
} as const satisfies Record<FaceStyle, readonly string[]>

type FaceLook<S extends FaceStyle = FaceStyle> = (typeof FACE_LOOKS)[S][number]

const RUNE_COUNT = 164
const range = (n: number) => Array.from({ length: n }, (_, i) => i)
const signs = range(RUNE_COUNT)
const PHASE_ANGLES = [-40, 0, 40, 140] as const
const SHIRTS = [
  "uranus",
  "mars",
  "nebula",
  "tide",
  "saturn",
  "sun",
  "coral",
] as const

/* The order of every list is part of the format: new values go at the end, so a saved recipe never changes. */
const FACE_PARTS = {
  masks: {
    shape: ["shield", "disc", "leaf", "arch", "block", "drop", "sail", "half"],
    facet: ["none", "side", "diagonal", "diagonal-high", "top", "base"],
    eyes: ["slit", "dash", "cut", "visor", "odd", "dot", "close"],
  },
  runes: { sign: signs },
  phases: {
    symbol: [
      "half-light",
      "ring",
      "bands",
      "pair",
      "tide",
      "eclipse",
      "echoes",
      "horizon",
      "crescent",
      "orbit",
    ],
    angle: PHASE_ANGLES,
    variant: [0, 1, 2, 3],
  },
  people: {
    head: ["oval", "round", "long", "square"],
    hair: ["short", "part", "curly", "bun", "long", "bob", "shaved", "bald"],
    beard: ["none", "full", "mustache"],
    glasses: ["none", "round", "square"],
    collar: ["crew", "v", "shirt"],
    skin: [1, 2, 3, 4, 5],
    shirt: SHIRTS,
    grey: [false, true],
    cheeks: [false, true],
  },
  orbs: { second: FACE_HUES, third: FACE_HUES },
  worlds: {
    shape: ["round", "flat", "tall", "asteroid", "uneven", "double"],
    terrain: ["craters", "bands", "ocean", "cap", "dunes", "channel", "storm"],
    orbit: ["none", "thin-ring", "wide-ring", "one-moon", "two-moons"],
    eyes: ["pill", "round", "big", "tall", "lid", "small", "wide"],
  },
  visors: {
    helmet: ["classic", "cube", "capsule", "wide", "round"],
    visor: ["wide", "porthole", "slit", "square", "bubble"],
    eyes: ["high", "round", "dots", "dashes", "thin", "wide", "big", "lidded"],
  },
  natives: {
    creature: [
      "monolith",
      "iceberg",
      "dune",
      "arch",
      "volcano",
      "balancer",
      "basalt",
      "mesa",
    ],
  },
  planets: {
    shade: ["crescent", "thin", "half", "none"],
    craters: ["pair", "trio", "single", "none"],
  },
} as const satisfies Record<
  FaceStyle,
  Record<string, readonly (string | number | boolean)[]>
>

/* What the dice pick from, when it differs from the list: a repeat weighs more, and a missing value is only chosen by hand. */
const DICE: Partial<Record<string, readonly unknown[]>> = {
  "masks.eyes": ["slit", "dash", "cut", "visor", "odd", "close"],
  "people.beard": ["none", "none", "none", "full", "mustache"],
  "people.glasses": ["none", "none", "round", "square"],
  "people.grey": [false, false, false, false, false, false, false, true],
  "planets.shade": ["crescent", "crescent", "thin", "half"],
  "people.cheeks": [false, false, false, true, true],
}

/* How many variants each phase symbol has; `variant` stays below it. */
const PHASE_VARIANTS: Record<FacePartValue<"phases", "symbol">, number> = {
  "half-light": 3,
  ring: 2,
  bands: 4,
  pair: 2,
  tide: 2,
  eclipse: 3,
  echoes: 1,
  horizon: 1,
  crescent: 2,
  orbit: 1,
}

type FaceParts = typeof FACE_PARTS
type FacePartName<S extends FaceStyle> = keyof FaceParts[S] & string
type FacePartValue<
  S extends FaceStyle,
  K extends FacePartName<S>,
> = FaceParts[S][K] extends readonly (infer V)[] ? V : never

type FaceRecipeOf<S extends FaceStyle> = S extends FaceStyle
  ? RecipeOf<S>
  : never

type RecipeOf<S extends FaceStyle> = {
  v: 1
  style: S
  look: FaceLook<S>
  color: FaceHue
  /** Staggers the motion; on the 3D patterns it also places the terrain and the tilt. */
  seed: number
  /** Index of the app's painting, for the `painting` look. */
  painting?: number
} & { [K in FacePartName<S>]: FacePartValue<S, K> }

type FaceRecipe = { [S in FaceStyle]: FaceRecipeOf<S> }[FaceStyle]

const isOneOf = <T>(list: readonly T[], value: unknown): value is T =>
  list.includes(value as T)

const isCount = (value: unknown, max: number) =>
  Number.isInteger(value) && (value as number) >= 0 && (value as number) <= max

function partsAreValid(style: FaceStyle, data: Record<string, unknown>) {
  const parts: Record<string, readonly unknown[]> = FACE_PARTS[style]
  const ok = Object.entries(parts).every(([key, list]) =>
    isOneOf(list, data[key]),
  )
  if (!ok || style !== "phases") return ok
  const symbol = data.symbol as FacePartValue<"phases", "symbol">
  return (data.variant as number) < PHASE_VARIANTS[symbol]
}

/* A saved recipe, checked: `undefined` when the version, the pattern or any part is unknown. */
function parseFaceRecipe(value: unknown): FaceRecipe | undefined {
  if (typeof value !== "object" || value === null) return undefined
  const data = value as Record<string, unknown>
  const style = data.style
  if (data.v !== 1 || !isOneOf(FACE_STYLES, style)) return undefined
  const looks: readonly string[] = FACE_LOOKS[style]
  const valid =
    isOneOf(looks, data.look) &&
    isOneOf(FACE_HUES, data.color) &&
    isCount(data.seed, 9999) &&
    (data.painting === undefined || isCount(data.painting, 999)) &&
    partsAreValid(style, data)
  if (!valid) return undefined
  const keys = [
    "v",
    "style",
    "look",
    "seed",
    "color",
    ...Object.keys(FACE_PARTS[style]),
    "painting",
  ]
  const recipe = keys
    .filter((key) => data[key] !== undefined)
    .map((key) => [key, data[key]])
  return Object.fromEntries(recipe) as FaceRecipe
}

/* Mulberry32: the same seed always gives the same faces. */
function faceRandom(seed: number) {
  let s = seed | 0
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/* FNV-1a over the trimmed, lowercased name: a new agent's face comes from its name. */
function faceSeed(name: string) {
  let h = 2166136261
  for (const c of name.trim().toLowerCase())
    h = Math.imul(h ^ (c.codePointAt(0) ?? 0), 16777619)
  return h >>> 0
}

type RollOptions<S extends FaceStyle> = {
  look?: FaceLook<S>
  /** The colors the dice may pick; all of them by default. */
  hues?: readonly FaceHue[]
  /** Parts kept from `keep`, such as the ones the person locked. */
  lock?: readonly (FacePartName<S> | "color" | "look")[]
  keep?: Partial<RecipeOf<S>>
}

type Chooser = <T>(list: readonly T[]) => T

function rollParts(style: FaceStyle, pick: Chooser) {
  const parts: Record<string, readonly unknown[]> = FACE_PARTS[style]
  const out: Record<string, unknown> = {}
  for (const [key, list] of Object.entries(parts))
    out[key] = pick(DICE[`${style}.${key}`] ?? list)
  return out
}

type Rolled = Record<string, unknown>

type Rules = {
  pick: Chooser
  locked: ReadonlySet<string>
  hues: readonly FaceHue[]
}

/* Re-picks a free hue that breaks `ok` or leaves the palette; a palette too small for the rule falls back to every hue. */
function settleHue(
  out: Rolled,
  key: string,
  { pick, locked, hues }: Rules,
  ok: (hue: FaceHue) => boolean,
) {
  if (locked.has(key)) return
  const inPalette = hues.filter(ok)
  const options = inPalette.length ? inPalette : FACE_HUES.filter(ok)
  if (!options.includes(out[key] as FaceHue)) out[key] = pick(options)
}

/* The rules between parts, both ways round a lock: a phase variant that exists, a shirt and orb colors unlike the tile. */
function settle(out: Rolled, rules: Rules) {
  const held = (key: string) => rules.locked.has(key)
  if (out.style === "phases") {
    const max = PHASE_VARIANTS[out.symbol as FacePartValue<"phases", "symbol">]
    out.variant = Math.min(out.variant as number, max - 1)
  }
  if (out.style === "people" && out.shirt === out.color) {
    if (!held("shirt"))
      out.shirt = rules.pick(SHIRTS.filter((s) => s !== out.color))
    else settleHue(out, "color", rules, (h) => h !== out.shirt)
  }
  if (out.style !== "orbs") return
  const apart = (key: string, h: FaceHue) => !held(key) || h !== out[key]
  settleHue(
    out,
    "color",
    rules,
    (h) => h !== "graphite" && apart("second", h) && apart("third", h),
  )
  settleHue(
    out,
    "second",
    rules,
    (h) => h !== "graphite" && h !== out.color && apart("third", h),
  )
  settleHue(out, "third", rules, (h) => h !== out.color && h !== out.second)
}

/* A kept value has to be one the pattern knows, or the dice roll that part. */
function canKeep(style: FaceStyle, key: string, value: unknown) {
  if (key === "color") return isOneOf(FACE_HUES, value)
  if (key === "look") return isOneOf<unknown>(FACE_LOOKS[style], value)
  const parts: Record<string, readonly unknown[] | undefined> =
    FACE_PARTS[style]
  return isOneOf(parts[key] ?? [], value)
}

/* A whole recipe from a seed or a name. The same input gives the same face on any screen. */
function rollFaceRecipe<S extends FaceStyle>(
  style: S,
  seed: number | string,
  options: RollOptions<S> = {},
): FaceRecipeOf<S> {
  const random = faceRandom(typeof seed === "string" ? faceSeed(seed) : seed)
  const pick = <T>(list: readonly T[]) =>
    list[Math.floor(random() * list.length)]
  /* Color and seed come first, so a name keeps its color when the workspace changes pattern. */
  const hues = options.hues?.length ? options.hues : FACE_HUES
  const color = pick(hues)
  const out: Rolled = {
    v: 1,
    style,
    look: options.look ?? FACE_LOOKS[style][0],
    seed: 1 + Math.floor(random() * 99),
    color,
  }
  Object.assign(out, rollParts(style, pick))
  const locked = new Set<string>()
  for (const key of options.lock ?? [])
    if (canKeep(style, key, options.keep?.[key])) {
      out[key] = options.keep?.[key]
      locked.add(key)
    }
  settle(out, { pick, locked, hues })
  return out as FaceRecipeOf<S>
}

/* "diagonal-high" → "Diagonal high": a default label for any part or value. */
function faceLabel(id: string | number | boolean) {
  const text = String(id).replaceAll("-", " ")
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export type {
  FaceHue,
  FaceLook,
  FacePartName,
  FacePartValue,
  FaceRecipe,
  FaceRecipeOf,
  FaceState,
  FaceStyle,
  RollOptions,
}
export {
  FACE_HUES,
  FACE_LOOKS,
  FACE_PARTS,
  FACE_STATES,
  FACE_STYLES,
  faceLabel,
  faceRandom,
  faceSeed,
  PHASE_ANGLES,
  PHASE_VARIANTS,
  parseFaceRecipe,
  RUNE_COUNT,
  rollFaceRecipe,
}
