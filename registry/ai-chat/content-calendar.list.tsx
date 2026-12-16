"use client"

import { cn } from "cn"
import * as React from "react"

import { agentHueStyle } from "./agent-avatar"
import { formatWeekdayDay } from "./chat-format"
import {
  type CalendarPost,
  platforms,
  slotLabel,
  statusOf,
} from "./content-calendar.parts"
import type { Plan } from "./content-calendar.plan"

function ListRow({ post }: { post: CalendarPost }) {
  const Glyph = platforms[post.platform].icon
  const status = statusOf(post)
  return (
    <>
      <span
        className={cn(
          "h-4 w-0.5 shrink-0 rounded-[1px] bg-(--agent)",
          status === "approved" && "bg-status-success",
          status === "existing" && "bg-transparent",
        )}
      />
      <span className="w-10 shrink-0 text-[13px] text-muted-foreground tabular-nums">
        {post.time}
      </span>{" "}
      <Glyph
        aria-hidden="true"
        stroke={1.75}
        className={cn(
          "size-4 shrink-0 text-icon",
          status === "existing" && "text-faint-foreground",
        )}
      />
      <span className="truncate">{post.title}</span>
    </>
  )
}

const rowClass = "flex h-9 w-full min-w-0 items-center gap-2 px-3 text-left"

function ListItem({ post, plan }: { post: CalendarPost; plan: Plan }) {
  const style = agentHueStyle(post.agent?.hue ?? "uranus")
  if (statusOf(post) === "existing")
    return (
      <div style={style} className={cn(rowClass, "text-faint-foreground")}>
        <span className="sr-only">{slotLabel(post)}</span>
        <span aria-hidden="true" className="contents">
          <ListRow post={post} />
        </span>
      </div>
    )
  const { post: _, open, detailId, ...props } = plan.itemProps(post)
  return (
    <button
      type="button"
      aria-label={slotLabel(post)}
      aria-expanded={open}
      aria-controls={open ? detailId : undefined}
      style={style}
      className={cn(
        rowClass,
        "outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
        open && "bg-state-active hover:bg-state-active",
      )}
      {...props}
    >
      <ListRow post={post} />
    </button>
  )
}

/* Below 640px the week becomes this list: one day per block, only the days with posts. */
function CalendarList({ days, plan }: { days: string[]; plan: Plan }) {
  const id = React.useId()
  return (
    <div className="pb-1">
      {days.map((date) => {
        const posts = plan.byDay(date)
        if (!posts.length) return null
        return (
          <div key={date}>
            <p
              id={`${id}-${date}`}
              className="px-3 pt-2.5 pb-1 text-xs leading-4 text-muted-foreground"
            >
              {formatWeekdayDay(date)}
            </p>
            <ul aria-labelledby={`${id}-${date}`}>
              {posts.map((post) => (
                <li key={post.id}>
                  <ListItem post={post} plan={plan} />
                </li>
              ))}
            </ul>
          </div>
        )
      })}
    </div>
  )
}

export { CalendarList }
