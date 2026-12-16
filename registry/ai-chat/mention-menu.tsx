"use client"

import { type Icon, IconAlertCircle } from "@tabler/icons-react"
import {
  createTriggerMenuController,
  type TextEditorAdapter,
  type TriggerDefinition,
  TriggerMenu,
  TriggerMenuContent,
  TriggerMenuEmpty,
  type TriggerMenuEmptyState,
  TriggerMenuGroup,
  TriggerMenuGroupLabel,
  TriggerMenuInput,
  TriggerMenuItem,
  TriggerMenuItemIcon,
  TriggerMenuList,
  type TriggerMenuSelectDetails,
  TriggerMenuStatus,
  type TriggerMenuStatusState,
} from "@ui-sdk/react/trigger-menu"
import { cn } from "cn"
import * as React from "react"

import { Spinner } from "./activity-motion"
import { AgentAvatar, type AgentHue } from "./agent-avatar"
import { useAnnouncer } from "./announcer"
import { formatCount } from "./chat-format"
import { textLink } from "./chat-prose"
import { IconBox } from "./icon-box"
import { PersonAvatar } from "./person-avatar"
import { StatusDot, type StatusTone } from "./status-dot"

type MentionItem = {
  value: string
  /** The name shown, searched and inserted after the trigger. */
  label: string
  /** Next to the name, faint: "active · $1,200/day", "Thu, Dec 3". */
  context?: string
  /** The type in the row's title: "Campaign" becomes "Campaign: Holiday 2026". */
  kind?: string
  icon?: Icon
  /** The dot in the corner of the icon, such as a campaign's state. */
  status?: StatusTone
  /** The thumbnail of a post or creative, in place of the icon. */
  image?: string
  avatar?: "agent" | "person"
  hue?: AgentHue
  keywords?: string[]
  disabled?: boolean
}

type MentionGroup = { id: string; label: string; items: MentionItem[] }

type MentionSearchStatus = "idle" | "loading" | "error"

type MentionMenuProps = {
  /** The result of the caller's search for the text after the @. */
  groups?: MentionGroup[]
  /** The / commands, filtered here by what is typed. */
  commands?: MentionItem[]
  status?: MentionSearchStatus
  /** What shows with the @ alone, before typing. */
  hint?: string
  onQueryChange?: (query: string, details: { trigger: string }) => void
  /** The mention enters the field as text; the pill (`MentionPill`) is for the sent message, since a textarea can't draw it. */
  onSelect?: (item: MentionItem, details: TriggerMenuSelectDetails) => void
  onRetry?: () => void
  /** Connects the menu to a field of your own, such as the Composer editor (`textFieldAdapter`); without it, use `MentionMenuInput`. */
  editor?: TextEditorAdapter
  /** The composer box: the menu opens above it, at the same width. */
  anchor?: Element | null
  className?: string
  children: React.ReactNode
}

const NO_ITEMS: MentionItem[] = []
const NO_GROUPS: MentionGroup[] = []
const RETRY = "__mention-menu-retry"

/* ui-sdk always adds a space after the name; with one already at the cursor, there would be two (vercel-labs/ui#2278). */
const spacedInsert =
  (
    field: () => Element | null | undefined,
  ): NonNullable<TriggerDefinition["insert"]> =>
  (item, { match }) => {
    const node = field()
    const next =
      node instanceof HTMLTextAreaElement || node instanceof HTMLInputElement
        ? node.value.charAt(match.end)
        : ""
    return `${match.trigger}${item.label}${/\s/.test(next) ? "" : " "}`
  }

/* Without `commands`, the slash stays as text: opening would show only the mentions hint. */
function useTriggers(editor: TextEditorAdapter | undefined, slash: boolean) {
  return React.useMemo(() => {
    const insert = editor?.tokens
      ? undefined
      : spacedInsert(() => editor?.element ?? document.activeElement)
    const mention = { char: "@", filter: false as const, spaces: 2, insert }
    if (!slash) return [mention]
    return [mention, { char: "/", boundary: "start" as const, insert }]
  }, [editor, slash])
}

const stateClass =
  "flex items-center gap-2 px-3 py-2.5 text-[0.8125rem] leading-[1.125rem] text-muted-foreground"

function Lead({ item }: { item: MentionItem }) {
  if (item.image)
    return (
      <img
        src={item.image}
        alt=""
        className="-mx-1 size-6 max-w-none rounded-sm object-cover"
      />
    )
  if (item.avatar === "agent")
    return <AgentAvatar hue={item.hue} size={14} className="mx-px" />
  if (item.avatar === "person")
    return <PersonAvatar name={item.label} hue={item.hue} size={16} />
  if (!item.icon) return null
  return (
    <span className="relative inline-grid size-4 place-items-center">
      <IconBox icon={item.icon} />
      {item.status && (
        <StatusDot
          tone={item.status}
          className="absolute -right-px bottom-0 size-1.5 ring-[1.5px] ring-popover"
        />
      )}
    </span>
  )
}

function MentionRow({ item, prefix }: { item: MentionItem; prefix: string }) {
  return (
    <TriggerMenuItem
      value={item.value}
      label={item.label}
      keywords={item.keywords}
      disabled={item.disabled}
      title={item.kind ? `${item.kind}: ${item.label}` : undefined}
      className="group/mention flex h-8 cursor-default items-center gap-2 rounded-lg px-2 text-sm outline-none select-none data-disabled:opacity-50 data-highlighted:bg-state-active"
    >
      <TriggerMenuItemIcon className="inline-grid w-4 shrink-0 place-items-center">
        <Lead item={item} />
      </TriggerMenuItemIcon>
      <span className="shrink-0 font-medium">
        {prefix}
        {item.label}
      </span>
      {/* The space separates the name from the context in the option text: without it, the two spans run together. */}{" "}
      {item.context && (
        <span className="min-w-0 flex-1 truncate text-xs font-normal text-faint-foreground group-data-highlighted/mention:text-muted-foreground">
          {item.context}
        </span>
      )}
    </TriggerMenuItem>
  )
}

function Group({
  label,
  items,
  prefix = "",
}: {
  label: string
  items: MentionItem[]
  prefix?: string
}) {
  if (items.length === 0) return null
  return (
    <TriggerMenuGroup>
      <TriggerMenuGroupLabel className="sticky -top-1 z-1 bg-popover px-2 pt-2 pb-1 text-xs font-medium text-muted-foreground">
        {label}
      </TriggerMenuGroupLabel>
      {items.map((item) => (
        <MentionRow key={item.value} item={item} prefix={prefix} />
      ))}
    </TriggerMenuGroup>
  )
}

type EmptyLineProps = {
  state: TriggerMenuEmptyState
  status: MentionSearchStatus
  hint: string
}

function ErrorText() {
  return (
    <>
      <IconBox icon={IconAlertCircle} tone="inherit" />
      The search failed.
    </>
  )
}

/* "Try again" is an option of the list: focus stays in the field, and Enter or Tab triggers it. */
function RetryLine({ onRetry }: { onRetry: () => void }) {
  return (
    <TriggerMenuGroup
      className={cn(stateClass, "px-2 py-1.5 text-status-danger-text")}
    >
      <TriggerMenuGroupLabel className="flex items-center gap-2">
        <ErrorText />
      </TriggerMenuGroupLabel>
      <TriggerMenuItem
        value={RETRY}
        label="Try again"
        onSelect={(_, details) => {
          details.preventDefault()
          onRetry()
        }}
        className={cn(
          textLink,
          "ml-1 cursor-default font-medium data-highlighted:decoration-current",
        )}
      >
        Try again
      </TriggerMenuItem>
    </TriggerMenuGroup>
  )
}

function EmptyLine({ state, status, hint }: EmptyLineProps) {
  if (state.loading)
    return (
      <p className={stateClass}>
        <IconBox tone="inherit">
          <Spinner />
        </IconBox>
        Searching…
      </p>
    )
  if (status === "error")
    return state.empty ? (
      <p className={cn(stateClass, "text-status-danger-text")}>
        <ErrorText />
      </p>
    ) : null
  if (!state.empty) return null
  return (
    <p className={stateClass}>
      {state.query ? `Nothing found for “${state.query}”` : hint}
    </p>
  )
}

/* The empty state is already a polite region; with the error, the list only has the retry, which is not a result. */
function spoken(retryable: boolean) {
  return (state: TriggerMenuStatusState) => {
    if (state.status === "error")
      return retryable ? "The search failed. Enter tries again." : ""
    return state.count > 0
      ? `${formatCount(state.count, "result", "results")}. Use the arrow keys and Enter to choose.`
      : ""
  }
}

function ListBody({
  trigger,
  commands,
  groups,
  status,
  onRetry,
}: {
  trigger: string | null
  commands: MentionItem[]
  groups: MentionGroup[]
  status: MentionSearchStatus
  onRetry?: () => void
}) {
  if (trigger === "/")
    return <Group label="Commands" items={commands} prefix="/" />
  if (status === "error")
    return onRetry ? <RetryLine onRetry={onRetry} /> : null
  return groups.map((group) => (
    <Group key={group.id} label={group.label} items={group.items} />
  ))
}

/* Focus stays in the field, still a textbox (ARIA only allows combobox on an input): the highlight goes
   through aria-activedescendant, and Enter or Tab insert. */
function MentionMenu({
  groups = NO_GROUPS,
  commands = NO_ITEMS,
  status = "idle",
  hint = "Type to search campaigns, posts, files, agents and people",
  onQueryChange,
  onSelect,
  onRetry,
  editor,
  anchor,
  className,
  children,
}: MentionMenuProps) {
  const { announce, region } = useAnnouncer()
  const [controller] = React.useState(createTriggerMenuController)
  /* The `status` belongs to the @ search: the / commands are local and don't inherit the error or the wait. */
  const [trigger, setTrigger] = React.useState<string | null>(null)
  const search = trigger === "/" ? "idle" : status
  const triggers = useTriggers(editor, commands.length > 0)
  /* Choosing an option always closes the menu: after the retry, it reopens on the same search. */
  const retry = onRetry
    ? () => {
        onRetry()
        queueMicrotask(() => controller.setOpen(true))
      }
    : undefined
  return (
    <TriggerMenu
      editor={editor}
      status={search}
      triggers={triggers}
      controller={controller}
      onOpenChange={(open, details) => {
        if (open) setTrigger(details.trigger)
      }}
      onQueryChange={(next, details) =>
        onQueryChange?.(next, { trigger: details.trigger })
      }
      /* Text that code inserts into a field is not read: the region says what went in. */
      onSelect={(value, details) => {
        const command = details.trigger === "/"
        const pool = command ? commands : groups.flatMap((group) => group.items)
        const item = pool.find((entry) => entry.value === value)
        if (!item) return
        announce(`Inserted: ${command ? "/" : ""}${item.label}`)
        onSelect?.(item, details)
      }}
    >
      {children}
      {region}
      <TriggerMenuContent
        side="top"
        align="start"
        sideOffset={8}
        alignOffset={anchor ? -1 : 0}
        anchor={anchor}
        className={cn(
          "z-20 overflow-hidden rounded-xl bg-popover text-popover-foreground shadow-popover outline-none transition-[opacity,translate] duration-150 ease-out data-ending-style:opacity-0 data-starting-style:translate-y-1 data-starting-style:opacity-0 reduced-motion:transition-none",
          anchor ? "w-[calc(var(--anchor-width)+2px)]" : "w-90",
          className,
        )}
      >
        <TriggerMenuStatus className="sr-only">
          {spoken(!!retry)}
        </TriggerMenuStatus>
        <TriggerMenuEmpty>
          {(state) => <EmptyLine state={state} status={search} hint={hint} />}
        </TriggerMenuEmpty>
        <TriggerMenuList
          aria-label="Suggestions"
          tabIndex={0}
          onMouseDown={(event) => event.preventDefault()}
          className="max-h-60 scroll-py-1 overflow-y-auto p-1 transition-opacity empty:hidden aria-busy:opacity-60 reduced-motion:transition-none"
        >
          {(state) => (
            <ListBody
              trigger={state.trigger}
              commands={commands}
              groups={groups}
              status={search}
              onRetry={retry}
            />
          )}
        </TriggerMenuList>
      </TriggerMenuContent>
    </TriggerMenu>
  )
}

const MentionMenuInput = TriggerMenuInput

export type { MentionGroup, MentionItem, MentionMenuProps, MentionSearchStatus }
export { MentionMenu, MentionMenuInput }
