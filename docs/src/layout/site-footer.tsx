import { author } from "~/content/author"
import { PaintingCredits } from "~/ui/painting-credits"

export function SiteFooter() {
  return (
    <footer className="border-t border-rule">
      <div className="site-column grid gap-4 px-5 py-8 text-muted-foreground sm:px-6 md:grid-cols-[auto_minmax(0,40rem)] md:justify-between md:gap-12">
        <p className="text-sm">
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
        <PaintingCredits />
      </div>
    </footer>
  )
}
