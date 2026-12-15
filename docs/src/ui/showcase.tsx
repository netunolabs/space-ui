import { IconPlayerPlayFilled } from "@tabler/icons-react"
import { cn } from "cn"
import type { ReactNode } from "react"

import { paintingFor, paintingStyle } from "~/content/scenery"
import type { Kit, Media } from "~/content/types"
import { LazyDemo, Skeleton } from "./lazy-demo"

type ShowcaseProps = {
  kit: Kit
  entry: { slug: string; name: string; media?: Media }
  file?: string
  badge?: ReactNode
}

export function Showcase({ kit, entry, file, badge }: ShowcaseProps) {
  const { slug, name, media } = entry
  return (
    <figure
      aria-label={`Preview of ${name}`}
      className="painting px-4 py-8 sm:px-10 sm:py-12"
      style={paintingStyle(paintingFor(slug))}
    >
      <div className={cn("relative", badge && "@[600px]:pb-[6.75rem]")}>
        <GlassWindow
          title={file ?? `${slug}.tsx`}
          className="ml-auto w-full @[600px]:w-[84%]"
        >
          <ShowcaseBody media={media} name={name} demo={`${kit}/${slug}`} />
        </GlassWindow>
        {badge && (
          <div className="glass glass-sm absolute bottom-0 left-0 hidden w-64 @[600px]:block">
            <div className="glass-face p-3.5 text-[13px]">{badge}</div>
          </div>
        )}
      </div>
    </figure>
  )
}

type GlassWindowProps = {
  title: string
  className?: string
  children: ReactNode
}

export function GlassWindow({ title, className, children }: GlassWindowProps) {
  return (
    <div className={cn("glass", className)}>
      <div className="glass-face">
        <WindowHead title={title} />
        {children}
      </div>
    </div>
  )
}

function WindowHead({ title }: { title: string }) {
  return (
    <div className="relative flex h-10 items-center justify-center border-b border-rule px-16">
      <span aria-hidden="true" className="absolute left-3.5 flex gap-1.5">
        <i className="size-2.5 rounded-full bg-foreground/12" />
        <i className="size-2.5 rounded-full bg-foreground/12" />
        <i className="size-2.5 rounded-full bg-foreground/12" />
      </span>
      <span className="truncate font-mono text-[11px] font-medium tracking-[0.06em] text-muted-foreground">
        {title}
      </span>
    </div>
  )
}

type BodyProps = { media?: Media; name: string; demo: string }

function ShowcaseBody({ media, name, demo }: BodyProps) {
  if (media?.kind === "gif") {
    return (
      <img
        src={media.src}
        alt={media.alt}
        loading="lazy"
        className="block w-full"
      />
    )
  }
  if (media?.kind === "demo") {
    return (
      <div
        data-demo=""
        className="flex min-h-60 items-center justify-center p-6 sm:p-10"
      >
        <LazyDemo
          load={media.load}
          fallback={
            <Skeleton
              label={`Loading the ${name.toLowerCase()} preview`}
              className="h-48 w-full sm:h-40"
            />
          }
        >
          {({ Component }) => <Component />}
        </LazyDemo>
      </div>
    )
  }
  return (
    <div className="p-4 sm:p-5">
      <div className="flex aspect-video flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-input bg-soft px-6 text-center">
        <span className="flex size-10 items-center justify-center rounded-full bg-background shadow-sm ring-1 ring-rule">
          <IconPlayerPlayFilled
            aria-hidden="true"
            className="size-4 text-muted-foreground"
          />
        </span>
        <p className="text-sm font-medium">
          Preview of the {name.toLowerCase()} coming soon
        </p>
        {import.meta.env.DEV && (
          <p className="font-mono text-[11px] text-muted-foreground">
            docs/src/demos/{demo}.tsx
          </p>
        )}
      </div>
    </div>
  )
}
