"use client"

import { cva } from "class-variance-authority"
import { cn } from "cn"
import type * as React from "react"

import { pausable, useMotionPause } from "./activity-motion"

type StatusTone = "info" | "success" | "warning" | "danger" | "neutral"

const statusDotVariants = cva("inline-block size-2 shrink-0 rounded-full", {
  variants: {
    tone: {
      info: "bg-status-info ring-status-info/20",
      success: "bg-status-success ring-status-success/20",
      warning: "bg-status-warning ring-status-warning/20",
      danger: "bg-status-danger ring-status-danger/20",
      neutral: "bg-faint-foreground ring-faint-foreground/20",
    },
    pulse: {
      true: cn("animate-pulse reduced-motion:animate-none", pausable),
      false: "",
    },
    halo: { true: "ring-3", false: "" },
  },
  defaultVariants: { tone: "info", pulse: false, halo: false },
})

type StatusDotProps = Omit<React.ComponentProps<"span">, "children" | "ref"> & {
  tone?: StatusTone
  /** Pulsa enquanto algo acontece; para fora da tela e com movimento reduzido. */
  pulse?: boolean
  /** Um anel de 3px no tom do ponto, para o que pede atenção. */
  halo?: boolean
}

/* Só a cor: o sentido vem em texto ao lado (rótulo, título ou `sr-only`). */
function StatusDot({
  tone = "info",
  pulse = false,
  halo = false,
  className,
  ...props
}: StatusDotProps) {
  const [ref, paused] = useMotionPause<HTMLSpanElement>(pulse)
  return (
    <span
      ref={ref}
      data-slot="status-dot"
      data-tone={tone}
      data-paused={paused}
      aria-hidden="true"
      className={cn(statusDotVariants({ tone, pulse, halo }), className)}
      {...props}
    />
  )
}

export type { StatusDotProps, StatusTone }
export { StatusDot }
