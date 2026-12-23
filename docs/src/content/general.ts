import { bySlug } from "./demo-files"
import { generalEntries } from "./general-entries"
import { generalSectionList } from "./general-sections"
import { inRegistry } from "./registry"
import { findInSections, withShowcases } from "./sections"
import type { Demo, DemoLoader, GeneralSection } from "./types"

// The Showcase of a kit component is `demos/general/<slug>.tsx`, loaded when the page opens.
const showcases: Partial<Record<string, DemoLoader>> = bySlug(
  import.meta.glob<Demo>("../demos/general/*.tsx", {
    query: "?demo",
    import: "default",
  }),
)

const general = generalEntries.filter((entry) => inRegistry(entry.slug))

const sections: GeneralSection[] = generalSectionList.map((section) => ({
  ...section,
  entries: general.filter((entry) => entry.section === section.id),
}))

export const generalSections = withShowcases(sections, showcases)

export const findGeneralEntry = (slug: string) =>
  findInSections(generalSections, slug)

export const generalCount = general.length
