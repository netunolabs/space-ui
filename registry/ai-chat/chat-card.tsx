"use client"

import type { Icon } from "@tabler/icons-react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import * as React from "react"

import { IconBox } from "./icon-box"
import { StatusDot } from "./status-dot"

/* `attention` only swaps the start of the header for the dot with a halo: the title says what's missing.
   `raised` is the card above the composer. */
const chatCardVariants = cva(
  "flex min-w-0 flex-col divide-y divide-border-subtle rounded-xl text-sm text-foreground ring-1 ring-border",
  {
    variants: {
      variant: {
        default: "bg-background",
        raised: "bg-surface-raised",
        attention: "bg-surface-raised",
      },
      overflow: {
        hidden: "overflow-hidden",
        visible: "overflow-visible",
      },
    },
    defaultVariants: { variant: "default", overflow: "hidden" },
  },
)

type ChatCardVariant = NonNullable<
  VariantProps<typeof chatCardVariants>["variant"]
>

type AttentionTone = "warning" | "danger"

const ChatCardContext = React.createContext<{
  variant: ChatCardVariant
  attentionTone: AttentionTone
}>({ variant: "default", attentionTone: "warning" })

type ChatCardProps = React.ComponentProps<"div"> & {
  variant?: ChatCardVariant
  /** The tone of the `attention` dot: amber for a request, red for an error. */
  attentionTone?: AttentionTone
  /** `visible` lets out what is anchored to the body (a suggestion's bar); the content background must not go past the corners. */
  overflow?: "hidden" | "visible"
}

function ChatCard({
  variant = "default",
  attentionTone = "warning",
  overflow = "hidden",
  className,
  ...props
}: ChatCardProps) {
  const context = React.useMemo(
    () => ({ variant, attentionTone }),
    [variant, attentionTone],
  )
  return (
    <ChatCardContext.Provider value={context}>
      <div
        data-slot="chat-card"
        data-variant={variant}
        data-overflow={overflow}
        className={cn(chatCardVariants({ variant, overflow }), className)}
        {...props}
      />
    </ChatCardContext.Provider>
  )
}

type ChatCardHeaderProps = React.ComponentProps<"div"> & {
  /** Icon to the left of the title, in the text color. */
  icon?: Icon
  /** The start of the header when it isn't an icon: clock, initials, agent avatar. */
  leading?: React.ReactNode
}

function Leading({
  icon,
  leading,
}: Pick<ChatCardHeaderProps, "icon" | "leading">) {
  const { variant, attentionTone } = React.useContext(ChatCardContext)
  if (leading !== undefined) return leading
  if (variant === "attention")
    return <StatusDot tone={attentionTone} halo className="mx-0.5" />
  return icon ? <IconBox icon={icon} tone="foreground" /> : null
}

function ChatCardHeader({
  icon,
  leading,
  className,
  children,
  ...props
}: ChatCardHeaderProps) {
  /* The header is a frame: mention-pill's `clipboardText` leaves it out of the copied text. */
  return (
    <div
      data-slot="chat-card-header"
      data-clipboard-ignore=""
      className={cn(
        "flex min-h-10 min-w-0 items-center gap-2 py-1.5 pr-1.5 pl-3",
        className,
      )}
      {...props}
    >
      <Leading icon={icon} leading={leading} />
      {children}
    </div>
  )
}

function ChatCardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="chat-card-title"
      className={cn("min-w-0 truncate font-medium text-foreground", className)}
      {...props}
    />
  )
}

function ChatCardMeta({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="chat-card-meta"
      className={cn(
        "flex min-w-0 shrink-0 items-center gap-1 text-xs whitespace-nowrap text-faint-foreground tabular-nums",
        className,
      )}
      {...props}
    />
  )
}

/* Pushes the actions to the right, in the header and the footer. */
function ChatCardActions({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="chat-card-actions"
      className={cn("ml-auto flex shrink-0 items-center gap-1", className)}
      {...props}
    />
  )
}

function ChatCardBody({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="chat-card-body"
      className={cn("min-w-0 p-3", className)}
      {...props}
    />
  )
}

const footerVariants = cva("flex min-w-0 flex-wrap items-center gap-2", {
  variants: {
    variant: {
      bar: "min-h-9 py-1.5 pr-1.5 pl-3 text-xs text-muted-foreground",
      inline: "mt-3",
    },
  },
  defaultVariants: { variant: "bar" },
})

type ChatCardFooterProps = React.ComponentProps<"div"> & {
  /** `bar` is the strip with the line above; `inline` sits inside the body, without a line (the buttons of a request). */
  variant?: "bar" | "inline"
}

function ChatCardFooter({
  variant = "bar",
  className,
  ...props
}: ChatCardFooterProps) {
  return (
    <div
      data-slot="chat-card-footer"
      data-variant={variant}
      className={cn(footerVariants({ variant }), className)}
      {...props}
    />
  )
}

export type {
  AttentionTone,
  ChatCardFooterProps,
  ChatCardHeaderProps,
  ChatCardProps,
  ChatCardVariant,
}
export {
  ChatCard,
  ChatCardActions,
  ChatCardBody,
  ChatCardFooter,
  ChatCardHeader,
  ChatCardMeta,
  ChatCardTitle,
  chatCardVariants,
}
