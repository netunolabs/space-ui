import { type RenderProp, renderElement } from "@ui-sdk/react/primitive"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import type * as React from "react"

/* In `inset`, the menu beside the main area loses its own border and background: it sits on the shell's gray. */
const appShellVariants = cva(
  "group/app-shell flex h-full w-full min-w-0 overflow-hidden text-sm text-foreground",
  {
    variants: {
      variant: {
        flush: "bg-background",
        inset:
          "bg-rail [&>:not([data-slot=app-shell-main])]:border-e-0 [&>:not([data-slot=app-shell-main])]:bg-transparent",
      },
    },
    defaultVariants: { variant: "flush" },
  },
)

type AppShellVariant = NonNullable<
  VariantProps<typeof appShellVariants>["variant"]
>

type AppShellProps = React.ComponentProps<"div"> & {
  /** `flush`: the menu and the main area share one border. `inset`: the main area is a rounded card on the menu's gray. */
  variant?: AppShellVariant
  /** The menu on the left (a `NavRail` or a `Sidebar`), then the `AppShellMain`. */
  children?: React.ReactNode
}

function AppShell({ variant = "flush", className, ...props }: AppShellProps) {
  return (
    <div
      data-slot="app-shell"
      data-variant={variant}
      className={cn(appShellVariants({ variant }), className)}
      {...props}
    />
  )
}

type AppShellMainProps = React.ComponentProps<"main"> & {
  /** Another element in place of the `main`, such as `<div />` when the page already has one. */
  render?: RenderProp
}

function AppShellMain({ className, render, ...props }: AppShellMainProps) {
  return renderElement(
    "main",
    {
      "data-slot": "app-shell-main",
      className: cn(
        "relative flex min-h-0 min-w-0 flex-1 overflow-hidden bg-background",
        "group-data-[variant=inset]/app-shell:my-2 group-data-[variant=inset]/app-shell:me-2 group-data-[variant=inset]/app-shell:rounded-xl group-data-[variant=inset]/app-shell:border",
        className,
      ),
      ...props,
    },
    render,
  )
}

export type { AppShellMainProps, AppShellProps, AppShellVariant }
export { AppShell, AppShellMain }
