import { IconArrowRight } from "@tabler/icons-react"
import type { ReactNode } from "react"
import { Link } from "react-router"

import { buttonVariants } from "@/components/ui/button"
import { componentCount } from "~/content/kits"
import { demoNamed } from "~/content/live-demos"
import { useAudience } from "~/layout/audience"
import { usePageTitle } from "~/layout/page-title"
import { SiteFooter } from "~/layout/site-footer"
import { SiteHeader } from "~/layout/site-header"
import { AgentPrompt } from "~/ui/agent-prompt"
import { AudienceToggle } from "~/ui/audience-toggle"
import { DemoTile } from "~/ui/demo-tile"
import { HomeModules } from "~/ui/home/modules"
import { HomeStart } from "~/ui/home/start"
import { HomeVideos } from "~/ui/home/videos"

const picks = ["workspace", "planning", "faces"].map((slug) => {
  const demo = demoNamed(slug)
  if (!demo) throw new Error(`No demo "${slug}"`)
  return demo
})

const facts = [
  {
    title: "Accessible",
    text: "Keyboard, focus and screen readers on every component, with notes on each page.",
  },
  {
    title: "Light and dark",
    text: "Every state is tested in both themes, with automatic accessibility checks.",
  },
  {
    title: "Your brand",
    text: "Colors, radius and fonts come from one file of CSS variables.",
  },
  {
    title: "Free",
    text: "MIT license, for personal and commercial projects.",
  },
]

export function Home() {
  usePageTitle()
  const [audience, setAudience] = useAudience()
  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip">
      <SiteHeader
        className="sticky top-0 z-30"
        center={<AudienceToggle value={audience} onChange={setAudience} />}
      />
      <main className="site-column w-full flex-1 px-5 pt-10 pb-24 sm:px-6 lg:pt-14">
        {audience === "agent" ? <AgentPrompt /> : <HumanHome />}
      </main>
      <SiteFooter />
    </div>
  )
}

function HumanHome() {
  return (
    <>
      <header className="relative isolate">
        <div aria-hidden="true" className="hero-dots hidden md:block" />
        <p className="eyebrow mb-4 text-eyebrow">SPACE UI</p>
        <h1 className="text-[2.25rem] leading-[1.1] font-medium tracking-[-0.035em] text-balance sm:text-[3rem]">
          UI components for the AI age
        </h1>
        <p className="mt-4 max-w-[38rem] text-lg leading-relaxed text-pretty text-muted-foreground">
          Chat, agent work, approvals and the building blocks around them. React
          components that you copy into your app and own.
        </p>
        <div className="mt-7 flex flex-wrap gap-2.5">
          <Link to="/quick-start" className={buttonVariants()}>
            Get started
            <IconArrowRight aria-hidden="true" />
          </Link>
          <Link
            to="/introduction"
            className={buttonVariants({ variant: "outline" })}
          >
            See all {componentCount} components
          </Link>
        </div>
      </header>
      <section aria-label="Each module in motion" className="mt-10">
        <HomeVideos />
      </section>
      <HomeSection
        id="modules"
        title="Four modules, one style"
        lead="Take one component or a whole module. They share the same tokens and work together. The previews are live, so go ahead and click."
      >
        <HomeModules />
      </HomeSection>
      <HomeSection
        id="start"
        title="The code is yours"
        lead="Add it by hand or let your coding agent do it. Either way, the source lands in your app."
      >
        <HomeStart />
      </HomeSection>
      <HomeSection
        id="demos"
        title="See it as a product"
        lead="Complete screens made only of the kit. Each one opens in its own tab."
        action={
          <Link to="/demo" className={buttonVariants({ variant: "outline" })}>
            All demos
            <IconArrowRight aria-hidden="true" />
          </Link>
        }
      >
        <ul className="grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {picks.map((demo) => (
            <li key={demo.slug}>
              <DemoTile demo={demo} />
            </li>
          ))}
        </ul>
      </HomeSection>
      <dl className="mt-24 grid gap-8 border-t border-rule pt-10 sm:grid-cols-2 lg:grid-cols-4">
        {facts.map(({ title, text }) => (
          <div key={title}>
            <dt className="font-medium">{title}</dt>
            <dd className="mt-1.5 text-[15px] leading-relaxed text-pretty text-muted-foreground">
              {text}
            </dd>
          </div>
        ))}
      </dl>
    </>
  )
}

type HomeSectionProps = {
  id: string
  title: string
  lead: string
  action?: ReactNode
  children: ReactNode
}

function HomeSection({ id, title, lead, action, children }: HomeSectionProps) {
  return (
    <section aria-labelledby={id} className="mt-24">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
        <div>
          <h2
            id={id}
            className="text-[1.75rem] leading-tight font-medium tracking-[-0.03em] text-balance sm:text-[2.25rem]"
          >
            {title}
          </h2>
          <p className="mt-3 max-w-[40rem] text-[17px] leading-relaxed text-pretty text-muted-foreground">
            {lead}
          </p>
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}
