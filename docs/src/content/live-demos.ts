import { products } from "./products"
import type { DemoLoader, Kit } from "./types"

export type LiveDemo = {
  slug: string
  kit: Kit
  title: string
  hint: string
  painting: string
} & ({ agent: "social" | "ads" | "care" } | { load: DemoLoader })

/* A new demo also needs its pictures: run `just thumbs` and commit them. */
export const liveDemos: LiveDemo[] = [
  {
    slug: "scheduler",
    kit: "general",
    title: "Post scheduler",
    hint: "Write a post, pick the networks and the time, and confirm it in a dialog.",
    painting: "kanab-canyon",
    load: products.schedulePost,
  },
  {
    slug: "settings",
    kit: "general",
    title: "Brand settings",
    hint: "A form with fields, switches and a dialog before the risky action.",
    painting: "calm-sea",
    load: products.settings,
  },
  {
    slug: "workspace",
    kit: "app",
    title: "Team workspace",
    hint: "An icon rail, a list of conversations and the chat of people and agents.",
    painting: "white-terraces",
    load: products.workspace,
  },
  {
    slug: "inspector",
    kit: "app",
    title: "Agent inspector",
    hint: "Send a message and follow the events, the timings and the raw data.",
    painting: "natural-arch",
    load: products.inspector,
  },
  {
    slug: "chat",
    kit: "ai-chat",
    title: "Create a post",
    hint: "The agent makes four photos and a caption, and waits for your approval.",
    painting: "twilight",
    agent: "social",
  },
  {
    slug: "planning",
    kit: "ai-chat",
    title: "Plan a week",
    hint: "A plan to approve and a calendar where you drag the posts.",
    painting: "zoroaster-peak",
    load: products.contentPlanning,
  },
  {
    slug: "ads",
    kit: "ai-chat",
    title: "Review the ads",
    hint: "Ask about the week and get the metrics inside the reply.",
    painting: "sierra-nevada",
    agent: "ads",
  },
  {
    slug: "comments",
    kit: "ai-chat",
    title: "Answer comments",
    hint: "A queue of suggested replies to send, edit or skip.",
    painting: "pink-terraces",
    agent: "care",
  },
  {
    slug: "faces",
    kit: "faces",
    title: "Faces for a team",
    hint: "Pick an agent and build its face, in eight patterns and eight states.",
    painting: "natural-arch",
    load: products.agentFaces,
  },
]

export const demoNamed = (slug: string | undefined) =>
  liveDemos.find((demo) => demo.slug === slug)

export const demoHref = ({ slug }: LiveDemo) => `/demo/${slug}`
