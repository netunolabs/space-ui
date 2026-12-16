"use client"

import {
  type Icon,
  IconAt,
  IconClipboardList,
  IconFolder,
  IconListCheck,
  IconPaperclip,
  IconPhoto,
  IconPlus,
} from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from "@/components/ui/menu"

import { useComposer } from "./composer"
import { keepEditorFocus, useChoiceFocus } from "./composer.hooks"
import { menuPanel, sheetItem } from "./composer.parts"
import {
  ReasonTip,
  type ReasonTipController,
  ReasonTipTrigger,
  useReasonTip,
} from "./composer-menu.reason-tip"

type ComposerMenuAction =
  | "file"
  | "media"
  | "brand"
  | "mention"
  | "briefing"
  | "plan"

type ActionInfo = { label: string; icon: Icon; group: "attach" | "insert" }

const catalog: Record<ComposerMenuAction, ActionInfo> = {
  file: { label: "Attach file", icon: IconPaperclip, group: "attach" },
  media: { label: "Photo or video", icon: IconPhoto, group: "attach" },
  brand: { label: "From the brand library", icon: IconFolder, group: "attach" },
  mention: {
    label: "Mention a campaign or post",
    icon: IconAt,
    group: "insert",
  },
  briefing: {
    label: "Start a briefing",
    icon: IconClipboardList,
    group: "insert",
  },
  plan: { label: "Ask for a plan first", icon: IconListCheck, group: "insert" },
}

const allActions = Object.keys(catalog) as ComposerMenuAction[]

/* What each action puts in the editor when the menu is inside a Composer. */
const snippets: Partial<
  Record<ComposerMenuAction, [string, "caret" | "start"]>
> = {
  mention: ["@", "caret"],
  briefing: ["/briefing ", "start"],
  plan: ["/plan ", "start"],
}

type ComposerMenuProps = {
  /** Which actions show, in catalog order. */
  actions?: ComposerMenuAction[]
  /** The reason for each unavailable action ("Limit of 10 attachments per message"). */
  disabledReasons?: Partial<Record<ComposerMenuAction, string>>
  onSelect?: (action: ComposerMenuAction) => void
  /** The files chosen in the system picker. Inside a Composer, they go to its `onFiles`. */
  onFiles?: (files: File[]) => void
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** On phones it becomes a sheet that rises from the bottom. */
  presentation?: React.ComponentProps<typeof Menu>["presentation"]
  touch?: boolean
  className?: string
}

const item = cn(
  "h-8 gap-2 rounded-lg py-0 font-medium data-disabled:pointer-events-auto data-disabled:hover:bg-transparent data-disabled:data-highlighted:bg-transparent [&_svg:not([class*='text-'])]:text-icon",
  sheetItem,
)

type ActionItemProps = {
  action: ComposerMenuAction
  reason?: string
  tip: ReasonTipController
}

function ActionItem({ action, reason, tip }: ActionItemProps) {
  const { label, icon: Glyph } = catalog[action]
  const entry = (
    <MenuItem value={action} disabled={Boolean(reason)} className={item}>
      <Glyph aria-hidden="true" stroke={1.75} />
      {label}
      {reason && <span className="sr-only">. {reason}</span>}
    </MenuItem>
  )
  if (!reason) return entry
  return <ReasonTipTrigger tip={tip} reason={reason} render={entry} />
}

type ActionListProps = {
  actions: ComposerMenuAction[]
  disabledReasons?: ComposerMenuProps["disabledReasons"]
  tip: ReasonTipController
}

function ActionList({ actions, disabledReasons, tip }: ActionListProps) {
  const shown = allActions.filter((action) => actions.includes(action))
  const groups = (["attach", "insert"] as const)
    .map((group) => shown.filter((action) => catalog[action].group === group))
    .filter((group) => group.length > 0)
  return groups.map((group, index) => (
    <React.Fragment key={group[0]}>
      {index > 0 && <MenuSeparator />}
      {group.map((action) => (
        <ActionItem
          key={action}
          action={action}
          reason={disabledReasons?.[action]}
          tip={tip}
        />
      ))}
    </React.Fragment>
  ))
}

/* The system pickers: they open on the same click as the item, the gesture the browser requires. */
function useFilePickers(onFiles: (files: File[]) => void) {
  const file = React.useRef<HTMLInputElement>(null)
  const media = React.useRef<HTMLInputElement>(null)
  const pick = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? [])
    event.target.value = ""
    if (files.length > 0) onFiles(files)
  }
  const inputs = (
    <>
      <input ref={file} type="file" multiple hidden onChange={pick} />
      <input
        ref={media}
        type="file"
        accept="image/*,video/*"
        multiple
        hidden
        onChange={pick}
      />
    </>
  )
  return {
    inputs,
    open: (kind: "file" | "media") =>
      (kind === "file" ? file : media).current?.click(),
  }
}

/* The composer's "+": attach and start requests. Choosing returns focus to the editor; Esc, to the "+". */
function ComposerMenu({
  actions = allActions,
  disabledReasons,
  onSelect,
  onFiles,
  open,
  defaultOpen,
  onOpenChange,
  presentation,
  touch,
  className,
}: ComposerMenuProps) {
  const composer = useComposer()
  const tip = useReasonTip()
  const focus = useChoiceFocus(composer?.editor)
  const pickers = useFilePickers((files) =>
    onFiles ? onFiles(files) : composer?.addFiles(files),
  )
  const run = (action: ComposerMenuAction) => {
    if (action === "file" || action === "media") pickers.open(action)
    const snippet = snippets[action]
    if (snippet) composer?.insert(...snippet)
    onSelect?.(action)
  }
  return (
    <>
      <Menu
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={(next) => {
          if (next) focus.opened()
          onOpenChange?.(next)
        }}
        onAction={(value) => {
          focus.chosen()
          run(value as ComposerMenuAction)
        }}
        presentation={presentation}
      >
        <MenuTrigger
          render={
            <Button
              variant="quiet"
              size={touch ? "icon-lg" : "icon-sm"}
              data-slot="composer-menu"
            />
          }
          aria-label="Add to the request"
          onMouseDown={keepEditorFocus}
          className={cn(
            "-ml-0.5 rounded-lg data-open:bg-state-active data-open:text-foreground",
            className,
          )}
        >
          <IconPlus
            aria-hidden="true"
            stroke={1.75}
            className={touch ? "size-5" : "size-4"}
          />
        </MenuTrigger>
        <MenuContent
          side="top"
          align="start"
          sideOffset={6}
          finalFocus={focus.finalFocus}
          grabber
          className={menuPanel}
        >
          <div
            aria-hidden="true"
            className="hidden px-3 pt-1 pb-2 text-base font-semibold in-data-[presentation=sheet]:block"
          >
            Add
          </div>
          <ActionList
            actions={actions}
            disabledReasons={disabledReasons}
            tip={tip}
          />
        </MenuContent>
      </Menu>
      {disabledReasons && <ReasonTip tip={tip} />}
      {pickers.inputs}
    </>
  )
}

export type { ComposerMenuAction, ComposerMenuProps }
export { ComposerMenu }
