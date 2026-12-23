import { products } from "~/content/products"
import { paintingNamed } from "~/content/scenery"
import { usePageTitle } from "~/layout/page-title"
import { KitTree } from "~/ui/kit-tree"
import { PaintedCard } from "~/ui/painted-card"
import { PaintingCredits } from "~/ui/painting-credits"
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
    title: "Build an agent chat",
    description:
      "Messages, agent work, approvals and the composer, made for AI agents.",
    href: "/components/ai-chat",
    painting: "twilight",
  },
  {
    title: "Open a full screen",
    description:
      "Complete product screens made only of the kit, each in its own tab.",
    href: "/demo",
    painting: "calm-sea",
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

      <section aria-labelledby="map" className="mt-14">
        <SectionHeading
          id="map"
          title="How it is organized"
          lead="One kit, four modules. Pick a module, or go straight to a type of component."
        />
        <KitTree />
      </section>

      <section aria-labelledby="start-here" className="mt-20">
        <SectionHeading
          id="start-here"
          title="Start here"
          lead="From an empty app to an agent chat."
        />
        <ol className="grid gap-10 sm:grid-cols-2 sm:gap-x-6 lg:grid-cols-4 lg:gap-5">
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

      <section aria-labelledby="live" className="mt-20">
        <SectionHeading
          id="live"
          title="Try it here"
          lead="A conversation with a paid media agent, made only of the kit. Approve the ad or send a message."
        />
        <ProductShowcase
          title="AI Chat"
          caption="The screen, the messages, the metrics, an approval and the composer, working together."
          painting={paintingNamed("twilight")}
          load={products.aiChat}
        />
      </section>

      <footer className="mt-24 border-t border-rule pt-6">
        <PaintingCredits />
      </footer>
    </article>
  )
}

type SectionHeadingProps = { id: string; title: string; lead: string }

function SectionHeading({ id, title, lead }: SectionHeadingProps) {
  return (
    <header className="mb-7">
      <h2
        id={id}
        className="text-[1.75rem] leading-tight font-medium tracking-[-0.02em]"
      >
        {title}
      </h2>
      <p className="mt-2 text-pretty text-muted-foreground">{lead}</p>
    </header>
  )
}
