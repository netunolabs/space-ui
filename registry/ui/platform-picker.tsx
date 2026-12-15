"use client"

import { IconCheck } from "@tabler/icons-react"
import { createParts } from "@ui-sdk/react/primitive"
import { cn } from "cn"
import type * as React from "react"

import { platformPicker } from "./platform-picker.primitive"

/* O texto do chip escolhido fica em Aurora profunda, que passa em contraste
   sobre o `bg-accent`. */

const parts = createParts(platformPicker, { root: "div", item: "div" })

function PlatformPicker({
  className,
  name,
  children,
  ...props
}: React.ComponentProps<typeof parts.Root> & { name?: string }) {
  return (
    <parts.Root
      className={(state) =>
        cn(
          "flex flex-wrap gap-2",
          typeof className === "function" ? className(state) : className,
        )
      }
      {...props}
    >
      {(state) => (
        <>
          {typeof children === "function" ? children(state) : children}
          {name &&
            state.value.map((value) => (
              <input key={value} type="hidden" name={name} value={value} />
            ))}
        </>
      )}
    </parts.Root>
  )
}

function PlatformPickerItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof parts.Item>) {
  return (
    <parts.Item
      className={(state) =>
        cn(
          "inline-flex h-8 cursor-default items-center gap-1.5 rounded-full border border-input bg-background ps-3 pe-3 text-sm font-medium transition-colors outline-none select-none",
          "hover:bg-accent/60",
          "focus-visible:ring-[3px] focus-visible:ring-ring",
          "data-selected:border-primary data-selected:bg-accent data-selected:ps-2 data-selected:text-accent-foreground",
          "data-disabled:pointer-events-none data-disabled:opacity-50",
          "[&_svg]:size-4 [&_svg]:shrink-0",
          typeof className === "function" ? className(state) : className,
        )
      }
      {...props}
    >
      {(state) => (
        <>
          {state.selected && <IconCheck aria-hidden="true" />}
          {typeof children === "function" ? children(state) : children}
        </>
      )}
    </parts.Item>
  )
}

export { PlatformPicker, PlatformPickerItem }
