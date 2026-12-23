"use client"

import { cn } from "cn"
import * as React from "react"

import { ChatProse } from "./chat-prose"
import { copyCleanText } from "./mention-pill"
import { MessageActions } from "./message-actions"
import { StatusLabel } from "./status-label"

type ThreadMessageProps = Omit<React.ComponentProps<"article">, "title"> & {
  /** Who speaks: an avatar or a face, at 32px, or 24px with `compact`. */
  avatar: React.ReactNode
  name: string
  /** The role of who speaks, in a label beside the name: "Agent". */
  tag?: React.ReactNode
  /** Usually a `ChatTime`. */
  time?: React.ReactNode
  /** Tighter, for a narrow column such as the side panel. */
  compact?: boolean
  /** The buttons that show on hover and focus, such as `MessageAction`. On touch they go below the message. */
  actions?: React.ReactNode
  /** Above the text, such as the steps of the work. */
  before?: React.ReactNode
  /** Below the text, such as files, reactions and the replies. */
  after?: React.ReactNode
  /** A string keeps its line breaks; markup goes in as it is. */
  children?: React.ReactNode
}

/* Sticky, so in a long message the buttons follow the scroll instead of staying at its start. */
function Actions({ children }: { children: React.ReactNode }) {
  return (
    <div className="pointer-events-none absolute -top-3 right-2 bottom-2 [@media(hover:none)]:pointer-events-auto [@media(hover:none)]:static">
      <MessageActions
        side="end"
        className="pointer-events-auto sticky top-2 mt-0 mr-0 h-7 rounded-lg bg-background p-0.5 shadow-control data-touch:static data-touch:mt-1 data-touch:-ml-2 data-touch:justify-start data-touch:bg-transparent data-touch:p-0 data-touch:shadow-none"
      >
        {children}
      </MessageActions>
    </div>
  )
}

/* One message in a conversation of many people: no bubble, with who speaks on the left. */
function ThreadMessage({
  avatar,
  name,
  tag,
  time,
  compact,
  actions,
  before,
  after,
  className,
  children,
  ...props
}: ThreadMessageProps) {
  const id = React.useId()
  return (
    <article
      data-slot="thread-message"
      aria-labelledby={id}
      onCopy={copyCleanText}
      className={cn(
        "group/message relative flex min-w-0 py-1.5",
        compact ? "gap-2" : "gap-3 rounded-lg px-2",
        className,
      )}
      {...props}
    >
      {avatar}
      <div className="min-w-0 flex-1">
        <div
          data-clipboard-ignore=""
          className="flex items-center gap-1.5 text-[13px] leading-5"
        >
          <h3 id={id} className="truncate font-medium">
            {name}
          </h3>
          {tag && (
            <StatusLabel className="h-4 px-1 leading-4">{tag}</StatusLabel>
          )}
          {time && (
            <span className="shrink-0 text-xs text-faint-foreground tabular-nums">
              {time}
            </span>
          )}
        </div>
        {before}
        {children && (
          <ChatProse>
            {typeof children === "string" ? (
              <p className="whitespace-pre-wrap">{children}</p>
            ) : (
              children
            )}
          </ChatProse>
        )}
        {after}
        {actions && <Actions>{actions}</Actions>}
      </div>
    </article>
  )
}

/* Splits the conversation by day, or by any other group. */
function ThreadDivider({ className, ...props }: React.ComponentProps<"h3">) {
  return (
    <h3
      data-slot="thread-divider"
      className={cn(
        "flex items-center gap-3 px-2 py-2 text-xs text-faint-foreground before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border",
        className,
      )}
      {...props}
    />
  )
}

export type { ThreadMessageProps }
export { ThreadDivider, ThreadMessage }
