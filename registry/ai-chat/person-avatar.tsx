"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@ui-sdk/react/avatar"
import { cva } from "class-variance-authority"
import { cn } from "cn"
import type * as React from "react"

import { type AgentHue, agentHueStyle } from "./agent-avatar"

type PersonAvatarSize = 14 | 16 | 20 | 24 | 28 | 32 | 40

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
        32: "size-8 text-[13px]",
        40: "size-10 text-base",
      },
      shape: {
        circle: "rounded-full",
        square: "rounded-[0.25rem]",
      },
      tone: {
        neutral: "bg-state-active text-muted-foreground",
        tint: "bg-[color-mix(in_oklab,var(--agent)_18%,var(--background))] text-foreground ring-1 ring-border ring-inset",
        brand: "bg-(--agent) font-bold text-(--white)",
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
  /** "Ana Ribeiro" becomes "AR"; a text of up to 2 letters stays as it is. */
  name: string
  /** The photo's URL. The initials show while it loads and if it fails. */
  image?: string
  /** Drawn in place of the photo and the initials, such as a face of the same size. It fills the box and is clipped to it. */
  face?: React.ReactNode
  size?: PersonAvatarSize
  /** How many letters: 1 gives only the first ("Ana Ribeiro" becomes "A"). */
  initials?: 1 | 2
  /** `square` is a brand's fallback logo. */
  shape?: "circle" | "square"
  /** An agent's color: 18% on the background for the client's account; with `brand`, solid and with a white letter. */
  hue?: AgentHue
  /** Without it, `tint` when there is a `hue`; `brand` without a `hue` uses the `uranus` blue. */
  tone?: PersonAvatarTone
}

function initialsOf(name: string, count: 1 | 2) {
  const words = name.trim().replace(/^@/, "").split(/\s+/).filter(Boolean)
  const [first = "", ...rest] = words
  if (count === 1) return first.slice(0, 1).toLocaleUpperCase("en-US")
  const letters =
    rest.length > 0
      ? `${first[0]}${rest[rest.length - 1][0]}`
      : first.slice(0, first.length <= 2 ? 2 : 1)
  return letters.toLocaleUpperCase("en-US")
}

function Photo({ image, children }: { image: string; children: string }) {
  return (
    <Avatar className="absolute inset-0 grid place-items-center">
      <AvatarImage
        src={image}
        alt=""
        className="absolute inset-0 size-full object-cover"
      />
      <AvatarFallback className="contents">{children}</AvatarFallback>
    </Avatar>
  )
}

function Content({
  name,
  image,
  face,
}: Pick<PersonAvatarProps, "name" | "image" | "face">) {
  if (face)
    return (
      <span
        data-slot="person-avatar-face"
        className="flex size-full overflow-hidden *:size-full!"
      >
        {face}
      </span>
    )
  return image ? <Photo image={image}>{name}</Photo> : name
}

/* Decorative like the agent avatar: the person's name is always next to it. */
function PersonAvatar({
  name,
  image,
  face,
  size = 16,
  initials = 2,
  shape = "circle",
  hue,
  tone,
  className,
  style,
  ...props
}: PersonAvatarProps) {
  const letters = initialsOf(name, initials)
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
        (face || image) && "relative overflow-hidden",
        className,
      )}
      style={colored ? { ...agentHueStyle(hue ?? "uranus"), ...style } : style}
      {...props}
    >
      <Content name={letters} image={image} face={face} />
    </span>
  )
}

export type { PersonAvatarProps, PersonAvatarSize, PersonAvatarTone }
export { PersonAvatar }
