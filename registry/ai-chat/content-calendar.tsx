"use client"

import { IconPlus } from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/ui/segmented-control"

import {
  formatCount,
  formatDateRange,
  formatNumber,
  formatWeekdayDay,
} from "./chat-format"
import { useControllableState, useRetryFocus } from "./chat-hooks"
import { CalendarList } from "./content-calendar.list"
import {
  addDays,
  type CalendarConflict,
  CalendarDetail,
  type CalendarPost,
  CalendarSlot,
  ConflictNote,
  DragNote,
  DropPreview,
  statusOf,
} from "./content-calendar.parts"
import { type Plan, useNarrow, usePlan } from "./content-calendar.plan"
import { IconAction } from "./icon-action"
import { StatusLabel } from "./status-label"

type ContentCalendarView = "week" | "list"

type CalendarMove = { date: string; time: string }

type ContentCalendarProps = Omit<React.ComponentProps<"div">, "children"> & {
  posts: CalendarPost[]
  /** The first day of the week, without a time, in the YYYY-MM-DD format. */
  weekStart: string
  /** Without a value, the week becomes a list below 640px of container. */
  view?: ContentCalendarView
  defaultView?: ContentCalendarView
  onViewChange?: (view: ContentCalendarView) => void
  openPostId?: string | null
  defaultOpenPostId?: string | null
  onOpenPostChange?: (id: string | null) => void
  onMove?: (post: CalendarPost, to: CalendarMove) => void
  onApproveAll?: () => void
  /** Turns true on the click on Approve all; the app sets it back to false if the approval is declined. */
  approvalRequested?: boolean
  defaultApprovalRequested?: boolean
  conflict?: CalendarConflict
  onPreview?: (post: CalendarPost) => void
  onReschedule?: (post: CalendarPost) => void
  onRemove?: (post: CalendarPost) => void
  onAddPost?: (date: string) => void
  /** The level of the plan title on the app page; 5 by default, one below the message title. */
  headingLevel?: 2 | 3 | 4 | 5 | 6
}

const views: { value: ContentCalendarView; label: string }[] = [
  { value: "week", label: "Week" },
  { value: "list", label: "List" },
]

function ViewSwitch({
  value,
  onChange,
}: {
  value: ContentCalendarView
  onChange: (view: ContentCalendarView) => void
}) {
  return (
    <SegmentedControl<ContentCalendarView>
      aria-label="View"
      value={value}
      onValueChange={(next) => next && onChange(next)}
      size="compact"
      className="ml-auto shrink-0"
    >
      {views.map((view) => (
        <SegmentedControlItem key={view.value} value={view.value}>
          {view.label}
        </SegmentedControlItem>
      ))}
    </SegmentedControl>
  )
}

function Approval({
  posts,
  requested,
  onRequestedChange,
  onApproveAll,
}: Pick<ContentCalendarProps, "onApproveAll"> & {
  posts: CalendarPost[]
  requested: boolean
  onRequestedChange: (requested: boolean) => void
}) {
  const pending = posts.filter((post) => statusOf(post) === "proposed").length
  const approved = posts.filter((post) => statusOf(post) === "approved").length
  const done = !pending && approved > 0
  const label = React.useRef<HTMLSpanElement>(null)
  const armDone = useRetryFocus(done, { target: () => label.current })
  if (done)
    return (
      <StatusLabel
        ref={label}
        tabIndex={-1}
        status="approved"
        className="outline-ring focus-visible:outline-2"
      >
        Approved · {formatNumber(approved)} scheduled
      </StatusLabel>
    )
  if (!pending || !onApproveAll) return null
  return (
    <Button
      variant="raised"
      size="compact"
      className="shrink-0 font-normal"
      disabled={requested}
      focusableWhenDisabled
      onClick={() => {
        armDone()
        onRequestedChange(true)
        onApproveAll()
      }}
    >
      {requested ? "Approval requested" : "Approve all"}
    </Button>
  )
}

function DayCell({
  date,
  plan,
  onAddPost,
}: {
  date: string
  plan: Plan
  onAddPost?: (date: string) => void
}) {
  const posts = plan.byDay(date)
  const cell = React.useRef<HTMLTableCellElement>(null)
  const armAdd = useRetryFocus(posts.length, {
    target: () => cell.current?.querySelector("button"),
  })
  return (
    <td
      ref={cell}
      data-date={date}
      className="group/day h-[100px] border-l px-1 pt-1 pb-2 align-top first:border-l-0"
      {...plan.dropHandlers(date)}
    >
      <div className="flex flex-col gap-1">
        {posts.map((post) => (
          <CalendarSlot key={post.id} {...plan.slotProps(post)} />
        ))}
        {plan.dragged && plan.target === date && (
          <DropPreview post={plan.dragged} />
        )}
        {!posts.length && onAddPost && (
          <IconAction
            size="xs"
            label={`Add post on ${formatWeekdayDay(date)}`}
            tooltip="Add post"
            icon={IconPlus}
            className="opacity-0 group-hover/day:opacity-100 focus-visible:opacity-100"
            onClick={() => {
              armAdd()
              onAddPost(date)
            }}
          />
        )}
      </div>
    </td>
  )
}

function WeekTable({
  days,
  plan,
  scroll,
  onAddPost,
}: {
  days: string[]
  plan: Plan
  scroll: boolean
  onAddPost?: (date: string) => void
}) {
  return (
    <div className={cn(scroll && "overflow-x-auto")}>
      <table
        aria-label={`Week of ${formatDateRange(days[0], days[6])}`}
        className={cn(
          "w-full table-fixed border-collapse",
          scroll && "min-w-[560px]",
        )}
      >
        <thead>
          <tr>
            {days.map((date) => (
              <th
                key={date}
                scope="col"
                className="border-l px-2 pt-1.5 pb-0.5 text-left text-xs leading-4 font-normal text-muted-foreground first:border-l-0"
              >
                {formatWeekdayDay(date)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            {days.map((date) => (
              <DayCell
                key={date}
                date={date}
                plan={plan}
                onAddPost={onAddPost}
              />
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  )
}

function CalendarTitle({
  plan,
  days,
  narrow,
  level,
}: {
  plan: Plan
  days: string[]
  narrow: boolean
  level: NonNullable<ContentCalendarProps["headingLevel"]>
}) {
  const planned = plan.posts.filter(
    (post) => statusOf(post) !== "existing",
  ).length
  const Heading = `h${level}` as const
  return (
    <Heading
      ref={plan.titleRef}
      tabIndex={-1}
      className="truncate rounded-xs font-medium whitespace-nowrap outline-ring focus-visible:outline-2 focus-visible:-outline-offset-2"
    >
      {narrow ? "" : "Plan for "}
      {formatDateRange(days[0], days[6])} ·{" "}
      {formatCount(planned, "post", "posts")}
    </Heading>
  )
}

const weekOf = (weekStart: string) =>
  Array.from({ length: 7 }, (_, index) => addDays(weekStart, index))

/* Dragging or the left and right arrows change the day, and up and down the time; each change is announced and focus stays on the post. */
function ContentCalendar({
  posts,
  weekStart,
  view,
  defaultView,
  onViewChange,
  openPostId,
  defaultOpenPostId = null,
  onOpenPostChange,
  onMove,
  onApproveAll,
  approvalRequested,
  defaultApprovalRequested = false,
  conflict,
  onPreview,
  onReschedule,
  onRemove,
  onAddPost,
  headingLevel: level = 5,
  className,
  ...props
}: ContentCalendarProps) {
  const root = React.useRef<HTMLDivElement>(null)
  const narrow = useNarrow(root)
  const [chosen, setView] = useControllableState({
    value: view,
    defaultValue: defaultView,
    onChange: (next) => next && onViewChange?.(next),
  })
  const [open, setOpen] = useControllableState({
    value: openPostId,
    defaultValue: defaultOpenPostId,
    onChange: onOpenPostChange,
  })
  const days = weekOf(weekStart)
  const [requested, setRequested] = useControllableState({
    value: approvalRequested,
    defaultValue: defaultApprovalRequested,
  })
  const plan = usePlan({ posts, days, open, setOpen, onMove, onRemove })
  const shown = chosen ?? (narrow ? "list" : "week")
  const approval = (
    <Approval
      posts={plan.posts}
      requested={requested}
      onRequestedChange={setRequested}
      onApproveAll={onApproveAll}
    />
  )

  return (
    <div
      ref={root}
      data-slot="content-calendar"
      className={cn(
        "min-w-0 overflow-hidden rounded-xl border bg-background text-sm",
        className,
      )}
      {...props}
    >
      <div className="flex h-10 items-center gap-2 border-b pr-1.5 pl-3">
        <CalendarTitle plan={plan} days={days} narrow={narrow} level={level} />
        <ViewSwitch value={shown} onChange={setView} />
        {!narrow && approval}
      </div>
      {shown === "week" ? (
        <WeekTable
          days={days}
          plan={plan}
          scroll={narrow}
          onAddPost={onAddPost}
        />
      ) : (
        <CalendarList days={days} plan={plan} />
      )}
      {plan.openPost && (
        <CalendarDetail
          id={plan.detailId}
          post={plan.openPost}
          onPreview={onPreview}
          onReschedule={onReschedule}
          onRemove={onRemove && plan.remove}
          onKeyDown={plan.closeOnEscape}
        />
      )}
      {conflict && <ConflictNote {...conflict} />}
      {plan.dragged && plan.target && (
        <DragNote post={plan.dragged} date={plan.target} />
      )}
      {narrow && (
        <div className="border-t px-3 py-2 empty:hidden">{approval}</div>
      )}
      {plan.announcer}
      <span id={plan.hintId} hidden>
        Drag or use the arrow keys: left and right change the day, up and down
        change the time by 30 minutes.
      </span>
    </div>
  )
}

export type {
  CalendarConflict,
  CalendarPlatform,
  CalendarPost,
  CalendarPostStatus,
} from "./content-calendar.parts"
export type { CalendarMove, ContentCalendarProps, ContentCalendarView }
export { ContentCalendar }
