const NAME = /([^/]+)\.tsx?$/

// The file name is the slug: `../demos/ai-chat/agent-message.tsx` becomes `agent-message`.
export function bySlug<T>(
  modules: Record<string, () => Promise<T>>,
): Record<string, () => Promise<T>> {
  const slugs: Record<string, () => Promise<T>> = {}
  for (const [path, load] of Object.entries(modules)) {
    const slug = path.match(NAME)?.[1] ?? path
    if (Object.hasOwn(slugs, slug))
      throw new Error(`Two files with the slug "${slug}": ${path}`)
    slugs[slug] = load
  }
  return slugs
}

const loaded = new Map<() => Promise<unknown>, Promise<unknown>>()

// React's `use` wants the same Promise on each render: each file loads once, and a rejected one stays, or `use` would fetch forever.
export function loadOnce<T>(load: () => Promise<T>): Promise<T> {
  let promise = loaded.get(load)
  if (!promise) {
    promise = load()
    loaded.set(load, promise)
  }
  return promise as Promise<T>
}
