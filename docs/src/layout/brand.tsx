import { IconBrandGithub } from "@tabler/icons-react"
import type { ReactNode } from "react"
import { Link } from "react-router"

import { Button } from "@/components/ui/button"

export function BrandLink({ children }: { children?: ReactNode }) {
  return (
    <Link
      to="/"
      className="flex items-center gap-2.5 rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
    >
      <img src="/icon.svg" alt="" className="size-6" />
      <span className="text-[15px] font-medium tracking-[-0.01em]">
        SPACE UI
      </span>
      {children}
    </Link>
  )
}

export function GithubButton() {
  return (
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
  )
}
