import { IconMenu2 } from "@tabler/icons-react"

import { Button } from "@/components/ui/button"
import { BrandLink, GithubButton } from "./brand"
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
        <BrandLink>
          <span className="eyebrow hidden text-muted-foreground sm:inline">
            Docs
          </span>
        </BrandLink>
        <div className="flex-1" />
        <Search />
        <GithubButton />
        <ThemeToggle />
      </div>
    </header>
  )
}
