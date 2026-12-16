"use client"

import { cn } from "cn"
import type * as React from "react"

import { AgentAvatar, type AgentHue } from "./agent-avatar"
import type { DateInput } from "./chat-format"
import { ChatProse } from "./chat-prose"
import { ChatTime } from "./chat-time"
import { CopyAction } from "./icon-action"
import { LongMessage } from "./long-message"
import { copyCleanText } from "./mention-pill"
import {
  MessageActions,
  type MessageActionsProps,
  MessageMoreMenu,
  type MessageMoreMenuProps,
} from "./message-actions"
import {
  RetryAction,
  type RetryActionProps,
  VersionSwitcher,
  type VersionSwitcherProps,
} from "./message-versions"

type AgentMessageProps = Omit<React.ComponentProps<"article">, "children"> & {
  /** Who answers: becomes the heading "Paid media said" for screen readers. */
  agentName: string
  /** The level of that heading in the app page's hierarchy; defaults to 4. */
  headingLevel?: 2 | 3 | 4 | 5 | 6
  hue?: AgentHue
  /** Shows the avatar, name and time above the text: the speaker changed after a delegation. */
  showSpeaker?: boolean
  time?: DateInput
  timeZone?: string
  /** The reply is still arriving: `aria-busy` and the bar reserved, empty. Another version is `dimmed` with `versions.generating`. */
  streaming?: boolean
  /** Dimmed to 60% (the minimum that passes AA contrast): the old version or what comes after an edit. */
  dimmed?: boolean
  /** Folds at 15 lines with "Show more", like a long message. */
  collapsible?: boolean
  /** The reply text (markdown already rendered) and the rich blocks inside it. */
  children: React.ReactNode
  /** The sources, between the text and the bar. */
  sources?: React.ReactNode
  /** The action bar, such as `<AgentMessageActions />`. Without it, nothing is reserved (inside a turn). */
  actions?: React.ReactNode
}

type HeadingTag = `h${NonNullable<AgentMessageProps["headingLevel"]>}`

/* The time stays out of the heading: screen readers hear only "Copy editor said". */
function Speaker({
  agentName,
  heading: Heading,
  hue,
  time,
  timeZone,
}: Pick<AgentMessageProps, "agentName" | "hue" | "time" | "timeZone"> & {
  heading: HeadingTag
}) {
  return (
    <div
      data-clipboard-ignore=""
      className="mb-1 flex items-center gap-1.5 text-[13px] leading-5"
    >
      <AgentAvatar hue={hue} size={14} />
      <Heading className="font-medium text-foreground">
        {agentName}
        <span className="sr-only"> said</span>
      </Heading>
      {time !== undefined && <ChatTime date={time} timeZone={timeZone} />}
    </div>
  )
}

/* What copyCleanText (mention-pill) leaves out of the plain text, plus the icons; the mention is already text. */
const IGNORED =
  "[data-clipboard-ignore], .sr-only, [hidden], button, [role=toolbar], svg"

/* The link, bold and code around a selection that fits inside them, as in a native copy. */
const INLINE = "a, strong, b, em, i, code, s, del"

function selectionHtml(range: Range) {
  let html: Node = range.cloneContents()
  const common = range.commonAncestorContainer
  let parent = common instanceof Element ? common : common.parentElement
  while (parent?.matches(INLINE)) {
    const wrap = parent.cloneNode(false)
    wrap.appendChild(html)
    html = wrap
    parent = parent.parentElement
  }
  const box = document.createElement("div")
  box.append(html)
  for (const mention of box.querySelectorAll("[data-mention]"))
    mention.replaceWith(mention.getAttribute("data-mention") ?? "")
  for (const node of box.querySelectorAll(IGNORED)) node.remove()
  return box.innerHTML
}

/* copyCleanText writes only the plain text: without the HTML beside it, pasting into a rich editor would lose links, bold and lists. */
function copyAnswer(event: React.ClipboardEvent<HTMLElement>) {
  copyCleanText(event)
  const selection = document.getSelection()
  if (!event.defaultPrevented || !selection?.rangeCount) return
  event.clipboardData.setData(
    "text/html",
    selectionHtml(selection.getRangeAt(0)),
  )
}

/* No bubble: the reply reads like a document, and rich blocks take the column's width. */
function AgentMessage({
  agentName,
  headingLevel = 4,
  hue,
  showSpeaker,
  time,
  timeZone,
  streaming,
  dimmed,
  collapsible,
  children,
  sources,
  actions,
  className,
  onCopy,
  ...props
}: AgentMessageProps) {
  const Heading: HeadingTag = `h${headingLevel}`
  const prose = (
    <ChatProse
      className={cn(
        "transition-opacity duration-150 *:data-slot:my-3 reduced-motion:transition-none",
        dimmed && "opacity-60",
      )}
    >
      {children}
    </ChatProse>
  )
  return (
    <article
      data-slot="agent-message"
      data-streaming={streaming || undefined}
      aria-busy={streaming || undefined}
      className={cn("group/message @container min-w-0 px-2", className)}
      onCopy={(event) => {
        copyAnswer(event)
        onCopy?.(event)
      }}
      {...props}
    >
      {showSpeaker ? (
        <Speaker
          agentName={agentName}
          heading={Heading}
          hue={hue}
          time={time}
          timeZone={timeZone}
        />
      ) : (
        <Heading className="sr-only">{agentName} said</Heading>
      )}
      {collapsible ? (
        <LongMessage bodyClassName="leading-[22px]">{prose}</LongMessage>
      ) : (
        prose
      )}
      {sources && <div className="mt-1.5 -ml-1">{sources}</div>}
      {actions &&
        (streaming ? <div aria-hidden="true" className="mt-1 h-6" /> : actions)}
    </article>
  )
}

type AgentMessageActionsProps = Omit<MessageActionsProps, "side" | "children"> &
  Pick<MessageMoreMenuProps, "link" | "onQuote" | "plainText"> &
  Pick<RetryActionProps, "onRetry" | "onRetryWith"> & {
    /** What "Copy" takes. */
    text: string | (() => string)
    /** Blocks "Try again" with the reason: "Wait for the agent to finish". */
    retryDisabledReason?: string
    /** With two or more versions, the ‹ 2/3 › switcher opens the bar. */
    versions?: Pick<
      VersionSwitcherProps,
      "value" | "count" | "onValueChange" | "generating"
    >
    /** The feedback (good reply and bad reply), between try again and "More". */
    feedback?: React.ReactNode
    /** Extra items in "More", such as `<MessageMenuCopyItem>` with "Copy with sources". */
    moreItems?: React.ReactNode
  }

/* The agent's order: versions, copy, try again, feedback, more, and the time at the end. */
function AgentMessageActions({
  text,
  onRetry,
  onRetryWith,
  retryDisabledReason,
  versions,
  feedback,
  moreItems,
  link,
  onQuote,
  plainText,
  time,
  now,
  timeZone,
  ...props
}: AgentMessageActionsProps) {
  const retries = onRetry || onRetryWith || retryDisabledReason !== undefined
  return (
    <MessageActions
      side="start"
      time={time}
      now={now}
      timeZone={timeZone}
      {...props}
    >
      {versions && <VersionSwitcher {...versions} />}
      <CopyAction size="xs" side="bottom" text={text} />
      {retries && (
        <RetryAction
          onRetry={onRetry}
          onRetryWith={onRetryWith}
          disabledReason={retryDisabledReason}
        />
      )}
      {feedback}
      <MessageMoreMenu
        link={link}
        onQuote={onQuote}
        plainText={plainText}
        time={time}
        now={now}
        timeZone={timeZone}
      >
        {moreItems}
      </MessageMoreMenu>
    </MessageActions>
  )
}

export type { AgentMessageActionsProps, AgentMessageProps }
export { AgentMessage, AgentMessageActions }
