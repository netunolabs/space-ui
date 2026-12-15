import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import type * as React from "react"

/* `inverse` é para superfícies em `--foreground`, como o conteúdo do Tooltip. */
const kbdVariants = cva(
  "inline-flex h-5 min-w-5 shrink-0 items-center justify-center gap-0.5 rounded-sm px-1 font-sans text-xs leading-none font-normal whitespace-nowrap ring-1 ring-inset select-none [&_svg]:size-3 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "text-faint-foreground ring-border-subtle",
        inverse: "text-background/75 ring-background/25",
      },
    },
    defaultVariants: { variant: "default" },
  },
)

type KbdProps = React.ComponentProps<"kbd"> & VariantProps<typeof kbdVariants>

function Kbd({ className, variant = "default", ...props }: KbdProps) {
  return (
    <kbd
      data-slot="kbd"
      data-variant={variant}
      className={cn(kbdVariants({ variant }), className)}
      {...props}
    />
  )
}

function KbdGroup({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="kbd-group"
      className={cn("inline-flex items-center gap-1 font-sans", className)}
      {...props}
    />
  )
}

export type { KbdProps }
export { Kbd, KbdGroup }
