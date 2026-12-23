import { author } from "~/content/author"
import { LicensesLink } from "./licenses-link"

export function SiteFooter() {
  return (
    <footer className="border-t border-rule">
      <div className="site-column flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-8 text-sm text-muted-foreground sm:px-6">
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
        <LicensesLink />
      </div>
    </footer>
  )
}
