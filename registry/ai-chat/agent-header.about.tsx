"use client"

import {
  type Icon,
  IconCheck,
  IconSettings,
  IconShieldCheck,
  IconX,
} from "@tabler/icons-react"
import { cn } from "cn"
import type * as React from "react"

import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"

import { AgentAvatar, type AgentHue } from "./agent-avatar"
import { StatusDot, type StatusTone } from "./status-dot"

type AgentStatus = "idle" | "working" | "waiting" | "failed" | "disconnected"

const statuses: Record<AgentStatus, { tone: StatusTone; label: string }> = {
  idle: { tone: "neutral", label: "" },
  working: { tone: "info", label: "Working" },
  waiting: { tone: "warning", label: "Waiting for you" },
  failed: { tone: "danger", label: "Failed" },
  disconnected: { tone: "warning", label: "Account disconnected" },
}

type AgentAccount = { icon: Icon; label: string }

type AgentProfile = {
  name: string
  hue?: AgentHue
  /** Two lines about what the agent does. */
  description?: string
  can?: string[]
  cannot?: string[]
  accounts?: AgentAccount[]
  /** The autonomy line: "Asks for approval before publishing or spending". */
  autonomy?: string
}

type AboutItem = { key: string; icon: Icon; content: React.ReactNode }

function AboutGroup({
  label,
  items,
  iconClassName,
  className,
}: {
  label: string
  items: AboutItem[]
  iconClassName: string
  className: string
}) {
  if (items.length === 0) return null
  return (
    <div className="grid gap-1">
      <h3 className="text-xs leading-4 font-medium text-muted-foreground">
        {label}
      </h3>
      <ul className={className}>
        {items.map(({ key, icon: Glyph, content }) => (
          <li key={key} className="flex items-start gap-2">
            <Glyph
              aria-hidden="true"
              stroke={1.75}
              className={cn("shrink-0", iconClassName)}
            />
            {content}
          </li>
        ))}
      </ul>
    </div>
  )
}

const listClass = "grid gap-1 text-[0.8125rem] leading-[18px]"

const lines = (items: string[] | undefined, icon: Icon) =>
  (items ?? []).map((text) => ({ key: text, icon, content: text }))

type AgentAboutContentProps = Omit<
  React.ComponentProps<typeof PopoverContent>,
  "children"
> & {
  agent: AgentProfile
  /** With it, the footer gets the "Agent settings" button, which closes the popover before calling it. */
  onOpenSettings?: () => void
}

function AgentAboutContent({
  agent,
  onOpenSettings,
  className,
  ...props
}: AgentAboutContentProps) {
  const accounts = (agent.accounts ?? []).map(({ icon, label }) => ({
    key: label,
    icon,
    content: label,
  }))
  return (
    <PopoverContent
      side="bottom"
      align="start"
      // The trigger sticks out 6px to the left because of the hover background: the panel aligns with the avatar.
      alignOffset={6}
      className={cn("w-80 gap-3 border-0 p-3 shadow-popover", className)}
      {...props}
    >
      <PopoverTitle className="flex items-center gap-2 leading-5 font-semibold">
        <AgentAvatar hue={agent.hue} size={20} />
        {agent.name}
      </PopoverTitle>
      {agent.description && (
        <PopoverDescription className="leading-5 text-foreground">
          {agent.description}
        </PopoverDescription>
      )}
      <AboutGroup
        label="Can do"
        items={lines(agent.can, IconCheck)}
        iconClassName="mt-0.5 size-3.5 text-status-success-text"
        className={listClass}
      />
      <AboutGroup
        label="Doesn't do"
        items={lines(agent.cannot, IconX)}
        iconClassName="mt-0.5 size-3.5 text-faint-foreground"
        className={listClass}
      />
      <AboutGroup
        label="Accounts"
        items={accounts}
        iconClassName="size-4 text-icon"
        className="flex flex-wrap gap-x-3 gap-y-1 text-xs leading-4 text-muted-foreground [&>li]:items-center [&>li]:gap-1.5"
      />
      {agent.autonomy && (
        <p className="flex items-center gap-2 rounded-[10px] bg-surface-recessed px-2.5 py-2 text-[0.8125rem] leading-[18px]">
          <IconShieldCheck
            aria-hidden="true"
            stroke={1.75}
            className="size-3.5 shrink-0 text-icon"
          />
          {agent.autonomy}
        </p>
      )}
      {onOpenSettings && (
        <div className="-mx-2 -mb-2 border-t border-border-subtle pt-1">
          <PopoverClose
            render={
              <Button variant="ghost" className="w-full justify-start px-2" />
            }
            onClick={onOpenSettings}
          >
            <IconSettings
              aria-hidden="true"
              stroke={1.75}
              className="text-icon"
            />
            Agent settings
          </PopoverClose>
        </div>
      )}
    </PopoverContent>
  )
}

type AgentAboutProps = {
  agent: AgentProfile
  /** Other than in `idle`, the label with the dot shows beside the name and joins the button's name. */
  status?: AgentStatus
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  onOpenSettings?: () => void
  className?: string
}

/* The name opens "About this agent" and truncates before the ⋯; in a `@container` top with under 380px, the label is just the dot. */
function AgentAbout({
  agent,
  status = "idle",
  open,
  defaultOpen,
  onOpenChange,
  onOpenSettings,
  className,
}: AgentAboutProps) {
  const { tone, label } = statuses[status]
  const doing = label ? `, ${label.toLowerCase()}` : ""
  return (
    <>
      <Popover
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={(next) => onOpenChange?.(next)}
      >
        <PopoverTrigger
          aria-label={`${agent.name}${doing}. See what this agent does`}
          className={cn(
            "-mx-1.5 inline-flex h-7 max-w-[60%] min-w-0 items-center gap-1.5 rounded-md px-1.5 font-medium text-foreground outline-none hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring data-open:bg-accent",
            className,
          )}
        >
          <AgentAvatar hue={agent.hue} size={14} />
          <span className="truncate">{agent.name}</span>
        </PopoverTrigger>
        <AgentAboutContent agent={agent} onOpenSettings={onOpenSettings} />
      </Popover>
      {label && (
        // The status is already in the trigger's name: the label is not repeated to screen readers.
        <span
          data-slot="agent-status"
          aria-hidden="true"
          className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-muted-foreground"
        >
          <StatusDot tone={tone} pulse={status === "working"} />
          <span className="@max-[380px]:hidden">{label}</span>
        </span>
      )}
    </>
  )
}

export type {
  AgentAboutContentProps,
  AgentAboutProps,
  AgentAccount,
  AgentProfile,
  AgentStatus,
}
export { AgentAbout, AgentAboutContent }
