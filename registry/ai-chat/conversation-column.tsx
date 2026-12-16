"use client"

import { cn } from "cn"
import * as React from "react"

import { Spinner } from "./activity-motion"
import { useChatScreenJump } from "./chat-screen"
import {
  type InitialScroll,
  type ScrollPosition,
  type ScrollToBottomOptions,
  useConversationScroll,
} from "./conversation-column.scroll"
import { IconBox } from "./icon-box"
import { ScrollToBottom } from "./scroll-to-bottom"

type ConversationColumnApi = {
  /** Goes back to the end and pins it again; focuses the log, except with `{ focus: false }`. */
  scrollToBottom: (options?: ScrollToBottomOptions) => void
}

const viewportClass = cn(
  "@container relative min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain outline-none [overflow-anchor:none] focus-visible:inset-ring-2 focus-visible:inset-ring-ring",
  "[scrollbar-color:transparent_transparent] [scrollbar-gutter:stable_both-edges] [scrollbar-width:thin] pointer-coarse:[scrollbar-width:none]",
  "data-scrolling:[scrollbar-color:color-mix(in_oklab,var(--foreground)_20%,transparent)_transparent] data-scrolling:hover:[scrollbar-color:color-mix(in_oklab,var(--foreground)_40%,transparent)_transparent]",
)

type ConversationColumnProps = Omit<
  React.ComponentProps<"div">,
  "children" | "ref"
> & {
  /** The name of the log for screen readers: "Conversation with Paid media". */
  label: string
  /** Each row is a direct child of the list: the landing, the anchor and the count of new ones look only at direct children. */
  children?: React.ReactNode
  /** Lands on mount, or when the first row arrives before a gesture. `anchor` puts the "New" divider 16px from the top. */
  initialScroll?: InitialScroll
  /** The agent is writing: the arrow of the go-to-end button shines. */
  working?: boolean
  /** The button count. Without it, it counts the rows that arrived while the conversation was detached. */
  newCount?: number
  /** Reserves the top row where loading shows, so it does not push the conversation. */
  hasOlder?: boolean
  loadingOlder?: boolean
  /** Called near the top, within max(600px, 3 view heights), while there are older ones. */
  onLoadOlder?: () => void
  /** What the screen reader hears while the older ones load. */
  olderLabel?: string
  onPinnedChange?: (pinned: boolean) => void
  /** The person stopped scrolling or went back to the end (button, End, Alt+End), never on programmatic scroll. Save the position here. */
  onScrollSettle?: (position: ScrollPosition) => void
  apiRef?: React.Ref<ConversationColumnApi>
  viewportClassName?: string
  listClassName?: string
}

/* Inside `ChatScreen`, the screen's Alt+End calls the same return to the end as the button. */
function ConversationColumn({
  label,
  children,
  initialScroll = "end",
  working = false,
  newCount,
  hasOlder = false,
  loadingOlder = false,
  onLoadOlder,
  olderLabel = "Loading earlier messages",
  onPinnedChange,
  onScrollSettle,
  apiRef,
  viewportClassName,
  listClassName,
  className,
  ...props
}: ConversationColumnProps) {
  const { viewportRef, listRef, pinned, unseen, scrollToBottom, onKeyDown } =
    useConversationScroll({
      initialScroll,
      hasOlder,
      loadingOlder,
      onLoadOlder,
      onPinnedChange,
      onScrollSettle,
    })
  React.useImperativeHandle(apiRef, () => ({ scrollToBottom }), [
    scrollToBottom,
  ])
  useChatScreenJump(scrollToBottom)
  return (
    <div
      data-slot="conversation-column"
      data-pinned={pinned || undefined}
      className={cn("relative flex min-h-0 flex-1 flex-col", className)}
      {...props}
    >
      <div
        ref={viewportRef}
        role="log"
        aria-live="off"
        aria-label={label}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: the log scrolls from the keyboard (Page Up/Down, Home/End), as axe requires
        tabIndex={0}
        data-slot="conversation-viewport"
        className={cn(viewportClass, viewportClassName)}
        onKeyDown={onKeyDown}
      >
        <div
          ref={listRef}
          data-slot="conversation-list"
          className={cn(
            "mx-auto flex w-full max-w-190 min-w-0 flex-col gap-2 p-4 [--chat-breakout:min(1000px,calc(100cqw_-_2rem))] in-data-mobile:p-3",
            listClassName,
          )}
        >
          {(hasOlder || loadingOlder) && (
            <div
              role="status"
              data-older=""
              className="flex h-7 shrink-0 items-center justify-center text-muted-foreground"
            >
              {loadingOlder && (
                <>
                  <IconBox tone="inherit">
                    <Spinner />
                  </IconBox>
                  <span className="sr-only">{olderLabel}</span>
                </>
              )}
            </div>
          )}
          {children}
        </div>
      </div>
      <ScrollToBottom
        visible={!pinned}
        working={working}
        newCount={newCount ?? unseen}
        onClick={() => scrollToBottom()}
      />
    </div>
  )
}

export type {
  ConversationColumnApi,
  ConversationColumnProps,
  InitialScroll,
  ScrollPosition,
  ScrollToBottomOptions,
}
export { ConversationColumn }
