"use client"

import { cn } from "cn"
import type * as React from "react"

import { CopyAction } from "@/components/ui/ai-chat/icon-action"

type PropertyListItem = {
  readonly label: string
  readonly value: React.ReactNode
  /** Monospaced, for ids, codes and addresses. */
  readonly mono?: boolean
  /** With it, the value gets a button that copies this text. */
  readonly copyText?: string
}

type PropertyListProps = Omit<React.ComponentProps<"dl">, "children"> & {
  items: readonly PropertyListItem[]
  /** The name of each copy button, from the item's label. */
  copyLabel?: (label: string) => string
  copiedLabel?: string
  /** Shown in place of the list when `items` is empty. */
  emptyLabel?: React.ReactNode
}

const copyLabelOf = (label: string) => `Copy ${label}`

function PropertyList({
  items,
  copyLabel = copyLabelOf,
  copiedLabel = "Copied",
  emptyLabel,
  className,
  ...props
}: PropertyListProps) {
  if (items.length === 0 && emptyLabel !== undefined) {
    return (
      <p
        data-slot="property-list-empty"
        className={cn("text-xs text-faint-foreground", className)}
      >
        {emptyLabel}
      </p>
    )
  }
  return (
    <dl
      data-slot="property-list"
      className={cn(
        "grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-baseline gap-x-4 gap-y-1.5 text-xs",
        className,
      )}
      {...props}
    >
      {items.map((item, index) => (
        <div key={`${item.label}-${index}`} className="contents">
          <dt className="text-faint-foreground">{item.label}</dt>
          <dd
            className={cn(
              "flex min-w-0 items-center justify-end gap-1 text-right [overflow-wrap:anywhere] text-foreground",
              item.mono && "font-mono text-[11px]",
            )}
          >
            <span className="min-w-0">{item.value}</span>
            {item.copyText !== undefined && (
              <CopyAction
                text={item.copyText}
                label={copyLabel(item.label)}
                copiedLabel={copiedLabel}
                size="xs"
                side="left"
                className="-my-1 shrink-0 focus-visible:ring-2 focus-visible:ring-offset-0"
              />
            )}
          </dd>
        </div>
      ))}
    </dl>
  )
}

export type { PropertyListItem, PropertyListProps }
export { PropertyList }
