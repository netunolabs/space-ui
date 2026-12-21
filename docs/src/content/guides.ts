import { use } from "react"

import { bySlug, loadOnce } from "./demo-files"
import type { Demo, DemoLoader, Guide, Kit } from "./types"

// The guides are data only, which `just check-docs` reads in Node; each kit but the general one has its own folder: `toast` is a slug in two kits.
const guides: Record<Kit, Partial<Record<string, () => Promise<Guide>>>> = {
  general: bySlug(
    import.meta.glob<Guide>("./guides/*.ts", { import: "guide" }),
  ),
  "ai-chat": bySlug(
    import.meta.glob<Guide>("./guides/ai-chat/*.ts", { import: "guide" }),
  ),
  app: bySlug(
    import.meta.glob<Guide>("./guides/app/*.ts", { import: "guide" }),
  ),
  faces: bySlug(
    import.meta.glob<Guide>("./guides/faces/*.ts", { import: "guide" }),
  ),
}

const examples: Record<Kit, Partial<Record<string, DemoLoader>>> = {
  general: import.meta.glob<Demo>(
    [
      "../demos/examples/*/*.tsx",
      "!../demos/examples/ai-chat/**",
      "!../demos/examples/app/**",
      "!../demos/examples/faces/**",
    ],
    { query: "?demo", import: "default" },
  ),
  "ai-chat": import.meta.glob<Demo>("../demos/examples/ai-chat/*/*.tsx", {
    query: "?demo",
    import: "default",
  }),
  app: import.meta.glob<Demo>("../demos/examples/app/*/*.tsx", {
    query: "?demo",
    import: "default",
  }),
  faces: import.meta.glob<Demo>("../demos/examples/faces/*/*.tsx", {
    query: "?demo",
    import: "default",
  }),
}

const examplesDir: Record<Kit, string> = {
  general: "../demos/examples",
  "ai-chat": "../demos/examples/ai-chat",
  app: "../demos/examples/app",
  faces: "../demos/examples/faces",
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
