"use client"

import { type Icon, IconLock, IconPlugConnected } from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import { Skeleton } from "./activity-motion"
import { AgentAvatar, type AgentHue } from "./agent-avatar"
import { textLink } from "./chat-prose"
import { IconBox } from "./icon-box"

type EmptyConversationSuggestion = {
  id: string
  icon: Icon
  title: string
  hint: string
  /** The full request: it goes to the composer and is the button's name. */
  prompt: string
  /** The account the suggestion needs, such as "Instagram". Without it connected, the button is locked. */
  requires?: string
}

type ConnectedAccount = {
  /** As shown in the footer: "@lumicosmetics on Instagram". */
  label: string
  platform: string
}

type EmptyConversationProps = Omit<React.ComponentProps<"div">, "children"> & {
  name: string
  description?: string
  hue?: AgentHue
  suggestions?: readonly EmptyConversationSuggestion[]
  loading?: boolean
  /** The connected accounts; without the prop, nothing locks. Empty, "Connect an account" opens the grid with the first three suggestions. */
  accounts?: readonly ConnectedAccount[]
  /** The person is typing: the suggestions fade. */
  typing?: boolean
  composer?: React.ReactNode
  /** The composer field: focused on mount and, after a suggestion is picked or sent, with the cursor at the end. */
  composerRef?: React.RefObject<HTMLTextAreaElement | HTMLInputElement | null>
  /** `false` when the app handles the initial focus; by default, it goes to `composerRef` on mount. */
  autoFocusComposer?: boolean
  /** The app puts the request in the composer; focus goes to `composerRef` on the next frame. */
  onSuggestionSelect?: (suggestion: EmptyConversationSuggestion) => void
  /** ⌘ Enter or Ctrl Enter on a suggestion sends the request right away. */
  onSuggestionSend?: (suggestion: EmptyConversationSuggestion) => void
  onConnect?: () => void
  onManageAccounts?: () => void
  connectHint?: string
}

type Entry =
  | { kind: "connect"; id: string; title: string; hint: string; icon: Icon }
  | { kind: "locked" | "ready"; suggestion: EmptyConversationSuggestion }

const NO_SUGGESTIONS: readonly EmptyConversationSuggestion[] = []

function entriesFor({
  suggestions = NO_SUGGESTIONS,
  accounts,
  connectHint = "Instagram, Facebook or Meta Ads",
}: Pick<EmptyConversationProps, "suggestions" | "accounts" | "connectHint">) {
  const has = (platform: string) =>
    accounts === undefined || accounts.some((a) => a.platform === platform)
  const list: Entry[] = suggestions.map((suggestion) => ({
    kind: suggestion.requires && !has(suggestion.requires) ? "locked" : "ready",
    suggestion,
  }))
  if (accounts === undefined || accounts.length > 0) return list
  const connect: Entry = {
    kind: "connect",
    id: "connect",
    title: "Connect an account",
    hint: connectHint,
    icon: IconPlugConnected,
  }
  return [connect, ...list.slice(0, 3)]
}

function describe(entry: Entry) {
  if (entry.kind === "connect") return { ...entry, prompt: undefined }
  const { id, icon, title, hint, prompt, requires } = entry.suggestion
  if (entry.kind === "ready") return { id, icon, title, hint, prompt }
  return { id, icon, title, hint: `Needs ${requires}`, prompt: undefined }
}

const ARROWS: Record<string, (cols: number) => number> = {
  ArrowRight: () => 1,
  ArrowLeft: () => -1,
  ArrowDown: (cols) => cols,
  ArrowUp: (cols) => -cols,
}

const TONES = { connect: "success", locked: "faint", ready: "default" } as const

const suggestionButton =
  "group/sug flex size-full min-h-11 items-start gap-2.5 rounded-lg px-3 py-2 text-left inset-ring inset-ring-border transition-colors duration-150 outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background aria-disabled:inset-ring-border-subtle aria-disabled:hover:bg-transparent reduced-motion:transition-none"

type SuggestionButtonProps = Omit<
  React.ComponentProps<"button">,
  "children" | "onKeyDown"
> & {
  entry: Entry
  onRun: (send: boolean) => void
  onArrow: (key: string) => void
}

/* The name is the visible text; the full request, which goes to the composer, is the description. */
function SuggestionButton({
  entry,
  onRun,
  onArrow,
  ...props
}: SuggestionButtonProps) {
  const promptId = React.useId()
  const item = describe(entry)
  const locked = entry.kind === "locked"
  return (
    <>
      <button
        type="button"
        aria-disabled={locked || undefined}
        aria-describedby={item.prompt ? promptId : undefined}
        data-kind={entry.kind}
        className={suggestionButton}
        onClick={() => onRun(false)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
            event.preventDefault()
            onRun(true)
          } else if (ARROWS[event.key]) {
            event.preventDefault()
            onArrow(event.key)
          }
        }}
        {...props}
      >
        <IconBox
          icon={item.icon}
          tone={TONES[entry.kind]}
          className="mt-[3px] group-data-typing/list:text-faint-foreground"
        />
        <span className="min-w-0">
          <span className="block font-medium group-aria-disabled/sug:text-faint-foreground group-data-typing/list:text-muted-foreground">
            {item.title}
          </span>
          <span className="flex items-center gap-1 text-[0.8125rem] leading-[18px] text-muted-foreground group-data-typing/list:text-faint-foreground">
            {locked && (
              <IconLock aria-hidden="true" className="size-3 shrink-0" />
            )}
            {item.hint}
          </span>
        </span>
      </button>
      {item.prompt && (
        <span id={promptId} className="sr-only">
          {item.prompt}
        </span>
      )}
    </>
  )
}

type SuggestionListProps = Pick<
  EmptyConversationProps,
  | "onSuggestionSelect"
  | "onSuggestionSend"
  | "onConnect"
  | "typing"
  | "composerRef"
> & { entries: Entry[] }

/* The value the app just put in the composer only exists on the next frame. */
function focusComposer(ref: SuggestionListProps["composerRef"]) {
  requestAnimationFrame(() => {
    const field = ref?.current
    if (!field) return
    field.focus()
    const end = field.value.length
    if (field.selectionStart !== null) field.setSelectionRange(end, end)
  })
}

/* Only one button is in the Tab order; the arrows move through the grid, in one or two columns. */
function SuggestionList({
  entries,
  typing,
  composerRef,
  onSuggestionSelect,
  onSuggestionSend,
  onConnect,
}: SuggestionListProps) {
  const [chosen, setActive] = React.useState(0)
  const active = Math.min(chosen, entries.length - 1)
  const list = React.useRef<HTMLUListElement>(null)
  const move = (from: number, key: string) => {
    const cols = list.current
      ? getComputedStyle(list.current).gridTemplateColumns.split(" ").length
      : 1
    const next = (from + ARROWS[key](cols) + entries.length) % entries.length
    setActive(next)
    list.current?.querySelectorAll("button")[next]?.focus()
  }
  const run = (entry: Entry, send: boolean) => {
    if (entry.kind === "connect") return onConnect?.()
    if (entry.kind === "locked") return
    ;(send ? onSuggestionSend : onSuggestionSelect)?.(entry.suggestion)
    focusComposer(composerRef)
  }
  return (
    <ul
      ref={list}
      aria-label="Suggestions to get started"
      data-slot="empty-conversation-suggestions"
      data-typing={typing || undefined}
      className="group/list grid grid-cols-1 gap-2 @[35rem]:grid-cols-2"
    >
      {entries.map((entry, index) => (
        <li key={describe(entry).id} className="min-w-0">
          <SuggestionButton
            entry={entry}
            tabIndex={index === active ? 0 : -1}
            onFocus={() => setActive(index)}
            onRun={(send) => run(entry, send)}
            onArrow={(key) => move(index, key)}
          />
        </li>
      ))}
    </ul>
  )
}

function AccountsLine({
  accounts,
  onConnect,
  onManageAccounts,
}: Pick<
  EmptyConversationProps,
  "accounts" | "onConnect" | "onManageAccounts"
>) {
  if (accounts === undefined) return null
  const empty = accounts.length === 0
  const action = empty ? onConnect : onManageAccounts
  return (
    <p className="-mt-3 px-2 text-xs text-muted-foreground">
      {empty
        ? "No account connected yet"
        : `Connected: ${accounts.map((a) => a.label).join(", ")}`}
      {action && (
        <>
          {" · "}
          <button type="button" className={textLink} onClick={action}>
            {empty ? "Connect" : "Manage"}
          </button>
        </>
      )}
    </p>
  )
}

/* The agent's name is the h1. The column centers in the height of its flex or grid parent. */
function EmptyConversation({
  name,
  description,
  hue = "uranus",
  suggestions,
  loading = false,
  accounts,
  typing = false,
  composer,
  composerRef,
  autoFocusComposer = true,
  onSuggestionSelect,
  onSuggestionSend,
  onConnect,
  onManageAccounts,
  connectHint,
  className,
  ...props
}: EmptyConversationProps) {
  const entries = entriesFor({ suggestions, accounts, connectHint })
  React.useEffect(() => {
    if (autoFocusComposer) composerRef?.current?.focus({ preventScroll: true })
  }, [autoFocusComposer, composerRef])
  return (
    <div
      data-slot="empty-conversation"
      className={cn(
        "@container mx-auto my-auto grid w-full max-w-160 gap-5 px-4 pt-8 pb-4 text-sm text-foreground",
        className,
      )}
      {...props}
    >
      <div className="grid animate-fade gap-5 reduced-motion:animate-none">
        <div className="grid min-w-0 justify-items-center gap-2 text-center">
          <AgentAvatar hue={hue} size={32} />
          <h1 className="text-lg leading-6 font-semibold tracking-[-0.015em]">
            {name}
          </h1>
          {description && (
            <p className="-mt-1 max-w-full truncate text-muted-foreground">
              {description}
            </p>
          )}
        </div>
        {loading ? (
          <div
            role="status"
            aria-label="Loading suggestions"
            className="grid grid-cols-1 gap-2 @[35rem]:grid-cols-2"
          >
            {[0, 1, 2, 3].map((key) => (
              <Skeleton key={key} className="h-11 rounded-lg" />
            ))}
          </div>
        ) : (
          entries.length > 0 && (
            <SuggestionList
              entries={entries}
              typing={typing}
              composerRef={composerRef}
              onSuggestionSelect={onSuggestionSelect}
              onSuggestionSend={onSuggestionSend}
              onConnect={onConnect}
            />
          )
        )}
      </div>
      {composer}
      <AccountsLine
        accounts={accounts}
        onConnect={onConnect}
        onManageAccounts={onManageAccounts}
      />
    </div>
  )
}

export type {
  ConnectedAccount,
  EmptyConversationProps,
  EmptyConversationSuggestion,
}
export { EmptyConversation }
