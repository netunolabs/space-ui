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
  const [path, setPath] = useState("/agentes/anuncios")
  const link = <RouterLink navigate={setPath} />

  return (
    <div className="grid w-full max-w-xs gap-3 text-sm">
      <nav aria-label="Agentes" className="rounded-xl bg-sidebar p-1.5">
        <ul className="grid gap-px">
          <li>
            <SidebarAgentItem
              name="Anúncios"
              hue="mare"
              href="/agentes/anuncios"
              current={path === "/agentes/anuncios"}
              render={link}
            />
          </li>
          <li>
            <SidebarAgentItem
              name="Briefing de campanha"
              hue="nebulosa"
              status="waiting"
              statusLabel="Aguardando sua resposta"
              href="/agentes/briefing"
              current={path === "/agentes/briefing"}
              render={link}
            />
          </li>
          <li>
            <SidebarAgentItem
              name="Resumo da semana"
              hue="saturno"
              status="unread"
              href="/agentes/resumo"
              current={path === "/agentes/resumo"}
              render={link}
            />
          </li>
        </ul>
      </nav>
      <p className="font-mono text-xs text-muted-foreground">{path}</p>
    </div>
  )
}
