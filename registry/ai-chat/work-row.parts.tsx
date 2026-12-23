"use client"

import { cn } from "cn"
import * as React from "react"
import { useKitText } from "@/components/ui/kit-text"
import { ShineText } from "./activity-motion"
import { workRowText } from "./work-row.text"

/* Enters at once and leaves in 150ms, like the sidebar's ink. */
const ink =
  "transition-colors duration-150 ease-out group-hover/wr:duration-0 reduced-motion:transition-none"

type WorkRowTextProps = React.HTMLAttributes<HTMLElement>

/* The text-only parts: an element with `data-slot` and the base classes. */
function textPart(Tag: "span" | "div" | "p", slot: string, base: string) {
  function Part({ className, ...props }: WorkRowTextProps) {
    return <Tag data-slot={slot} className={cn(base, className)} {...props} />
  }
  return Part
}

const TitleShineContext = React.createContext(false)

/* A false `{cond && rows}`, [] and empty or blank text don't count: Children.count counts booleans and would open an empty panel. */
const hasContent = (node: React.ReactNode) =>
  React.Children.toArray(node).some(
    (child) => typeof child !== "string" || child.trim() !== "",
  )

type WorkRowTitleProps = WorkRowTextProps & {
  /** The whole title shines, not just the verb: verb, object and the rest inherit the same band. */
  shine?: boolean
}

/* The only part that truncates. The `title` goes here, not on the button, so screen readers don't hear the text twice. */
function WorkRowTitle({
  shine = false,
  className,
  ...props
}: WorkRowTitleProps) {
  return (
    <TitleShineContext.Provider value={shine}>
      <ShineText
        active={shine}
        data-slot="work-row-title"
        className={cn(
          "min-w-0 truncate",
          shine ? "[&_*]:text-inherit!" : "text-(--wr-obj)",
          ink,
          className,
        )}
        {...props}
      />
    </TitleShineContext.Provider>
  )
}

const WorkRowObject = textPart(
  "span",
  "work-row-object",
  cn("font-medium text-(--wr-obj)", ink),
)

/* The object as a pill, with the post icon or the called agent's AgentAvatar as the first child. */
const WorkRowPill = textPart(
  "span",
  "work-row-pill",
  "inline-flex h-5 items-center gap-[5px] rounded-sm bg-surface-recessed pr-1.5 pl-1 align-top font-medium text-(--wr-obj) [&>svg]:size-3.5 [&>svg]:shrink-0 [&>svg]:stroke-[1.75] [&>svg]:text-(--wr-icon)",
)

/* A count or a change of value: "+2 hashtags", "$1,200 → $1,600/day". */
const WorkRowTally = textPart(
  "span",
  "work-row-tally",
  "shrink-0 text-[13px] whitespace-nowrap text-(--wr-meta) tabular-nums",
)

/* The most common detail: 13px lines, with the name in bold. */
const WorkRowLines = textPart(
  "div",
  "work-row-lines",
  "grid gap-0.5 py-0.5 text-[13px] leading-5 font-normal text-muted-foreground [&_b]:font-medium [&_b]:text-foreground [&_strong]:font-medium [&_strong]:text-foreground",
)

const WorkRowNote = textPart(
  "p",
  "work-row-note",
  "text-xs leading-5 text-faint-foreground",
)

type WorkRowStatus = "running" | "done" | "error" | "stopped" | "waiting"

/* Only the English defaults; `useStatusWord` gives the words of the app. */
const STATUS_WORDS: Partial<Record<WorkRowStatus, string>> = {
  error: workRowText.defaults.error,
  stopped: workRowText.defaults.stopped,
}

/* "failed" and "interrupted" in the app's words; the other states have none. */
function useStatusWord(status: WorkRowStatus) {
  const words = useKitText(workRowText)
  return status === "error" || status === "stopped" ? words[status] : undefined
}

export type { WorkRowStatus, WorkRowTextProps, WorkRowTitleProps }
export {
  hasContent,
  ink,
  STATUS_WORDS,
  TitleShineContext,
  useStatusWord,
  WorkRowLines,
  WorkRowNote,
  WorkRowObject,
  WorkRowPill,
  WorkRowTally,
  WorkRowTitle,
}
