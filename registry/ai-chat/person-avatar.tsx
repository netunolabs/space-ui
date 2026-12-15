import { cva } from "class-variance-authority"
import { cn } from "cn"
import type * as React from "react"

import { type AgentHue, agentHueStyle } from "./agent-avatar"

type PersonAvatarSize = 14 | 16 | 20 | 24 | 28

type PersonAvatarTone = "neutral" | "tint" | "brand"

const personAvatarVariants = cva(
  "inline-grid shrink-0 place-items-center leading-none font-semibold tracking-normal select-none",
  {
    variants: {
      size: {
        14: "size-3.5 text-[8px]",
        16: "size-4 text-[9px]",
        20: "size-5 text-[11px]",
        24: "size-6 text-[11px]",
        28: "size-7 text-xs",
      },
      shape: {
        circle: "rounded-full",
        square: "rounded-[0.25rem]",
      },
      tone: {
        neutral: "bg-state-active text-muted-foreground",
        tint: "bg-[color-mix(in_oklab,var(--agent)_18%,var(--background))] text-foreground ring-1 ring-border ring-inset",
        brand: "bg-(--agent) font-bold text-(--branco)",
      },
    },
    compoundVariants: [
      { tone: "brand", size: 14, className: "text-[9px]" },
      { tone: "brand", size: 16, className: "text-[10px]" },
    ],
    defaultVariants: { size: 16, shape: "circle", tone: "neutral" },
  },
)

type PersonAvatarProps = Omit<React.ComponentProps<"span">, "children"> & {
  /** "Ana Ribeiro" vira "AR"; um texto de até 2 letras sai como está. */
  name: string
  size?: PersonAvatarSize
  /** Quantas letras: 1 dá só a primeira ("Ana Ribeiro" vira "A"). */
  initials?: 1 | 2
  /** `square` é o logo de reserva de uma marca. */
  shape?: "circle" | "square"
  /** A cor de um agente: 18% no fundo para a conta do cliente; com `brand`, cheia e com letra branca. */
  hue?: AgentHue
  /** Sem ele, `tint` quando há `hue`; `brand` sem `hue` usa a cor da Netuno. */
  tone?: PersonAvatarTone
}

function initialsOf(name: string, count: 1 | 2) {
  const words = name.trim().replace(/^@/, "").split(/\s+/).filter(Boolean)
  const [first = "", ...rest] = words
  if (count === 1) return first.slice(0, 1).toLocaleUpperCase("pt-BR")
  const letters =
    rest.length > 0
      ? `${first[0]}${rest[rest.length - 1][0]}`
      : first.slice(0, first.length <= 2 ? 2 : 1)
  return letters.toLocaleUpperCase("pt-BR")
}

/* Decorativo como o avatar do agente: o nome da pessoa vem sempre ao lado. */
function PersonAvatar({
  name,
  size = 16,
  initials = 2,
  shape = "circle",
  hue,
  tone,
  className,
  style,
  ...props
}: PersonAvatarProps) {
  const resolved = tone ?? (hue ? "tint" : "neutral")
  const colored = resolved !== "neutral"
  return (
    <span
      data-slot="person-avatar"
      data-tone={resolved}
      data-shape={shape}
      aria-hidden="true"
      className={cn(
        personAvatarVariants({ size, shape, tone: resolved }),
        className,
      )}
      style={colored ? { ...agentHueStyle(hue ?? "netuno"), ...style } : style}
      {...props}
    >
      {initialsOf(name, initials)}
    </span>
  )
}

export type { PersonAvatarProps, PersonAvatarSize, PersonAvatarTone }
export { PersonAvatar }
