import {
  IconArrowRight,
  IconMessageCircle,
  IconTerminal2,
} from "@tabler/icons-react"
import type { ReactNode } from "react"
import { Link } from "react-router"
import { buttonVariants } from "@/components/ui/button"
import { chatReady } from "~/content/ai-chat"
import { appReady } from "~/content/app"
import { facesReady } from "~/content/faces"
import { general } from "~/content/general"
import { type Painting, paintingNamed, paintingStyle } from "~/content/scenery"

type BlockLink = { label: string; href: string }

type Block = {
  eyebrow: string
  title: string
  description: string
  primary: BlockLink
  secondary?: BlockLink
  painting: Painting
  visual: ReactNode
}

const blocks: Block[] = [
  {
    eyebrow: "Components",
    title: "Every component, live",
    description:
      "The general, AI Chat, App and Faces kits, each component with a live demo, the code to copy and its API.",
    primary: { label: "View components", href: "/components" },
    secondary: { label: "AI Chat", href: "/components/ai-chat" },
    painting: paintingNamed("calm-sea"),
    visual: <ComponentCount />,
  },
  {
    eyebrow: "Docs",
    title: "Install once, own the code",
    description:
      "Point your app at the registry, add the setup and copy in only what you need. The code lands in your app and is yours.",
    primary: { label: "Read the docs", href: "/introduction" },
    secondary: { label: "Quick start", href: "/quick-start" },
    painting: paintingNamed("sierra-nevada"),
    visual: <InstallLine />,
  },
  {
    eyebrow: "Demo",
    title: "See it in a real product",
    description:
      "A conversation with a paid media agent, made only of SPACE UI components. Approve the ad or send a message.",
    primary: { label: "Open the demo", href: "/demo" },
    painting: paintingNamed("twilight"),
    visual: <DemoBubble />,
  },
]

export function HomeBlocks() {
  return (
    <ul className="flex flex-col gap-4">
      {blocks.map((block) => (
        <li key={block.eyebrow}>
          <HomeBlock block={block} />
        </li>
      ))}
    </ul>
  )
}

function HomeBlock({ block }: { block: Block }) {
  return (
    <article className="grid items-center gap-6 rounded-2xl border border-rule bg-background p-4 sm:p-6 md:grid-cols-[1fr_minmax(0,24rem)] md:gap-10 md:p-8">
      <div className="flex flex-col items-start">
        <p className="eyebrow mb-3 text-eyebrow">{block.eyebrow}</p>
        <h2 className="text-2xl leading-tight font-medium tracking-[-0.02em] text-balance">
          {block.title}
        </h2>
        <p className="mt-3 max-w-[34rem] text-[15px] leading-relaxed text-pretty text-muted-foreground">
          {block.description}
        </p>
        <div className="mt-6 flex flex-wrap gap-2.5">
          <Link to={block.primary.href} className={buttonVariants()}>
            {block.primary.label}
            <IconArrowRight aria-hidden="true" />
          </Link>
          {block.secondary && (
            <Link
              to={block.secondary.href}
              className={buttonVariants({ variant: "outline" })}
            >
              {block.secondary.label}
            </Link>
          )}
        </div>
      </div>
      <div
        aria-hidden="true"
        className="painting flex aspect-[16/10] items-center justify-center p-6"
        style={paintingStyle(block.painting)}
      >
        <div className="glass glass-sm w-full max-w-[18rem]">
          <div className="glass-face px-4 py-3.5">{block.visual}</div>
        </div>
      </div>
    </article>
  )
}

function ComponentCount() {
  return (
    <div className="flex items-baseline gap-2">
      <span className="text-3xl font-medium tracking-[-0.03em] tabular-nums">
        {general.length + chatReady + appReady + facesReady}
      </span>
      <span className="text-sm text-muted-foreground">
        components in the registry
      </span>
    </div>
  )
}

function InstallLine() {
  return (
    <div className="flex items-center gap-2.5 font-mono text-xs">
      <IconTerminal2 className="size-4 shrink-0 text-eyebrow" />
      <span className="truncate">shadcn add @space-ui/composer</span>
    </div>
  )
}

function DemoBubble() {
  return (
    <div className="flex items-start gap-2.5 text-sm">
      <IconMessageCircle className="mt-0.5 size-4 shrink-0 text-eyebrow" />
      <span className="leading-snug">
        The ad is ready. Approve it to start the campaign?
      </span>
    </div>
  )
}
