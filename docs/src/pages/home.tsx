import { author } from "~/content/author"
import { paintingNamed } from "~/content/scenery"
import { useAudience } from "~/layout/audience"
import { usePageTitle } from "~/layout/page-title"
import { SiteHeader } from "~/layout/site-header"
import { AgentPrompt } from "~/ui/agent-prompt"
import { AudienceToggle } from "~/ui/audience-toggle"
import { HomeBlocks } from "~/ui/home-blocks"
import { HomeVideo } from "~/ui/home-video"

export function Home() {
  usePageTitle()
  const [audience, setAudience] = useAudience()
  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip">
      <SiteHeader
        className="sticky top-0 z-30"
        center={<AudienceToggle value={audience} onChange={setAudience} />}
      />
      <main className="site-column w-full flex-1 px-5 pt-10 pb-16 sm:px-6 lg:pt-14">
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
      </header>
      <section aria-label="SPACE UI in motion" className="mt-10">
        <HomeVideo />
      </section>
      <section aria-label="Explore SPACE UI" className="mt-10">
        <HomeBlocks />
      </section>
    </>
  )
}

function SiteFooter() {
  const painting = paintingNamed("twilight")
  return (
    <footer className="border-t border-rule">
      <div className="site-column flex flex-col gap-2 px-5 py-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>
          Made by{" "}
          <a
            href={author.linkedin}
            target="_blank"
            rel="noreferrer"
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            {author.name}
          </a>
        </p>
        <p className="text-xs">
          Painting in the video:{" "}
          <a
            href={painting.source}
            target="_blank"
            rel="noreferrer"
            className="underline-offset-4 hover:text-foreground hover:underline"
          >
            {painting.title}
          </a>
          , {painting.author}, {painting.year}
        </p>
      </div>
    </footer>
  )
}
