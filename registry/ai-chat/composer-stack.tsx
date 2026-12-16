"use client"

import { type Icon, IconChevronDown, IconChevronUp } from "@tabler/icons-react"
import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "@ui-sdk/react/collapsible"
import { cn } from "cn"
import * as React from "react"

import { ShineIcon } from "./activity-motion"
import { formatCount } from "./chat-format"
import { useControllableState } from "./chat-hooks"
import { IconBox } from "./icon-box"

type Peek = { hidden: number; controls: string; expand: () => void }

const moreCards = (peek: Peek) =>
  ` and ${formatCount(peek.hidden, "more card", "more cards")}`

const PeekContext = React.createContext<Peek | null>(null)

type ComposerStackProps = React.ComponentProps<"div"> & {
  /** Gathers the cards into the first one, with the edges of the others behind. */
  stacked?: boolean
  defaultStacked?: boolean
  onStackedChange?: (stacked: boolean) => void
}

const FOCUSABLE = "[data-slot=stack-card-header], button, [href], [tabindex]"

function PeekEdges({ hidden }: { hidden: number }) {
  return (
    <>
      <span
        aria-hidden="true"
        className="absolute inset-x-2 -top-[5px] -z-1 h-5 rounded-t-xl border border-border bg-surface-raised"
      />
      {hidden > 1 && (
        <span
          aria-hidden="true"
          className="absolute inset-x-4 -top-2.5 -z-2 h-5 rounded-t-xl border border-border bg-surface-raised"
        />
      )}
    </>
  )
}

/* Opening the stack swaps the header of the card in front: focus goes to the new one. */
function useRefocusOnExpand(stacked: boolean) {
  const root = React.useRef<HTMLDivElement>(null)
  const pending = React.useRef(false)
  React.useEffect(() => {
    if (stacked || !pending.current) return
    pending.current = false
    const first = root.current?.firstElementChild
    const target =
      first?.querySelector<HTMLElement>(FOCUSABLE) ??
      root.current?.querySelector<HTMLElement>(FOCUSABLE)
    target?.focus()
  }, [stacked])
  const armRefocus = () => {
    pending.current = true
  }
  return { root, armRefocus }
}

/* The card order is up to the caller: workflows, background, planning, tasks, agents, notices, requests. */
function ComposerStack({
  stacked,
  defaultStacked = false,
  onStackedChange,
  className,
  children,
  ...props
}: ComposerStackProps) {
  const cards = React.Children.toArray(children).filter(React.isValidElement)
  const [isStacked, setStacked] = useControllableState({
    value: stacked,
    defaultValue: defaultStacked,
    onChange: onStackedChange,
  })
  const id = React.useId()
  const { root, armRefocus } = useRefocusOnExpand(isStacked)
  if (cards.length === 0) return null
  const hidden = isStacked ? cards.length - 1 : 0
  const peek: Peek | null =
    hidden > 0
      ? {
          hidden,
          controls: cards
            .slice(1)
            .map((_, index) => `${id}-${index + 1}`)
            .join(" "),
          expand: () => {
            armRefocus()
            setStacked(false)
          },
        }
      : null
  return (
    <div
      ref={root}
      data-slot="composer-stack"
      data-stacked={peek ? true : undefined}
      className={cn("mb-2 grid gap-2", className)}
      {...props}
    >
      {cards.map((card, index) =>
        index === 0 ? (
          <div
            key={card.key}
            data-slot="composer-stack-peek"
            className={cn(peek && "relative isolate mt-2.5")}
          >
            {peek && <PeekEdges hidden={hidden} />}
            <PeekContext.Provider value={peek}>{card}</PeekContext.Provider>
          </div>
        ) : (
          <div key={card.key} id={`${id}-${index}`} hidden={hidden > 0}>
            {card}
          </div>
        ),
      )}
    </div>
  )
}

const headerClass =
  "flex min-h-9 w-full min-w-0 items-center gap-1.5 py-1.5 pr-1.5 pl-3 text-left text-[0.8125rem] leading-5 text-foreground outline-ring focus-visible:-outline-offset-2 focus-visible:outline-2"

function CountPill({
  children,
  spoken,
}: {
  children: React.ReactNode
  spoken?: string
}) {
  return (
    <>
      <span
        aria-hidden={spoken ? true : undefined}
        className="inline-block h-4 min-w-4 rounded-full bg-surface-recessed px-1 text-center text-[0.6875rem] leading-4 text-faint-foreground tabular-nums"
      >
        {children}
      </span>
      {spoken && <span className="sr-only">{spoken}</span>}
    </>
  )
}

type StackCardProps = Omit<React.ComponentProps<"section">, "title"> & {
  /** The section name for screen readers: "Topic research tasks". */
  label: string
  icon?: Icon
  iconTone?: "default" | "warning"
  /** The icon shines while the agent works. */
  shine?: boolean
  title: React.ReactNode
  summary?: React.ReactNode
  count?: number
  /** Sits on the right of the header: leave, dismiss. */
  action?: React.ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  collapseLabel?: string
}

function HeaderFace({
  icon,
  iconTone = "default",
  shine,
  title,
  summary,
}: Pick<StackCardProps, "icon" | "iconTone" | "shine" | "title" | "summary">) {
  return (
    <>
      {icon &&
        (shine ? (
          <IconBox tone="inherit">
            <ShineIcon icon={icon} />
          </IconBox>
        ) : (
          <IconBox
            icon={icon}
            tone={iconTone === "warning" ? "warning" : "default"}
          />
        ))}
      <span className="shrink-0 font-medium">{title}</span>{" "}
      {summary && (
        <span className="min-w-0 truncate font-medium text-muted-foreground">
          {summary}
        </span>
      )}
    </>
  )
}

function Trail({ count, peek }: { count?: number; peek: Peek | null }) {
  if (peek)
    return (
      <span className="ml-auto grid h-6 shrink-0 place-items-center px-1">
        <CountPill spoken={moreCards(peek)}>+{peek.hidden}</CountPill>
      </span>
    )
  return (
    <span className="ml-auto grid size-6 shrink-0 place-items-center">
      {count === undefined ? (
        <IconChevronDown
          aria-hidden="true"
          stroke={1.75}
          className="size-3.5 text-faint-foreground opacity-0 transition-opacity duration-120 group-hover/stack-card:opacity-100 group-focus-visible/stack-card:opacity-100 pointer-coarse:hidden reduced-motion:transition-none"
        />
      ) : (
        <CountPill>{count}</CountPill>
      )}
    </span>
  )
}

/* Collapsed in the stack, the header opens the stack; with a body, it opens the card; without one, it only informs. */
function CardHeader({
  peek,
  body,
  count,
  children,
}: {
  peek: Peek | null
  body: boolean
  count?: number
  children: React.ReactNode
}) {
  if (peek)
    return (
      <button
        type="button"
        data-slot="stack-card-header"
        aria-expanded={false}
        aria-controls={peek.controls}
        className={cn(headerClass, "hover:bg-background/80")}
        onClick={peek.expand}
      >
        {children}
        <Trail peek={peek} />
      </button>
    )
  if (body)
    return (
      <CollapsibleTrigger
        render={<button type="button" data-slot="stack-card-header" />}
        className={cn(headerClass, "group/stack-card hover:bg-background/80")}
      >
        {children}
        <Trail count={count} peek={null} />
      </CollapsibleTrigger>
    )
  return (
    <div data-slot="stack-card-header" tabIndex={-1} className={headerClass}>
      {children}
      {count !== undefined && <Trail count={count} peek={null} />}
    </div>
  )
}

function StackCard({
  label,
  icon,
  iconTone,
  shine,
  title,
  summary,
  count,
  action,
  open,
  defaultOpen = false,
  onOpenChange,
  collapseLabel,
  className,
  children,
  ...props
}: StackCardProps) {
  const peek = React.useContext(PeekContext)
  const [isOpen, setOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  })
  const row = React.useRef<HTMLButtonElement>(null)
  const focusRow = React.useRef(false)
  React.useEffect(() => {
    if (!isOpen || !focusRow.current) return
    focusRow.current = false
    row.current?.focus()
  }, [isOpen])
  const face = (
    <HeaderFace
      icon={icon}
      iconTone={iconTone}
      shine={shine}
      title={title}
      summary={summary}
    />
  )
  return (
    <section
      data-slot="stack-card"
      aria-label={peek ? `${label}${moreCards(peek)}` : label}
      className={cn(
        "overflow-hidden rounded-xl border border-border bg-surface-raised",
        className,
      )}
      {...props}
    >
      <Collapsible
        open={isOpen && !peek}
        onOpenChange={(next) => {
          focusRow.current = next
          setOpen(next)
        }}
      >
        <div className="flex min-w-0 items-stretch">
          <CardHeader peek={peek} body={!!children} count={count}>
            {face}
          </CardHeader>
          {action}
        </div>
        {children && (
          <CollapsiblePanel className="h-(--collapsible-panel-height) overflow-hidden border-t border-border-subtle bg-background transition-[height] duration-150 ease-out data-ending-style:h-0 data-starting-style:h-0 reduced-motion:transition-none">
            {children}
            <button
              ref={row}
              type="button"
              aria-label={collapseLabel ?? `Collapse ${label}`}
              className="grid h-6 w-full place-items-center text-faint-foreground outline-ring hover:bg-accent focus-visible:-outline-offset-2 focus-visible:outline-2"
              onClick={() => setOpen(false)}
            >
              <IconChevronUp
                aria-hidden="true"
                stroke={1.75}
                className="size-3.5"
              />
            </button>
          </CollapsiblePanel>
        )}
      </Collapsible>
    </section>
  )
}

export type { ComposerStackProps, StackCardProps }
export { ComposerStack, StackCard }
