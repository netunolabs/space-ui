import { type ComponentProps, type MouseEvent, useState } from "react"

import { SidebarAgentItem } from "@/components/ui/ai-chat/sidebar-agent-item"

type RouterLinkProps = ComponentProps<"a"> & {
  navigate: (to: string) => void
}

function RouterLink({
  navigate,
  href = "/",
  onClick,
  ...props
}: RouterLinkProps) {
  const follow = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event)
    const newTab = event.metaKey || event.ctrlKey || event.shiftKey
    if (event.defaultPrevented || newTab || event.button !== 0) return
    event.preventDefault()
    navigate(href)
  }
  return <a href={href} {...props} onClick={follow} />
}

export default function SidebarAgentLinkRouterLink() {
  const [path, setPath] = useState("/agents/ads")
  const link = <RouterLink navigate={setPath} />

  return (
    <div className="grid w-full max-w-xs gap-3 text-sm">
      <nav aria-label="Agents" className="rounded-xl bg-sidebar p-1.5">
        <ul className="grid gap-px">
          <li>
            <SidebarAgentItem
              name="Ads"
              hue="tide"
              href="/agents/ads"
              current={path === "/agents/ads"}
              render={link}
            />
          </li>
          <li>
            <SidebarAgentItem
              name="Campaign briefing"
              hue="nebula"
              status="waiting"
              statusLabel="Waiting for your reply"
              href="/agents/briefing"
              current={path === "/agents/briefing"}
              render={link}
            />
          </li>
          <li>
            <SidebarAgentItem
              name="Summary of the week"
              hue="saturn"
              status="unread"
              href="/agents/summary"
              current={path === "/agents/summary"}
              render={link}
            />
          </li>
        </ul>
      </nav>
      <p className="font-mono text-xs text-muted-foreground">{path}</p>
    </div>
  )
}
