import {
  FACE_LOOKS,
  type FaceHue,
  type FaceRecipe,
  type FaceRecipeOf,
  type FaceStyle,
} from "./face-recipe"

const HUE_ROW: FaceHue[] = ["uranus", "mars", "nebula", "tide", "saturn"]
const hueAt = (i: number): FaceHue =>
  i % 6 === 5 ? "graphite" : HUE_ROW[i % 6]

type Parts<S extends FaceStyle> = Omit<
  FaceRecipeOf<S>,
  "v" | "style" | "look" | "color" | "seed"
> & { color?: FaceHue; seed?: number }

function cast<S extends FaceStyle>(style: S, rows: Parts<S>[]) {
  return rows.map(
    (row, i) =>
      ({
        v: 1,
        style,
        look: FACE_LOOKS[style][0],
        color: hueAt(i),
        seed: i + 1,
        ...row,
      }) as FaceRecipeOf<S>,
  )
}

const masks = cast("masks", [
  { shape: "shield", facet: "side", eyes: "slit" },
  { shape: "disc", facet: "diagonal", eyes: "dash" },
  { shape: "leaf", facet: "none", eyes: "cut" },
  { shape: "arch", facet: "top", eyes: "visor" },
  { shape: "block", facet: "base", eyes: "close" },
  { shape: "drop", facet: "none", eyes: "odd" },
  { shape: "sail", facet: "diagonal", eyes: "slit" },
  { shape: "half", facet: "none", eyes: "dash" },
])

const runes = cast(
  "runes",
  [76, 36, 86, 117, 22, 133, 63, 110].map((sign) => ({ sign })),
)

const phases = cast("phases", [
  { symbol: "half-light", angle: -40, variant: 0 },
  { symbol: "ring", angle: -40, variant: 0 },
  { symbol: "bands", angle: -40, variant: 0 },
  { symbol: "pair", angle: 40, variant: 0 },
  { symbol: "tide", angle: 0, variant: 0 },
  { symbol: "eclipse", angle: -40, variant: 0 },
  { symbol: "echoes", angle: -40, variant: 0 },
  { symbol: "horizon", angle: 0, variant: 0 },
])

const person = (row: Partial<Parts<"people">>): Parts<"people"> => ({
  head: "oval",
  hair: "short",
  beard: "none",
  glasses: "none",
  collar: "crew",
  skin: 1,
  shirt: "sun",
  grey: false,
  cheeks: false,
  ...row,
})

const people = cast("people", [
  person({ hair: "part", glasses: "round", color: "mars" }),
  person({ head: "square", beard: "full", shirt: "mars", color: "uranus" }),
  person({
    head: "long",
    hair: "long",
    collar: "v",
    skin: 3,
    shirt: "uranus",
    color: "saturn",
    cheeks: true,
  }),
  person({
    head: "round",
    hair: "bald",
    beard: "full",
    glasses: "round",
    skin: 2,
    shirt: "mars",
    color: "saturn",
  }),
  person({
    hair: "bun",
    collar: "shirt",
    skin: 4,
    shirt: "coral",
    color: "nebula",
    cheeks: true,
  }),
  person({
    head: "round",
    hair: "curly",
    glasses: "square",
    skin: 5,
    shirt: "saturn",
    color: "tide",
  }),
  person({
    hair: "bob",
    collar: "v",
    shirt: "tide",
    color: "mars",
    cheeks: true,
  }),
  person({
    head: "square",
    hair: "shaved",
    beard: "mustache",
    collar: "shirt",
    skin: 3,
    shirt: "nebula",
    color: "graphite",
  }),
])

const orbs = cast(
  "orbs",
  (
    [
      [0, 2, 3],
      [1, 4, 2],
      [3, 0, 4],
      [2, 1, 0],
      [4, 1, 3],
      [0, 3, 5],
      [2, 3, 4],
      [1, 2, 0],
    ] as const
  ).map(([a, b, c], seed) => ({
    color: hueAt(a),
    second: hueAt(b),
    third: hueAt(c),
    seed,
  })),
)

const worldEyes = [
  "pill",
  "pill",
  "big",
  "lid",
  "pill",
  "round",
  "tall",
  "wide",
] as const
const worlds = cast(
  "worlds",
  (
    [
      ["round", "craters", "none", 3, 2],
      ["round", "bands", "wide-ring", 4, 5],
      ["round", "ocean", "one-moon", 0, 3],
      ["asteroid", "craters", "none", 1, 8],
      ["flat", "storm", "thin-ring", 2, 4],
      ["tall", "cap", "none", 5, 6],
      ["double", "channel", "none", 0, 7],
      ["round", "dunes", "two-moons", 3, 9],
    ] as const
  ).map(([shape, terrain, orbit, hue, seed], i) => ({
    shape,
    terrain,
    orbit,
    eyes: worldEyes[i],
    color: hueAt(hue),
    seed,
  })),
)

const visors = cast(
  "visors",
  (
    [
      ["classic", "wide", 5],
      ["round", "porthole", 3],
      ["cube", "square", 4],
      ["classic", "slit", 0],
      ["capsule", "wide", 1],
      ["wide", "wide", 2],
      ["round", "bubble", 3],
      ["cube", "slit", 0],
    ] as const
  ).map(([helmet, visor, hue], i) => ({
    helmet,
    visor,
    eyes: (
      [
        "high",
        "round",
        "dots",
        "dashes",
        "thin",
        "wide",
        "big",
        "lidded",
      ] as const
    )[i],
    color: hueAt(hue),
    seed: i,
  })),
)

const natives = cast(
  "natives",
  (
    [
      ["monolith", 1],
      ["iceberg", 0],
      ["dune", 4],
      ["arch", 1],
      ["volcano", 5],
      ["balancer", 2],
      ["basalt", 5],
      ["mesa", 4],
    ] as const
  ).map(([creature, hue], i) => ({ creature, color: hueAt(hue), seed: i + 1 })),
)

const planets = cast(
  "planets",
  (
    [
      ["crescent", "pair", 0],
      ["thin", "trio", 3],
      ["half", "single", 2],
      ["crescent", "none", 4],
      ["thin", "pair", 1],
      ["crescent", "trio", 5],
      ["half", "none", 0],
      ["none", "trio", 2],
    ] as const
  ).map(([shade, craters, hue]) => ({ shade, craters, color: hueAt(hue) })),
)

const SAMPLES: { [S in FaceStyle]: FaceRecipeOf<S>[] } = {
  masks,
  runes,
  phases,
  people,
  orbs,
  worlds,
  visors,
  natives,
  planets,
}

/* Eight finished faces per pattern, for previews, galleries and tests. */
function faceSamples<S extends FaceStyle>(style: S): FaceRecipeOf<S>[] {
  return SAMPLES[style]
}

const allFaceSamples = (): FaceRecipe[] => Object.values(SAMPLES).flat()

export { allFaceSamples, faceSamples }
