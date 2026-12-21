import { inRegistry } from "./registry"
import type { DemoLoader, Media } from "./types"

type SectionEntry = { slug: string; registry?: string; media?: Media }

type Section = { entries: SectionEntry[] }

type EntryOf<S extends Section> = S["entries"][number]

export function withShowcases<S extends Section>(
  sections: S[],
  showcases: Partial<Record<string, DemoLoader>>,
): S[] {
  return sections.map((section) => ({
    ...section,
    entries: section.entries.map((entry) => {
      const load = showcases[entry.slug]
      return load ? { ...entry, media: { kind: "demo" as const, load } } : entry
    }),
  }))
}

export function findInSections<S extends Section>(
  sections: S[],
  slug: string,
): { entry: EntryOf<S>; section: S } | undefined {
  for (const section of sections) {
    const entries: EntryOf<S>[] = section.entries
    const entry = entries.find((item) => item.slug === slug)
    if (entry) return { entry, section }
  }
  return undefined
}

export function readiness(sections: Section[]) {
  const entries = sections.flatMap((section) => section.entries)
  return {
    count: entries.length,
    ready: entries.filter((entry) => inRegistry(entry.registry)).length,
  }
}
