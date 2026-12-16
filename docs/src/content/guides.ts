import { use } from "react"

import { bySlug, loadOnce } from "./demo-files"
import type { Demo, DemoLoader, Guide, Kit } from "./types"

// The guides are data only, which `just check-docs` reads in Node; chat has its own folder because one slug, `toast`, exists in both.
const guides: Record<Kit, Partial<Record<string, () => Promise<Guide>>>> = {
  general: bySlug(
    import.meta.glob<Guide>("./guides/*.ts", { import: "guide" }),
  ),
  "ai-chat": bySlug(
    import.meta.glob<Guide>("./guides/ai-chat/*.ts", { import: "guide" }),
  ),
}

const examples: Record<Kit, Partial<Record<string, DemoLoader>>> = {
  general: import.meta.glob<Demo>(
    ["../demos/examples/*/*.tsx", "!../demos/examples/ai-chat/**"],
    { query: "?demo", import: "default" },
  ),
  "ai-chat": import.meta.glob<Demo>("../demos/examples/ai-chat/*/*.tsx", {
    query: "?demo",
    import: "default",
  }),
}

const examplesDir: Record<Kit, string> = {
  general: "../demos/examples",
  "ai-chat": "../demos/examples/ai-chat",
}

export function useGuide(kit: Kit, slug: string): Guide | undefined {
  const load = guides[kit][slug]
  return load ? use(loadOnce(load)) : undefined
}

export function exampleLoader(
  kit: Kit,
  slug: string,
  id: string,
): DemoLoader | undefined {
  return examples[kit][`${examplesDir[kit]}/${slug}/${id}.tsx`]
}
