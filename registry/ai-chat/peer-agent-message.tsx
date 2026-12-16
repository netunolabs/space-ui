"use client"

import {
  type Icon,
  IconAlertTriangle,
  IconChevronRight,
  IconCircleCheck,
  IconCircleX,
  IconMessage,
  IconRepeat,
  IconSend,
} from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import { Button } from "@/components/ui/button"

import { prefersReducedMotion, useControllableState } from "./chat-hooks"
import { ChatProse } from "./chat-prose"
import { IconBox, type IconBoxTone } from "./icon-box"
import { MentionPill, type MentionPillProps } from "./mention-pill"

type PeerMessageKind =
  | "received"
  | "sent"
  | "routine"
  | "finished"
  | "failed"
  | "needs-you"

type KindLook = {
  icon: Icon
  tone: IconBoxTone
  /** The header words; in notices they come after the agent. */
  words: string
  after?: boolean
  empty: string
}

const looks: Record<PeerMessageKind, KindLook> = {
  received: {
    icon: IconMessage,
    tone: "default",
    words: "Message from",
    empty: "Sent a message",
  },
  sent: {
    icon: IconSend,
    tone: "default",
    words: "Sent to",
    empty: "Sent a message",
  },
  routine: {
    icon: IconRepeat,
    tone: "default",
    words: "Routine",
    empty: "Ran a routine",
  },
  finished: {
    icon: IconCircleCheck,
    tone: "success",
    words: "finished",
    after: true,
    empty: "Sent a message",
  },
  failed: {
    icon: IconCircleX,
    tone: "danger",
    words: "failed",
    after: true,
    empty: "Sent a message",
  },
  "needs-you": {
    icon: IconAlertTriangle,
    tone: "warning",
    words: "needs you",
    after: true,
    empty: "Sent a message",
  },
}

/* The body height animates between the preview and the full message; `mark` measures before the switch. */
function useHeightTween(open: boolean) {
  const body = React.useRef<HTMLDivElement>(null)
  const from = React.useRef<number | null>(null)
  React.useLayoutEffect(() => {
    const node = body.current
    const start = from.current
    from.current = null
    if (!node || start === null || prefersReducedMotion(node)) return
    const end = node.offsetHeight
    if (start === end) return
    node.animate(
      [
        { height: `${start}px`, overflow: "hidden" },
        { height: `${end}px`, overflow: "hidden" },
      ],
      { duration: 150, easing: "ease-out" },
    )
  }, [open])
  const mark = () => {
    from.current = body.current?.offsetHeight ?? null
  }
  return [body, mark] as const
}

type DisclosureOptions = {
  open?: boolean
  defaultOpen: boolean
  onOpenChange?: (open: boolean) => void
  expandable: boolean
}

/* The preview leaves on open: focus moves to the header button, which stays. */
function useDisclosure({
  open: openProp,
  defaultOpen,
  onOpenChange,
  expandable,
}: DisclosureOptions) {
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  })
  const chevron = React.useRef<HTMLButtonElement>(null)
  const refocus = React.useRef(false)
  const [body, mark] = useHeightTween(open)
  React.useLayoutEffect(() => {
    const wanted = refocus.current
    refocus.current = false
    if (wanted && open) chevron.current?.focus()
  }, [open])
  const toggle = () => {
    if (!expandable) return
    mark()
    setOpen(!open)
  }
  const openFromPreview = () => {
    refocus.current = true
    toggle()
  }
  return { open, body, chevron, toggle, openFromPreview }
}

type PeerAgent = Pick<MentionPillProps, "label" | "hue" | "href" | "onOpen">

type PeerAgentMessageProps = Omit<
  React.ComponentProps<"div">,
  "children" | "title"
> & {
  kind?: PeerMessageKind
  /** The other agent, in the mention pill. */
  agent: PeerAgent
  /** Replaces the header words, as in "Weekly routine · Mon, 09:00". */
  lead?: React.ReactNode
  /** The plain text in one line: the collapsed preview and the `title`. */
  preview?: string
  /** The full message (markdown, attachments). Without it, opening shows the whole preview. */
  children?: React.ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}

/* A click on a link, button or pill in the header does not open the message. */
const INNER_CONTROL = "a, button, [role=button], [role=link]"

function PeerAgentMessage({
  kind = "received",
  agent,
  lead,
  preview,
  children,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  className,
  ...props
}: PeerAgentMessageProps) {
  const look = looks[kind]
  const id = React.useId()
  const hasContent = children != null && children !== false
  const expandable = Boolean(preview) || hasContent
  const { open, body, chevron, toggle, openFromPreview } = useDisclosure({
    open: openProp,
    defaultOpen,
    onOpenChange,
    expandable,
  })
  const words = (
    <span className="min-w-0 truncate text-muted-foreground">
      {lead ?? look.words}
    </span>
  )
  const disclosure = { "aria-expanded": open, "aria-controls": id }
  return (
    <div
      data-slot="peer-agent-message"
      data-kind={kind}
      data-open={open || undefined}
      className={cn("group/pm min-w-0", className)}
      {...props}
    >
      {/* biome-ignore lint/a11y/noStaticElementInteractions: clicking the header is a mouse shortcut; the keyboard uses the button and the preview */}
      {/* biome-ignore lint/a11y/useKeyWithClickEvents: the header button and the preview already handle Enter and Space */}
      <div
        data-slot="peer-agent-message-header"
        className="flex min-h-7 min-w-0 items-center gap-1.5 px-2 text-sm leading-5"
        onClick={(event) => {
          if (!(event.target as Element).closest(INNER_CONTROL)) toggle()
        }}
      >
        <IconBox icon={look.icon} tone={look.tone} />
        {!look.after && words}
        <MentionPill
          kind="agent"
          className="shrink-[4]"
          label={agent.label}
          hue={agent.hue}
          href={agent.href}
          onOpen={agent.onOpen}
        />
        {look.after && words}
        {expandable && (
          <Button
            ref={chevron}
            variant="quiet"
            size="icon-xs"
            aria-label="Show the full message"
            {...disclosure}
            className="size-5 rounded-sm opacity-0 aria-expanded:bg-accent aria-expanded:text-foreground transition-opacity group-hover/pm:opacity-100 group-data-open/pm:opacity-100 focus-visible:opacity-100 reduced-motion:transition-none [@media(hover:none)]:opacity-100"
            onClick={toggle}
          >
            <IconChevronRight
              aria-hidden="true"
              stroke={1.75}
              className="size-3 transition-[rotate] duration-150 group-data-open/pm:rotate-90 reduced-motion:transition-none"
            />
          </Button>
        )}
      </div>
      <div
        ref={body}
        id={id}
        className="relative mt-0.5 mb-1 pr-2 pl-7 before:absolute before:top-0 before:bottom-1 before:left-[14.5px] before:w-px before:bg-border"
      >
        <Body
          open={open}
          preview={preview}
          empty={look.empty}
          disclosure={disclosure}
          toggle={openFromPreview}
        >
          {hasContent ? children : undefined}
        </Body>
      </div>
    </div>
  )
}

type BodyProps = {
  open: boolean
  preview?: string
  empty: string
  disclosure: { "aria-expanded": boolean; "aria-controls": string }
  toggle: () => void
  children?: React.ReactNode
}

/* The preview cuts at one line; the ellipsis takes the container's dim color.
   Without a preview, the collapsed message shows the empty sentence, which also opens. */
function Body({
  open,
  preview,
  empty,
  disclosure,
  toggle,
  children,
}: BodyProps) {
  if (!preview && children === undefined)
    return (
      <p className="text-sm leading-[22px] text-muted-foreground">{empty}</p>
    )
  if (open)
    return (
      <ChatProse className="pt-px pb-1">
        {children ?? <p>{preview}</p>}
      </ChatProse>
    )
  return (
    <button
      type="button"
      title={preview}
      {...disclosure}
      className="block w-full truncate rounded-sm text-left text-sm leading-[22px] text-muted-foreground outline-ring focus-visible:outline-2 focus-visible:outline-offset-2"
      onClick={toggle}
    >
      {preview ? <span className="text-foreground">{preview}</span> : empty}
    </button>
  )
}

export type { PeerAgent, PeerAgentMessageProps, PeerMessageKind }
export { PeerAgentMessage }
