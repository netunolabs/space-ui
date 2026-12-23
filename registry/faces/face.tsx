import type * as React from "react"

import type { FaceProps } from "./face-frame"
import {
  FACE_LOOKS,
  type FaceLook,
  type FaceRecipe,
  type FaceStyle,
  faceLabel,
} from "./face-recipe"
import { MaskFace } from "./mask-face"
import { NativeFace } from "./native-face"
import { OrbFace } from "./orb-face"
import { PersonFace } from "./person-face"
import { PhaseFace } from "./phase-face"
import { PlanetFace } from "./planet-face"
import { RuneFace } from "./rune-face"
import { VisorFace } from "./visor-face"
import { WorldFace } from "./world-face"

const PATTERNS: {
  [S in FaceStyle]: React.ComponentType<
    FaceProps<Extract<FaceRecipe, { style: S }>>
  >
} = {
  masks: MaskFace,
  runes: RuneFace,
  phases: PhaseFace,
  people: PersonFace,
  orbs: OrbFace,
  worlds: WorldFace,
  visors: VisorFace,
  natives: NativeFace,
  planets: PlanetFace,
}

/* Any saved face: the recipe's `style` picks the pattern that draws it. */
function Face({ recipe, ...props }: FaceProps) {
  const Pattern = PATTERNS[recipe.style] as
    | React.ComponentType<FaceProps>
    | undefined
  return Pattern ? <Pattern recipe={recipe} {...props} /> : null
}

/* The looks a pattern offers: `painting` only when the app has images for it. */
function faceLooks(style: FaceStyle, paintings?: readonly string[]) {
  const looks: readonly FaceLook[] = FACE_LOOKS[style]
  return looks.filter((look) => look !== "painting" || !!paintings?.length)
}

type FaceTextValue = string | number | boolean

/** Every text the face builders show: a key alone names a section or a button, a key and a value name that value. */
type FaceText = (key: string, value?: FaceTextValue) => string

const NAMES: Record<string, string> = {
  style: "Pattern",
  lock: "Shuffle keeps this part",
  grey: "Grey hair",
  second: "Second color",
  third: "Third color",
}

const VALUES: Record<string, Record<string, string>> = {
  state: {
    idle: "Idle",
    think: "Thinking",
    work: "Working",
    speak: "Responding",
    wait: "Waiting for you",
    done: "Done",
    error: "Error",
    pause: "Paused",
  },
  angle: {
    "-40": "Rocket",
    "0": "Straight",
    "40": "Reverse",
    "140": "Flipped",
  },
  about: {
    masks: "A solid shape with two straight cuts. Only the cut moves.",
    runes: "A sign from its own alphabet of stems and 40° strokes.",
    phases: "A disc and a cut, moved by the shadow and the orbit.",
    people: "Line portraits with hair, glasses, collar and skin.",
    orbs: "Spheres of bright color, with three hues swirling inside.",
    worlds: "Small planets and moons with two eyes.",
    visors: "Astronaut helmets, with the face in the dark glass.",
    natives: "Creatures made of terrain, like blocks of clay.",
    planets: "Flat planets in one color, with a shadow and craters.",
  },
}

/* Parts counted from 0 in the recipe, shown from 1. */
const ZERO_BASED = ["variant", "sign", "painting"]

/* The English default of `getLabel`: `faceLabel` for any id, plus the words an id can't give, such as "Waiting for you". */
function faceText(key: string, value?: FaceTextValue): string {
  if (value === undefined) return NAMES[key] ?? faceLabel(key)
  if (key === "lock") return `Lock ${faceText(String(value)).toLowerCase()}`
  const named = VALUES[key]?.[String(value)]
  if (named) return named
  if (typeof value === "boolean") return value ? "Yes" : "No"
  if (key === "skin") return `Tone ${value}`
  if (typeof value === "number")
    return String(ZERO_BASED.includes(key) ? value + 1 : value)
  return faceLabel(value)
}

export type { FaceProps } from "./face-frame"
export type {
  FaceHue,
  FaceLook,
  FaceRecipe,
  FaceRecipeOf,
  FaceState,
  FaceStyle,
} from "./face-recipe"
export {
  FACE_HUES,
  FACE_LOOKS,
  FACE_PARTS,
  FACE_STATES,
  FACE_STYLES,
  faceLabel,
  faceSeed,
  parseFaceRecipe,
  rollFaceRecipe,
} from "./face-recipe"
export { faceSamples } from "./face-recipe.samples"
export type { FaceText, FaceTextValue }
export { Face, faceLooks, faceText }
