import { cn } from "cn"
import type * as React from "react"

function Card({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card"
      className={cn(
        "flex w-full min-w-0 flex-col gap-6 rounded-xl border bg-card p-6 text-card-foreground",
        className,
      )}
      {...props}
    />
  )
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn("flex min-w-0 flex-col gap-2", className)}
      {...props}
    />
  )
}

type CardTitleProps = React.ComponentProps<"div"> & {
  /** Renders an `h1` to `h6`. Without it, the title is a `div`, outside the outline of the page. */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6
}

function CardTitle({ className, headingLevel, ...props }: CardTitleProps) {
  const Title = headingLevel ? (`h${headingLevel}` as const) : "div"
  return (
    <Title
      data-slot="card-title"
      className={cn(
        "text-lg leading-tight font-medium text-balance",
        className,
      )}
      {...props}
    />
  )
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-description"
      className={cn("text-sm text-pretty text-muted-foreground", className)}
      {...props}
    />
  )
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn("min-w-0", className)}
      {...props}
    />
  )
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn("flex min-w-0 flex-wrap items-center gap-2", className)}
      {...props}
    />
  )
}

export type { CardTitleProps }
export { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle }
