import { cn } from "cn"
import type * as React from "react"

import { StatusDot, type StatusTone } from "./status-dot"

type AgentHue = "uranus" | "tide" | "nebula" | "saturn" | "aurora" | "mars"

type AgentAvatarSize = 14 | 16 | 20 | 24 | 32 | 40

const sizes: Record<AgentAvatarSize, string> = {
  14: "size-3.5",
  16: "size-4",
  20: "size-5",
  24: "size-6",
  32: "size-8",
  40: "size-10",
}

const dotSizes: Record<AgentAvatarSize, string> = {
  14: "size-1.5 ring-1",
  16: "size-1.5 ring-1",
  20: "size-2 ring-[1.5px]",
  24: "size-2 ring-[1.5px]",
  32: "size-2.5 ring-2",
  40: "size-3 ring-2",
}

/* `--agent` for the element that carries the agent's color: 2px line, 12% background, avatar. */
function agentHueStyle(hue: AgentHue) {
  return { "--agent": `var(--${hue})` } as React.CSSProperties
}

type AgentAvatarProps = Omit<React.ComponentProps<"span">, "children"> & {
  hue?: AgentHue
  size?: AgentAvatarSize
  /** `square` rounds the corners like a square face, and the planet or the face fills them. */
  shape?: "circle" | "square"
  /** Drawn in place of the planet, such as a face of the same size. It fills the box and is clipped to it, under the dot. */
  face?: React.ReactNode
  /** Dot in the corner. Decorative like the planet: the status goes in text beside it. */
  status?: StatusTone
  pulse?: boolean
}

function AgentPlanet({ square }: { square: boolean }) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={cn("block size-full", square && "scale-142")}
      aria-hidden="true"
    >
      <circle cx="16" cy="16" r="16" className="fill-(--agent-lit)" />
      <path
        d="M16 0a16 16 0 0 1 0 32a22 22 0 0 0 5 -16a22 22 0 0 0 -5 -16z"
        transform="rotate(38 16 16)"
        className="fill-(--agent-shade)"
      />
      <circle
        cx="11"
        cy="11.5"
        r="2.6"
        className="fill-(--agent-crater) opacity-75"
      />
      <circle
        cx="9.5"
        cy="19"
        r="1.5"
        className="fill-(--agent-crater) opacity-60"
      />
    </svg>
  )
}

/* Decorative: the agent's name is always beside it. The shades (`--agent-lit`…) come from space-ui.css. */
function AgentAvatar({
  hue = "uranus",
  size = 14,
  shape = "circle",
  face,
  status,
  pulse,
  className,
  style,
  ...props
}: AgentAvatarProps) {
  const square = shape === "square"
  return (
    <span
      data-slot="agent-avatar"
      data-hue={hue}
      data-shape={shape}
      aria-hidden="true"
      className={cn("relative inline-block shrink-0", sizes[size], className)}
      style={{ ...agentHueStyle(hue), ...style }}
      {...props}
    >
      <span
        data-slot={face ? "agent-avatar-face" : undefined}
        className={cn(
          "flex size-full overflow-hidden",
          face && "*:size-full!",
          square && "rounded-[22.4%]",
        )}
      >
        {face ?? <AgentPlanet square={square} />}
      </span>
      {status && (
        <StatusDot
          tone={status}
          pulse={pulse}
          className={cn(
            "absolute -right-0.5 -bottom-0.5 ring-(--agent-avatar-ring,var(--background))",
            dotSizes[size],
          )}
        />
      )}
    </span>
  )
}

export type { AgentAvatarProps, AgentAvatarSize, AgentHue }
export { AgentAvatar, agentHueStyle }
