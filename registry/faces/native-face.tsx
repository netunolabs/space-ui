"use client"

import type { FaceProps } from "./face-frame"
import { GlFace, type GlMotion, type GlPattern, type GlShape } from "./face-gl"
import {
  FACE_PARTS,
  type FacePartValue,
  type FaceRecipeOf,
} from "./face-recipe"
import { NATIVE_GLSL } from "./native-face.glsl"

type NativeRecipe = FaceRecipeOf<"natives">

/* Eye width, height, spread and height on the body, then the light's phase at rest. */
const CAST: Record<
  FacePartValue<"natives", "creature">,
  readonly [number, number, number, number, number]
> = {
  monolith: [0.072, 0.147, 0.155, 0.2, -0.75],
  iceberg: [0.078, 0.142, 0.17, 0.06, -0.8],
  dune: [0.072, 0.13, 0.155, -0.02, -0.8],
  arch: [0.084, 0.124, 0.22, 0.36, -0.75],
  volcano: [0.078, 0.136, 0.175, -0.1, -0.8],
  balancer: [0.074, 0.153, 0.16, -0.04, -0.75],
  basalt: [0.072, 0.142, 0.155, 0.16, -0.7],
  mesa: [0.09, 0.118, 0.21, 0.08, -0.8],
}

function nativeShape(recipe: NativeRecipe): GlShape {
  const [width, height, spread, y, rest] = CAST[recipe.creature]
  const tile = recipe.look === "tile"
  return {
    a: FACE_PARTS.natives.creature.indexOf(recipe.creature),
    eyes: [width, height, spread, y, 0],
    rest,
    zoom: tile ? 0.94 * 1.2 : 0.96,
    uniforms: { uFree: tile ? 0 : 1 },
  }
}

/* The eyes are caves: nearly dark at rest, lit while thinking, working, speaking, done or failing. */
function caveGlow({ pose, time, state, pulse }: GlMotion) {
  if (state === "think") return pose.glow * (0.75 + 0.35 * Math.sin(time * 4))
  const lit = Math.max(pose.happy, pulse, pose.moon * 0.75, pose.ecl)
  return pose.glow * (0.07 + 0.85 * Math.max(lit, pose.dim * 0.25))
}

const NATIVE: GlPattern<"natives"> = {
  style: "natives",
  fragment: NATIVE_GLSL,
  shape: nativeShape,
  supersample: 1.6,
  pixel: 1.1,
  glow: caveGlow,
}

/* A creature made of terrain, like a block of clay, drawn in WebGL2. Its eyes are caves that light up from inside. */
function NativeFace(props: FaceProps<NativeRecipe>) {
  return <GlFace pattern={NATIVE} {...props} />
}

export { NativeFace }
