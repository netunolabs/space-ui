"use client"

import { type Icon, IconCheck } from "@tabler/icons-react"
import { cn } from "cn"
import type * as React from "react"

import { Button, type ButtonProps } from "@/components/ui/button"
import { partClass } from "@/lib/part-class"

import { Spinner } from "./activity-motion"

type ChipProps = Omit<ButtonProps, "variant" | "size" | "children"> & {
  children?: React.ReactNode
  /** O glifo à esquerda, no tom de ícone: a seta de uma sugestão. */
  icon?: Icon
  /** Controlado: com ele o chip vira interruptor (`aria-pressed`) e, ligado, mostra o check no lugar do ícone. */
  pressed?: boolean
  onPressedChange?: (pressed: boolean) => void
  /** O spinner toma o lugar do ícone enquanto a escolha é enviada; o chip fica `aria-disabled` e o clique não chega ao `onClick`. */
  pending?: boolean
}

const chip = cn(
  "h-7 gap-1.5 rounded-lg border border-border bg-transparent px-2.5 py-0 text-[13px] font-medium text-foreground has-[>svg]:px-2.5",
  "hover:bg-accent hover:text-foreground aria-pressed:border-input aria-pressed:bg-state-active",
  "transition-colors duration-[120ms] reduced-motion:transition-none",
)

const glyph = "size-3.5"

function Leading({
  icon: Glyph,
  pressed,
  pending,
}: Pick<ChipProps, "icon" | "pressed" | "pending">) {
  if (pending) return <Spinner className={glyph} />
  if (pressed)
    return <IconCheck aria-hidden="true" stroke={1.75} className={glyph} />
  if (!Glyph) return null
  return (
    <Glyph
      aria-hidden="true"
      stroke={1.75}
      className={cn(glyph, "text-icon")}
    />
  )
}

/* A pílula de escolha de 28px: as razões de um feedback e as sugestões de próximo passo. */
function Chip({
  icon,
  pressed,
  onPressedChange,
  pending = false,
  className,
  children,
  onClick,
  ...props
}: ChipProps) {
  return (
    <Button
      variant="ghost"
      data-slot="chip"
      aria-pressed={pressed}
      aria-busy={pending || undefined}
      aria-disabled={pending || undefined}
      className={partClass(chip, className)}
      onClick={(event, details) => {
        if (pending) return event.preventDefault()
        const result = onClick?.(event, details)
        if (pressed !== undefined && !event.defaultPrevented)
          onPressedChange?.(!pressed)
        return result
      }}
      {...props}
    >
      <Leading icon={icon} pressed={pressed} pending={pending} />
      {children}
    </Button>
  )
}

export type { ChipProps }
export { Chip }
