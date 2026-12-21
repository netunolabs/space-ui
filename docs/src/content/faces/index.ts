import { bySlug } from "../demo-files"
import { findInSections, readiness, withShowcases } from "../sections"
import type { Demo, DemoLoader, FacesSection } from "../types"
import { building } from "./building"
import { faces } from "./faces"
import { patterns } from "./patterns"

const sections: FacesSection[] = [
  {
    id: "base",
    title: "Base",
    lead: "A face is a recipe, a small object saved with the agent: Face draws any recipe, and the frame under it holds the tile, the state and the motion.",
    entries: faces,
  },
  {
    id: "patterns",
    title: "Patterns",
    lead: "Eight ways to draw an agent, five in SVG and CSS and three as small 3D scenes. A workspace picks one, and each agent gets its own face in it.",
    entries: patterns,
  },
  {
    id: "building",
    title: "Building",
    lead: "The screens where a person makes the faces: one to build an agent's face, one to choose the pattern for the whole workspace.",
    entries: building,
  },
]

const showcases: Partial<Record<string, DemoLoader>> = bySlug(
  import.meta.glob<Demo>("../../demos/faces/*.tsx", {
    query: "?demo",
    import: "default",
  }),
)

export const facesSections = withShowcases(sections, showcases)

export const findFacesEntry = (slug: string) =>
  findInSections(facesSections, slug)

export const { count: facesCount, ready: facesReady } = readiness(facesSections)
