import type { ComponentType } from "react"

export type Priority = "essential" | "important" | "later"

export type Demo = { Component: ComponentType; code: string; file: string }

export type DemoLoader = () => Promise<Demo>

export type Media =
  | { kind: "gif"; src: string; alt: string }
  | { kind: "demo"; load: DemoLoader }

type EntryBase = {
  slug: string
  name: string
  description: string
  /** O que a página mostra no `import`, conferido contra o arquivo do item pelo `just check-docs`. */
  imports: string[]
  media?: Media
}

export type GeneralEntry = EntryBase

export type ChatEntry = EntryBase & {
  /** O id da entrada no catálogo do AI Chat; as peças da base não têm. */
  catalogId?: string
  priority: Priority
  states: string[]
  example: string
  /** O nome no `shadcn add`. Sem ele, ou fora do registry.json, a página mostra o componente como em construção. */
  registry?: string
}

export type ChatSection = {
  id: string
  title: string
  lead?: string
  entries: ChatEntry[]
}

export type Kit = "general" | "ai-chat"

export type GuideExample = {
  /** O nome do arquivo em `docs/src/demos/examples/<slug>/<id>.tsx`. */
  id: string
  title: string
  description: string
}

export type GuideProp = {
  name: string
  type: string
  default?: string
  required?: boolean
  description: string
  /** Os valores de uma prop de escolha, como as variantes, com quando usar cada um. */
  values?: { name: string; description: string }[]
}

export type GuideComponent = {
  component: string
  description?: string
  /** `tokens`: um grupo de variáveis do CSS do setup, cada uma conferida no arquivo; `name` vira a variável e `type`, a utility. */
  kind?: "tokens"
  /** `false` quando a parte não repassa atributos a um elemento: renderiza um conjunto pronto ou nada. */
  attributes?: false
  props: GuideProp[]
}

export type Guide = {
  examples: GuideExample[]
  api: GuideComponent[]
  accessibility: string[]
}
