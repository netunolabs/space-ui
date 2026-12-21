import {
  IconCreditCard,
  IconFolder,
  IconUser,
  IconUsers,
} from "@tabler/icons-react"
import { type ComponentProps, useState } from "react"

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  SidebarTitle,
} from "@/components/ui/app/sidebar"

type AppLinkProps = ComponentProps<"a"> & { go: (path: string) => void }

function AppLink({ go, href = "/", onClick, ...props }: AppLinkProps) {
  return (
    <a
      href={href}
      {...props}
      onClick={(event) => {
        onClick?.(event)
        const modified =
          event.altKey || event.ctrlKey || event.metaKey || event.shiftKey
        if (modified || event.button !== 0 || event.defaultPrevented) return
        event.preventDefault()
        go(href)
      }}
    />
  )
}

const pages = [
  { path: "/settings/profile", label: "Profile", icon: IconUser },
  { path: "/settings/members", label: "Members", icon: IconUsers },
  { path: "/settings/billing", label: "Billing", icon: IconCreditCard },
  { path: "/settings/projects", label: "Projects", icon: IconFolder },
]

export default function SidebarRouterLink() {
  const [path, setPath] = useState("/settings/members")
  const link = <AppLink go={setPath} />

  return (
    <div className="@container flex h-80 w-full max-w-xl overflow-hidden rounded-xl bg-background ring-1 ring-border">
      <Sidebar
        variant="page"
        className="w-56 @max-md:w-auto @max-md:flex-1 @max-md:border-e-0"
      >
        <SidebarHeader>
          <SidebarTitle>Settings</SidebarTitle>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup label="Workspace">
            {pages.map((page) => (
              <SidebarItem
                key={page.path}
                href={page.path}
                render={link}
                icon={<page.icon />}
                label={page.label}
                current={page.path === path}
              />
            ))}
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <p className="m-auto font-mono text-xs text-muted-foreground @max-md:hidden">
        {path}
      </p>
    </div>
  )
}
