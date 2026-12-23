import { cva } from "class-variance-authority"
import { cn } from "cn"
import type * as React from "react"

type IconTileHue =
  | "graphite"
  | "uranus"
  | "tide"
  | "nebula"
  | "saturn"
  | "aurora"
  | "mars"

type IconTileSize = "sm" | "md" | "lg"

const iconTileVariants = cva(
  "inline-grid shrink-0 place-items-center bg-[color-mix(in_oklab,var(--icon-tile)_16%,var(--background))] text-[color-mix(in_oklab,var(--icon-tile)_82%,var(--foreground))]",
  {
    variants: {
      size: {
        sm: "size-5 rounded-[6px] text-[11px] [&>svg]:size-3.5",
        md: "size-9 rounded-lg text-lg [&>svg]:size-5",
        lg: "size-12 rounded-xl text-2xl [&>svg]:size-6.5",
      },
    },
  },
)

type IconTileProps = React.ComponentProps<"span"> & {
  hue?: IconTileHue
  /** 20px beside a name, 36px in a row or card, 48px at the top of a page. */
  size?: IconTileSize
  /** An icon, which takes the size and the color of the tile, or an emoji. */
  children?: React.ReactNode
}

/* Graphite is nearly black, so it takes the icon gray, which changes with the theme. */
const hueVar = (hue: IconTileHue) =>
  hue === "graphite" ? "var(--icon)" : `var(--${hue})`

/* Decorative: the name of the thing it stands for is always beside it. */
function IconTile({
  hue = "graphite",
  size = "sm",
  className,
  style,
  ...props
}: IconTileProps) {
  return (
    <span
      data-slot="icon-tile"
      data-hue={hue}
      aria-hidden="true"
      className={cn(iconTileVariants({ size }), className)}
      style={{ "--icon-tile": hueVar(hue), ...style } as React.CSSProperties}
      {...props}
    />
  )
}

export type { IconTileHue, IconTileProps, IconTileSize }
export { IconTile }
