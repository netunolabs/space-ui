const NAME = /([^/]+)\.tsx?$/

// O nome do arquivo é o slug: `../demos/ai-chat/agent-message.tsx` vira `agent-message`.
export function bySlug<T>(
  modules: Record<string, () => Promise<T>>,
): Record<string, () => Promise<T>> {
  const slugs: Record<string, () => Promise<T>> = {}
  for (const [path, load] of Object.entries(modules)) {
    const slug = path.match(NAME)?.[1] ?? path
    if (Object.hasOwn(slugs, slug))
      throw new Error(`Dois arquivos com o slug "${slug}": ${path}`)
    slugs[slug] = load
  }
  return slugs
}

const loaded = new Map<() => Promise<unknown>, Promise<unknown>>()

// O `use` do React pede a mesma Promise a cada render: cada arquivo carrega uma vez só, e a rejeitada fica, senão o `use` busca de novo sem parar.
export function loadOnce<T>(load: () => Promise<T>): Promise<T> {
  let promise = loaded.get(load)
  if (!promise) {
    promise = load()
    loaded.set(load, promise)
  }
  return promise as Promise<T>
}
