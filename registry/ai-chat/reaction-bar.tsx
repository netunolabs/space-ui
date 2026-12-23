"use client"

import { cn } from "cn"
import type * as React from "react"

import { useKitText } from "@/components/ui/kit-text"

import { formatNumber } from "./chat-format"
import { reactionBarText } from "./reaction-bar.text"

type Reaction = {
  emoji: string
  count: number
  /** The person is one of those who reacted. */
  mine?: boolean
}

type ReactionBarProps = Omit<React.ComponentProps<"div">, "onToggle"> & {
  /** One per emoji. */
  items: readonly Reaction[]
  /** A click adds the person's own reaction or takes it back; the app changes the count. */
  onToggle: (emoji: string) => void
  /** After the reactions, such as the button of an `EmojiPicker`. */
  children?: React.ReactNode
}

function ReactionBar({
  items,
  onToggle,
  className,
  children,
  ...props
}: ReactionBarProps) {
  const words = useKitText(reactionBarText)
  return (
    // biome-ignore lint/a11y/useSemanticElements: a fieldset draws its own box and can't be a flex row in every browser
    <div
      role="group"
      aria-label={words.label}
      data-slot="reaction-bar"
      data-clipboard-ignore=""
      className={cn(
        "mt-1.5 flex flex-wrap items-center gap-1 text-xs tabular-nums",
        className,
      )}
      {...props}
    >
      {items.map(({ emoji, count, mine = false }) => (
        <button
          key={emoji}
          type="button"
          aria-pressed={mine}
          aria-label={words.reaction(emoji, count)}
          onClick={() => onToggle(emoji)}
          className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-full border bg-background px-2 text-muted-foreground transition-colors outline-none hover:bg-state-active focus-visible:ring-2 focus-visible:ring-ring aria-pressed:border-input aria-pressed:bg-state-active aria-pressed:text-foreground reduced-motion:transition-none"
        >
          <span>{emoji}</span>
          {formatNumber(count)}
        </button>
      ))}
      {children}
    </div>
  )
}

export type { Reaction, ReactionBarProps }
export { ReactionBar, reactionBarText }
