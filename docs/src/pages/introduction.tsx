import {
  IconBoxMultiple,
  IconLayoutSidebar,
  IconMessageChatbot,
  IconMoodSmile,
  IconPalette,
} from "@tabler/icons-react"

import { chatCount, chatReady } from "~/content/ai-chat"
import { appCount, appReady } from "~/content/app"
import { facesCount, facesReady } from "~/content/faces"
import { general } from "~/content/general"
import { products } from "~/content/products"
import { paintingNamed, paintings } from "~/content/scenery"
import { usePageTitle } from "~/layout/page-title"
import { Lattice } from "~/ui/lattice"
import { PaintedCard } from "~/ui/painted-card"
import { ProductShowcase } from "~/ui/product-showcase"

const steps = [
  {
    title: "Install the kit",
    description:
      "Point your app at the space-ui registry and add the setup once.",
    href: "/installation",
    painting: "sierra-nevada",
  },
  {
    title: "Build your first screen",
    description:
      "Add a component, import it and ship a screen in a few minutes.",
    href: "/quick-start",
    painting: "pink-terraces",
  },
  {
    title: "Browse the components",
    description:
      "The general building blocks: buttons, fields, dialogs and menus.",
    href: "/components",
    painting: "calm-sea",
  },
  {
    title: "Build an agent chat",
    description:
      "Messages, agent work, approvals and the composer, made for AI agents.",
    href: "/components/ai-chat",
    painting: "twilight",
  },
]

export function Introduction() {
  usePageTitle("Introduction")
  return (
    <article
      data-doc-article
      className="relative isolate mx-auto w-full max-w-[960px]"
    >
      <div aria-hidden="true" className="hero-dots hidden md:block" />
      <header>
        <p className="eyebrow mb-4 text-eyebrow">SPACE UI</p>
        <h1 className="max-w-[18ch] text-[2.25rem] leading-[1.1] font-medium tracking-[-0.035em] text-balance sm:text-[3rem]">
          The UI kit for apps and agents
        </h1>
        <p className="mt-5 max-w-[38rem] text-lg leading-relaxed text-pretty text-muted-foreground">
          Accessible React components on the ui-sdk, delivered as a shadcn
          registry. You copy the code into your app, and it is yours.
        </p>
      </header>

      <ProductShowcase
        title="AI Chat"
        caption="A conversation with a paid media agent, made only of space-ui components. Approve the ad or send a message."
        painting={paintingNamed("twilight")}
        load={products.aiChat}
        className="mt-12"
      />

      <ProductShowcase
        title="Schedule a post"
        caption="A post scheduler for the same brand, made only of the general components. Go over the X limit, change the time or schedule it."
        painting={paintingNamed("kanab-canyon")}
        load={products.schedulePost}
        className="mt-6"
      />

      <section aria-labelledby="start-here" className="mt-16">
        <h2
          id="start-here"
          className="text-[1.75rem] leading-tight font-medium tracking-[-0.02em]"
        >
          Start here
        </h2>
        <p className="mt-2 text-muted-foreground">
          From an empty app to an agent chat.
        </p>
        <ol className="mt-7 grid gap-10 sm:grid-cols-2 sm:gap-x-6 lg:grid-cols-4 lg:gap-5">
          {steps.map((step, index) => (
            <li key={step.href}>
              <PaintedCard
                number={String(index + 1).padStart(2, "0")}
                title={step.title}
                description={step.description}
                href={step.href}
                painting={paintingNamed(step.painting)}
              />
            </li>
          ))}
        </ol>
      </section>

      <ExploreSection />

      <PaintingCredits />
    </article>
  )
}

function ExploreSection() {
  return (
    <section aria-labelledby="explore" className="mt-24">
      <h2
        id="explore"
        className="text-[1.75rem] leading-tight font-medium tracking-[-0.02em]"
      >
        Explore the docs
      </h2>
      <p className="mt-2 text-muted-foreground">
        What lives in the kit today, and what is on the way.
      </p>
      <div className="mt-7">
        <Lattice
          items={[
            {
              href: "/components",
              icon: <IconBoxMultiple />,
              title: "General components",
              description: `${general.length} components in the registry, from Button to Tooltip.`,
            },
            {
              href: "/components/ai-chat",
              icon: <IconMessageChatbot />,
              title: "AI Chat",
              description:
                chatReady < chatCount
                  ? `${chatCount} components for talking to agents, ${chatReady} in the registry so far.`
                  : `${chatCount} components for talking to agents, from the message to the approval.`,
            },
            {
              href: "/components/app",
              icon: <IconLayoutSidebar />,
              title: "App",
              description:
                appReady < appCount
                  ? `${appCount} components for the app around the chat, ${appReady} in the registry so far.`
                  : `${appCount} components for the app around the chat, from the frame to the inspector.`,
            },
            {
              href: "/components/faces",
              icon: <IconMoodSmile />,
              title: "Faces",
              description:
                facesReady < facesCount
                  ? `${facesCount} components that give each agent a face, ${facesReady} in the registry so far.`
                  : `${facesCount} components that give each agent a face, from eight patterns to the creator.`,
            },
            {
              href: "/installation",
              icon: <IconPalette />,
              title: "Setup",
              description:
                "The registry, the setup, the Vite plugin, the CSS order and the fonts.",
            },
          ]}
        />
      </div>
    </section>
  )
}

function PaintingCredits() {
  return (
    <footer className="mt-24 border-t border-rule pt-6 text-xs leading-relaxed text-muted-foreground">
      Paintings in the public domain:{" "}
      {paintings.map((painting, index) => (
        <span key={painting.id}>
          {index > 0 && ", "}
          <a
            href={painting.source}
            target="_blank"
            rel="noreferrer"
            className="hover:text-foreground hover:underline"
          >
            {painting.title}
          </a>{" "}
          ({painting.author}, {painting.year})
        </span>
      ))}
      .
    </footer>
  )
}
