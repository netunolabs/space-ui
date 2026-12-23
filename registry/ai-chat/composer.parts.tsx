"use client"

import { IconChevronDown, IconUpload } from "@tabler/icons-react"
import { cn } from "cn"
import type * as React from "react"

import { Kbd } from "@/components/ui/kbd"
import { useKitText } from "@/components/ui/kit-text"

import { composerText } from "./composer.text"
import { IconAction } from "./icon-action"

const oneLineTip = "max-w-none px-2 py-1 font-medium whitespace-nowrap"

/* The composer menus become a sheet on phones; on a wide screen, the sheet stops at 28rem. */
const menuPanel = cn(
  "min-w-56 rounded-xl border-0 p-1 shadow-popover",
  "data-[presentation=sheet]:mx-auto data-[presentation=sheet]:w-full data-[presentation=sheet]:max-w-md data-[presentation=sheet]:rounded-t-xl data-[presentation=sheet]:rounded-b-none data-[presentation=sheet]:px-2 data-[presentation=sheet]:pt-2 data-[presentation=sheet]:pb-5",
)

/* The `!` beats the size-4 the kit's Menu gives to icons without a size class. */
const sheetItem =
  "in-data-[presentation=sheet]:h-11 in-data-[presentation=sheet]:gap-3 in-data-[presentation=sheet]:px-3 in-data-[presentation=sheet]:text-base in-data-[presentation=sheet]:[&_svg]:size-5!"

const sheetGrabber =
  "mx-auto mb-2 hidden h-1 w-9 rounded-full bg-input in-data-[presentation=sheet]:block"

type CornerProps = { onCollapse?: () => void; hint: string }

function ComposerCorner({ onCollapse, hint }: CornerProps) {
  const words = useKitText(composerText)
  return (
    <>
      {onCollapse && (
        <IconAction
          label={words.collapse}
          icon={IconChevronDown}
          aria-expanded="true"
          onClick={onCollapse}
          iconClassName="size-3.5 text-faint-foreground"
          className="absolute top-2 right-2.5 z-2"
        />
      )}
      {hint && (
        <Kbd aria-hidden="true" className="absolute top-3 right-11">
          {hint}
        </Kbd>
      )}
    </>
  )
}

type ActionsProps = {
  start?: React.ReactNode
  end?: React.ReactNode
  overlay?: React.ReactNode
  touch?: boolean
  /** The composer's live region, which announces send turning into stop, the recording and the attachments. */
  live: React.ReactNode
}

function ComposerActions({ start, end, overlay, touch, live }: ActionsProps) {
  const covered = Boolean(overlay)
  return (
    <div
      data-slot="composer-actions"
      className={cn(
        "relative flex items-center gap-1 pt-1.5 pr-2 pb-2 pl-2.5",
        touch && "pt-1 pl-2",
      )}
    >
      <ActionGroup covered={covered}>{start}</ActionGroup>
      <ActionGroup covered={covered} className="ml-auto">
        {end}
      </ActionGroup>
      {overlay}
      {live}
    </div>
  )
}

type ActionGroupProps = {
  covered: boolean
  className?: string
  children?: React.ReactNode
}

function ActionGroup({ covered, className, children }: ActionGroupProps) {
  return (
    <div
      inert={covered}
      className={cn(
        "flex min-w-0 items-center gap-1 transition-opacity duration-150 reduced-motion:transition-none",
        covered && "opacity-0",
        className,
      )}
    >
      {children}
    </div>
  )
}

function DropOverlay() {
  const words = useKitText(composerText)
  return (
    <div
      aria-hidden="true"
      data-slot="composer-drop"
      className="pointer-events-none absolute inset-0 z-15 flex items-center justify-center gap-2 rounded-xl border-[1.5px] border-dashed border-ring bg-background/90 text-sm font-medium text-foreground"
    >
      <IconUpload aria-hidden="true" stroke={1.75} className="size-5" />
      {words.drop}
    </div>
  )
}

export {
  ComposerActions,
  ComposerCorner,
  DropOverlay,
  menuPanel,
  oneLineTip,
  sheetGrabber,
  sheetItem,
}
