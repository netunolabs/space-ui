"use client"

import { IconLock, IconLockOpen } from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

import { Face, type FaceRecipe } from "./face"

const OPTION_SIZE = 56

const ITEMS = "button:not([disabled])"

type Step = (index: number, count: number, columns: number) => number

const STEPS: Record<string, Step> = {
  ArrowRight: (i, count) => Math.min(i + 1, count - 1),
  ArrowLeft: (i) => Math.max(i - 1, 0),
  ArrowDown: (i, count, columns) => (i + columns < count ? i + columns : i),
  ArrowUp: (i, _count, columns) => (i - columns >= 0 ? i - columns : i),
  Home: () => 0,
  End: (_i, count) => count - 1,
}

const itemsOf = (root: HTMLElement) => [
  ...root.querySelectorAll<HTMLElement>(ITEMS),
]

function columnsOf(items: HTMLElement[]) {
  const top = items[0]?.offsetTop
  const wrap = items.findIndex((item) => item.offsetTop !== top)
  return wrap === -1 ? items.length : wrap
}

function setStop(items: HTMLElement[], stop: HTMLElement | undefined) {
  for (const item of items) item.tabIndex = item === stop ? 0 : -1
}

/* A toolbar with one Tab stop: the arrows move across the rows and columns of the grid, Enter or Space picks. */
function OptionGrid({
  className,
  onKeyDown,
  onFocus,
  ...props
}: React.ComponentProps<"div">) {
  const ref = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    const root = ref.current
    if (!root || root.contains(document.activeElement)) return
    const items = itemsOf(root)
    const pressed = items.find((item) => item.ariaPressed === "true")
    setStop(items, pressed ?? items[0])
  })
  return (
    <div
      ref={ref}
      role="toolbar"
      data-slot="face-creator-options"
      className={cn(
        "grid grid-cols-[repeat(auto-fill,minmax(4.5rem,1fr))] gap-2 @max-lg:grid-cols-4 @max-lg:gap-1",
        className,
      )}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        const step = STEPS[event.key]
        const items = itemsOf(event.currentTarget)
        const index = items.indexOf(event.target as HTMLElement)
        if (!step || index === -1) return
        event.preventDefault()
        const next = items[step(index, items.length, columnsOf(items))]
        setStop(items, next)
        next?.focus()
      }}
      onFocus={(event) => {
        onFocus?.(event)
        const items = itemsOf(event.currentTarget)
        if (items.includes(event.target)) setStop(items, event.target)
      }}
      {...props}
    />
  )
}

type FaceOptionProps = {
  recipe: FaceRecipe
  /** The accessible name, such as "Shape: Shield". */
  name: string
  caption?: string
  pressed?: boolean
  painting?: string
  onPress: () => void
}

function FaceOption({
  recipe,
  name,
  caption,
  pressed,
  painting,
  onPress,
}: FaceOptionProps) {
  return (
    <button
      type="button"
      data-slot="face-option"
      aria-label={name}
      aria-pressed={pressed}
      onClick={onPress}
      className="flex min-w-0 cursor-pointer flex-col items-center gap-1 rounded-xl p-1.5 text-xs leading-4 text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring aria-pressed:text-foreground aria-pressed:inset-ring-2 aria-pressed:inset-ring-foreground"
    >
      <Face recipe={recipe} size={OPTION_SIZE} still painting={painting} />
      {caption && <span className="line-clamp-2 w-full">{caption}</span>}
    </button>
  )
}

type CreatorSectionProps = {
  title: string
  actions?: React.ReactNode
  /** Draws the body; the id names it, such as `aria-labelledby` on a toolbar. */
  children: (titleId: string) => React.ReactNode
}

function CreatorSection({ title, actions, children }: CreatorSectionProps) {
  const id = React.useId()
  return (
    <section data-slot="face-creator-section" className="grid min-w-0 gap-2">
      <div className="flex min-h-8 items-center justify-between gap-2">
        <h3 id={id} className="text-sm leading-5 font-semibold">
          {title}
        </h3>
        {actions && <div className="flex items-center gap-1">{actions}</div>}
      </div>
      {children(id)}
    </section>
  )
}

type LockToggleProps = {
  /** The button's name, such as "Lock shape". */
  name: string
  hint: string
  locked: boolean
  onToggle: () => void
}

function LockToggle({ name, hint, locked, onToggle }: LockToggleProps) {
  return (
    <Tooltip type="description">
      <TooltipTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            data-slot="face-creator-lock"
            aria-label={name}
            aria-pressed={locked}
            onClick={onToggle}
            className="text-muted-foreground aria-pressed:bg-accent aria-pressed:text-foreground"
          />
        }
      >
        {locked ? (
          <IconLock aria-hidden="true" stroke={1.75} />
        ) : (
          <IconLockOpen aria-hidden="true" stroke={1.75} />
        )}
      </TooltipTrigger>
      <TooltipContent>{hint}</TooltipContent>
    </Tooltip>
  )
}

export { CreatorSection, FaceOption, LockToggle, OptionGrid }
