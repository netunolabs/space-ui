"use client"

import { type Icon, IconLoader2, type TablerIcon } from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

/* `reduced-motion:` (space-ui.css) para tudo com o `prefers-reduced-motion` ou com
   `data-motion="reduce"` num ancestral. `data-paused` congela fora da tela. */

type Listener = (visible: boolean) => void
const listeners = new Map<Element, Listener>()
let observer: IntersectionObserver | undefined

function observe(node: Element, listener: Listener) {
  observer ??= new IntersectionObserver((entries) => {
    for (const entry of entries)
      listeners.get(entry.target)?.(entry.isIntersecting)
  })
  listeners.set(node, listener)
  observer.observe(node)
  return () => {
    listeners.delete(node)
    observer?.unobserve(node)
  }
}

/* Pausa fora da tela ou com a aba escondida; desligado, não observa nada. */
function useMotionPause<T extends Element>(enabled = true) {
  const [node, setNode] = React.useState<T | null>(null)
  const [paused, setPaused] = React.useState(false)
  React.useEffect(() => {
    if (!node || !enabled) {
      setPaused(false)
      return
    }
    let visible = true
    const sync = () => setPaused(document.hidden || !visible)
    const stop = observe(node, (next) => {
      visible = next
      sync()
    })
    document.addEventListener("visibilitychange", sync)
    return () => {
      stop()
      document.removeEventListener("visibilitychange", sync)
    }
  }, [node, enabled])
  return [setNode, paused || undefined] as const
}

/* As classes de quem pausa: a própria animação ou a de um filho. */
const pausable =
  "data-paused:[animation-play-state:paused] in-data-paused:[animation-play-state:paused]"

const shineText = cn(
  "bg-linear-to-r from-muted-foreground from-35% via-foreground via-50% to-muted-foreground to-65% bg-[length:250%_100%] bg-clip-text text-transparent animate-shine",
  "reduced-motion:animate-none reduced-motion:bg-none reduced-motion:text-muted-foreground",
  pausable,
)

type ShineTextProps = Omit<React.ComponentProps<"span">, "ref"> & {
  /** Desligado, é um texto comum: a linha que terminou para de brilhar. */
  active?: boolean
}

function ShineText({ active = true, className, ...props }: ShineTextProps) {
  const [ref, paused] = useMotionPause<HTMLSpanElement>(active)
  return (
    <span
      ref={ref}
      data-slot="shine-text"
      data-active={active || undefined}
      data-paused={active ? paused : undefined}
      className={cn(active && shineText, className)}
      {...props}
    />
  )
}

const shineMask =
  "[mask-image:linear-gradient(90deg,color-mix(in_srgb,var(--foreground)_55%,transparent)_35%,var(--foreground)_50%,color-mix(in_srgb,var(--foreground)_55%,transparent)_65%)] [mask-size:250%_100%]"

type GlyphProps = {
  className?: string
  stroke?: number
}

type ShineIconProps = GlyphProps & { icon: Icon }

function ShineIcon({ icon, stroke = 1.75, className }: ShineIconProps) {
  const [ref, paused] = useMotionPause<SVGSVGElement>()
  const Glyph = icon as TablerIcon
  return (
    <Glyph
      ref={ref}
      aria-hidden="true"
      data-slot="shine-icon"
      data-paused={paused}
      stroke={stroke}
      className={cn(
        "size-4 shrink-0 animate-shine-mask text-foreground",
        shineMask,
        "reduced-motion:animate-none reduced-motion:text-muted-foreground reduced-motion:[mask-image:none]",
        pausable,
        className,
      )}
    />
  )
}

function Spinner({ stroke = 1.75, className }: GlyphProps) {
  const [ref, paused] = useMotionPause<SVGSVGElement>()
  return (
    <IconLoader2
      ref={ref}
      aria-hidden="true"
      data-slot="spinner"
      data-paused={paused}
      stroke={stroke}
      className={cn(
        "size-4 shrink-0 animate-spin reduced-motion:animate-none",
        pausable,
        className,
      )}
    />
  )
}

type SweepBarProps = Omit<React.ComponentProps<"div">, "ref" | "children"> & {
  /** O que está acontecendo, para o leitor de tela: "Enviando 3 imagens". */
  label: string
}

/* Sem `aria-valuenow`: o progressbar é indeterminado. */
function SweepBar({ label, className, ...props }: SweepBarProps) {
  const [ref, paused] = useMotionPause<HTMLDivElement>()
  return (
    <div
      ref={ref}
      role="progressbar"
      aria-label={label}
      data-slot="sweep-bar"
      data-paused={paused}
      className={cn(
        "relative h-0.5 overflow-hidden rounded-full bg-border",
        className,
      )}
      {...props}
    >
      <span
        className={cn(
          "absolute inset-y-0 left-0 w-1/3 rounded-full bg-status-info animate-sweep",
          "reduced-motion:w-1/2 reduced-motion:animate-none",
          pausable,
        )}
      />
    </div>
  )
}

type SkeletonProps = Omit<React.ComponentProps<"span">, "ref" | "children"> & {
  /** `pulse` para linhas de texto; `shimmer`, a faixa que passa sobre o recuado, para mídia e cartões. */
  variant?: "pulse" | "shimmer"
}

/* O esqueleto é mudo: quem o usa dá o `aria-label` ao conjunto. */
function Skeleton({ variant = "pulse", className, ...props }: SkeletonProps) {
  const [ref, paused] = useMotionPause<HTMLSpanElement>()
  const shimmer = variant === "shimmer"
  return (
    <span
      ref={ref}
      aria-hidden="true"
      data-slot="skeleton"
      data-variant={variant}
      data-paused={paused}
      className={cn(
        "block h-3.5 rounded-sm",
        shimmer
          ? "relative overflow-hidden bg-surface-recessed"
          : "animate-pulse bg-accent reduced-motion:animate-none",
        pausable,
        className,
      )}
      {...props}
    >
      {shimmer && (
        <span
          data-slot="skeleton-shimmer"
          className={cn(
            "absolute inset-0 -translate-x-full animate-shimmer bg-linear-100 from-transparent from-20% via-foreground/7 to-transparent to-80% reduced-motion:animate-none",
            pausable,
          )}
        />
      )}
    </span>
  )
}

export type { ShineIconProps, ShineTextProps, SkeletonProps, SweepBarProps }
export {
  pausable,
  ShineIcon,
  ShineText,
  Skeleton,
  Spinner,
  SweepBar,
  useMotionPause,
}
