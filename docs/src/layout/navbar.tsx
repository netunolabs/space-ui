import { IconBrandGithub, IconMenu2 } from "@tabler/icons-react"
import { Link } from "react-router"

import { Button } from "@/components/ui/button"
import { Search } from "./search"
import { ThemeToggle } from "./theme-toggle"

export function Navbar({ onMenu }: { onMenu: () => void }) {
  return (
    <header className="sticky top-0 z-30 h-(--docs-navbar) border-b border-rule bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-[1440px] items-center gap-2 px-4 sm:px-6">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Open navigation"
          onClick={onMenu}
          className="lg:hidden"
        >
          <IconMenu2 />
        </Button>
        <Link
          to="/"
          className="flex items-center gap-2.5 rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
        >
          <img src="/icon.svg" alt="" className="size-6" />
          <span className="text-[15px] font-medium tracking-[-0.01em]">
            space-ui
          </span>
          <span className="eyebrow hidden text-muted-foreground sm:inline">
            Docs
          </span>
        </Link>
        <div className="flex-1" />
        <Search />
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="space-ui on GitHub"
          render={
            <a
              href="https://github.com/netunolabs/space-ui"
              target="_blank"
              rel="noreferrer"
            />
          }
        >
          <IconBrandGithub />
        </Button>
        <ThemeToggle />
      </div>
    </header>
  )
}
