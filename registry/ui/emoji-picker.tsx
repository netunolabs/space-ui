"use client"

import * as React from "react"

import { defineText, useKitText } from "./kit-text"
import { Popover, PopoverContent, PopoverTrigger } from "./popover"

const emojiPickerText = defineText({ label: "Choose an emoji" })

type EmojiOption = {
  emoji: string
  /** Read by screen readers and shown as the tooltip: "Party popper". */
  name: string
}

type EmojiPickerProps = Pick<
  React.ComponentProps<typeof PopoverContent>,
  "side" | "align"
> & {
  emojis: readonly EmojiOption[]
  onSelect: (emoji: string) => void
  /** How many in a row. The up and down keys follow it. */
  columns?: number
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** The button that opens the grid. It must take a ref. */
  children: React.ReactElement
}

/* Where each key goes from `index`; the edges hold instead of wrapping. */
function nextIndex(key: string, index: number, columns: number, last: number) {
  const moves: Record<string, number> = {
    ArrowLeft: index - 1,
    ArrowRight: index + 1,
    ArrowUp: index - columns,
    ArrowDown: index + columns,
    Home: 0,
    End: last,
  }
  const next = moves[key]
  return next === undefined || next < 0 || next > last ? undefined : next
}

function EmojiGrid({
  emojis,
  columns,
  onPick,
}: Pick<EmojiPickerProps, "emojis"> & {
  columns: number
  onPick: (emoji: string) => void
}) {
  const [active, setActive] = React.useState(0)
  /* A shorter list can leave `active` past the end, and the grid out of the Tab order. */
  const current = Math.min(active, emojis.length - 1)
  const grid = React.useRef<HTMLDivElement>(null)
  const onKeyDown = (event: React.KeyboardEvent) => {
    const next = nextIndex(event.key, current, columns, emojis.length - 1)
    if (next === undefined) return
    event.preventDefault()
    grid.current?.querySelectorAll("button")[next]?.focus()
  }
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: the arrow keys of the buttons inside bubble up to here
    <div
      ref={grid}
      data-slot="emoji-grid"
      onKeyDown={onKeyDown}
      style={{ gridTemplateColumns: `repeat(${columns}, 2rem)` }}
      className="grid gap-0.5"
    >
      {emojis.map(({ emoji, name }, index) => (
        <button
          key={emoji}
          type="button"
          aria-label={name}
          title={name}
          tabIndex={index === current ? 0 : -1}
          onFocus={() => setActive(index)}
          onClick={() => onPick(emoji)}
          className="grid size-8 cursor-pointer place-items-center rounded-lg text-base leading-none outline-none hover:bg-state-active focus-visible:ring-2 focus-visible:ring-ring"
        >
          {emoji}
        </button>
      ))}
    </div>
  )
}

/* A short grid the app chooses, to react to a message or to pick an icon; it is not the whole emoji set. */
function EmojiPicker({
  emojis,
  onSelect,
  columns = 6,
  open,
  defaultOpen = false,
  onOpenChange,
  side = "top",
  align = "start",
  children,
}: EmojiPickerProps) {
  const words = useKitText(emojiPickerText)
  const [inner, setInner] = React.useState(defaultOpen)
  const change = (next: boolean) => {
    setInner(next)
    onOpenChange?.(next)
  }
  return (
    <Popover open={open ?? inner} onOpenChange={(next) => change(next)}>
      <PopoverTrigger render={children} />
      <PopoverContent
        aria-label={words.label}
        side={side}
        align={align}
        className="w-auto p-1"
      >
        <EmojiGrid
          emojis={emojis}
          columns={columns}
          onPick={(emoji) => {
            onSelect(emoji)
            change(false)
          }}
        />
      </PopoverContent>
    </Popover>
  )
}

export type { EmojiOption, EmojiPickerProps }
export { EmojiPicker, emojiPickerText }
