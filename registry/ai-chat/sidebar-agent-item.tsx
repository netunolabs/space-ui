"use client"

import { cn } from "cn"
import * as React from "react"

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

import { AgentAvatar, type AgentHue } from "./agent-avatar"
import type { InitialScroll } from "./conversation-column"
import { StatusDot, type StatusTone } from "./status-dot"

/* Amber waits for approval, blue is working, green has something new, red failed. */
type SidebarAgentStatus = "idle" | "waiting" | "working" | "unread" | "failed"

const dots: Record<SidebarAgentStatus, { tone?: StatusTone; label: string }> = {
  idle: { label: "Nothing new" },
  waiting: { tone: "warning", label: "Waiting for your approval" },
  working: { tone: "info", label: "Working now" },
  unread: { tone: "success", label: "Has something new to see" },
  failed: { tone: "danger", label: "Failed and needs attention" },
}

type ChatLanding = {
  /** Goes straight into the `initialScroll` of `ConversationColumn`. */
  initialScroll: InitialScroll
  /** The request banner opens expanded above the composer. */
  bannerOpen: boolean
  /** The dot goes away as soon as the conversation shows: the agent's state becomes `idle`. */
  clearsDot: boolean
}

/* `anchor` lands on the new messages divider (green) or the error (red), marked with
   `CONVERSATION_ANCHOR`. Amber, blue and no dot open at the end. */
const landings: Record<SidebarAgentStatus, ChatLanding> = {
  idle: { initialScroll: "end", bannerOpen: false, clearsDot: false },
  waiting: { initialScroll: "end", bannerOpen: true, clearsDot: false },
  working: { initialScroll: "end", bannerOpen: false, clearsDot: false },
  unread: { initialScroll: "anchor", bannerOpen: false, clearsDot: true },
  failed: { initialScroll: "anchor", bannerOpen: false, clearsDot: false },
}

/* Where the conversation opens, by the color of the dot. A position saved in the session wins over the rule. */
function chatLanding(
  status: SidebarAgentStatus,
  savedScrollTop?: number,
): ChatLanding {
  const landing = landings[status]
  return savedScrollTop === undefined
    ? landing
    : { ...landing, initialScroll: savedScrollTop }
}

function sidebarAgentStatusLabel(status: SidebarAgentStatus) {
  return dots[status].label
}

type SidebarAgentItemProps = Omit<
  React.ComponentProps<typeof TooltipTrigger>,
  "children" | "render"
> & {
  name: string
  hue?: AgentHue
  status?: SidebarAgentStatus
  /** Replaces the text of the tooltip and the description, such as "Waiting for your answer" for a question. */
  statusLabel?: string
  /** This agent's conversation is open: the row is marked and the green dot doesn't show. */
  current?: boolean
  /** Required: without it the `<a>` leaves the Tab order and loses its link role. */
  href: string
  /** Another element in place of the `<a>`, such as the app router's link; gets `href` and `data-slot`. */
  render?: React.ReactElement<{ href?: string; "data-slot"?: string }>
}

/* The tooltip describes the link with the state ("Waiting for your approval"): the dot is only color. */
function SidebarAgentItem({
  name,
  hue,
  status = "idle",
  statusLabel,
  current = false,
  href,
  render,
  className,
  ...props
}: SidebarAgentItemProps) {
  const shown = current && status === "unread" ? "idle" : status
  const { tone } = dots[shown]
  const label = statusLabel ?? sidebarAgentStatusLabel(shown)
  const link = render ? (
    React.cloneElement(render, { href, "data-slot": "sidebar-agent-item" })
  ) : (
    // biome-ignore lint/a11y/useAnchorContent: the TooltipTrigger puts the avatar and the name inside the <a>
    <a href={href} data-slot="sidebar-agent-item" />
  )
  return (
    <Tooltip delay={400} type="description">
      <TooltipTrigger
        render={link}
        aria-current={current ? "page" : undefined}
        data-status={shown}
        className={cn(
          "flex h-7 w-full min-w-0 cursor-default items-center gap-2 rounded-[9px] pr-2 pl-[8.5px] text-sm font-medium text-foreground no-underline outline-none select-none hover:bg-accent focus-visible:inset-ring-2 focus-visible:inset-ring-ring aria-[current=page]:bg-sidebar-accent",
          className,
        )}
        {...props}
      >
        <AgentAvatar hue={hue} size={14} />
        <span className="min-w-0 truncate">{name}</span>
        {tone && (
          <StatusDot
            tone={tone}
            pulse={shown === "working"}
            className="ml-auto"
          />
        )}
      </TooltipTrigger>
      <TooltipContent side="right" className="px-2 py-1 font-medium">
        {label}
      </TooltipContent>
    </Tooltip>
  )
}

export type { ChatLanding, SidebarAgentItemProps, SidebarAgentStatus }
export { chatLanding, SidebarAgentItem, sidebarAgentStatusLabel }
