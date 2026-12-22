"use client"

import { IconChevronDown } from "@tabler/icons-react"
import {
  AccordionHeader,
  AccordionItem as AccordionItemPrimitive,
  AccordionPanel as AccordionPanelPrimitive,
  Accordion as AccordionPrimitive,
  AccordionTrigger as AccordionTriggerPrimitive,
} from "@ui-sdk/react/accordion"
import { cn } from "cn"
import type * as React from "react"

import { partClass } from "@/lib/part-class"

function Accordion({
  className,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive>) {
  return (
    <AccordionPrimitive
      className={partClass(
        "w-full min-w-0 divide-y overflow-hidden rounded-xl border",
        className,
      )}
      {...props}
    />
  )
}

function AccordionItem({
  className,
  ...props
}: React.ComponentProps<typeof AccordionItemPrimitive>) {
  return (
    <AccordionItemPrimitive
      className={partClass("min-w-0", className)}
      {...props}
    />
  )
}

type AccordionTriggerProps = Omit<
  React.ComponentProps<typeof AccordionTriggerPrimitive>,
  "children"
> & {
  /** Beside the label, in the muted color, such as an author. */
  description?: React.ReactNode
  /** Before the arrow, such as a count or a license name. */
  end?: React.ReactNode
  /** The heading around the button. Match it to the page's outline. */
  headingLevel?: 2 | 3 | 4 | 5 | 6
  children?: React.ReactNode
}

function AccordionTrigger({
  description,
  end,
  headingLevel = 3,
  className,
  children,
  ...props
}: AccordionTriggerProps) {
  const Heading = `h${headingLevel}` as const
  return (
    <AccordionHeader render={<Heading />}>
      <AccordionTriggerPrimitive
        className={partClass(
          "group/accordion-trigger flex min-h-11 w-full cursor-pointer items-center gap-3 px-4 py-2 text-left text-sm font-normal outline-none hover:bg-foreground/4 focus-visible:inset-ring-2 focus-visible:inset-ring-ring aria-disabled:cursor-not-allowed aria-disabled:opacity-50",
          className,
        )}
        {...props}
      >
        <span className="flex min-w-0 flex-1 flex-wrap gap-x-2">
          <span className="min-w-0 font-medium break-words">{children}</span>
          {!!description && (
            <span className="min-w-0 break-words text-muted-foreground">
              {" "}
              {description}
            </span>
          )}
        </span>
        {end !== undefined && end !== null && end !== false && (
          <span className="shrink-0 text-[13px] text-muted-foreground">
            {" "}
            {end}
          </span>
        )}
        <IconChevronDown
          aria-hidden="true"
          className="size-4 shrink-0 text-icon transition-[rotate] duration-150 group-data-open/accordion-trigger:rotate-180 reduced-motion:transition-none"
        />
      </AccordionTriggerPrimitive>
    </AccordionHeader>
  )
}

/* The class goes on the inside: padding on the panel itself would keep it from closing to 0. */
function AccordionPanel({
  className,
  children,
  ...props
}: Omit<
  React.ComponentProps<typeof AccordionPanelPrimitive>,
  "className" | "children"
> & { className?: string; children?: React.ReactNode }) {
  return (
    <AccordionPanelPrimitive
      className="h-(--accordion-panel-height) overflow-hidden text-sm transition-[height,opacity] duration-150 ease-out data-ending-style:h-0 data-ending-style:opacity-0 data-starting-style:h-0 data-starting-style:opacity-0 reduced-motion:transition-none"
      {...props}
    >
      <div className={cn("px-4 pt-1 pb-4 text-muted-foreground", className)}>
        {children}
      </div>
    </AccordionPanelPrimitive>
  )
}

export type { AccordionTriggerProps }
export { Accordion, AccordionItem, AccordionPanel, AccordionTrigger }
