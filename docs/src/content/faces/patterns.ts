import type { FacesEntry } from "../types"

export const patterns: FacesEntry[] = [
  {
    slug: "mask-face",
    name: "Masks",
    imports: ["MaskFace"],
    registry: "mask-face",
    description:
      "A filled shape with two straight eye cuts, in eight shapes, six facets and seven kinds of eyes.",
  },
  {
    slug: "rune-face",
    name: "Runes",
    imports: ["RuneFace"],
    registry: "rune-face",
    description:
      "A sign from an alphabet of 164, drawn with strokes on a 40° lattice.",
  },
  {
    slug: "phase-face",
    name: "Phases",
    imports: ["PhaseFace"],
    registry: "phase-face",
    description:
      "A celestial body reduced to a disc and a cut, in ten symbols at four angles.",
  },
  {
    slug: "person-face",
    name: "People",
    imports: ["PersonFace"],
    registry: "person-face",
    description:
      "Line-art busts where the hair, beard, glasses, collar and skin change the person, and the eyes and mouth show the state.",
  },
  {
    slug: "orb-face",
    name: "Orbs",
    imports: ["OrbFace"],
    registry: "orb-face",
    description:
      "Vivid colored spheres with no face, three colors turning inside, where the rhythm and the glow show the state.",
  },
  {
    slug: "planet-face",
    name: "Planets",
    imports: ["PlanetFace"],
    registry: "planet-face",
    description:
      "Flat planets of one color, round or square, with a shadow and craters that turn while the agent works.",
  },
  {
    slug: "world-face",
    name: "Worlds",
    imports: ["WorldFace"],
    registry: "world-face",
    description:
      "Small 3D planets with two eyes, each with its own shape, terrain and orbit.",
  },
  {
    slug: "visor-face",
    name: "Visors",
    imports: ["VisorFace"],
    registry: "visor-face",
    description:
      "One-color astronaut helmets in 3D, with the eyes in the glass of the visor.",
  },
  {
    slug: "native-face",
    name: "Natives",
    imports: ["NativeFace"],
    registry: "native-face",
    description:
      "One-color 3D creatures made of terrain, from a monolith to a volcano.",
  },
]
