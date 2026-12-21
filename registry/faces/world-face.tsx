"use client"

import type { FaceProps } from "./face-frame"
import { GlFace, type GlPattern, type GlShape } from "./face-gl"
import {
  FACE_PARTS,
  type FacePartValue,
  type FaceRecipeOf,
} from "./face-recipe"
import { WORLD_GLSL } from "./world-face.glsl"

type WorldRecipe = FaceRecipeOf<"worlds">

const EYES: Record<FacePartValue<"worlds", "eyes">, GlShape["eyes"]> = {
  pill: [0.108, 0.245, 0.31, 0.05, 0],
  round: [0.135, 0.15, 0.33, 0.04, 0],
  big: [0.16, 0.23, 0.35, 0.05, 0],
  tall: [0.085, 0.3, 0.27, 0.05, 0],
  lid: [0.15, 0.19, 0.34, 0.04, 0.55],
  small: [0.085, 0.105, 0.28, 0.03, 0],
  wide: [0.125, 0.25, 0.42, 0.05, 0],
}

/* The shader's terrain numbers: storm is 7, and 6 is unused. */
const TERRAIN: Record<FacePartValue<"worlds", "terrain">, number> = {
  craters: 0,
  bands: 1,
  ocean: 2,
  cap: 3,
  dunes: 4,
  channel: 5,
  storm: 7,
}

function worldShape(recipe: WorldRecipe): GlShape {
  const c = FACE_PARTS.worlds.orbit.indexOf(recipe.orbit)
  const ringed = recipe.orbit === "thin-ring" || recipe.orbit === "wide-ring"
  const [width, height, spread, y, lid] = EYES[recipe.eyes]
  const fit = ringed ? 0.96 : c > 0 ? 0.92 : 0.94
  return {
    a: FACE_PARTS.worlds.shape.indexOf(recipe.shape),
    b: TERRAIN[recipe.terrain],
    c,
    eyes: [width, height, spread, ringed ? 0.17 : y, lid],
    rest: -1.1,
    zoom: fit * (recipe.look === "tile" ? 1.14 : 1),
  }
}

const WORLD: GlPattern<"worlds"> = {
  style: "worlds",
  fragment: WORLD_GLSL,
  shape: worldShape,
}

/* A small planet or moon with two eyes, drawn in WebGL2. The eyes light up on the night side, and each state moves the light. */
function WorldFace(props: FaceProps<WorldRecipe>) {
  return <GlFace pattern={WORLD} {...props} />
}

export { WorldFace }
