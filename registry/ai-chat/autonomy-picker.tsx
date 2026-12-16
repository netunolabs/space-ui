"use client"

import {
  type Icon,
  IconAlertTriangle,
  IconListCheck,
  IconLock,
  IconMessageCircle,
  IconShieldCheck,
} from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  Menu,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuRadioGroup,
  MenuTrigger,
} from "@/components/ui/menu"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

import { formatCurrency } from "./chat-format"
import { useControllableState } from "./chat-hooks"
import {
  FooterChevron,
  FooterConfirm,
  FooterRadioItem,
  footerLabelClass,
  footerMenuClass,
  footerTriggerClass,
} from "./composer-footer.menu"

type AutonomyLevel = "ask" | "reply" | "solo"

const levels: Record<
  AutonomyLevel,
  { icon: Icon; short: string; title: string; description: string }
> = {
  ask: {
    icon: IconShieldCheck,
    short: "Asks for approval",
    title: "Asks for approval",
    description: "Asks before it publishes, replies or spends",
  },
  reply: {
    icon: IconMessageCircle,
    short: "Replies on its own",
    title: "Replies to comments on its own",
    description: "Publishing and spending still ask for approval",
  },
  solo: {
    icon: IconAlertTriangle,
    short: "Acts on its own",
    title: "Acts on its own",
    description:
      "Publishes and adjusts the budget up to the limit, without asking",
  },
}

const order: AutonomyLevel[] = ["ask", "reply", "solo"]

type MenuPresentation = React.ComponentProps<typeof Menu>["presentation"]

type AutonomyPickerProps = {
  value?: AutonomyLevel
  defaultValue?: AutonomyLevel
  onValueChange?: (value: AutonomyLevel) => void
  /** The agent's name in the confirmation for acting on its own: "Paid media". */
  agentName?: string
  /** Daily spend cap without asking, in dollars. */
  dailyLimit?: number
  /** Plan mode locks the picker on "Planning". */
  planning?: boolean
  /** With text, the picker is disabled and the tooltip says why. */
  disabledReason?: string
  confirmTitle?: string
  confirmDescription?: string
  confirmLabel?: string
  /** `auto` opens the menu as a sheet on small touch screens. */
  presentation?: MenuPresentation
  className?: string
  /** Classes for the menu (or the sheet), such as the sheet width inside a phone frame. */
  contentClassName?: string
}

function lower(text: string) {
  return text.charAt(0).toLocaleLowerCase("en-US") + text.slice(1)
}

function TriggerFace({
  icon: Glyph,
  label,
  end,
  warning,
}: {
  icon: Icon
  label: string
  end?: React.ReactNode
  warning?: boolean
}) {
  return (
    <>
      <Glyph aria-hidden="true" stroke={1.75} className="size-3.5" />
      <span className={footerLabelClass}>{label}</span>
      {end ?? (
        <FooterChevron className={warning ? "text-current" : undefined} />
      )}
    </>
  )
}

/* Locked or without permission: still focusable so the tooltip can say why. */
function LockedTrigger({
  label,
  reason,
  planning,
  className,
  children,
}: {
  label: string
  reason: string
  planning?: boolean
  className?: string
  children: React.ReactNode
}) {
  return (
    <Tooltip type="description">
      <TooltipTrigger
        render={
          <Button
            variant="ghost"
            size="xs"
            disabled
            hoverableWhenDisabled
            aria-label={label}
            data-slot="autonomy-picker"
            data-locked={planning || undefined}
            className={cn(
              footerTriggerClass,
              "hover:text-muted-foreground",
              planning && "data-disabled:opacity-100",
              className,
            )}
          />
        }
      >
        {children}
      </TooltipTrigger>
      <TooltipContent side="top" align="end" className="px-2 py-1 font-medium">
        {reason}
      </TooltipContent>
    </Tooltip>
  )
}

/* The default text fits any agent; to word it differently, pass your own text. */
function confirmCopy(agentName?: string, dailyLimit?: number) {
  const limit =
    dailyLimit === undefined
      ? "up to the limit"
      : `up to ${formatCurrency(dailyLimit)} a day`
  return {
    title: `Let ${agentName ?? "the agent"} act without asking?`,
    description: `It will publish and adjust the budget ${limit} without asking. Each action leaves a receipt in the conversation, with undo.`,
  }
}

function AutonomyMenu({
  current,
  presentation,
  className,
  contentClassName,
  onPick,
}: {
  current: AutonomyLevel
  presentation?: MenuPresentation
  className?: string
  contentClassName?: string
  onPick: (level: AutonomyLevel) => void
}) {
  const level = levels[current]
  return (
    <Menu presentation={presentation}>
      <MenuTrigger
        render={
          <Button
            variant="ghost"
            size="xs"
            aria-label={`Autonomy: ${lower(level.short)}`}
            data-slot="autonomy-picker"
            data-level={current}
            className={cn(
              footerTriggerClass,
              current === "solo" &&
                "text-status-warning-text hover:text-status-warning-text aria-expanded:text-status-warning-text",
              className,
            )}
          />
        }
      >
        <TriggerFace
          icon={level.icon}
          label={level.short}
          warning={current === "solo"}
        />
      </MenuTrigger>
      <MenuContent
        side="top"
        align="end"
        grabber
        className={cn("w-72", footerMenuClass, contentClassName)}
      >
        <MenuGroup>
          <MenuGroupLabel className="px-2 pt-1.5 pb-1 leading-4">
            What the agent can do on its own
          </MenuGroupLabel>
          <MenuRadioGroup
            value={current}
            onValueChange={(next) => onPick(next)}
          >
            {order.map((key) => (
              <FooterRadioItem
                key={key}
                value={key}
                label={levels[key].title}
                className="min-h-11"
              >
                <span className="block leading-5">{levels[key].title}</span>
                <span className="block text-xs leading-4 font-normal text-muted-foreground">
                  {levels[key].description}
                </span>
              </FooterRadioItem>
            ))}
          </MenuRadioGroup>
        </MenuGroup>
      </MenuContent>
    </Menu>
  )
}

function AutonomyPicker({
  value,
  defaultValue = "ask",
  onValueChange,
  agentName,
  dailyLimit,
  planning,
  disabledReason,
  confirmTitle,
  confirmDescription,
  confirmLabel = "Let it act without asking",
  presentation = "auto",
  className,
  contentClassName,
}: AutonomyPickerProps) {
  const [current, commit] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange,
  })
  const [confirming, setConfirming] = React.useState(false)
  const level = levels[current]
  const copy = confirmCopy(agentName, dailyLimit)

  if (planning)
    return (
      <LockedTrigger
        planning
        label="Autonomy locked: planning"
        reason="Leave plan mode to change it"
        className={className}
      >
        <TriggerFace
          icon={IconListCheck}
          label="Planning"
          end={
            <IconLock
              aria-hidden="true"
              stroke={1.75}
              className="size-3 text-faint-foreground"
            />
          }
        />
      </LockedTrigger>
    )
  if (disabledReason)
    return (
      <LockedTrigger
        label={`Autonomy: ${lower(level.short)}`}
        reason={disabledReason}
        className={className}
      >
        <TriggerFace icon={level.icon} label={level.short} />
      </LockedTrigger>
    )

  return (
    <>
      <AutonomyMenu
        current={current}
        presentation={presentation}
        className={className}
        contentClassName={contentClassName}
        onPick={(picked) => {
          if (picked === "solo" && current !== "solo") setConfirming(true)
          else commit(picked)
        }}
      />
      <FooterConfirm
        open={confirming}
        onOpenChange={setConfirming}
        title={confirmTitle ?? copy.title}
        description={confirmDescription ?? copy.description}
        confirmLabel={confirmLabel}
        onConfirm={() => commit("solo")}
      />
    </>
  )
}

export type { AutonomyLevel, AutonomyPickerProps }
export { AutonomyPicker }
