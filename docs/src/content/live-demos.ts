import { products } from "./products"
import type { DemoLoader } from "./types"

export type LiveDemo = { slug: string; title: string; hint: string } & (
  | { agent: "social" | "ads" | "care" }
  | { load: DemoLoader }
)

type Group = { title: string; demos: LiveDemo[] }

export const liveDemos: Group[] = [
  {
    title: "AI Chat",
    demos: [
      {
        slug: "chat",
        title: "Create a post",
        hint: "Photos, a caption and one approval",
        agent: "social",
      },
      {
        slug: "ads",
        title: "Review the ads",
        hint: "Metrics of the week in the reply",
        agent: "ads",
      },
      {
        slug: "comments",
        title: "Answer comments",
        hint: "A queue of suggested replies",
        agent: "care",
      },
      {
        slug: "planning",
        title: "Plan a week",
        hint: "A plan to approve and a calendar",
        load: products.contentPlanning,
      },
    ],
  },
  {
    title: "General components",
    demos: [
      {
        slug: "scheduler",
        title: "Post scheduler",
        hint: "Fields, dates, dialogs and toasts",
        load: products.schedulePost,
      },
      {
        slug: "settings",
        title: "Brand settings",
        hint: "Forms, switches and a danger zone",
        load: products.settings,
      },
    ],
  },
]

export const firstDemo = liveDemos[0].demos[0]

export const demoNamed = (slug: string | undefined) =>
  liveDemos.flatMap((group) => group.demos).find((demo) => demo.slug === slug)
