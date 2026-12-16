"use client"

import { IconVolume } from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import {
  type Announce,
  type AnnouncePriority,
  AnnouncerContext,
} from "./announcer"
import { useOverflow } from "./chat-hooks"
import { Duration } from "./chat-time"
import { type Announcement, useLiveRegions } from "./live-announcer.regions"
import {
  asSentence,
  type ReplyMode,
  readyAnnouncement,
} from "./live-announcer.text"
import { StatusLabel } from "./status-label"

type AgentStatus = "idle" | "working" | "waiting" | "done" | "error"

type TurnState = {
  agentName: string
  status: AgentStatus
  /** The reply's markdown: the announcement goes out without the marks, with the first sentence or in full. */
  reply?: string
  suggestions?: number
  request?: string
  error?: string
  replyMode?: ReplyMode
}

type Spoken = { key: string; text: string; priority: AnnouncePriority }

function spokenFor(state: TurnState): Spoken | null {
  const { status, reply, request, error } = state
  if (status === "working")
    return {
      key: "working",
      text: `${state.agentName} is working.`,
      priority: "polite",
    }
  if (status === "waiting" && request)
    return {
      key: `waiting:${request}`,
      text: `Approval needed: ${asSentence(request)}`,
      priority: "assertive",
    }
  if (status === "error" && error)
    return {
      key: `error:${error}`,
      text: `Error: ${asSentence(error)}`,
      priority: "assertive",
    }
  if (status !== "done" || !reply) return null
  const text = readyAnnouncement(reply, {
    suggestions: state.suggestions,
    mode: state.replyMode,
  })
  return {
    key: `done:${state.suggestions ?? 0}:${reply}`,
    text,
    priority: "polite",
  }
}

type TurnMemory = {
  ready: boolean
  turn: unknown
  previous: AgentStatus
  said: Set<string>
}

const restsAt = (status: AgentStatus) =>
  status === "idle" || status === "done" || status === "error"

/* The state the conversation opens with is not announced: only what changes later. */
function useTurnAnnouncements(
  state: TurnState & { turnId?: string | number },
  announce: Announce,
) {
  const memory = React.useRef<TurnMemory>({
    ready: false,
    turn: undefined,
    previous: state.status,
    said: new Set(),
  })
  const { agentName, status, turnId, reply, suggestions, request, error } =
    state
  const { replyMode } = state
  React.useEffect(() => {
    const turn = memory.current
    const fresh =
      turnId === undefined
        ? status === "working" && restsAt(turn.previous)
        : turnId !== turn.turn
    turn.previous = status
    if (fresh) {
      turn.turn = turnId
      turn.said.clear()
    }
    const spoken = spokenFor({
      agentName,
      status,
      reply,
      suggestions,
      request,
      error,
      replyMode,
    })
    if (!spoken || turn.said.has(spoken.key)) return
    turn.said.add(spoken.key)
    if (turn.ready) announce(spoken.text, spoken.priority)
  }, [
    announce,
    agentName,
    status,
    turnId,
    reply,
    suggestions,
    request,
    error,
    replyMode,
  ])
  React.useEffect(() => {
    memory.current.ready = true
  }, [])
}

function useStillWorking(
  working: boolean,
  agentName: string,
  interval: number,
  announce: Announce,
) {
  React.useEffect(() => {
    if (!working || !Number.isFinite(interval) || interval <= 0) return
    const timer = window.setInterval(
      () => announce(`${agentName} is still working.`),
      interval,
    )
    return () => window.clearInterval(timer)
  }, [working, agentName, interval, announce])
}

type Shortcuts = { onLatestReply?: () => void; onPendingRequest?: () => void }

/* `code`, not `key`: on a Mac, Alt+A types "å". */
function shortcutFor(event: KeyboardEvent, shortcuts: Shortcuts) {
  if (!event.altKey || event.ctrlKey || event.metaKey) return undefined
  if (event.key === "End") return shortcuts.onLatestReply
  if (event.code === "KeyA") return shortcuts.onPendingRequest
  return undefined
}

/* Works with focus in the conversation or lost in the body; with several conversations on the page, only the first to catch the key acts. */
function useShortcuts(
  root: React.RefObject<HTMLDivElement | null>,
  shortcuts: Shortcuts,
) {
  const latest = React.useRef(shortcuts)
  React.useEffect(() => {
    latest.current = shortcuts
  })
  React.useEffect(() => {
    const node = root.current
    if (!node) return
    const doc = node.ownerDocument
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return
      const target = event.target as Node
      if (target !== doc.body && !node.contains(target)) return
      const run = shortcutFor(event, latest.current)
      if (!run) return
      event.preventDefault()
      run()
    }
    doc.addEventListener("keydown", onKeyDown)
    return () => doc.removeEventListener("keydown", onKeyDown)
  }, [root])
}

type LiveAnnouncerProps = Omit<React.ComponentProps<"div">, "ref"> &
  TurnState & {
    /** Changes each turn: "is working" is said once per turn. Without it, every start of work counts. */
    turnId?: string | number
    /** Alt+End: only acts with `reply`. */
    onLatestReply?: () => void
    /** Alt+A: only acts with the `waiting` status; otherwise, the key goes through and Option+A on a Mac types "å". */
    onPendingRequest?: () => void
    /** How often, in ms, it says it is still working. */
    stillWorkingInterval?: number
    /** Each sentence said, for a log or a test. */
    onAnnounce?: (announcement: Announcement) => void
  }

/* Two live regions and the shortcuts; the useAnnouncer of any component inside speaks through
   them. The conversation has `aria-live="off"`. */
function LiveAnnouncer({
  agentName,
  status,
  turnId,
  reply,
  suggestions,
  request,
  error,
  replyMode = "first-sentence",
  stillWorkingInterval = 30_000,
  onAnnounce,
  onLatestReply,
  onPendingRequest,
  children,
  ...props
}: LiveAnnouncerProps) {
  const root = React.useRef<HTMLDivElement>(null)
  const { polite, assertive, announce } = useLiveRegions(onAnnounce)
  useTurnAnnouncements(
    {
      agentName,
      status,
      turnId,
      reply,
      suggestions,
      request,
      error,
      replyMode,
    },
    announce,
  )
  useStillWorking(
    status === "working",
    agentName,
    stillWorkingInterval,
    announce,
  )
  useShortcuts(root, {
    onLatestReply: reply ? onLatestReply : undefined,
    onPendingRequest: status === "waiting" ? onPendingRequest : undefined,
  })
  return (
    <AnnouncerContext.Provider value={announce}>
      <div ref={root} data-slot="live-announcer" {...props}>
        {children}
        <div
          ref={polite}
          aria-live="polite"
          aria-atomic="true"
          data-slot="live-region"
          data-priority="polite"
          className="sr-only"
        />
        <div
          ref={assertive}
          aria-live="assertive"
          aria-atomic="true"
          data-slot="live-region"
          data-priority="assertive"
          className="sr-only"
        />
      </div>
    </AnnouncerContext.Provider>
  )
}

const badges = {
  polite: { tone: "info", text: "Waits its turn" },
  assertive: { tone: "warning", text: "Interrupts" },
  none: { tone: "neutral", text: "Nothing" },
} as const

type AnnouncementBadgeProps = Omit<
  React.ComponentProps<typeof StatusLabel>,
  "tone" | "children"
> & {
  /** `none` is silence: nothing was said. */
  priority: AnnouncePriority | "none"
}

function AnnouncementBadge({ priority, ...props }: AnnouncementBadgeProps) {
  const badge = badges[priority]
  return (
    <StatusLabel tone={badge.tone} data-priority={priority} {...props}>
      {badge.text}
    </StatusLabel>
  )
}

type AnnouncementLogProps = Omit<
  React.ComponentProps<"section">,
  "children"
> & {
  entries: Announcement[]
  /** The start of the turn: each sentence shows how long after it was said. */
  since?: number
  title?: string
  empty?: React.ReactNode
}

/* Each new sentence scrolls the list to the end; when it scrolls, the list gets a Tab stop. */
function useLogScroll(count: number) {
  const [list, setList] = React.useState<HTMLOListElement | null>(null)
  const overflows = useOverflow(list, "y")
  React.useLayoutEffect(() => {
    if (list && count > 0) list.scrollTop = list.scrollHeight
  }, [list, count])
  return { ref: setList, overflows }
}

/* The class goes away when the entrance ends: the animation doesn't replay if the motion preference changes. */
function LogEntry({ entry, since }: { entry: Announcement; since?: number }) {
  const [entered, setEntered] = React.useState(false)
  return (
    <li
      onAnimationEnd={() => setEntered(true)}
      className={cn(
        "grid grid-cols-[64px_minmax(0,1fr)] gap-x-2 gap-y-1 rounded-[10px] bg-background px-2.5 py-2 text-[13px] leading-[18px] inset-ring inset-ring-border-subtle",
        !entered && "animate-fade reduced-motion:animate-none",
      )}
    >
      <span className="text-xs text-faint-foreground">
        {since !== undefined && (
          <Duration seconds={(entry.at - since) / 1000} />
        )}
      </span>
      <span>{entry.text}</span>
      <AnnouncementBadge
        priority={entry.priority}
        className="col-start-2 justify-self-start"
      />
    </li>
  )
}

/* What the screen reader said, in order: to check the accessibility layer. */
function AnnouncementLog({
  entries,
  since,
  title = "What the screen reader said",
  empty = "Nothing yet.",
  className,
  ...props
}: AnnouncementLogProps) {
  const heading = React.useId()
  const log = useLogScroll(entries.length)
  return (
    <section
      aria-labelledby={heading}
      data-slot="announcement-log"
      className={cn("grid content-start gap-2.5", className)}
      {...props}
    >
      <p
        id={heading}
        className="flex items-center gap-1.5 text-xs leading-4 text-muted-foreground"
      >
        <IconVolume aria-hidden="true" stroke={1.75} className="size-3.5" />
        {title}
      </p>
      {entries.length === 0 ? (
        <p className="text-[13px] leading-[18px] text-faint-foreground">
          {empty}
        </p>
      ) : (
        <ol
          ref={log.ref}
          aria-labelledby={heading}
          {...(log.overflows && { tabIndex: 0 })}
          data-overflow={log.overflows || undefined}
          className="-m-1 grid max-h-[260px] gap-1.5 overflow-y-auto scroll-smooth rounded-xl p-1 outline-ring focus-visible:outline-2 reduced-motion:scroll-auto"
        >
          {entries.map((entry) => (
            <LogEntry key={entry.id} entry={entry} since={since} />
          ))}
        </ol>
      )}
    </section>
  )
}

export type {
  AgentStatus,
  Announcement,
  AnnouncementBadgeProps,
  AnnouncementLogProps,
  LiveAnnouncerProps,
  ReplyMode,
}
export { AnnouncementBadge, AnnouncementLog, LiveAnnouncer }
