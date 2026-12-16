"use client"

import { type Icon, IconChevronRight } from "@tabler/icons-react"
import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "@ui-sdk/react/collapsible"
import { cva } from "class-variance-authority"
import { cn } from "cn"
import * as React from "react"

import { ShineText, type ShineTextProps } from "./activity-motion"
import type { DateInput } from "./chat-format"
import { Duration, ElapsedTime } from "./chat-time"
import { IconBox, type IconBoxProps, type IconBoxTone } from "./icon-box"
import {
  hasContent,
  ink,
  TitleShineContext,
  WorkRowLines,
  WorkRowNote,
  WorkRowObject,
  WorkRowPill,
  WorkRowTally,
  WorkRowTitle,
  type WorkRowTitleProps,
} from "./work-row.parts"

type WorkRowStatus = "running" | "done" | "error" | "stopped" | "waiting"

type WorkRowTone = "live" | "finished" | "strong"

const WorkRowContext = React.createContext<{
  status: WorkRowStatus
  tone: WorkRowTone
  collapsible: boolean
}>({ status: "done", tone: "finished", collapsible: false })

const useWorkRow = () => React.useContext(WorkRowContext)

function toneOf(status: WorkRowStatus): WorkRowTone {
  if (status === "waiting") return "strong"
  return status === "running" ? "live" : "finished"
}

type WorkRowRootProps = Omit<React.ComponentProps<"div">, "ref"> & {
  status?: WorkRowStatus
  /** The ink; it comes from `status`. `strong` never dims (receipts, notices); `live` in a summary with an error. */
  tone?: WorkRowTone
  /** With detail: the header becomes the button that opens the `WorkRowPanel`. */
  collapsible?: boolean
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  "data-slot"?: string
}

/* ui-sdk puts the part's data-slot over the props: a custom one (a record, for example) goes on the `render` element. */
function WorkRowRoot({
  status = "done",
  tone: toneProp,
  collapsible = false,
  open,
  defaultOpen,
  onOpenChange,
  "data-slot": slot = "work-row",
  className,
  children,
  ...props
}: WorkRowRootProps) {
  const tone = toneProp ?? toneOf(status)
  const value = React.useMemo(
    () => ({ status, tone, collapsible }),
    [status, tone, collapsible],
  )
  const root = {
    "data-status": status,
    className: cn("min-w-0", className),
    ...props,
  }
  return (
    <WorkRowContext.Provider value={value}>
      {collapsible ? (
        <Collapsible
          open={open}
          defaultOpen={defaultOpen}
          onOpenChange={(next) => onOpenChange?.(next)}
          render={(part) => <div {...part} data-slot={slot} />}
          {...root}
        >
          {children}
        </Collapsible>
      ) : (
        <div data-slot={slot} {...root}>
          {children}
        </div>
      )}
    </WorkRowContext.Provider>
  )
}

/* `--wr-*` give each part its ink; tone and hover only change the variables. */
const header = cn(
  "group/wr inline-flex h-7 max-w-full min-w-0 items-center gap-1.5 rounded-lg px-2 text-left align-top text-sm leading-5 font-normal text-(--wr-verb) outline-none",
  "[--wr-icon:var(--icon)] [--wr-meta:var(--faint-foreground)] [--wr-obj:color-mix(in_oklab,var(--foreground)_80%,transparent)] [--wr-verb:var(--muted-foreground)]",
  "data-[tone=finished]:[--wr-icon:var(--faint-foreground)] data-[tone=finished]:[--wr-obj:var(--faint-foreground)] data-[tone=finished]:[--wr-verb:var(--faint-foreground)]",
  "data-[tone=strong]:[--wr-obj:var(--foreground)] data-[tone=strong]:[--wr-verb:var(--foreground)]",
)

const interactive = cn(
  "focus-visible:inset-ring-2 focus-visible:inset-ring-ring",
  "data-[tone=live]:hover:[--wr-icon:var(--foreground)] data-[tone=live]:hover:[--wr-obj:var(--foreground)] data-[tone=live]:hover:[--wr-verb:var(--foreground)]",
  "data-[tone=live]:focus-visible:[--wr-icon:var(--foreground)] data-[tone=live]:focus-visible:[--wr-obj:var(--foreground)] data-[tone=live]:focus-visible:[--wr-verb:var(--foreground)]",
  "data-[tone=finished]:hover:[--wr-icon:var(--icon)] data-[tone=finished]:hover:[--wr-obj:color-mix(in_oklab,var(--foreground)_80%,transparent)] data-[tone=finished]:hover:[--wr-verb:var(--muted-foreground)]",
  "data-[tone=finished]:focus-visible:[--wr-icon:var(--icon)] data-[tone=finished]:focus-visible:[--wr-obj:color-mix(in_oklab,var(--foreground)_80%,transparent)] data-[tone=finished]:focus-visible:[--wr-verb:var(--muted-foreground)]",
  "data-[tone=finished]:data-open:[--wr-icon:var(--icon)] data-[tone=finished]:data-open:[--wr-obj:color-mix(in_oklab,var(--foreground)_80%,transparent)] data-[tone=finished]:data-open:[--wr-verb:var(--muted-foreground)]",
)

type WorkRowHeaderProps = Omit<React.HTMLAttributes<HTMLElement>, "color">

/* In a `collapsible` this is a <button>: a link or button can't go in the title, so that row is static. */
function WorkRowHeader({ className, children, ...props }: WorkRowHeaderProps) {
  const { tone, collapsible } = useWorkRow()
  if (!collapsible)
    return (
      <div
        data-slot="work-row-header"
        data-tone={tone}
        className={cn(header, className)}
        {...props}
      >
        {children}
      </div>
    )
  return (
    <CollapsibleTrigger
      render={(part) => <button {...part} data-slot="work-row-header" />}
      data-tone={tone}
      className={cn(header, interactive, className)}
      {...props}
    >
      {children}
      <IconChevronRight
        aria-hidden="true"
        stroke={1.75}
        data-slot="work-row-chevron"
        className="size-3 shrink-0 text-faint-foreground opacity-0 transition-[opacity,rotate] duration-150 ease-out group-hover/wr:opacity-100 group-focus-visible/wr:opacity-100 group-data-open/wr:rotate-90 group-data-open/wr:opacity-100 reduced-motion:transition-none [@media(hover:none)]:opacity-100"
      />
    </CollapsibleTrigger>
  )
}

/* Without `tone`, it follows the row: dims when it ends and stays amber while it waits. */
function WorkRowIcon({ tone, className, ...props }: IconBoxProps) {
  const { status } = useWorkRow()
  const resolved = tone ?? (status === "waiting" ? "warning" : "inherit")
  return (
    <IconBox
      tone={resolved}
      className={cn(
        resolved === "inherit" && "text-(--wr-icon)",
        ink,
        className,
      )}
      {...props}
    />
  )
}

/* Shines while the row runs; `active={false}` for commas and parentheses in the verb's tone. Quiet in a title that shines whole. */
function WorkRowVerb({ active, className, ...props }: ShineTextProps) {
  const { status } = useWorkRow()
  const titleShines = React.useContext(TitleShineContext)
  const on = !titleShines && (active ?? status === "running")
  return (
    <ShineText
      active={on}
      className={cn(!on && "text-(--wr-verb)", ink, className)}
      {...props}
    />
  )
}

type WorkRowDurationProps = {
  /** Seconds of the finished step. Hidden at 1 s or less. */
  seconds?: number
  /** Start of the running step: the time ticks every second. */
  startedAt?: DateInput
  /** Injected clock for the running time (story, test). */
  now?: DateInput
  /** In the object's ink, like the time in the turn summary. */
  strong?: boolean
  className?: string
}

function WorkRowDuration({
  seconds,
  startedAt,
  now,
  strong,
  className,
}: WorkRowDurationProps) {
  const style = cn(
    "shrink-0",
    strong ? "font-medium text-(--wr-obj)" : "text-(--wr-meta)",
    className,
  )
  if (startedAt !== undefined)
    return (
      <ElapsedTime startedAt={startedAt} now={now} min={2} className={style} />
    )
  if (seconds === undefined) return null
  return <Duration seconds={seconds} min={2} className={style} />
}

type WorkRowStatusTone = "neutral" | "danger" | "warning"

const statusTones: Record<WorkRowStatusTone, string> = {
  neutral: "text-faint-foreground",
  danger: "text-status-danger-text",
  warning: "text-status-warning-text",
}

type WorkRowStatusTextProps = React.ComponentProps<"span"> & {
  tone?: WorkRowStatusTone
}

/* The status word: "failed", "interrupted", "declined", "(1 failed)". */
function WorkRowStatusText({
  tone = "neutral",
  className,
  ...props
}: WorkRowStatusTextProps) {
  return (
    <span
      data-slot="work-row-status"
      data-tone={tone}
      className={cn(
        "shrink-0 text-xs whitespace-nowrap",
        statusTones[tone],
        className,
      )}
      {...props}
    />
  )
}

type WorkRowPanelProps = Omit<
  React.ComponentProps<typeof CollapsiblePanel>,
  "className" | "children"
> & { className?: string; children?: React.ReactNode; "data-slot"?: string }

/* Closed, the panel leaves the DOM: Tab goes straight past. `className` goes on the inner indent. */
function WorkRowPanel({
  className,
  children,
  "data-slot": slot = "work-row-panel",
  ...props
}: WorkRowPanelProps) {
  return (
    <CollapsiblePanel
      render={(part) => <div {...part} data-slot={slot} />}
      className="h-(--collapsible-panel-height) overflow-hidden transition-[height,opacity] duration-150 ease-out data-ending-style:h-0 data-ending-style:opacity-0 data-starting-style:h-0 data-starting-style:opacity-0 reduced-motion:transition-none"
      {...props}
    >
      <div className={cn("px-2 pt-0.5 pb-1", className)}>{children}</div>
    </CollapsiblePanel>
  )
}

const nestedVariants = cva("relative min-w-0", {
  variants: {
    variant: {
      line: "pl-3 before:absolute before:inset-y-0.5 before:left-1.5 before:w-px before:bg-border",
      deep: "ml-1.5 pl-[13px] before:absolute before:inset-y-0.5 before:left-0 before:w-px before:bg-border",
      flush: "[&>[data-slot=work-row]>[data-slot=work-row-header]]:px-0",
    },
  },
  defaultVariants: { variant: "line" },
})

type WorkRowNestedProps = React.ComponentProps<"div"> & {
  /** `line` has the 1px line; `deep` indents up to the text; `flush` aligns child rows with no line. */
  variant?: "line" | "deep" | "flush"
}

function WorkRowNested({
  variant = "line",
  className,
  ...props
}: WorkRowNestedProps) {
  return (
    <div
      data-slot="work-row-nested"
      data-variant={variant}
      className={cn(nestedVariants({ variant }), className)}
      {...props}
    />
  )
}

/* The verb in the row's tenses: "Checking", "Checked" and, on error, "Check". */
type WorkVerb = string | { running: string; done: string; failed?: string }

const STATUS_WORDS: Partial<Record<WorkRowStatus, string>> = {
  error: "failed",
  stopped: "interrupted",
}

function verbFor(verb: WorkVerb, status: WorkRowStatus) {
  if (typeof verb === "string") return verb
  if (status === "running" || status === "waiting") return verb.running
  if (status === "done") return verb.done
  return verb.failed ?? verb.done
}

type WorkRowProps = Omit<WorkRowRootProps, "collapsible" | "title"> & {
  icon?: Icon
  verb: WorkVerb
  object?: React.ReactNode
  duration?: number
  startedAt?: DateInput
  now?: DateInput
  /** Replaces "failed" and "interrupted". */
  statusText?: React.ReactNode
  statusTone?: WorkRowStatusTone
  /** The full text of the `title`. By default, verb, object and status when they are text. */
  title?: string
  iconTone?: IconBoxTone
  /** `true` makes the verb shine (also in `waiting`); `"title"`, the whole title. Without it, the verb shines in `running`. */
  shine?: boolean | "title"
  /** The indent of the detail; `false` puts the children right in the panel. */
  nested?: WorkRowNestedProps["variant"] | false
  /** A count or change to the right of the title, which is cut before it: "+2 hashtags", "$1,200 → $1,600/day". */
  tally?: React.ReactNode
}

function WorkRowDetail({
  nested = "line",
  children,
}: Pick<WorkRowProps, "nested" | "children">) {
  return (
    <WorkRowPanel>
      {nested === false ? (
        children
      ) : (
        <WorkRowNested variant={nested}>{children}</WorkRowNested>
      )}
    </WorkRowPanel>
  )
}

/* The shortcut for a common step, built from the parts. With children, the detail opens in the nested line. */
function WorkRow({
  icon,
  verb,
  object,
  status = "done",
  duration,
  startedAt,
  now,
  statusText,
  statusTone,
  title,
  iconTone,
  shine,
  nested,
  tally,
  children,
  ...props
}: WorkRowProps) {
  const running = status === "running"
  const verbText = verbFor(verb, status)
  const verbShines = shine === undefined ? running : shine === true
  const word = statusText ?? STATUS_WORDS[status]
  const detail = hasContent(children)
  const plain = [verbText, typeof object === "string" ? object : ""]
    .filter(Boolean)
    .join(" ")
  return (
    <WorkRowRoot status={status} collapsible={detail} {...props}>
      <WorkRowHeader>
        {icon && <WorkRowIcon icon={icon} tone={iconTone} />}
        <WorkRowTitle
          shine={shine === "title"}
          title={
            title ?? (typeof word === "string" ? `${plain}: ${word}` : plain)
          }
          className={tally ? "min-w-24" : undefined}
        >
          <WorkRowVerb active={verbShines}>{verbText}</WorkRowVerb>
          {object && (
            <>
              {" "}
              <WorkRowObject>{object}</WorkRowObject>
            </>
          )}
        </WorkRowTitle>
        {tally ? (
          <WorkRowTally className="max-w-[45%] min-w-12 shrink-[3] truncate">
            {tally}
          </WorkRowTally>
        ) : null}
        <WorkRowDuration
          seconds={running ? undefined : duration}
          startedAt={running ? startedAt : undefined}
          now={now}
        />
        {word && (
          <WorkRowStatusText
            tone={statusTone ?? (status === "error" ? "danger" : "neutral")}
          >
            {word}
          </WorkRowStatusText>
        )}
      </WorkRowHeader>
      {detail && <WorkRowDetail nested={nested}>{children}</WorkRowDetail>}
    </WorkRowRoot>
  )
}

export type {
  WorkRowNestedProps,
  WorkRowProps,
  WorkRowRootProps,
  WorkRowStatus,
  WorkRowStatusTone,
  WorkRowTitleProps,
  WorkRowTone,
  WorkVerb,
}
export {
  STATUS_WORDS,
  verbFor,
  WorkRow,
  WorkRowDuration,
  WorkRowHeader,
  WorkRowIcon,
  WorkRowLines,
  WorkRowNested,
  WorkRowNote,
  WorkRowObject,
  WorkRowPanel,
  WorkRowPill,
  WorkRowRoot,
  WorkRowStatusText,
  WorkRowTally,
  WorkRowTitle,
  WorkRowVerb,
}
