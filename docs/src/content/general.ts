import { bySlug } from "./demo-files"
import { generalEntries } from "./general-entries"
import { inRegistry } from "./registry"
import type { Demo, DemoLoader, GeneralEntry } from "./types"

// The Showcase of a kit component is `demos/general/<slug>.tsx`, loaded when the page opens.
const showcases: Partial<Record<string, DemoLoader>> = bySlug(
  import.meta.glob<Demo>("../demos/general/*.tsx", {
    query: "?demo",
    import: "default",
  }),
)

export const general: GeneralEntry[] = generalEntries
  .filter((entry) => inRegistry(entry.slug))
  .map((entry) => {
    const load = showcases[entry.slug]
    return load ? { ...entry, media: { kind: "demo", load } } : entry
  })

export function findGeneralEntry(slug: string): GeneralEntry | undefined {
  return general.find((entry) => entry.slug === slug)
}
