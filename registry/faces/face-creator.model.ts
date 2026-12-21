import type { FaceTextValue } from "./face"
import {
  FACE_LOOKS,
  FACE_PARTS,
  type FaceHue,
  type FaceLook,
  type FaceRecipe,
  type FaceStyle,
  PHASE_VARIANTS,
  type RollOptions,
  rollFaceRecipe,
} from "./face-recipe"

const HISTORY_LIMIT = 40
const SUGGESTION_COUNT = 8

type Fields = Record<string, unknown>

const partValue = (recipe: FaceRecipe, part: string) => (recipe as Fields)[part]

const partNames = (style: FaceStyle) => Object.keys(FACE_PARTS[style])

const variantCount = (recipe: FaceRecipe) =>
  recipe.style === "phases" ? PHASE_VARIANTS[recipe.symbol] : 1

/* The parts worth a section: a phase symbol with a single variant has nothing to choose. */
function visibleParts(recipe: FaceRecipe) {
  return partNames(recipe.style).filter(
    (part) => part !== "variant" || variantCount(recipe) > 1,
  )
}

function partOptions(recipe: FaceRecipe, part: string) {
  const parts: Record<string, readonly FaceTextValue[]> =
    FACE_PARTS[recipe.style]
  const list = parts[part] ?? []
  return part === "variant" ? list.slice(0, variantCount(recipe)) : list
}

/* A new symbol may have fewer variants than the current one: the variant moves to the last one it has. */
function withPart(recipe: FaceRecipe, part: string, value: unknown) {
  const next = { ...recipe, [part]: value } as FaceRecipe
  if (next.style !== "phases") return next
  const variant = Math.min(next.variant, variantCount(next) - 1)
  return { ...next, variant } as FaceRecipe
}

function withLook(recipe: FaceRecipe, look: FaceLook) {
  const painting =
    look === "painting" ? (recipe.painting ?? 0) : recipe.painting
  return { ...recipe, look, painting } as FaceRecipe
}

const paintingUrl = (recipe: FaceRecipe, paintings?: readonly string[]) =>
  recipe.look === "painting" ? paintings?.[recipe.painting ?? 0] : undefined

/* Only the locks that mean something for this pattern: a part of another pattern is dropped. */
function activeLocks(locks: readonly string[], style: FaceStyle) {
  const parts = partNames(style)
  return locks.filter((key) => key === "color" || parts.includes(key))
}

type Roll = {
  style: FaceStyle
  seed: string
  look: FaceLook
  lock: readonly string[]
  keep: Partial<FaceRecipe>
  hues: readonly FaceHue[]
}

function roll({ style, seed, look, lock, keep, hues }: Roll): FaceRecipe {
  const options = { look, lock, keep, hues } as RollOptions<FaceStyle>
  return rollFaceRecipe<FaceStyle>(style, seed, options)
}

type SuggestionInput = {
  value: FaceRecipe
  seed: string
  draw: number
  locks: readonly string[]
  hues: readonly FaceHue[]
}

/* The same seed, draw and locked parts give the same eight faces, so they stay put while the other parts change. */
function suggestionsFor({ value, seed, draw, locks, hues }: SuggestionInput) {
  const lock = activeLocks(locks, value.style)
  return Array.from({ length: SUGGESTION_COUNT }, (_, index) => {
    const rolled = roll({
      style: value.style,
      seed: `${seed}#${draw}.${index}`,
      look: value.look,
      lock,
      keep: value,
      hues,
    })
    const recipe = { ...rolled, painting: value.painting } as FaceRecipe
    return { key: `${draw}.${index}`, recipe }
  })
}

type SwitchInput = {
  value: FaceRecipe
  style: FaceStyle
  cached?: FaceRecipe
  seed: string
  hues: readonly FaceHue[]
}

/* Another pattern keeps the color: the face left there before, or a new one from the seed in a look it has. */
function switchTarget({ value, style, cached, seed, hues }: SwitchInput) {
  if (cached) return { ...cached, color: value.color } as FaceRecipe
  const looks: readonly FaceLook[] = FACE_LOOKS[style]
  const look = looks.includes(value.look) ? value.look : looks[0]
  const keep = { color: value.color }
  const rolled = roll({ style, seed, look, lock: ["color"], keep, hues })
  return withLook({ ...rolled, painting: value.painting }, look)
}

const sameRecipe = (a: FaceRecipe, b: FaceRecipe) =>
  JSON.stringify(a) === JSON.stringify(b)

export {
  activeLocks,
  HISTORY_LIMIT,
  paintingUrl,
  partOptions,
  partValue,
  sameRecipe,
  suggestionsFor,
  switchTarget,
  visibleParts,
  withLook,
  withPart,
}
