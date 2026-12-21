"use client"

import type { FaceProps } from "./face-frame"
import { GlFace, type GlPattern, type GlShape } from "./face-gl"
import {
  FACE_PARTS,
  type FacePartValue,
  type FaceRecipeOf,
} from "./face-recipe"
import { VISOR_GLSL } from "./visor-face.glsl"

type VisorRecipe = FaceRecipeOf<"visors">

const EYES: Record<FacePartValue<"visors", "eyes">, GlShape["eyes"]> = {
  high: [0.085, 0.2, 0.25, 0, 0],
  round: [0.095, 0.19, 0.22, 0, 0],
  dots: [0.1, 0.1, 0.24, 0, 0],
  dashes: [0.13, 0.095, 0.27, 0, 0],
  thin: [0.075, 0.21, 0.18, 0, 0],
  wide: [0.1, 0.16, 0.31, 0, 0],
  big: [0.09, 0.22, 0.25, 0, 0],
  lidded: [0.12, 0.12, 0.27, 0, 0.4],
}

function visorShape(recipe: VisorRecipe): GlShape {
  return {
    a: FACE_PARTS.visors.helmet.indexOf(recipe.helmet),
    b: FACE_PARTS.visors.visor.indexOf(recipe.visor),
    eyes: EYES[recipe.eyes],
    rest: -0.9,
    zoom: recipe.look === "tile" ? 0.9 * 1.14 : 0.94,
  }
}

const VISOR: GlPattern<"visors"> = {
  style: "visors",
  fragment: VISOR_GLSL,
  shape: visorShape,
  pulse: 0.22,
}

/* An astronaut helmet in one color, drawn in WebGL2. The face is the dark glass, with two eyes of light that move with each state. */
function VisorFace(props: FaceProps<VisorRecipe>) {
  return <GlFace pattern={VISOR} {...props} />
}

export { VisorFace }
