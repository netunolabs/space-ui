import { IconArrowRight } from "@tabler/icons-react"
import { cn } from "cn"
import { Link } from "react-router"
import { buttonVariants } from "@/components/ui/button"
import { author } from "~/content/author"
import { paintingNamed } from "~/content/scenery"
import { usePageTitle } from "~/layout/page-title"
import { SiteHeader } from "~/layout/site-header"
import { HomeVideo } from "~/ui/home-video"

export function Home() {
  usePageTitle()
  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip">
      <SiteHeader className="sticky top-0 z-30" />
      <main className="site-column w-full flex-1 border-rule xl:border-x">
        <section className="flex flex-col items-center px-5 pt-16 pb-14 text-center sm:pt-24 sm:pb-18">
          <h1 className="max-w-[14ch] text-[2.75rem] leading-[1.04] font-medium tracking-[-0.045em] text-balance sm:text-[4.5rem]">
            UI components for the AI age
          </h1>
          <p className="mt-6 max-w-[34rem] text-lg leading-relaxed text-pretty text-muted-foreground">
            Chat, agent work, approvals and the building blocks around them.
            React components that you copy into your app and own.
          </p>
          <div className="mt-9 grid grid-cols-2 gap-3 sm:flex">
            <Link
              to="/components"
              className={cn(
                buttonVariants({ size: "lg" }),
                "max-sm:col-span-2",
              )}
            >
              View components
              <IconArrowRight aria-hidden="true" />
            </Link>
            <Link
              to="/introduction"
              className={buttonVariants({ variant: "outline", size: "lg" })}
            >
              Docs
            </Link>
            <Link
              to="/demo"
              className={buttonVariants({ variant: "outline", size: "lg" })}
            >
              Demo
            </Link>
          </div>
        </section>
        <section
          aria-label="space-ui in motion"
          className="site-rule border-rule p-2 sm:p-3"
        >
          <HomeVideo />
        </section>
      </main>
      <SiteFooter />
    </div>
  )
}

function SiteFooter() {
  const painting = paintingNamed("calm-sea")
  return (
    <footer className="border-t border-rule">
      <div className="site-column flex flex-col gap-2 px-5 py-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>
          Made by{" "}
          {author.linkedin ? (
            <a
              href={author.linkedin}
              target="_blank"
              rel="noreferrer"
              className="font-medium text-foreground underline-offset-4 hover:underline"
            >
              {author.name}
            </a>
          ) : (
            <span className="font-medium text-foreground">{author.name}</span>
          )}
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
